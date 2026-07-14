import { PUBLIC_FORM_LIMITS } from "../forms/public-form-limits";

type BoundedJsonResult =
  | { body: Record<string, unknown>; ok: true }
  | { message: string; ok: false; status: 400 | 413 | 415 };

export async function readBoundedJsonObject(
  request: Request,
  allowedKeys: readonly string[],
): Promise<BoundedJsonResult> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    return {
      message: "Content type must be application/json.",
      ok: false,
      status: 415,
    };
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (
    Number.isFinite(declaredLength) &&
    declaredLength > PUBLIC_FORM_LIMITS.bodyBytes
  ) {
    return { message: "Request is too large.", ok: false, status: 413 };
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > PUBLIC_FORM_LIMITS.bodyBytes) {
    return { message: "Request is too large.", ok: false, status: 413 };
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return { message: "Invalid request.", ok: false, status: 400 };
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { message: "Invalid request.", ok: false, status: 400 };
  }

  const allowed = new Set(allowedKeys);
  if (!Object.keys(body).every((key) => allowed.has(key))) {
    return {
      message: "Request contains protected or unexpected fields.",
      ok: false,
      status: 400,
    };
  }

  return { body: body as Record<string, unknown>, ok: true };
}
