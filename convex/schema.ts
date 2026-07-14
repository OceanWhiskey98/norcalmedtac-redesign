import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,

  classSeatUsage: defineTable({
    activeSeats: v.number(),
    classSlug: v.string(),
    initializedAt: v.number(),
    updatedAt: v.number(),
  }).index("by_classSlug", ["classSlug"]),

  registrations: defineTable({
    accountTokenIdentifier: v.optional(v.string()),
    amountDue: v.number(),
    canceledAt: v.union(v.number(), v.null()),
    classSlug: v.string(),
    currency: v.literal("usd"),
    email: v.string(),
    emailNormalized: v.optional(v.string()),
    firstName: v.string(),
    idempotencyKey: v.optional(v.string()),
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
    remainingSeatsAfter: v.optional(v.union(v.number(), v.null())),
    updatedAt: v.optional(v.number()),
    updatedByEmail: v.optional(v.string()),
  })
    .index("by_accountTokenIdentifier", ["accountTokenIdentifier"])
    .index("by_classSlug_and_registrationStatus", [
      "classSlug",
      "registrationStatus",
    ])
    .index("by_classSlug", ["classSlug"])
    .index("by_email", ["email"])
    .index("by_emailNormalized", ["emailNormalized"])
    .index("by_idempotencyKey", ["idempotencyKey"])
    .index("by_registrationStatus", ["registrationStatus"]),

  registrationAdminNotes: defineTable({
    body: v.string(),
    createdByEmail: v.string(),
    registrationId: v.id("registrations"),
  }).index("by_registrationId", ["registrationId"]),

  contactInquiries: defineTable({
    accountTokenIdentifier: v.optional(v.string()),
    email: v.string(),
    emailNormalized: v.optional(v.string()),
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
    .index("by_accountTokenIdentifier", ["accountTokenIdentifier"])
    .index("by_email", ["email"])
    .index("by_emailNormalized", ["emailNormalized"])
    .index("by_ipHash", ["ipHash"])
    .index("by_status", ["status"]),

  groupTrainingInquiries: defineTable({
    accountTokenIdentifier: v.optional(v.string()),
    email: v.string(),
    emailNormalized: v.optional(v.string()),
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
    .index("by_accountTokenIdentifier", ["accountTokenIdentifier"])
    .index("by_email", ["email"])
    .index("by_emailNormalized", ["emailNormalized"])
    .index("by_ipHash", ["ipHash"])
    .index("by_status", ["status"]),

  userProfiles: defineTable({
    authTokenIdentifier: v.string(),
    createdAt: v.number(),
    displayName: v.union(v.string(), v.null()),
    emailNormalized: v.string(),
    emergencyContactName: v.optional(v.union(v.string(), v.null())),
    emergencyContactPhone: v.optional(v.union(v.string(), v.null())),
    firstName: v.union(v.string(), v.null()),
    lastName: v.union(v.string(), v.null()),
    notes: v.union(v.string(), v.null()),
    phone: v.union(v.string(), v.null()),
    trainingInterests: v.optional(v.union(v.string(), v.null())),
    updatedAt: v.number(),
  })
    .index("by_authTokenIdentifier", ["authTokenIdentifier"])
    .index("by_emailNormalized", ["emailNormalized"]),
});
