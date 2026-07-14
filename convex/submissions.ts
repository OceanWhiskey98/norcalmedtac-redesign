import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { MutationCtx } from "./_generated/server";
import {
  INQUIRY_RATE_LIMIT_MAX,
  INQUIRY_RATE_LIMIT_WINDOW_MS,
  ValidationError,
  normalizeClassPolicy,
  normalizeContactInquiry,
  normalizeGroupTrainingInquiry,
  normalizeRegistration,
} from "./submissionValidation";

export type RegistrationResult =
  | {
      errorCode: null;
      message: null;
      ok: true;
      registrationId: string;
      registrationStatus: "pending" | "waitlist_requested";
      remainingSeats: number | null;
    }
  | {
      errorCode: "class_unavailable" | "insufficient_seats" | "invalid_input";
      message: string;
      ok: false;
      registrationId: null;
      registrationStatus: null;
      remainingSeats: number | null;
    };

export type InquiryResult =
  | { errorCode: null; inquiryId: string; ok: true }
  | { errorCode: "invalid_input" | "rate_limited"; inquiryId: null; ok: false };

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function getAccountTokenIdentifier(
  ctx: MutationCtx,
): Promise<string | undefined> {
  const identity = await ctx.auth.getUserIdentity();
  return identity?.tokenIdentifier;
}

function invalidRegistration(message: string): RegistrationResult {
  return {
    errorCode: "invalid_input",
    message,
    ok: false,
    registrationId: null,
    registrationStatus: null,
    remainingSeats: null,
  };
}

export const createRegistrationRequest = internalMutation({
  args: {
    classPolicy: v.object({
      capacity: v.number(),
      slug: v.string(),
      status: v.union(
        v.literal("open"),
        v.literal("limited"),
        v.literal("waitlist"),
        v.literal("full"),
        v.literal("closed"),
      ),
      unitPriceCents: v.number(),
    }),
    email: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    notes: v.union(v.string(), v.null()),
    phone: v.string(),
    seats: v.number(),
  },
  handler: async (ctx, args): Promise<RegistrationResult> => {
    let registration;
    let classPolicy;

    try {
      registration = normalizeRegistration({
        classSlug: args.classPolicy.slug,
        email: args.email,
        firstName: args.firstName,
        lastName: args.lastName,
        notes: args.notes,
        phone: args.phone,
        seats: args.seats,
      });
      classPolicy = normalizeClassPolicy(args.classPolicy);
    } catch (error) {
      return invalidRegistration(
        error instanceof ValidationError
          ? error.message
          : "Invalid registration request.",
      );
    }

    if (classPolicy.status === "full" || classPolicy.status === "closed") {
      return {
        errorCode: "class_unavailable",
        message: "Registration is not available for this class.",
        ok: false,
        registrationId: null,
        registrationStatus: null,
        remainingSeats: 0,
      };
    }

    const accountTokenIdentifier = await getAccountTokenIdentifier(ctx);
    const amountDue = classPolicy.unitPriceCents * registration.seats;

    if (!Number.isSafeInteger(amountDue) || amountDue < 0) {
      return invalidRegistration("The registration amount is invalid.");
    }

    if (classPolicy.status === "waitlist") {
      const registrationId = await ctx.db.insert("registrations", {
        accountTokenIdentifier,
        amountDue,
        canceledAt: null,
        classSlug: classPolicy.slug,
        currency: "usd",
        email: registration.email,
        emailNormalized: normalizeEmail(registration.email),
        firstName: registration.firstName,
        lastName: registration.lastName,
        notes: registration.notes,
        paymentStatus: "unpaid",
        phone: registration.phone,
        registrationStatus: "waitlist_requested",
        seats: registration.seats,
        source: "website",
      });

      return {
        errorCode: null,
        message: null,
        ok: true,
        registrationId,
        registrationStatus: "waitlist_requested",
        remainingSeats: null,
      };
    }

    const pendingRows = await ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", classPolicy.slug).eq("registrationStatus", "pending"),
      )
      .take(2000);
    const confirmedRows = await ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", classPolicy.slug).eq("registrationStatus", "confirmed"),
      )
      .take(2000);

    const registeredSeats = [...pendingRows, ...confirmedRows].reduce(
      (total, row) => total + (row.canceledAt ? 0 : row.seats),
      0,
    );
    const remainingSeats = Math.max(classPolicy.capacity - registeredSeats, 0);

    if (remainingSeats < registration.seats) {
      return {
        errorCode: "insufficient_seats",
        message: "Not enough seats available.",
        ok: false,
        registrationId: null,
        registrationStatus: null,
        remainingSeats,
      };
    }

    const registrationId = await ctx.db.insert("registrations", {
      accountTokenIdentifier,
      amountDue,
      canceledAt: null,
      classSlug: classPolicy.slug,
      currency: "usd",
      email: registration.email,
      emailNormalized: normalizeEmail(registration.email),
      firstName: registration.firstName,
      lastName: registration.lastName,
      notes: registration.notes,
      paymentStatus: "unpaid",
      phone: registration.phone,
      registrationStatus: "pending",
      seats: registration.seats,
      source: "website",
    });

    return {
      errorCode: null,
      message: null,
      ok: true,
      registrationId,
      registrationStatus: "pending",
      remainingSeats: Math.max(remainingSeats - registration.seats, 0),
    };
  },
});

