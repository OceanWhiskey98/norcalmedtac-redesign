import { ConvexError, v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import type { Doc } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";

type AccountIdentity = {
  emailNormalized: string;
  name: string | null;
  tokenIdentifier: string;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizeOptionalText(value: string | null | undefined): string | null {
  const normalized = value?.trim() ?? "";
  return normalized ? normalized : null;
}

async function getAccountIdentity(
  ctx: QueryCtx | MutationCtx,
): Promise<AccountIdentity> {
  const identity = await ctx.auth.getUserIdentity();
  const email = identity?.email ? normalizeEmail(identity.email) : null;

  if (!identity?.tokenIdentifier || !email) {
    throw new ConvexError("Sign in is required.");
  }

  return {
    emailNormalized: email,
    name: identity.name ?? null,
    tokenIdentifier: identity.tokenIdentifier,
  };
}

async function getProfileByTokenIdentifier(
  ctx: QueryCtx | MutationCtx,
  tokenIdentifier: string,
) {
  return await ctx.db
    .query("userProfiles")
    .withIndex("by_authTokenIdentifier", (q) =>
      q.eq("authTokenIdentifier", tokenIdentifier),
    )
    .unique();
}

function dedupeById<T extends { _creationTime: number; _id: string }>(
  rows: T[],
): T[] {
  return Array.from(new Map(rows.map((row) => [row._id, row])).values()).sort(
    (a, b) => b._creationTime - a._creationTime,
  );
}

export const viewer = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    const emailNormalized = identity?.email ? normalizeEmail(identity.email) : null;

    return {
      displayName: identity?.name ?? null,
      email: emailNormalized,
      isAuthenticated: Boolean(identity),
    };
  },
});

export const getOrCreateProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const accountIdentity = await getAccountIdentity(ctx);
    const existing = await getProfileByTokenIdentifier(
      ctx,
      accountIdentity.tokenIdentifier,
    );
    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        displayName: existing.displayName ?? accountIdentity.name,
        emailNormalized: accountIdentity.emailNormalized,
        updatedAt: now,
      });

      return await ctx.db.get(existing._id);
    }

    const profileId = await ctx.db.insert("userProfiles", {
      authTokenIdentifier: accountIdentity.tokenIdentifier,
      createdAt: now,
      displayName: accountIdentity.name,
      emailNormalized: accountIdentity.emailNormalized,
      emergencyContactName: null,
      emergencyContactPhone: null,
      firstName: null,
      lastName: null,
      notes: null,
      phone: null,
      trainingInterests: null,
      updatedAt: now,
    });

    return await ctx.db.get(profileId);
  },
});

export const getProfile = query({
  args: {},
  handler: async (ctx) => {
    const accountIdentity = await getAccountIdentity(ctx);
    return await getProfileByTokenIdentifier(
      ctx,
      accountIdentity.tokenIdentifier,
    );
  },
});

export const updateProfile = mutation({
  args: {
    emergencyContactName: v.union(v.string(), v.null()),
    emergencyContactPhone: v.union(v.string(), v.null()),
    firstName: v.union(v.string(), v.null()),
    lastName: v.union(v.string(), v.null()),
    notes: v.union(v.string(), v.null()),
    phone: v.union(v.string(), v.null()),
    trainingInterests: v.union(v.string(), v.null()),
  },
  handler: async (ctx, args) => {
    const accountIdentity = await getAccountIdentity(ctx);
    const existing = await getProfileByTokenIdentifier(
      ctx,
      accountIdentity.tokenIdentifier,
    );
    const now = Date.now();
    const patch = {
      displayName: accountIdentity.name,
      emailNormalized: accountIdentity.emailNormalized,
      emergencyContactName: normalizeOptionalText(args.emergencyContactName),
      emergencyContactPhone: normalizeOptionalText(args.emergencyContactPhone),
      firstName: normalizeOptionalText(args.firstName),
      lastName: normalizeOptionalText(args.lastName),
      notes: normalizeOptionalText(args.notes),
      phone: normalizeOptionalText(args.phone),
      trainingInterests: normalizeOptionalText(args.trainingInterests),
      updatedAt: now,
    };

    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return await ctx.db.get(existing._id);
    }

    const profileId = await ctx.db.insert("userProfiles", {
      authTokenIdentifier: accountIdentity.tokenIdentifier,
      createdAt: now,
      ...patch,
    });

    return await ctx.db.get(profileId);
  },
});

