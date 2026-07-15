/// <reference types="vite/client" />

import { convexTest } from "convex-test";
import { beforeEach, describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const serviceSecret = "test-submission-secret-that-is-at-least-32-characters";

function identity(subject: string, email: string) {
  return {
    email,
    issuer: "https://auth.example.com",
    subject,
    tokenIdentifier: `https://auth.example.com|${subject}`,
  };
}

beforeEach(() => {
  process.env.CONVEX_SUBMISSION_SECRET = serviceSecret;
  delete process.env.SANITY_PROJECT_ID;
  delete process.env.SANITY_DATASET;
});

describe("authenticated submission security contracts", () => {
  test("one public account cannot read another account's registration", async () => {
    const base = convexTest(schema, modules);
    const ownerIdentity = identity("owner", "owner@example.com");
    const otherIdentity = identity("other", "other@example.com");
    const registrationId = await base.run(async (ctx) =>
      ctx.db.insert("registrations", {
        accountTokenIdentifier: ownerIdentity.tokenIdentifier,
        amountDue: 10_000,
        canceledAt: null,
        classSlug: "private-class",
        currency: "usd",
        email: ownerIdentity.email,
        emailNormalized: ownerIdentity.email,
        firstName: "Owner",
        lastName: "Student",
        notes: null,
        paymentStatus: "unpaid",
        phone: "916-555-0100",
        registrationStatus: "pending",
        seats: 1,
        source: "website",
      }),
    );
    const other = base.withIdentity(otherIdentity);

    await expect(
      other.query(api.account.getRegistration, { id: registrationId }),
    ).resolves.toBeNull();
    const page = await other.query(api.account.listRegistrations, {
      kind: "registration",
      paginationOpts: { cursor: null, numItems: 25 },
    });
    expect(page.page).toEqual([]);
  });

  test("derives registration ownership from authenticated context", async () => {
    const accountIdentity = identity("signed-in-user", "signed-in@example.com");
    const t = convexTest(schema, modules).withIdentity(accountIdentity);
    const response = await t.fetch("/api/submissions/registration", {
      body: JSON.stringify({
        classSlug: "cpr-aed-first-aid-may",
        email: accountIdentity.email,
        firstName: "Signed",
        idempotencyKey: "authenticated-identity-test",
        lastName: "In",
        notes: null,
        phone: "916-555-0100",
        seats: 1,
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
        .withIndex("by_idempotencyKey", (q) =>
          q.eq("idempotencyKey", "authenticated-identity-test"),
        )
        .unique(),
    );
    expect(stored?.accountTokenIdentifier).toBe(accountIdentity.tokenIdentifier);
  });

  test("rejects a supplied account identifier instead of trusting it", async () => {
    const accountIdentity = identity("signed-in-user", "signed-in@example.com");
    const t = convexTest(schema, modules).withIdentity(accountIdentity);
    const response = await t.fetch("/api/submissions/registration", {
      body: JSON.stringify({
        accountTokenIdentifier: "https://auth.example.com|forged-user",
        classSlug: "cpr-aed-first-aid-may",
        email: accountIdentity.email,
        firstName: "Signed",
        idempotencyKey: "forged-identity-test",
        lastName: "In",
        notes: null,
        phone: "916-555-0100",
        seats: 1,
      }),
      headers: {
        "content-type": "application/json",
        "x-norcal-submission-secret": serviceSecret,
      },
      method: "POST",
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      message: "Submission contains protected or unexpected fields.",
    });
  });
});
