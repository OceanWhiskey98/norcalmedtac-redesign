import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import type { InquiryResult, RegistrationResult } from "./submissions";
import {
  ValidationError,
  normalizeContactInquiry,
  normalizeGroupTrainingInquiry,
  normalizeRegistration,
} from "./submissionValidation";
import { resolveClassRegistrationPolicy } from "./classAuthority";
import { PUBLIC_FORM_LIMITS } from "../lib/forms/public-form-limits";

const serviceSecretHeader = "x-norcal-submission-secret";
const clientIpHeader = "x-norcal-client-ip";

function json(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json; charset=utf-8" },
    status,
  });
}

function constantTimeEqual(left: string, right: string): boolean {
  const maximumLength = Math.max(left.length, right.length);
  let difference = left.length ^ right.length;

  for (let index = 0; index < maximumLength; index += 1) {
    difference |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  }

  return difference === 0;
}

function authorize(request: Request): Response | null {
  const configuredSecret = process.env.CONVEX_SUBMISSION_SECRET?.trim();
  if (!configuredSecret || configuredSecret.length < 32) {
    return json({ message: "Submission service is unavailable." }, 503);
  }

  const suppliedSecret = request.headers.get(serviceSecretHeader) ?? "";
  if (!constantTimeEqual(configuredSecret, suppliedSecret)) {
    return json({ message: "Not authorized." }, 401);
  }

  return null;
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const allowed = new Set(keys);
  return Object.keys(value).every((key) => allowed.has(key));
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    throw new ValidationError("Content type must be application/json.");
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > PUBLIC_FORM_LIMITS.bodyBytes) {
    throw new ValidationError("Submission request is too large.");
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new ValidationError("Invalid submission request.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("Invalid submission request.");
  }

  return body as Record<string, unknown>;
}

async function hashClientIp(request: Request): Promise<string | null> {
  const salt = process.env.INQUIRY_IP_HASH_SALT?.trim();
  const clientIp = request.headers.get(clientIpHeader)?.trim();

  if (!salt || !clientIp || clientIp.length > 128) {
    return null;
  }

  const bytes = new TextEncoder().encode(`${salt}:${clientIp}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function validationResponse(error: unknown): Response {
  return json(
    {
      message:
        error instanceof ValidationError
          ? error.message
          : "Invalid submission request.",
    },
    400,
  );
}

export const registrationSubmission = httpAction(async (ctx, request) => {
  const denied = authorize(request);
  if (denied) {
    return denied;
  }

  try {
    const body = await readBody(request);
    if (
      !hasOnlyKeys(body, [
        "classSlug",
        "email",
        "firstName",
        "idempotencyKey",
        "lastName",
        "notes",
        "phone",
        "seats",
      ])
    ) {
      throw new ValidationError("Submission contains protected or unexpected fields.");
    }

    const registration = normalizeRegistration(body);
    const replay = await ctx.runQuery(
      internal.submissions.getRegistrationReplay,
      registration,
    );
    if (replay.status === "conflict") {
      return json({ message: "Registration request identifier was already used." }, 409);
    }
    if (replay.status === "replay") {
      return json(
        {
          id: replay.registrationId,
          idempotentReplay: true,
          registrationStatus: replay.registrationStatus,
          remainingSeats: replay.remainingSeats,
        },
        200,
      );
    }

    const authority = await resolveClassRegistrationPolicy(registration.classSlug);
    if (authority.status === "unavailable") {
      return json({ message: "Registration is temporarily unavailable." }, 503);
    }
    if (authority.status === "missing") {
      return json({ message: "Class could not be found." }, 404);
    }

    const result: RegistrationResult = await ctx.runMutation(
      internal.submissions.createRegistrationRequest,
      {
        classPolicy: authority.policy,
        email: registration.email,
        firstName: registration.firstName,
        idempotencyKey: registration.idempotencyKey,
        lastName: registration.lastName,
        notes: registration.notes,
        phone: registration.phone,
        seats: registration.seats,
      },
    );

    if (!result.ok) {
      const status =
        result.errorCode === "invalid_input"
          ? 400
          : result.errorCode === "capacity_unavailable"
            ? 503
          : result.errorCode === "class_unavailable" ||
              result.errorCode === "idempotency_conflict" ||
              result.errorCode === "insufficient_seats"
            ? 409
            : 500;
      return json(
        {
          errorCode: result.errorCode,
          message: result.message,
          remainingSeats: result.remainingSeats,
        },
        status,
      );
    }

    return json(
      {
        id: result.registrationId,
        idempotentReplay: result.idempotentReplay,
        registrationStatus: result.registrationStatus,
        remainingSeats: result.remainingSeats,
      },
      201,
    );
  } catch (error) {
    return validationResponse(error);
  }
});

export const contactInquirySubmission = httpAction(async (ctx, request) => {
  const denied = authorize(request);
  if (denied) {
    return denied;
  }

  try {
    const body = await readBody(request);
    if (
      !hasOnlyKeys(body, [
        "email",
        "fullName",
        "message",
        "phone",
        "trainingInterest",
        "userAgent",
      ])
    ) {
      throw new ValidationError("Submission contains protected or unexpected fields.");
    }

    const inquiry = normalizeContactInquiry({
      ...body,
      ipHash: await hashClientIp(request),
    });
    const result: InquiryResult = await ctx.runMutation(
      internal.submissions.createContactInquiryAtomic,
      inquiry,
    );

    if (!result.ok) {
      return result.errorCode === "rate_limited"
        ? json({ message: "Too many inquiry submissions. Please try again shortly." }, 429)
        : json({ message: "Invalid inquiry request." }, 400);
    }

    return json({ inquiryId: result.inquiryId }, 201);
  } catch (error) {
    return validationResponse(error);
  }
});

export const groupTrainingInquirySubmission = httpAction(async (ctx, request) => {
  const denied = authorize(request);
  if (denied) {
    return denied;
  }

  try {
    const body = await readBody(request);
    if (
      !hasOnlyKeys(body, [
        "email",
        "fullName",
        "groupSize",
        "location",
        "message",
        "organization",
        "phone",
        "preferredDateRange",
        "trainingType",
        "userAgent",
      ])
    ) {
      throw new ValidationError("Submission contains protected or unexpected fields.");
    }

    const inquiry = normalizeGroupTrainingInquiry({
      ...body,
      ipHash: await hashClientIp(request),
    });
    const result: InquiryResult = await ctx.runMutation(
      internal.submissions.createGroupTrainingInquiryAtomic,
      inquiry,
    );

    if (!result.ok) {
      return result.errorCode === "rate_limited"
        ? json({ message: "Too many inquiry submissions. Please try again shortly." }, 429)
        : json({ message: "Invalid inquiry request." }, 400);
    }

    return json({ inquiryId: result.inquiryId }, 201);
  } catch (error) {
    return validationResponse(error);
  }
});
