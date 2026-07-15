export const INQUIRY_RATE_LIMIT_MAX = 5;
export const INQUIRY_RATE_LIMIT_WINDOW_MS = 10 * 60_000;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ipHashPattern = /^[a-f0-9]{64}$/;
const idempotencyKeyPattern = /^[A-Za-z0-9_-]{16,128}$/;

export class ValidationError extends Error {}

function requiredText(
  value: unknown,
  label: string,
  minimumLength: number,
  maximumLength: number,
): string {
  if (typeof value !== "string") {
    throw new ValidationError(`${label} is required.`);
  }

  const normalized = value.trim();
  if (
    normalized.length < minimumLength ||
    normalized.length > maximumLength
  ) {
    throw new ValidationError(
      `${label} must be between ${minimumLength} and ${maximumLength} characters.`,
    );
  }

  return normalized;
}

function optionalText(
  value: unknown,
  label: string,
  maximumLength: number,
): string | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new ValidationError(`${label} is invalid.`);
  }

  const normalized = value.trim();
  if (!normalized) {
    return null;
  }
  if (normalized.length > maximumLength) {
    throw new ValidationError(`${label} must be ${maximumLength} characters or less.`);
  }

  return normalized;
}

function email(value: unknown): string {
  const normalized = requiredText(value, "Email", 3, PUBLIC_FORM_LIMITS.email).toLowerCase();
  if (!emailPattern.test(normalized)) {
    throw new ValidationError("Enter a valid email address.");
  }
  return normalized;
}

function phone(value: unknown, required: boolean): string | null {
  const normalized = optionalText(value, "Phone", PUBLIC_FORM_LIMITS.phone);
  if (!normalized) {
    if (required) {
      throw new ValidationError("Phone is required.");
    }
    return null;
  }
  if (normalized.length < 7) {
    throw new ValidationError("Phone must be between 7 and 25 characters.");
  }
  return normalized;
}

function ipHash(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value !== "string" || !ipHashPattern.test(value)) {
    throw new ValidationError("Abuse metadata is invalid.");
  }
  return value;
}

function userAgent(value: unknown): string | null {
  return optionalText(value, "User agent", 512);
}

export function normalizeRegistration(input: Record<string, unknown>) {
  const classSlug = requiredText(input.classSlug, "Class", 1, PUBLIC_FORM_LIMITS.classSlug).toLowerCase();
  if (!slugPattern.test(classSlug)) {
    throw new ValidationError("Class is invalid.");
  }

  if (
    typeof input.seats !== "number" ||
    !Number.isInteger(input.seats) ||
    input.seats < 1 ||
    input.seats > 10
  ) {
    throw new ValidationError("Seats must be a whole number from 1 to 10.");
  }

  if (
    typeof input.idempotencyKey !== "string" ||
    !idempotencyKeyPattern.test(input.idempotencyKey)
  ) {
    throw new ValidationError("Registration request identifier is invalid.");
  }

  return {
    classSlug,
    email: email(input.email),
    firstName: requiredText(input.firstName, "First name", 1, PUBLIC_FORM_LIMITS.firstName),
    idempotencyKey: input.idempotencyKey,
    lastName: requiredText(input.lastName, "Last name", 1, PUBLIC_FORM_LIMITS.lastName),
    notes: optionalText(input.notes, "Notes", PUBLIC_FORM_LIMITS.notes),
    phone: phone(input.phone, true) as string,
    seats: input.seats,
  };
}

export function normalizeClassPolicy(input: Record<string, unknown>) {
  const slug = requiredText(input.slug, "Class", 1, PUBLIC_FORM_LIMITS.classSlug).toLowerCase();
  if (!slugPattern.test(slug)) {
    throw new ValidationError("Class is invalid.");
  }

  if (
    typeof input.capacity !== "number" ||
    !Number.isInteger(input.capacity) ||
    input.capacity < 0 ||
    input.capacity > 100_000
  ) {
    throw new ValidationError("Class capacity is invalid.");
  }

  if (
    typeof input.unitPriceCents !== "number" ||
    !Number.isSafeInteger(input.unitPriceCents) ||
    input.unitPriceCents < 0 ||
    input.unitPriceCents > 10_000_000
  ) {
    throw new ValidationError("Class price is invalid.");
  }

  if (
    input.status !== "open" &&
    input.status !== "limited" &&
    input.status !== "waitlist" &&
    input.status !== "full" &&
    input.status !== "closed"
  ) {
    throw new ValidationError("Class status is invalid.");
  }

  return {
    capacity: input.capacity,
    slug,
    status: input.status,
    unitPriceCents: input.unitPriceCents,
  };
}

export function normalizeContactInquiry(input: Record<string, unknown>) {
  return {
    email: email(input.email),
    fullName: requiredText(input.fullName, "Full name", 2, PUBLIC_FORM_LIMITS.fullName),
    ipHash: ipHash(input.ipHash),
    message: requiredText(input.message, "Message", 10, PUBLIC_FORM_LIMITS.contactMessage),
    phone: phone(input.phone, false),
    trainingInterest: optionalText(input.trainingInterest, "Training interest", PUBLIC_FORM_LIMITS.trainingInterest),
    userAgent: userAgent(input.userAgent),
  };
}

export function normalizeGroupTrainingInquiry(input: Record<string, unknown>) {
  const groupSize = input.groupSize;
  if (
    groupSize !== null &&
    groupSize !== undefined &&
    (typeof groupSize !== "number" ||
      !Number.isInteger(groupSize) ||
      groupSize < 1 ||
      groupSize > 5000)
  ) {
    throw new ValidationError("Group size must be a whole number from 1 to 5000.");
  }

  return {
    email: email(input.email),
    fullName: requiredText(input.fullName, "Full name", 2, PUBLIC_FORM_LIMITS.fullName),
    groupSize: groupSize ?? null,
    ipHash: ipHash(input.ipHash),
    location: optionalText(input.location, "Location", PUBLIC_FORM_LIMITS.location),
    message: requiredText(input.message, "Message", 10, PUBLIC_FORM_LIMITS.groupMessage),
    organization: optionalText(input.organization, "Organization", PUBLIC_FORM_LIMITS.organization),
    phone: phone(input.phone, false),
    preferredDateRange: optionalText(input.preferredDateRange, "Preferred date range", PUBLIC_FORM_LIMITS.preferredDateRange),
    trainingType: optionalText(input.trainingType, "Training type", PUBLIC_FORM_LIMITS.trainingType),
    userAgent: userAgent(input.userAgent),
  };
}
import { PUBLIC_FORM_LIMITS } from "../lib/forms/public-form-limits";
