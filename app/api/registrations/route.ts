import { NextResponse } from "next/server";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import {
  isClassClosedToRequests,
} from "@/lib/data";
import { postConvexSubmission } from "@/lib/convex/submission-client";
import { getClassBySlug } from "@/lib/sanity/classes";

type RegistrationInsert = {
  amountDue: number;
  classSlug: string;
  currency: "usd";
  firstName: string;
  lastName: string;
  email: string;
  paymentStatus: "unpaid";
  phone: string;
  registrationStatus: "pending" | "waitlist_requested";
  seats: number;
  notes: string | null;
  idempotencyKey: string;
  source: "website";
};

export const dynamic = "force-dynamic";

type RegistrationRequestBody = Partial<
  Pick<
    RegistrationInsert,
    | "classSlug"
    | "firstName"
    | "lastName"
    | "email"
    | "phone"
    | "seats"
    | "notes"
    | "idempotencyKey"
  >
> & {
  requestType?: "registration" | "waitlist";
};

type ParsedRegistration = Pick<
  RegistrationInsert,
  | "classSlug"
  | "firstName"
  | "lastName"
  | "email"
  | "phone"
  | "seats"
  | "notes"
  | "idempotencyKey"
>;

type ParsedRegistrationPayload =
  | { ok: true; registration: ParsedRegistration }
  | { ok: false; message: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatRemainingSeatMessage(remainingSeats: number): string {
  return `${remainingSeats} ${remainingSeats === 1 ? "seat" : "seats"} remaining for this class.`;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function parseRegistrationPayload(
  body: RegistrationRequestBody,
): ParsedRegistrationPayload {
  const seats = Number(body.seats);

  if (!isNonEmptyString(body.classSlug)) {
    return { ok: false, message: "Class is required." };
  }

  if (!isNonEmptyString(body.firstName)) {
    return { ok: false, message: "First name is required." };
  }

  if (!isNonEmptyString(body.lastName)) {
    return { ok: false, message: "Last name is required." };
  }

  if (!isNonEmptyString(body.email)) {
    return { ok: false, message: "Email is required." };
  }

  if (!emailPattern.test(body.email.trim())) {
    return { ok: false, message: "Enter a valid email address." };
  }

  if (!isNonEmptyString(body.phone)) {
    return { ok: false, message: "Phone is required." };
  }

  if (
    !isNonEmptyString(body.idempotencyKey) ||
    !/^[A-Za-z0-9_-]{16,128}$/.test(body.idempotencyKey)
  ) {
    return { ok: false, message: "Registration request identifier is invalid." };
  }

  if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
    return { ok: false, message: "Seats must be a whole number from 1 to 10." };
  }

  return {
    ok: true,
    registration: {
      classSlug: body.classSlug.trim(),
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      email: body.email.trim(),
      idempotencyKey: body.idempotencyKey,
      phone: body.phone.trim(),
      seats,
      notes: isNonEmptyString(body.notes) ? body.notes.trim() : null,
    },
  };
}

export async function POST(request: Request) {
  let body: RegistrationRequestBody;

  try {
    body = (await request.json()) as RegistrationRequestBody;
  } catch {
    return NextResponse.json(
      { message: "Invalid registration request." },
      { status: 400 },
    );
  }

  const parsedPayload = parseRegistrationPayload(body);

  if (!parsedPayload.ok) {
    return NextResponse.json(
      { message: parsedPayload.message },
      { status: 400 },
    );
  }

  const { registration } = parsedPayload;

  const trainingClass = await getClassBySlug(registration.classSlug);

  if (!trainingClass) {
    return NextResponse.json(
      { message: "Class could not be found." },
      { status: 404 },
    );
  }

  if (isClassClosedToRequests(trainingClass.status)) {
    return NextResponse.json(
      { message: "Registration is not available for this class." },
      { status: 409 },
    );
  }

  const authToken = await convexAuthNextjsToken();
  let submission;
  try {
    submission = await postConvexSubmission(
      "api/submissions/registration",
      registration,
      { authToken },
    );
  } catch (error) {
    console.error("Convex registration submission failed.", error);
    return NextResponse.json(
      { message: "Registration is temporarily unavailable." },
      { status: 503 },
    );
  }

  if (submission.status < 200 || submission.status >= 300) {
    const remainingSeats =
      typeof submission.body.remainingSeats === "number"
        ? submission.body.remainingSeats
        : null;
    const message =
      submission.body.errorCode === "insufficient_seats" && remainingSeats !== null
        ? formatRemainingSeatMessage(remainingSeats)
        : typeof submission.body.message === "string"
          ? submission.body.message
          : "Registration could not be saved.";
    const status = [400, 404, 409, 429, 503].includes(submission.status)
      ? submission.status
      : 500;
    return NextResponse.json({ message }, { status });
  }

  const isWaitlistRequest =
    submission.body.registrationStatus === "waitlist_requested";
  const remainingSeats =
    typeof submission.body.remainingSeats === "number"
      ? submission.body.remainingSeats
      : null;

  return NextResponse.json({
    id: typeof submission.body.id === "string" ? submission.body.id : null,
    message: isWaitlistRequest
      ? "Waitlist request received."
      : "Registration request received.",
    seatsRequested: registration.seats,
    seatsRemaining: isWaitlistRequest ? null : remainingSeats,
  }, { status: 201 });
}