export const getRemainingSeatsForClass = query({
  args: {
    classCapacity: v.number(),
    classSlug: v.string(),
  },
  handler: async (ctx, args) => {
    const pendingRows = await ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", args.classSlug).eq("registrationStatus", "pending"),
      )
      .take(2000);
    const confirmedRows = await ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", args.classSlug).eq("registrationStatus", "confirmed"),
      )
      .take(2000);
    const registeredSeats = [...pendingRows, ...confirmedRows].reduce(
      (total, row) => total + (row.canceledAt ? 0 : row.seats),
      0,
    );

    return {
      remainingSeats: Math.max(args.classCapacity - registeredSeats, 0),
      registeredSeats,
    };
  },
});

async function isRateLimited(
  ctx: MutationCtx,
  tableName: "contactInquiries" | "groupTrainingInquiries",
  ipHash: string | null,
): Promise<boolean> {
  if (!ipHash) {
    return false;
  }

  const cutoff = Date.now() - INQUIRY_RATE_LIMIT_WINDOW_MS;
  const rows =
    tableName === "contactInquiries"
      ? await ctx.db
          .query("contactInquiries")
          .withIndex("by_ipHash", (q) => q.eq("ipHash", ipHash))
          .order("desc")
          .take(INQUIRY_RATE_LIMIT_MAX)
      : await ctx.db
          .query("groupTrainingInquiries")
          .withIndex("by_ipHash", (q) => q.eq("ipHash", ipHash))
          .order("desc")
          .take(INQUIRY_RATE_LIMIT_MAX);

  return rows.filter((row) => row._creationTime >= cutoff).length >= INQUIRY_RATE_LIMIT_MAX;
}

export const createContactInquiryAtomic = internalMutation({
  args: {
    email: v.string(),
    fullName: v.string(),
    ipHash: v.union(v.string(), v.null()),
    message: v.string(),
    phone: v.union(v.string(), v.null()),
    trainingInterest: v.union(v.string(), v.null()),
    userAgent: v.union(v.string(), v.null()),
  },
  handler: async (ctx, args): Promise<InquiryResult> => {
    let inquiry;
    try {
      inquiry = normalizeContactInquiry(args);
    } catch {
      return { errorCode: "invalid_input", inquiryId: null, ok: false };
    }

    if (await isRateLimited(ctx, "contactInquiries", inquiry.ipHash)) {
      return { errorCode: "rate_limited", inquiryId: null, ok: false };
    }

    const accountTokenIdentifier = await getAccountTokenIdentifier(ctx);
    const inquiryId = await ctx.db.insert("contactInquiries", {
      ...inquiry,
      accountTokenIdentifier,
      emailNormalized: normalizeEmail(inquiry.email),
      source: "website",
      status: "new",
    });

    return { errorCode: null, inquiryId, ok: true };
  },
});

export const createGroupTrainingInquiryAtomic = internalMutation({
  args: {
    email: v.string(),
    fullName: v.string(),
    groupSize: v.union(v.number(), v.null()),
    ipHash: v.union(v.string(), v.null()),
    location: v.union(v.string(), v.null()),
    message: v.string(),
    organization: v.union(v.string(), v.null()),
    phone: v.union(v.string(), v.null()),
    preferredDateRange: v.union(v.string(), v.null()),
    trainingType: v.union(v.string(), v.null()),
    userAgent: v.union(v.string(), v.null()),
  },
  handler: async (ctx, args): Promise<InquiryResult> => {
    let inquiry;
    try {
      inquiry = normalizeGroupTrainingInquiry(args);
    } catch {
      return { errorCode: "invalid_input", inquiryId: null, ok: false };
    }

    if (await isRateLimited(ctx, "groupTrainingInquiries", inquiry.ipHash)) {
      return { errorCode: "rate_limited", inquiryId: null, ok: false };
    }

    const accountTokenIdentifier = await getAccountTokenIdentifier(ctx);
    const inquiryId = await ctx.db.insert("groupTrainingInquiries", {
      ...inquiry,
      accountTokenIdentifier,
      emailNormalized: normalizeEmail(inquiry.email),
      source: "website",
      status: "new",
    });

    return { errorCode: null, inquiryId, ok: true };
  },
});
