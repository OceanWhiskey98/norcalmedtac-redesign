/// <reference types="vite/client" />

import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { internal } from "./_generated/api";
import { resolveClassRegistrationPolicy } from "./classAuthority";
import schema from "./schema";
import {
  INQUIRY_RATE_LIMIT_MAX,
  INQUIRY_RATE_LIMIT_WINDOW_MS,
} from "./submissionValidation";

const modules = import.meta.glob("./**/*.ts");
const serviceSecret = "test-submission-secret-that-is-at-least-32-characters";
const ipHash = "a".repeat(64);

const registration = {
  email: "student@example.com",
  firstName: "Taylor",
  idempotencyKey: "registration-key-0001",
  lastName: "Student",
  notes: null,
  phone: "916-555-0100",
  seats: 1,
};

const openPolicy = {
  capacity: 2,
  slug: "test-open-class",
  status: "open" as const,
  unitPriceCents: 12_500,
};

const contactInquiry = {
  email: "person@example.com",
  fullName: "Test Person",
  ipHash,
  message: "I would like more information about training.",
  phone: null,
  trainingInterest: "Medical training",
  userAgent: "test-agent",
};

const groupInquiry = {
  email: "group@example.com",
  fullName: "Group Contact",
  groupSize: 12,
  ipHash,
  location: "Sacramento",
  message: "We would like to arrange a private training session.",
  organization: "Example Team",
  phone: null,
  preferredDateRange: "Fall",
  trainingType: "First aid",
  userAgent: "test-agent",
};

beforeEach(() => {
  process.env.CONVEX_SUBMISSION_SECRET = serviceSecret;
  delete process.env.SANITY_PROJECT_ID;
  delete process.env.SANITY_DATASET;
  delete process.env.SANITY_API_VERSION;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete process.env.CONVEX_SUBMISSION_SECRET;
});

