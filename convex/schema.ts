import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,

  registrations: defineTable({
    amountDue: v.number(),
    canceledAt: v.union(v.number(), v.null()),
    classSlug: v.string(),
    currency: v.literal("usd"),
    email: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    notes: v.union(v.string(), v.null()),
    paymentStatus: v.literal("unpaid"),
    phone: v.string(),
    registrationStatus: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("waitlist_requested"),
      v.literal("canceled"),
    ),
    seats: v.number(),
    source: v.literal("website"),
    updatedAt: v.optional(v.number()),
    updatedByEmail: v.optional(v.string()),
  })
    .index("by_classSlug_and_registrationStatus", [
      "classSlug",
      "registrationStatus",
    ])
    .index("by_classSlug", ["classSlug"])
    .index("by_registrationStatus", ["registrationStatus"]),

  contactInquiries: defineTable({
    email: v.string(),
    fullName: v.string(),
    ipHash: v.union(v.string(), v.null()),
    message: v.string(),
    phone: v.union(v.string(), v.null()),
    source: v.literal("website"),
    status: v.union(
      v.literal("new"),
      v.literal("in_review"),
      v.literal("responded"),
      v.literal("closed"),
    ),
    trainingInterest: v.union(v.string(), v.null()),
    updatedAt: v.optional(v.number()),
    updatedByEmail: v.optional(v.string()),
    userAgent: v.union(v.string(), v.null()),
  })
    .index("by_ipHash", ["ipHash"])
    .index("by_status", ["status"]),

  groupTrainingInquiries: defineTable({
    email: v.string(),
    fullName: v.string(),
    groupSize: v.union(v.number(), v.null()),
    ipHash: v.union(v.string(), v.null()),
    location: v.union(v.string(), v.null()),
    message: v.string(),
    organization: v.union(v.string(), v.null()),
    phone: v.union(v.string(), v.null()),
    preferredDateRange: v.union(v.string(), v.null()),
    source: v.literal("website"),
    status: v.union(
      v.literal("new"),
      v.literal("in_review"),
      v.literal("responded"),
      v.literal("closed"),
    ),
    trainingType: v.union(v.string(), v.null()),
    updatedAt: v.optional(v.number()),
    updatedByEmail: v.optional(v.string()),
    userAgent: v.union(v.string(), v.null()),
  })
    .index("by_ipHash", ["ipHash"])
    .index("by_status", ["status"]),
});
