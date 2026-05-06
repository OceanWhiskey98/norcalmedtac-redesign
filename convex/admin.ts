import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { getAllowedAdminEmails } from "./adminAllowlist";

const registrationStatusValidator = v.union(
  v.literal("pending"),
  v.literal("confirmed"),
  v.literal("waitlist_requested"),
  v.literal("canceled"),
);

const inquiryStatusValidator = v.union(
  v.literal("new"),
  v.literal("in_review"),
  v.literal("responded"),
  v.literal("closed"),
);

async function getAdminEmail(ctx: QueryCtx | MutationCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  const email = identity?.email?.trim().toLowerCase();

  if (!email) {
    throw new ConvexError("Not authenticated.");
  }

  if (!getAllowedAdminEmails().has(email)) {
    throw new ConvexError("Unauthorized.");
  }

  return email;
}

function matchesSearch(row: {
  classSlug?: string;
  email: string;
  firstName?: string;
  fullName?: string;
  lastName?: string;
  organization?: string | null;
}): (search: string | undefined) => boolean {
  return (search) => {
    if (!search) {
      return true;
    }

    const normalized = search.trim().toLowerCase();
    if (!normalized) {
      return true;
    }

    return [
      row.classSlug,
      row.email,
      row.firstName,
      row.fullName,
      row.lastName,
      row.organization ?? undefined,
    ]
      .filter(Boolean)
      .some((value) => value?.toLowerCase().includes(normalized));
  };
}

export const viewer = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    const email = identity?.email?.trim().toLowerCase() ?? null;

    return {
      email,
      isAuthenticated: Boolean(identity),
      isAdmin: Boolean(email && getAllowedAdminEmails().has(email)),
    };
  },
});

export const dashboard = query({
  args: {},
  handler: async (ctx) => {
    await getAdminEmail(ctx);

    const [
      pendingRegistrations,
      confirmedRegistrations,
      waitlistRequests,
      newContactInquiries,
      newGroupTrainingInquiries,
      recentRegistrations,
      recentContactInquiries,
      recentGroupTrainingInquiries,
    ] = await Promise.all([
      ctx.db
        .query("registrations")
        .withIndex("by_registrationStatus", (q) =>
          q.eq("registrationStatus", "pending"),
        )
        .take(1000),
      ctx.db
        .query("registrations")
        .withIndex("by_registrationStatus", (q) =>
          q.eq("registrationStatus", "confirmed"),
        )
        .take(1000),
      ctx.db
        .query("registrations")
        .withIndex("by_registrationStatus", (q) =>
          q.eq("registrationStatus", "waitlist_requested"),
        )
        .take(1000),
      ctx.db
        .query("contactInquiries")
        .withIndex("by_status", (q) => q.eq("status", "new"))
        .take(1000),
      ctx.db
        .query("groupTrainingInquiries")
        .withIndex("by_status", (q) => q.eq("status", "new"))
        .take(1000),
      ctx.db.query("registrations").order("desc").take(5),
      ctx.db.query("contactInquiries").order("desc").take(5),
      ctx.db.query("groupTrainingInquiries").order("desc").take(5),
    ]);

    return {
      counts: {
        confirmedRegistrations: confirmedRegistrations.length,
        newContactInquiries: newContactInquiries.length,
        newGroupTrainingInquiries: newGroupTrainingInquiries.length,
        pendingRegistrations: pendingRegistrations.length,
        waitlistRequests: waitlistRequests.length,
      },
      recentContactInquiries,
      recentGroupTrainingInquiries,
      recentRegistrations,
    };
  },
});

export const listRegistrations = query({
  args: {
    classSlug: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
    search: v.optional(v.string()),
    status: v.optional(registrationStatusValidator),
  },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);

    const page = args.status
      ? await ctx.db
          .query("registrations")
          .withIndex("by_registrationStatus", (q) =>
            q.eq("registrationStatus", args.status!),
          )
          .order("desc")
          .paginate(args.paginationOpts)
      : args.classSlug
        ? await ctx.db
            .query("registrations")
            .withIndex("by_classSlug", (q) => q.eq("classSlug", args.classSlug!))
            .order("desc")
            .paginate(args.paginationOpts)
        : await ctx.db
            .query("registrations")
            .order("desc")
            .paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.filter((row) => {
        const classMatches = args.classSlug
          ? row.classSlug.toLowerCase().includes(args.classSlug.toLowerCase())
          : true;
        return classMatches && matchesSearch(row)(args.search);
      }),
    };
  },
});

export const getRegistration = query({
  args: { id: v.id("registrations") },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);
    return await ctx.db.get(args.id);
  },
});

