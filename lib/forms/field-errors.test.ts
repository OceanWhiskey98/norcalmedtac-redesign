import { describe, expect, test } from "vitest";
import { matchPublicFieldError } from "./field-errors";

describe("matchPublicFieldError", () => {
  test("associates a known validation message with an available field", () => {
    expect(
      matchPublicFieldError("Email must be 254 characters or less.", ["email"]),
    ).toEqual({
      message: "Email must be 254 characters or less.",
      name: "email",
    });
  });

  test("keeps general and unavailable-field messages at form level", () => {
    expect(
      matchPublicFieldError("Registration is temporarily unavailable.", [
        "email",
      ]),
    ).toBeNull();
    expect(matchPublicFieldError("Notes are invalid.", ["email"])).toBeNull();
  });
});