describe("class authority outages", () => {
  test("fails closed when the configured CMS provider is unavailable", async () => {
    process.env.SANITY_PROJECT_ID = "test-project";
    process.env.SANITY_DATASET = "preview";
    const fetchMock = vi.fn().mockRejectedValue(new Error("provider unavailable"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      resolveClassRegistrationPolicy("test-open-class"),
    ).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("registration boundary", () => {
  test("fails closed when legacy active rows exceed the documented initialization ceiling", async () => {
    const t = convexTest(schema, modules);
    const classSlug = "legacy-over-ceiling-class";

    for (let batch = 0; batch < 9; batch += 1) {
      const batchSize = batch === 8 ? 1 : 250;
      await t.run(async (ctx) => {
        for (let index = 0; index < batchSize; index += 1) {
          await ctx.db.insert("registrations", {
            amountDue: 1000,
            canceledAt: null,
            classSlug,
            currency: "usd",
            email: `legacy-${batch}-${index}@example.com`,
            emailNormalized: `legacy-${batch}-${index}@example.com`,
            firstName: "Legacy",
            lastName: "Student",
            notes: null,
            paymentStatus: "unpaid",
            phone: "916-555-0100",
            registrationStatus: "pending",
            seats: 1,
            source: "website",
          });
        }
      });
    }

    const result = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: { ...openPolicy, capacity: 10_000, slug: classSlug },
        idempotencyKey: "legacy-over-ceiling-request",
      },
    );

    expect(result).toMatchObject({
      errorCode: "capacity_unavailable",
      ok: false,
    });
  }, 20_000);

  test("resolves class status, capacity, and price inside the HTTP boundary", async () => {
    const t = convexTest(schema, modules);
    const response = await t.fetch("/api/submissions/registration", {
      body: JSON.stringify({
        ...registration,
        classSlug: "cpr-aed-first-aid-may",
      }),
      headers: {
        "content-type": "application/json",
        "x-norcal-submission-secret": serviceSecret,
      },
      method: "POST",
    });

    expect(response.status).toBe(201);
    const stored = await t.run(async (ctx) =>
      ctx.db
        .query("registrations")
        .withIndex("by_classSlug", (q) =>
          q.eq("classSlug", "cpr-aed-first-aid-may"),
        )
        .unique(),
    );
    expect(stored).toMatchObject({
      amountDue: 12_500,
      paymentStatus: "unpaid",
      registrationStatus: "pending",
      source: "website",
    });
  });

  test("uses authoritative fallback waitlist and full statuses", async () => {
    const waitlist = convexTest(schema, modules);
    const waitlistResponse = await waitlist.fetch(
      "/api/submissions/registration",
      {
        body: JSON.stringify({
          ...registration,
          classSlug: "concealed-carry-preparation-june",
        }),
        headers: {
          "content-type": "application/json",
          "x-norcal-submission-secret": serviceSecret,
        },
        method: "POST",
      },
    );
    const full = convexTest(schema, modules);
    const fullResponse = await full.fetch("/api/submissions/registration", {
      body: JSON.stringify({
        ...registration,
        classSlug: "defensive-handgun-skills-june",
      }),
      headers: {
        "content-type": "application/json",
        "x-norcal-submission-secret": serviceSecret,
      },
      method: "POST",
    });

    expect(waitlistResponse.status).toBe(201);
    expect(await waitlistResponse.json()).toMatchObject({
      registrationStatus: "waitlist_requested",
    });
    expect(fullResponse.status).toBe(409);
  });

  test("creates valid open and limited registrations as pending", async () => {
    const t = convexTest(schema, modules);

    const open = await t.mutation(internal.submissions.createRegistrationRequest, {
      ...registration,
      classPolicy: openPolicy,
    });
    const limited = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        idempotencyKey: "registration-key-limited",
        classPolicy: {
          ...openPolicy,
          slug: "test-limited-class",
          status: "limited",
        },
      },
    );

    expect(open).toMatchObject({ ok: true, registrationStatus: "pending" });
    expect(limited).toMatchObject({ ok: true, registrationStatus: "pending" });
  });

  test("creates valid waitlist requests with the authoritative status", async () => {
    const t = convexTest(schema, modules);
    const result = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: { ...openPolicy, status: "waitlist" },
      },
    );

    expect(result).toMatchObject({
      ok: true,
      registrationStatus: "waitlist_requested",
    });
  });

  test.each(["full", "closed"] as const)(
    "rejects %s classes",
    async (status) => {
      const t = convexTest(schema, modules);
      const result = await t.mutation(
        internal.submissions.createRegistrationRequest,
        {
          ...registration,
          classPolicy: { ...openPolicy, status },
        },
      );

      expect(result).toMatchObject({ errorCode: "class_unavailable", ok: false });
    },
  );

  test("rejects nonexistent classes through the authenticated HTTP boundary", async () => {
    const t = convexTest(schema, modules);
    const response = await t.fetch("/api/submissions/registration", {
      body: JSON.stringify({ ...registration, classSlug: "does-not-exist" }),
      headers: {
        "content-type": "application/json",
        "x-norcal-submission-secret": serviceSecret,
      },
      method: "POST",
    });

    expect(response.status).toBe(404);
  });

  test.each([
    ["classCapacity", 9999],
    ["amountDue", 1],
    ["isWaitlistRequest", true],
    ["paymentStatus", "paid"],
  ])("rejects protected caller field %s", async (field, value) => {
    const t = convexTest(schema, modules);
    const response = await t.fetch("/api/submissions/registration", {
      body: JSON.stringify({
        ...registration,
        classSlug: "cpr-aed-first-aid-may",
        [field]: value,
      }),
      headers: {
        "content-type": "application/json",
        "x-norcal-submission-secret": serviceSecret,
      },
      method: "POST",
    });

    expect(response.status).toBe(400);
  });

  test("rejects negative authoritative prices and oversized fields", async () => {
    const t = convexTest(schema, modules);
    const negativeAmount = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: { ...openPolicy, unitPriceCents: -1 },
      },
    );
    const oversized = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: openPolicy,
        firstName: "x".repeat(101),
      },
    );

    expect(negativeAmount).toMatchObject({ errorCode: "invalid_input", ok: false });
    expect(oversized).toMatchObject({ errorCode: "invalid_input", ok: false });
  });

  test("allows only one concurrent request for the final seat", async () => {
    const t = convexTest(schema, modules);
    const finalSeatPolicy = { ...openPolicy, capacity: 1 };

    const results = await Promise.all([
      t.mutation(internal.submissions.createRegistrationRequest, {
        ...registration,
        idempotencyKey: "final-seat-request-a",
        classPolicy: finalSeatPolicy,
      }),
      t.mutation(internal.submissions.createRegistrationRequest, {
        ...registration,
        idempotencyKey: "final-seat-request-b",
        classPolicy: finalSeatPolicy,
      }),
    ]);

    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(
      results.filter(
        (result) => !result.ok && result.errorCode === "insufficient_seats",
      ),
    ).toHaveLength(1);
  });

  test("canceled registrations no longer consume capacity", async () => {
    const t = convexTest(schema, modules);
    const first = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: { ...openPolicy, capacity: 1 },
      },
    );
    expect(first.ok).toBe(true);

    await t.run(async (ctx) => {
      const row = await ctx.db
        .query("registrations")
        .withIndex("by_classSlug", (q) => q.eq("classSlug", openPolicy.slug))
        .unique();
      if (!row) throw new Error("Expected registration.");
      await ctx.db.patch(row._id, {
        canceledAt: Date.now(),
        registrationStatus: "canceled",
      });
      const counter = await ctx.db
        .query("classSeatUsage")
        .withIndex("by_classSlug", (q) => q.eq("classSlug", openPolicy.slug))
        .unique();
      if (!counter) throw new Error("Expected class seat counter.");
      await ctx.db.patch(counter._id, { activeSeats: 0 });
    });

    const replacement = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        idempotencyKey: "replacement-request-key",
        classPolicy: { ...openPolicy, capacity: 1 },
      },
    );
    expect(replacement.ok).toBe(true);
  });

  test("rejects direct HTTP bypass attempts without the service secret", async () => {
    const t = convexTest(schema, modules);
    const response = await t.fetch("/api/submissions/registration", {
      body: JSON.stringify({
        ...registration,
        classSlug: "cpr-aed-first-aid-may",
      }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    expect(response.status).toBe(401);
  });

  test("replays the same request key without creating a duplicate", async () => {
    const t = convexTest(schema, modules);
    const first = await t.mutation(
      internal.submissions.createRegistrationRequest,
      { ...registration, classPolicy: openPolicy },
    );
    const replay = await t.mutation(
      internal.submissions.createRegistrationRequest,
      { ...registration, classPolicy: openPolicy },
    );
    const rows = await t.run(async (ctx) =>
      ctx.db
        .query("registrations")
        .withIndex("by_idempotencyKey", (q) =>
          q.eq("idempotencyKey", registration.idempotencyKey),
        )
        .collect(),
    );

    expect(first.ok).toBe(true);
    expect(replay).toMatchObject({
      idempotentReplay: true,
      ok: true,
      registrationId: first.registrationId,
    });
    expect(rows).toHaveLength(1);
  });

  test("browser HTTP retry returns the original registration", async () => {
    const t = convexTest(schema, modules);
    const body = JSON.stringify({
      ...registration,
      classSlug: "cpr-aed-first-aid-may",
      idempotencyKey: "browser-http-retry-key",
    });
    const request = () =>
      t.fetch("/api/submissions/registration", {
        body,
        headers: {
          "content-type": "application/json",
          "x-norcal-submission-secret": serviceSecret,
        },
        method: "POST",
      });

    const first = await request();
    const replay = await request();
    const rows = await t.run(async (ctx) =>
      ctx.db
        .query("registrations")
        .withIndex("by_idempotencyKey", (q) =>
          q.eq("idempotencyKey", "browser-http-retry-key"),
        )
        .collect(),
    );

    expect(first.status).toBe(201);
    expect(replay.status).toBe(200);
    expect(await replay.json()).toMatchObject({ idempotentReplay: true });
    expect(rows).toHaveLength(1);
  });

  test("two concurrent tabs replaying one key create one row", async () => {
    const t = convexTest(schema, modules);
    const results = await Promise.all([
      t.mutation(internal.submissions.createRegistrationRequest, {
        ...registration,
        classPolicy: openPolicy,
        idempotencyKey: "shared-two-tab-request-key",
      }),
      t.mutation(internal.submissions.createRegistrationRequest, {
        ...registration,
        classPolicy: openPolicy,
        idempotencyKey: "shared-two-tab-request-key",
      }),
    ]);
    const rows = await t.run(async (ctx) =>
      ctx.db
        .query("registrations")
        .withIndex("by_idempotencyKey", (q) =>
          q.eq("idempotencyKey", "shared-two-tab-request-key"),
        )
        .collect(),
    );

    expect(results.every((result) => result.ok)).toBe(true);
    expect(results.some((result) => result.ok && result.idempotentReplay)).toBe(true);
    expect(rows).toHaveLength(1);
  });

  test("rejects reuse of a key for different request data", async () => {
    const t = convexTest(schema, modules);
    await t.mutation(internal.submissions.createRegistrationRequest, {
      ...registration,
      classPolicy: openPolicy,
    });
    const conflict = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: openPolicy,
        seats: 2,
      },
    );

    expect(conflict).toMatchObject({
      errorCode: "idempotency_conflict",
      ok: false,
    });
  });

  test("new keys allow legitimate later and different-class registrations", async () => {
    const t = convexTest(schema, modules);
    const first = await t.mutation(
      internal.submissions.createRegistrationRequest,
      { ...registration, classPolicy: openPolicy },
    );
    const later = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: openPolicy,
        idempotencyKey: "legitimate-later-request-key",
      },
    );
    const otherClass = await t.mutation(
      internal.submissions.createRegistrationRequest,
      {
        ...registration,
        classPolicy: { ...openPolicy, slug: "different-class" },
        idempotencyKey: "different-class-request-key",
      },
    );

    expect(first.ok).toBe(true);
    expect(later.ok).toBe(true);
    expect(otherClass.ok).toBe(true);
  });
});