async function getRosterByClassSlug(ctx: QueryCtx | MutationCtx, classSlug: string) {
  const [confirmed, waitlist] = await Promise.all([
    ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", classSlug).eq("registrationStatus", "confirmed"),
      )
      .order("asc")
      .take(2000),
    ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", classSlug).eq("registrationStatus", "waitlist_requested"),
      )
      .order("asc")
      .take(2000),
  ]);

  const activeConfirmed = confirmed.filter((row) => !row.canceledAt);
  const activeWaitlist = waitlist.filter((row) => !row.canceledAt);

  return {
    confirmed: activeConfirmed,
    confirmedSeatCount: activeConfirmed.reduce((total, row) => total + row.seats, 0),
    waitlist: activeWaitlist,
    waitlistSeatCount: activeWaitlist.reduce((total, row) => total + row.seats, 0),
  };
}

export const getClassRoster = query({
  args: { classSlug: v.string() },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);
    return await getRosterByClassSlug(ctx, args.classSlug);
  },
});

export const promoteWaitlistRegistration = mutation({
  args: {
    classCapacity: v.number(),
    classSlug: v.string(),
    id: v.id("registrations"),
    overrideCapacity: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const adminEmail = await getAdminEmail(ctx);
    const registration = await ctx.db.get(args.id);

    if (!registration) {
      throw new ConvexError("Registration not found.");
    }

    if (registration.registrationStatus !== "waitlist_requested") {
      throw new ConvexError("Only active waitlist requests can be promoted.");
    }

    if (registration.classSlug !== args.classSlug) {
      throw new ConvexError("Registration does not belong to this class.");
    }

    if (
      !Number.isFinite(args.classCapacity) ||
      args.classCapacity < 0
    ) {
      throw new ConvexError("Class capacity is required to promote from waitlist.");
    }

    const roster = await getRosterByClassSlug(ctx, registration.classSlug);

    if (
      !args.overrideCapacity &&
      roster.confirmedSeatCount + registration.seats > args.classCapacity
    ) {
      throw new ConvexError(
        "Promoting this waitlist request would exceed capacity. Use the explicit over-capacity action if needed.",
      );
    }

    await ctx.db.patch(args.id, {
      canceledAt: null,
      registrationStatus: "confirmed",
      updatedAt: Date.now(),
      updatedByEmail: adminEmail,
    });

    return await getRosterByClassSlug(ctx, registration.classSlug);
  },
});

export const dropConfirmedRegistration = mutation({
  args: {
    classSlug: v.string(),
    id: v.id("registrations"),
  },
  handler: async (ctx, args) => {
    const adminEmail = await getAdminEmail(ctx);
    const registration = await ctx.db.get(args.id);

    if (!registration) {
      throw new ConvexError("Registration not found.");
    }

    if (registration.registrationStatus !== "confirmed") {
      throw new ConvexError("Only confirmed roster entries can be dropped.");
    }

    if (registration.classSlug !== args.classSlug) {
      throw new ConvexError("Registration does not belong to this class.");
    }

    await ctx.db.patch(args.id, {
      canceledAt: Date.now(),
      registrationStatus: "canceled",
      updatedAt: Date.now(),
      updatedByEmail: adminEmail,
    });

    return await getRosterByClassSlug(ctx, registration.classSlug);
  },
});

export const listRegistrationNotes = query({
  args: { registrationId: v.id("registrations") },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);

    return await ctx.db
      .query("registrationAdminNotes")
      .withIndex("by_registrationId", (q) =>
        q.eq("registrationId", args.registrationId),
      )
      .order("asc")
      .take(200);
  },
});

export const addRegistrationNote = mutation({
  args: {
    body: v.string(),
    registrationId: v.id("registrations"),
  },
  handler: async (ctx, args) => {
    const adminEmail = await getAdminEmail(ctx);
    const registration = await ctx.db.get(args.registrationId);

    if (!registration) {
      throw new ConvexError("Registration not found.");
    }

    const body = args.body.trim();

    if (!body) {
      throw new ConvexError("Internal note cannot be empty.");
    }

    return await ctx.db.insert("registrationAdminNotes", {
      body,
      createdByEmail: adminEmail,
      registrationId: args.registrationId,
    });
  },
});

