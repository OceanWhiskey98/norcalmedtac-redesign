import { createHash } from "crypto";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const defaultIpHashSalt = "norcalmedtac-inquiry";
const maxUserAgentLength = 512;

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isValidEmail(value: string): boolean {
  return emailPattern.test(value);
}

export function normalizeOptionalText(
  value: unknown,
  maxLength: number,
): string | null {
  if (!isNonEmptyString(value)) {
    return null;
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    return null;
  }

  return normalized;
}

export function getUserAgent(request: Request): string | null {
  const userAgent = request.headers.get("user-agent");
  const normalized = userAgent?.trim();

  if (!normalized) {
    return null;
  }

  return normalized.slice(0, maxUserAgentLength);
}

function getClientIp(request: Request): string | null {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() ? realIp.trim() : null;
}

export function getIpHash(request: Request): string | null {
  const ip = getClientIp(request);

  if (!ip) {
    return null;
  }

  const salt = process.env.INQUIRY_IP_HASH_SALT ?? defaultIpHashSalt;

  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function hasSpamSignal(
  honeypot: unknown,
  elapsedMs: unknown,
  minimumElapsedMs = 1500,
): boolean {
  if (isNonEmptyString(honeypot)) {
    return true;
  }

  if (typeof elapsedMs === "number" && Number.isFinite(elapsedMs)) {
    if (elapsedMs > 0 && elapsedMs < minimumElapsedMs) {
      return true;
    }
  }

  if (isNonEmptyString(elapsedMs)) {
    const parsed = Number(elapsedMs);
    if (Number.isFinite(parsed) && parsed > 0 && parsed < minimumElapsedMs) {
      return true;
    }
  }

  return false;
}