describe("inquiry boundary", () => {
  test("accepts valid contact and group inquiries", async () => {
    const t = convexTest(schema, modules);
    const contact = await t.mutation(
      internal.submissions.createContactInquiryAtomic,
      contactInquiry,
    );
    const group = await t.mutation(
      internal.submissions.createGroupTrainingInquiryAtomic,
      groupInquiry,
    );

    expect(contact.ok).toBe(true);
    expect(group.ok).toBe(true);
  });

  test("rejects malformed email, excessive fields, and invalid group size", async () => {
    const t = convexTest(schema, modules);
    const malformedEmail = await t.mutation(
      internal.submissions.createContactInquiryAtomic,
      { ...contactInquiry, email: "invalid" },
    );
    const oversizedMessage = await t.mutation(
      internal.submissions.createContactInquiryAtomic,
      { ...contactInquiry, message: "x".repeat(3001) },
    );
    const invalidGroupSize = await t.mutation(
      internal.submissions.createGroupTrainingInquiryAtomic,
      { ...groupInquiry, groupSize: 5001 },
    );

    expect(malformedEmail.errorCode).toBe("invalid_input");
    expect(oversizedMessage.errorCode).toBe("invalid_input");
    expect(invalidGroupSize.errorCode).toBe("invalid_input");
  });

  test.each([
    ["status", "closed"],
    ["source", "staff"],
    ["ipHash", "b".repeat(64)],
  ])("rejects forged contact field %s", async (field, value) => {
    const t = convexTest(schema, modules);
    const response = await t.fetch("/api/submissions/contact", {
      body: JSON.stringify({
        email: contactInquiry.email,
        fullName: contactInquiry.fullName,
        message: contactInquiry.message,
        phone: null,
        trainingInterest: null,
        userAgent: null,
        [field]: value,
      }),
      headers: {
        "content-type": "application/json",
        "x-norcal-submission-secret": serviceSecret,
      },
      method: "POST",
    });

    expect(response.status).toBe(400);
  });

  test("enforces the rate limit atomically under parallel submissions", async () => {
    const t = convexTest(schema, modules);
    const results = await Promise.all(
      Array.from({ length: INQUIRY_RATE_LIMIT_MAX + 1 }, () =>
        t.mutation(
          internal.submissions.createContactInquiryAtomic,
          contactInquiry,
        ),
      ),
    );

    expect(results.filter((result) => result.ok)).toHaveLength(
      INQUIRY_RATE_LIMIT_MAX,
    );
    expect(results.filter((result) => result.errorCode === "rate_limited")).toHaveLength(1);
  });

  test("accepts a new inquiry after the rate window boundary", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-14T12:00:00Z"));
    const t = convexTest(schema, modules);

    for (let index = 0; index < INQUIRY_RATE_LIMIT_MAX; index += 1) {
      const result = await t.mutation(
        internal.submissions.createContactInquiryAtomic,
        contactInquiry,
      );
      expect(result.ok).toBe(true);
    }

    vi.advanceTimersByTime(INQUIRY_RATE_LIMIT_WINDOW_MS + 1);
    const result = await t.mutation(
      internal.submissions.createContactInquiryAtomic,
      contactInquiry,
    );
    expect(result.ok).toBe(true);
  });

  test("rejects direct inquiry HTTP bypass attempts", async () => {
    const t = convexTest(schema, modules);
    const response = await t.fetch("/api/submissions/contact", {
      body: JSON.stringify(contactInquiry),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    expect(response.status).toBe(401);
  });
});