export const linkMatchingEmailRecords = mutation({
  args: {
    contactCursor: v.union(v.string(), v.null()),
    groupCursor: v.union(v.string(), v.null()),
    registrationCursor: v.union(v.string(), v.null()),
  },
  handler: async (ctx, args) => {
    const accountIdentity = await getAccountIdentity(ctx);
    let updated = 0;

    const registrations = await ctx.db
      .query("registrations")
      .withIndex("by_email", (q) => q.eq("email", accountIdentity.emailNormalized))
      .paginate({ cursor: args.registrationCursor, numItems: 100 });
    for (const row of registrations.page) {
      if (
        row.accountTokenIdentifier !== accountIdentity.tokenIdentifier ||
        row.emailNormalized !== accountIdentity.emailNormalized
      ) {
        await ctx.db.patch(row._id, {
          accountTokenIdentifier: accountIdentity.tokenIdentifier,
          emailNormalized: accountIdentity.emailNormalized,
        });
        updated += 1;
      }
    }

    const contactInquiries = await ctx.db
      .query("contactInquiries")
      .withIndex("by_email", (q) => q.eq("email", accountIdentity.emailNormalized))
      .paginate({ cursor: args.contactCursor, numItems: 100 });
    for (const row of contactInquiries.page) {
      if (
        row.accountTokenIdentifier !== accountIdentity.tokenIdentifier ||
        row.emailNormalized !== accountIdentity.emailNormalized
      ) {
        await ctx.db.patch(row._id, {
          accountTokenIdentifier: accountIdentity.tokenIdentifier,
          emailNormalized: accountIdentity.emailNormalized,
        });
        updated += 1;
      }
    }

    const groupTrainingInquiries = await ctx.db
      .query("groupTrainingInquiries")
      .withIndex("by_email", (q) => q.eq("email", accountIdentity.emailNormalized))
      .paginate({ cursor: args.groupCursor, numItems: 100 });
    for (const row of groupTrainingInquiries.page) {
      if (
        row.accountTokenIdentifier !== accountIdentity.tokenIdentifier ||
        row.emailNormalized !== accountIdentity.emailNormalized
      ) {
        await ctx.db.patch(row._id, {
          accountTokenIdentifier: accountIdentity.tokenIdentifier,
          emailNormalized: accountIdentity.emailNormalized,
        });
        updated += 1;
      }
    }

    return {
      cursors: {
        contact: contactInquiries.continueCursor,
        group: groupTrainingInquiries.continueCursor,
        registration: registrations.continueCursor,
      },
      isDone:
        registrations.isDone &&
        contactInquiries.isDone &&
        groupTrainingInquiries.isDone,
      updated,
    };
  },
});

async function getAccountRegistrations(ctx: QueryCtx) {
  const accountIdentity = await getAccountIdentity(ctx);
  const byAccount = await ctx.db
    .query("registrations")
    .withIndex("by_accountTokenIdentifier", (q) =>
      q.eq("accountTokenIdentifier", accountIdentity.tokenIdentifier),
    )
    .order("desc")
    .take(101);
  const byEmail = await ctx.db
    .query("registrations")
    .withIndex("by_emailNormalized", (q) =>
      q.eq("emailNormalized", accountIdentity.emailNormalized),
    )
    .order("desc")
    .take(101);

  return dedupeById([...byAccount, ...byEmail]);
}

async function getAccountContactInquiries(ctx: QueryCtx) {
  const accountIdentity = await getAccountIdentity(ctx);
  const byAccount = await ctx.db
    .query("contactInquiries")
    .withIndex("by_accountTokenIdentifier", (q) =>
      q.eq("accountTokenIdentifier", accountIdentity.tokenIdentifier),
    )
    .order("desc")
    .take(101);
  const byEmail = await ctx.db
    .query("contactInquiries")
    .withIndex("by_emailNormalized", (q) =>
      q.eq("emailNormalized", accountIdentity.emailNormalized),
    )
    .order("desc")
    .take(101);

  return dedupeById([...byAccount, ...byEmail]);
}

