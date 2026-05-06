import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { MutationCtx } from "./_generated/server";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function getAccountTokenIdentifier(
  ctx: MutationCtx,
): Promise<string | undefined> {
  const identity = await ctx.auth.getUserIdentity();
  return identity?.tokenIdentifier;
}

export const createRegistrationRequestAtomic = mutation({
  args: {
    amountDue: v.number(),
    classCapacity: v.number(),
    classSlug: v.string(),
    currency: v.literal("usd"),
    email: v.string(),
    firstName: v.string(),
    isWaitlistRequest: v.boolean(),
    lastName: v.string(),
    notes: v.union(v.string(), v.null()),
    phone: v.string(),
    seats: v.number(),
    source: v.literal("website"),
  },
  handler: async (ctx, args) => {
    const accountTokenIdentifier = await getAccountTokenIdentifier(ctx);
    const emailNormalized = normalizeEmail(args.email);

    if (!Number.isInteger(args.seats) || args.seats < 1 || args.seats > 10) {
      return {
        errorCode: "invalid_input",
        message: "Seats must be a whole number from 1 to 10.",
        ok: false as const,
        registrationId: null,
        remainingSeats: null,
      };
    }

    if (!Number.isFinite(args.classCapacity) || args.classCapacity < 0) {
      return {
        errorCode: "invalid_input",
        message: "Class capacity must be zero or greater.",
        ok: false as const,
        registrationId: null,
        remainingSeats: null,
      };
    }

    if (args.isWaitlistRequest) {
      const registrationId = await ctx.db.insert("registrations", {
        accountTokenIdentifier,
        amountDue: args.amountDue,
        canceledAt: null,
        classSlug: args.classSlug,
        currency: args.currency,
        email: args.email,
        emailNormalized,
        firstName: args.firstName,
        lastName: args.lastName,
        notes: args.notes,
        paymentStatus: "unpaid",
        phone: args.phone,
        registrationStatus: "waitlist_requested",
        seats: args.seats,
        source: args.source,
      });

      return {
        errorCode: null,
        message: null,
        ok: true as const,
        registrationId,
        remainingSeats: null,
      };
    }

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
    const remainingSeats = Math.max(args.classCapacity - registeredSeats, 0);

    if (remainingSeats < args.seats) {
      return {
        errorCode: "insufficient_seats",
        message: "Not enough seats available.",
        ok: false as const,
        registrationId: null,
        remainingSeats,
      };
    }

    const registrationId = await ctx.db.insert("registrations", {
      accountTokenIdentifier,
      amountDue: args.amountDue,
      canceledAt: null,
      classSlug: args.classSlug,
      currency: args.currency,
      email: args.email,
      emailNormalized,
      firstName: args.firstName,
      lastName: args.lastName,
      notes: args.notes,
      paymentStatus: "unpaid",
      phone: args.phone,
      registrationStatus: "pending",
      seats: args.seats,
      source: args.source,
    });

    return {
      errorCode: null,
      message: null,
      ok: true as const,
      registrationId,
      remainingSeats: Math.max(remainingSeats - args.seats, 0),
    };
  },
});

export const isInquiryRateLimited = query({
  args: {
    ipHash: v.union(v.string(), v.null()),
    maxSubmissions: v.optional(v.number()),
    tableName: v.union(
      v.literal("contactInquiries"),
      v.literal("groupTrainingInquiries"),
    ),
    windowMs: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (!args.ipHash) {
      return false;
    }

    const maxSubmissions = args.maxSubmissions ?? 5;
    const windowMs = args.windowMs ?? 10 * 60_000;
    const cutoff = Date.now() - windowMs;

    const rows =
      args.tableName === "contactInquiries"
        ? await ctx.db
            .query("contactInquiries")
            .withIndex("by_ipHash", (q) => q.eq("ipHash", args.ipHash))
            .order("desc")
            .take(maxSubmissions)
        : await ctx.db
            .query("groupTrainingInquiries")
            .withIndex("by_ipHash", (q) => q.eq("ipHash", args.ipHash))
            .order("desc")
            .take(maxSubmissions);

    const recentCount = rows.reduce(
      (count, row) => count + (row._creationTime >= cutoff ? 1 : 0),
      0,
    );

    return recentCount >= maxSubmissions;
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

export const createContactInquiry = mutation({
  args: {
    email: v.string(),
    fullName: v.string(),
    ipHash: v.union(v.string(), v.null()),
    message: v.string(),
    phone: v.union(v.string(), v.null()),
    trainingInterest: v.union(v.string(), v.null()),
    userAgent: v.union(v.string(), v.null()),
  },
  handler: async (ctx, args) => {
    const accountTokenIdentifier = await getAccountTokenIdentifier(ctx);

    return await ctx.db.insert("contactInquiries", {
      ...args,
      accountTokenIdentifier,
      emailNormalized: normalizeEmail(args.email),
      source: "website",
      status: "new",
    });
  },
});

export const createGroupTrainingInquiry = mutation({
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
  handler: async (ctx, args) => {
    const accountTokenIdentifier = await getAccountTokenIdentifier(ctx);

    return await ctx.db.insert("groupTrainingInquiries", {
      ...args,
      accountTokenIdentifier,
      emailNormalized: normalizeEmail(args.email),
      source: "website",
      status: "new",
    });
  },
});
