import { describe, expect, test } from "vitest";
import { PUBLIC_FORM_LIMITS } from "../forms/public-form-limits";
import { readBoundedJsonObject } from "./bounded-json";

const allowedKeys = ["email"] as const;

describe("readBoundedJsonObject", () => {
  test("accepts a bounded JSON object with allowed keys", async () => {
    const result = await readBoundedJsonObject(
      new Request("https://example.test", {
        body: JSON.stringify({ email: "person@example.com" }),
        headers: { "content-type": "application/json" },
        method: "POST",
      }),
      allowedKeys,
    );

    expect(result).toEqual({
      body: { email: "person@example.com" },
      ok: true,
    });
  });

  test("rejects a non-JSON content type", async () => {
    const result = await readBoundedJsonObject(
      new Request("https://example.test", {
        body: "email=person@example.com",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        method: "POST",
      }),
      allowedKeys,
    );
    expect(result).toMatchObject({ ok: false, status: 415 });
  });

  test("rejects oversized and protected fields", async () => {
    const oversized = await readBoundedJsonObject(
      new Request("https://example.test", {
        body: "x".repeat(PUBLIC_FORM_LIMITS.bodyBytes + 1),
        headers: { "content-type": "application/json" },
        method: "POST",
      }),
      allowedKeys,
    );
    const protectedField = await readBoundedJsonObject(
      new Request("https://example.test", {
        body: JSON.stringify({ email: "person@example.com", status: "closed" }),
        headers: { "content-type": "application/json" },
        method: "POST",
      }),
      allowedKeys,
    );

    expect(oversized).toMatchObject({ ok: false, status: 413 });
    expect(protectedField).toMatchObject({ ok: false, status: 400 });
  });
});