export const updateRegistrationStatus = mutation({
  args: {
    classCapacity: v.optional(v.number()),
    id: v.id("registrations"),
    status: registrationStatusValidator,
  },
  handler: async (ctx, args) => {
    const adminEmail = await getAdminEmail(ctx);
    const registration = await ctx.db.get(args.id);

    if (!registration) {
      throw new ConvexError("Registration not found.");
    }

    if (args.status === "confirmed") {
      if (
        typeof args.classCapacity !== "number" ||
        !Number.isFinite(args.classCapacity) ||
        args.classCapacity < 0
      ) {
        throw new ConvexError("Class capacity is required to confirm.");
      }

      const pendingRows = await ctx.db
        .query("registrations")
        .withIndex("by_classSlug_and_registrationStatus", (q) =>
          q.eq("classSlug", registration.classSlug).eq("registrationStatus", "pending"),
        )
        .take(2000);
      const confirmedRows = await ctx.db
        .query("registrations")
        .withIndex("by_classSlug_and_registrationStatus", (q) =>
          q.eq("classSlug", registration.classSlug).eq("registrationStatus", "confirmed"),
        )
        .take(2000);

      const activeSeats = [...pendingRows, ...confirmedRows].reduce(
        (total, row) =>
          row._id === args.id || row.canceledAt ? total : total + row.seats,
        0,
      );

      if (activeSeats + registration.seats > args.classCapacity) {
        throw new ConvexError("Confirming this registration would exceed capacity.");
      }
    }

    await ctx.db.patch(args.id, {
      canceledAt: args.status === "canceled" ? Date.now() : null,
      registrationStatus: args.status,
      updatedAt: Date.now(),
      updatedByEmail: adminEmail,
    });

    return await ctx.db.get(args.id);
  },
});

export const listContactInquiries = query({
  args: {
    paginationOpts: paginationOptsValidator,
    search: v.optional(v.string()),
    status: v.optional(inquiryStatusValidator),
  },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);

    const page = args.status
      ? await ctx.db
          .query("contactInquiries")
          .withIndex("by_status", (q) => q.eq("status", args.status!))
          .order("desc")
          .paginate(args.paginationOpts)
      : await ctx.db
          .query("contactInquiries")
          .order("desc")
          .paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.filter((row) => matchesSearch(row)(args.search)),
    };
  },
});

export const listGroupTrainingInquiries = query({
  args: {
    paginationOpts: paginationOptsValidator,
    search: v.optional(v.string()),
    status: v.optional(inquiryStatusValidator),
  },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);

    const page = args.status
      ? await ctx.db
          .query("groupTrainingInquiries")
          .withIndex("by_status", (q) => q.eq("status", args.status!))
          .order("desc")
          .paginate(args.paginationOpts)
      : await ctx.db
          .query("groupTrainingInquiries")
          .order("desc")
          .paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.filter((row) => matchesSearch(row)(args.search)),
    };
  },
});

export const getContactInquiry = query({
  args: { id: v.id("contactInquiries") },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);
    return await ctx.db.get(args.id);
  },
});

export const getGroupTrainingInquiry = query({
  args: { id: v.id("groupTrainingInquiries") },
  handler: async (ctx, args) => {
    await getAdminEmail(ctx);
    return await ctx.db.get(args.id);
  },
});

export const updateContactInquiryStatus = mutation({
  args: {
    id: v.id("contactInquiries"),
    status: inquiryStatusValidator,
  },
  handler: async (ctx, args) => {
    const adminEmail = await getAdminEmail(ctx);
    await patchInquiryStatus(ctx, "contactInquiries", args.id, args.status, adminEmail);
    return await ctx.db.get(args.id);
  },
});

export const updateGroupTrainingInquiryStatus = mutation({
  args: {
    id: v.id("groupTrainingInquiries"),
    status: inquiryStatusValidator,
  },
  handler: async (ctx, args) => {
    const adminEmail = await getAdminEmail(ctx);
    await patchInquiryStatus(
      ctx,
      "groupTrainingInquiries",
      args.id,
      args.status,
      adminEmail,
    );
    return await ctx.db.get(args.id);
  },
});

async function patchInquiryStatus(
  ctx: MutationCtx,
  table: "contactInquiries",
  id: Id<"contactInquiries">,
  status: "new" | "in_review" | "responded" | "closed",
  adminEmail: string,
): Promise<void>;
async function patchInquiryStatus(
  ctx: MutationCtx,
  table: "groupTrainingInquiries",
  id: Id<"groupTrainingInquiries">,
  status: "new" | "in_review" | "responded" | "closed",
  adminEmail: string,
): Promise<void>;
async function patchInquiryStatus(
  ctx: MutationCtx,
  table: "contactInquiries" | "groupTrainingInquiries",
  id: Id<"contactInquiries"> | Id<"groupTrainingInquiries">,
  status: "new" | "in_review" | "responded" | "closed",
  adminEmail: string,
) {
  const inquiry = await ctx.db.get(id);

  if (!inquiry) {
    throw new ConvexError("Inquiry not found.");
  }

  await ctx.db.patch(id, {
    status,
    updatedAt: Date.now(),
    updatedByEmail: adminEmail,
  });
}