async function getAccountGroupTrainingInquiries(ctx: QueryCtx) {
  const accountIdentity = await getAccountIdentity(ctx);
  const byAccount = await ctx.db
    .query("groupTrainingInquiries")
    .withIndex("by_accountTokenIdentifier", (q) =>
      q.eq("accountTokenIdentifier", accountIdentity.tokenIdentifier),
    )
    .order("desc")
    .take(101);
  const byEmail = await ctx.db
    .query("groupTrainingInquiries")
    .withIndex("by_emailNormalized", (q) =>
      q.eq("emailNormalized", accountIdentity.emailNormalized),
    )
    .order("desc")
    .take(101);

  return dedupeById([...byAccount, ...byEmail]);
}

export const dashboard = query({
  args: {},
  handler: async (ctx) => {
    const [registrations, contactInquiries, groupTrainingInquiries] =
      await Promise.all([
        getAccountRegistrations(ctx),
        getAccountContactInquiries(ctx),
        getAccountGroupTrainingInquiries(ctx),
      ]);

    return {
      contactInquiries: contactInquiries.slice(0, 5),
      groupTrainingInquiries: groupTrainingInquiries.slice(0, 5),
      registrations: registrations.slice(0, 5),
      partialTotals: {
        confirmedRegistrations: registrations.length > 100,
        contactInquiries: contactInquiries.length > 100,
        groupTrainingInquiries: groupTrainingInquiries.length > 100,
        registrations: registrations.length > 100,
        waitlistRequests: registrations.length > 100,
      },
      totals: {
        confirmedRegistrations: Math.min(registrations.filter(
          (row) => row.registrationStatus === "confirmed",
        ).length, 100),
        contactInquiries: Math.min(contactInquiries.length, 100),
        groupTrainingInquiries: Math.min(groupTrainingInquiries.length, 100),
        registrations: Math.min(registrations.filter(
          (row) => row.registrationStatus !== "waitlist_requested",
        ).length, 100),
        waitlistRequests: Math.min(registrations.filter(
          (row) => row.registrationStatus === "waitlist_requested",
        ).length, 100),
      },
    };
  },
});

export const listRegistrations = query({
  args: {
    kind: v.union(v.literal("registration"), v.literal("waitlist")),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const accountIdentity = await getAccountIdentity(ctx);
    const page = await ctx.db
      .query("registrations")
      .withIndex("by_accountTokenIdentifier", (q) =>
        q.eq("accountTokenIdentifier", accountIdentity.tokenIdentifier),
      )
      .order("desc")
      .paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.filter((row) =>
        args.kind === "waitlist"
          ? row.registrationStatus === "waitlist_requested"
          : row.registrationStatus !== "waitlist_requested",
      ),
    };
  },
});

export const getRegistration = query({
  args: { id: v.id("registrations") },
  handler: async (ctx, args) => {
    const accountIdentity = await getAccountIdentity(ctx);
    const registration = await ctx.db.get(args.id);

    if (!registration) {
      return null;
    }

    const belongsToAccount =
      registration.accountTokenIdentifier === accountIdentity.tokenIdentifier ||
      registration.emailNormalized === accountIdentity.emailNormalized ||
      registration.email === accountIdentity.emailNormalized;

    return belongsToAccount ? registration : null;
  },
});

export const listContactInquiries = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const accountIdentity = await getAccountIdentity(ctx);
    return await ctx.db
      .query("contactInquiries")
      .withIndex("by_accountTokenIdentifier", (q) =>
        q.eq("accountTokenIdentifier", accountIdentity.tokenIdentifier),
      )
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const listGroupTrainingInquiries = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const accountIdentity = await getAccountIdentity(ctx);
    return await ctx.db
      .query("groupTrainingInquiries")
      .withIndex("by_accountTokenIdentifier", (q) =>
        q.eq("accountTokenIdentifier", accountIdentity.tokenIdentifier),
      )
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export type AccountRegistration = Doc<"registrations">;
export type AccountContactInquiry = Doc<"contactInquiries">;
export type AccountGroupTrainingInquiry = Doc<"groupTrainingInquiries">;
