import { describe, expect, test } from "vitest";
import { getBoundedAdminError } from "./error-safety";

describe("adminErrorResponse", () => {
  test("keeps provider detail out of the staff response", async () => {
    const result = getBoundedAdminError(
      new Error("provider project secret detail"),
      "Class could not be saved.",
      "class-update",
    );

    expect(result).toEqual({
      diagnostic: {
        errorMessage: "provider project secret detail",
        errorName: "Error",
        operation: "class-update",
      },
      publicMessage: "Class could not be saved.",
    });
  });
});
