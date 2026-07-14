/// <reference types="vite/client" />

import { convexTest } from "convex-test";
import { beforeEach, describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const adminEmail = "admin@example.com";
const classSlug = "capacity-invariant-class";

type Status = "pending" | "confirmed" | "waitlist_requested" | "canceled";

beforeEach(() => {
  process.env.ADMIN_EMAIL_ALLOWLIST = adminEmail;
});

function adminTest() {
  return convexTest(schema, modules).withIdentity({
    email: adminEmail,
    issuer: "https://auth.example.com",
    subject: "admin-subject",
    tokenIdentifier: "https://auth.example.com|admin-subject",
  });
}

async function insertRegistration(
  t: ReturnType<typeof adminTest>,
  status: Status,
  seats = 1,
  slug = classSlug,
): Promise<Id<"registrations">> {
  return await t.run(async (ctx) =>
    ctx.db.insert("registrations", {
      amountDue: 10_000,
      canceledAt: status === "canceled" ? Date.now() : null,
      classSlug: slug,
      currency: "usd",
      email: `${status}-${Math.random()}@example.com`,
      emailNormalized: `${status}-${Math.random()}@example.com`,
      firstName: "Test",
      lastName: "Student",
      notes: null,
      paymentStatus: "unpaid",
      phone: "916-555-0100",
      registrationStatus: status,
      seats,
      source: "website",
    }),
  );
}

async function activeSeats(t: ReturnType<typeof adminTest>, slug = classSlug) {
  return await t.run(async (ctx) => {
    const counter = await ctx.db
      .query("classSeatUsage")
      .withIndex("by_classSlug", (q) => q.eq("classSlug", slug))
      .unique();
    return counter?.activeSeats ?? null;
  });
}

async function setCounter(t: ReturnType<typeof adminTest>, seats: number) {
  await t.run(async (ctx) => {
    await ctx.db.insert("classSeatUsage", {
      activeSeats: seats,
      classSlug,
      initializedAt: Date.now(),
      updatedAt: Date.now(),
    });
  });
}

describe("admin registration capacity transitions", () => {
  test("moves canceled to pending when capacity is available", async () => {
    const t = adminTest();
    const id = await insertRegistration(t, "canceled", 2);

    const row = await t.mutation(api.admin.updateRegistrationStatus, {
      classCapacity: 3,
      id,
      status: "pending",
    });

    expect(row).toMatchObject({ canceledAt: null, registrationStatus: "pending" });
    expect(await activeSeats(t)).toBe(2);
  });

  test.each(["canceled", "waitlist_requested"] as const)(
    "rejects %s to pending when the class is full",
    async (status) => {
      const t = adminTest();
      await setCounter(t, 2);
      const id = await insertRegistration(t, status);

      await expect(
        t.mutation(api.admin.updateRegistrationStatus, {
          classCapacity: 2,
          id,
          status: "pending",
        }),
      ).rejects.toThrow("would exceed capacity");
      expect(await activeSeats(t)).toBe(2);
    },
  );

  test("moves canceled to confirmed when capacity is available", async () => {
    const t = adminTest();
    const id = await insertRegistration(t, "canceled");

    await t.mutation(api.admin.updateRegistrationStatus, {
      classCapacity: 1,
      id,
      status: "confirmed",
    });

    expect(await activeSeats(t)).toBe(1);
  });

  test.each([
    ["pending", "confirmed"],
    ["confirmed", "pending"],
  ] as const)("moves %s to %s without consuming seats twice", async (from, to) => {
    const t = adminTest();
    await setCounter(t, 2);
    const id = await insertRegistration(t, from, 2);

    await t.mutation(api.admin.updateRegistrationStatus, { id, status: to });

    expect(await activeSeats(t)).toBe(2);
  });

  test.each(["pending", "confirmed"] as const)(
    "releases seats when %s is canceled",
    async (status) => {
      const t = adminTest();
      await setCounter(t, 3);
      const id = await insertRegistration(t, status, 2);

      await t.mutation(api.admin.updateRegistrationStatus, {
        id,
        status: "canceled",
      });

      expect(await activeSeats(t)).toBe(1);
    },
  );

  test("leaves the counter unchanged for a same-status update", async () => {
    const t = adminTest();
    await setCounter(t, 2);
    const id = await insertRegistration(t, "pending", 2);

    await t.mutation(api.admin.updateRegistrationStatus, {
      id,
      status: "pending",
    });

    expect(await activeSeats(t)).toBe(2);
  });

  test("keeps explicit over-capacity promotion separately authorized", async () => {
    const t = adminTest();
    await setCounter(t, 2);
    const id = await insertRegistration(t, "waitlist_requested");

    await expect(
      t.mutation(api.admin.promoteWaitlistRegistration, {
        classCapacity: 2,
        classSlug,
        id,
      }),
    ).rejects.toThrow("explicit over-capacity action");

    await t.mutation(api.admin.promoteWaitlistRegistration, {
      classCapacity: 2,
      classSlug,
      id,
      overrideCapacity: true,
    });
    expect(await activeSeats(t)).toBe(3);
  });

  test("rejects a non-admin status transition", async () => {
    const base = convexTest(schema, modules);
    const admin = base.withIdentity({
      email: adminEmail,
      issuer: "https://auth.example.com",
      subject: "admin-subject",
      tokenIdentifier: "https://auth.example.com|admin-subject",
    });
    const id = await insertRegistration(admin, "canceled");
    const nonAdmin = base.withIdentity({
      email: "student@example.com",
      issuer: "https://auth.example.com",
      subject: "student-subject",
      tokenIdentifier: "https://auth.example.com|student-subject",
    });

    await expect(
      nonAdmin.mutation(api.admin.updateRegistrationStatus, {
        classCapacity: 10,
        id,
        status: "pending",
      }),
    ).rejects.toThrow("Unauthorized");
  });

  test("rejects non-admin submission administration mutations", async () => {
    const base = convexTest(schema, modules);
    const ids = await base.run(async (ctx) => ({
      contact: await ctx.db.insert("contactInquiries", {
        email: "contact@example.com",
        emailNormalized: "contact@example.com",
        fullName: "Contact Person",
        ipHash: null,
        message: "Question",
        phone: null,
        source: "website",
        status: "new",
        trainingInterest: null,
        userAgent: null,
      }),
      group: await ctx.db.insert("groupTrainingInquiries", {
        email: "group@example.com",
        emailNormalized: "group@example.com",
        fullName: "Group Person",
        groupSize: 10,
        ipHash: null,
        location: null,
        message: "Group question",
        organization: null,
        phone: null,
        preferredDateRange: null,
        source: "website",
        status: "new",
        trainingType: null,
        userAgent: null,
      }),
    }));
    const nonAdmin = base.withIdentity({
      email: "student@example.com",
      issuer: "https://auth.example.com",
      subject: "student-subject",
      tokenIdentifier: "https://auth.example.com|student-subject",
    });

    await expect(
      nonAdmin.mutation(api.admin.updateContactInquiryStatus, {
        id: ids.contact,
        status: "in_review",
      }),
    ).rejects.toThrow("Unauthorized");
    await expect(
      nonAdmin.mutation(api.admin.updateGroupTrainingInquiryStatus, {
        id: ids.group,
        status: "in_review",
      }),
    ).rejects.toThrow("Unauthorized");
  });

  test("initializes a missing legacy counter from active rows before transition", async () => {
    const t = adminTest();
    await insertRegistration(t, "pending", 2);
    await insertRegistration(t, "confirmed", 1);
    const id = await insertRegistration(t, "canceled", 2);

    await t.mutation(api.admin.updateRegistrationStatus, {
      classCapacity: 5,
      id,
      status: "pending",
    });

    expect(await activeSeats(t)).toBe(5);
  });
});
