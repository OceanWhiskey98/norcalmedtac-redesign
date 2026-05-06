import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const backfillOperationalEmailNormalized = internalMutation({
  args: {
    batchSize: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const batchSize = Math.min(Math.max(args.batchSize ?? 100, 1), 500);
    let updated = 0;

    const registrations = await ctx.db
      .query("registrations")
      .withIndex("by_emailNormalized", (q) => q.eq("emailNormalized", undefined))
      .take(batchSize);
    for (const row of registrations) {
      await ctx.db.patch(row._id, { emailNormalized: normalizeEmail(row.email) });
      updated += 1;
    }

    const contactInquiries = await ctx.db
      .query("contactInquiries")
      .withIndex("by_emailNormalized", (q) => q.eq("emailNormalized", undefined))
      .take(batchSize);
    for (const row of contactInquiries) {
      await ctx.db.patch(row._id, { emailNormalized: normalizeEmail(row.email) });
      updated += 1;
    }

    const groupTrainingInquiries = await ctx.db
      .query("groupTrainingInquiries")
      .withIndex("by_emailNormalized", (q) => q.eq("emailNormalized", undefined))
      .take(batchSize);
    for (const row of groupTrainingInquiries) {
      await ctx.db.patch(row._id, { emailNormalized: normalizeEmail(row.email) });
      updated += 1;
    }

    return { updated };
  },
});
