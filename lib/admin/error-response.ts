import "server-only";
import { NextResponse } from "next/server";
import { getBoundedAdminError } from "./error-safety";

export function adminErrorResponse(
  error: unknown,
  fallback: string,
  operation: string,
  status = 500,
) {
  const boundedError = getBoundedAdminError(error, fallback, operation);
  console.error("Admin provider operation failed.", boundedError.diagnostic);
  return NextResponse.json({ message: boundedError.publicMessage }, { status });
}
