import "server-only";
import { createClient, groq } from "next-sanity";
import { revalidateTag } from "next/cache";
import { SANITY_CACHE_TAG } from "@/lib/sanity/cache";
import {
  hasSanityConfig,
  sanityApiVersion,
  sanityDataset,
  sanityProjectId,
} from "@/lib/sanity/client";
import {
  slugifyClassTitle,
  type AdminClassFormData,
  type AdminClassInstructor,
  type AdminClassListItem,
} from "@/lib/admin/classes";
import {
  type CertificationBody,
  type ClassStatus,
  type SkillLevel,
} from "@/lib/data";
import type { SanityScheduledClassDocument } from "@/lib/sanity/classes";

type SanityAdminClassDocument = SanityScheduledClassDocument & {
  createdAt?: string;
  updatedAt?: string;
};

type SanityInstructorOptionDocument = {
  id: string;
  name: string;
};

type SanityClassWriteDocument = {
  _type: "scheduledClass";
  audience: string[];
  capacity: number;
  category: string;
  certification: string;
  certificationBody: CertificationBody;
  date: string;
  description: string;
  duration: string;
  endTime: string;
  instructor?: { _ref: string; _type: "reference" } | null;
  legalRequirements: string[];
  locationAddress: string;
  locationCity: string;
  locationName: string;
  locationState: string;
  prerequisites: string[];
  price: number;
  safetyRequirements: string[];
  seatsAvailable: number;
  skillLevel: SkillLevel;
  slug: { _type: "slug"; current: string };
  startTime: string;
  status: ClassStatus;
  summary: string;
  title: string;
  whatToBring: string[];
  whatYouWillLearn: string[];
};

const writeToken = process.env.SANITY_API_WRITE_TOKEN;

export const hasSanityWriteConfig = Boolean(
  hasSanityConfig && writeToken && sanityProjectId && sanityDataset,
);

const sanityWriteClient = hasSanityWriteConfig
  ? createClient({
      apiVersion: sanityApiVersion,
      dataset: sanityDataset!,
      projectId: sanityProjectId!,
      token: writeToken,
      useCdn: false,
    })
  : null;

const adminClassFields = groq`
  "id": _id,
  "createdAt": _createdAt,
  "updatedAt": _updatedAt,
  title,
  "slug": slug.current,
  "categoryId": category,
  summary,
  description,
  date,
  startTime,
  endTime,
  duration,
  locationName,
  locationCity,
  locationState,
  locationAddress,
  price,
  capacity,
  seatsAvailable,
  status,
  skillLevel,
  certification,
  certificationBody,
  audience,
  prerequisites,
  whatYouWillLearn,
  whatToBring,
  safetyRequirements,
  legalRequirements,
  "instructorIds": select(
    defined(instructor->_id) => [instructor->_id],
    defined(instructor) => [instructor._ref],
    []
  )
`;

const allAdminClassesQuery = groq`
  *[_type == "scheduledClass" && defined(slug.current)] | order(date asc, title asc) {
    ${adminClassFields}
  }
`;

const adminClassByIdQuery = groq`
  *[_type == "scheduledClass" && _id == $id][0] {
    ${adminClassFields}
  }
`;

const instructorOptionsQuery = groq`
  *[_type == "instructor"] | order(name asc) {
    "id": _id,
    name
  }
`;

export function requireSanityWriteClient() {
  if (!sanityWriteClient) {
    throw new Error("Sanity write access is not configured.");
  }

  return sanityWriteClient;
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
}

function normalizeStatus(value: unknown): ClassStatus {
  return value === "limited" ||
    value === "waitlist" ||
    value === "full" ||
    value === "closed"
    ? value
    : "open";
}

function normalizeSkillLevel(value: unknown): SkillLevel {
  return value === "beginner" ||
    value === "intermediate" ||
    value === "advanced" ||
    value === "allLevels"
    ? value
    : "allLevels";
}

function normalizeCertificationBody(value: unknown): CertificationBody {
  return value === "AHA" ||
    value === "ASHI" ||
    value === "ITLS" ||
    value === "EMT" ||
    value === "NRA" ||
    value === "CCW" ||
    value === "Internal"
    ? value
    : "none";
}

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function parseTimeToMinutes(value: string): number | null {
  const trimmed = value.trim();
  const browserMatch = /^(\d{1,2}):(\d{2})$/.exec(trimmed);

  if (browserMatch) {
    const hours = Number(browserMatch[1]);
    const minutes = Number(browserMatch[2]);

    return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59
      ? hours * 60 + minutes
      : null;
  }

  const displayMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed);

  if (!displayMatch) {
    return null;
  }

  let hours = Number(displayMatch[1]);
  const minutes = Number(displayMatch[2]);
  const period = displayMatch[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
    return null;
  }

  if (period === "AM" && hours === 12) {
    hours = 0;
  } else if (period === "PM" && hours !== 12) {
    hours += 12;
  }

  return hours * 60 + minutes;
}

function minutesToDisplayTime(value: string): string {
  const minutes = parseTimeToMinutes(value);

  if (minutes === null) {
    return value.trim();
  }

  const hours24 = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;

  return `${String(hours12).padStart(2, "0")}:${String(remainder).padStart(2, "0")} ${period}`;
}

function calculateDuration(startTime: string, endTime: string): string {
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  if (startMinutes === null || endMinutes === null || endMinutes <= startMinutes) {
    return "";
  }

  const totalMinutes = endMinutes - startMinutes;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours && minutes) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ${minutes} minutes`;
  }

  if (hours) {
    return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  }

  return `${minutes} minutes`;
}

function normalizeAdminClassDocument(
  document: SanityAdminClassDocument,
): AdminClassListItem {
  return {
    audience: asStringList(document.audience),
    capacity: numberOrZero(document.capacity),
    categoryId: document.categoryId,
    certification: document.certification ?? "none",
    certificationBody: normalizeCertificationBody(document.certificationBody),
    createdAt: document.createdAt,
    date: document.date,
    description: document.description,
    duration: document.duration ?? "",
    endTime: document.endTime,
    id: document.id,
    instructorId: asStringList(document.instructorIds)[0] ?? "",
    legalRequirements: asStringList(document.legalRequirements),
    locationAddress: document.locationAddress ?? "",
    locationCity: document.locationCity,
    locationName: document.locationName,
    locationState: document.locationState,
    prerequisites: asStringList(document.prerequisites),
    price: numberOrZero(document.price),
    safetyRequirements: asStringList(document.safetyRequirements),
    seatsAvailable: numberOrZero(document.seatsAvailable),
    skillLevel: normalizeSkillLevel(document.skillLevel),
    slug: document.slug,
    startTime: document.startTime,
    status: normalizeStatus(document.status),
    summary: document.summary,
    title: document.title,
    updatedAt: document.updatedAt,
    whatToBring: asStringList(document.whatToBring),
    whatYouWillLearn: asStringList(document.whatYouWillLearn),
  };
}

function validateClassPayload(payload: AdminClassFormData): string[] {
  const errors: string[] = [];

  const requiredStrings: Array<[keyof AdminClassFormData, string]> = [
    ["title", "Class title is required."],
    ["slug", "Class URL slug is required."],
    ["categoryId", "Training category is required."],
    ["summary", "Short summary is required."],
    ["description", "Class description is required."],
    ["date", "Class date is required."],
    ["startTime", "Start time is required."],
    ["endTime", "End time is required."],
    ["locationName", "Location name is required."],
    ["locationCity", "Location city is required."],
    ["locationState", "Location state is required."],
    ["status", "Registration status is required."],
    ["skillLevel", "Skill level is required."],
    ["certificationBody", "Certification body is required."],
  ];

  requiredStrings.forEach(([field, message]) => {
    if (typeof payload[field] !== "string" || !payload[field].trim()) {
      errors.push(message);
    }
  });

  if (!Number.isFinite(payload.price) || payload.price < 0) {
    errors.push("Price must be zero or greater.");
  }

  if (!Number.isFinite(payload.capacity) || payload.capacity < 0) {
    errors.push("Capacity must be zero or greater.");
  }

  if (!Number.isFinite(payload.seatsAvailable) || payload.seatsAvailable < 0) {
    errors.push("Seats available must be zero or greater.");
  }

  if (payload.seatsAvailable > payload.capacity) {
    errors.push("Seats available cannot exceed capacity.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
    errors.push("Class date must use YYYY-MM-DD format.");
  }

  const startMinutes = parseTimeToMinutes(payload.startTime);
  const endMinutes = parseTimeToMinutes(payload.endTime);

  if (startMinutes === null) {
    errors.push("Start time must be selected from the time picker.");
  }

  if (endMinutes === null) {
    errors.push("End time must be selected from the time picker.");
  }

  if (startMinutes !== null && endMinutes !== null && endMinutes <= startMinutes) {
    errors.push("End time must be later than start time.");
  }

  return errors;
}

function toSanityClassDocument(
  payload: AdminClassFormData,
): SanityClassWriteDocument {
  const instructor = payload.instructorId.trim()
    ? {
        _ref: payload.instructorId.trim(),
        _type: "reference" as const,
      }
    : undefined;

  return {
    _type: "scheduledClass",
    audience: asStringList(payload.audience),
    capacity: payload.capacity,
    category: payload.categoryId.trim(),
    certification: payload.certification.trim() || "none",
    certificationBody: payload.certificationBody,
    date: payload.date,
    description: payload.description.trim(),
    duration: calculateDuration(payload.startTime, payload.endTime),
    endTime: minutesToDisplayTime(payload.endTime),
    ...(instructor ? { instructor } : { instructor: null }),
    legalRequirements: asStringList(payload.legalRequirements),
    locationAddress: payload.locationAddress.trim(),
    locationCity: payload.locationCity.trim(),
    locationName: payload.locationName.trim(),
    locationState: payload.locationState.trim(),
    prerequisites: asStringList(payload.prerequisites),
    price: payload.price,
    safetyRequirements: asStringList(payload.safetyRequirements),
    seatsAvailable: payload.seatsAvailable,
    skillLevel: payload.skillLevel,
    slug: {
      _type: "slug",
      current: slugifyClassTitle(payload.slug) || slugifyClassTitle(payload.title),
    },
    startTime: minutesToDisplayTime(payload.startTime),
    status: payload.status,
    summary: payload.summary.trim(),
    title: payload.title.trim(),
    whatToBring: asStringList(payload.whatToBring),
    whatYouWillLearn: asStringList(payload.whatYouWillLearn),
  };
}

export async function listAdminClasses(): Promise<AdminClassListItem[]> {
  const client = requireSanityWriteClient();
  const documents = await client.fetch<SanityAdminClassDocument[]>(
    allAdminClassesQuery,
  );

  return documents.map(normalizeAdminClassDocument);
}

export async function getAdminClass(
  id: string,
): Promise<AdminClassListItem | null> {
  const client = requireSanityWriteClient();
  const document = await client.fetch<SanityAdminClassDocument | null>(
    adminClassByIdQuery,
    { id },
  );

  return document ? normalizeAdminClassDocument(document) : null;
}

export async function listAdminClassInstructors(): Promise<
  AdminClassInstructor[]
> {
  const client = requireSanityWriteClient();
  const documents = await client.fetch<SanityInstructorOptionDocument[]>(
    instructorOptionsQuery,
  );

  return documents.filter((document) => document.id && document.name);
}

export async function createAdminClass(
  payload: AdminClassFormData,
): Promise<AdminClassListItem> {
  const errors = validateClassPayload(payload);
  if (errors.length) {
    throw new Error(errors.join(" "));
  }

  const client = requireSanityWriteClient();
  const document = await client.create(toSanityClassDocument(payload));
  revalidateTag(SANITY_CACHE_TAG, { expire: 0 });

  const created = await getAdminClass(document._id);
  if (!created) {
    throw new Error("Class was saved but could not be read back.");
  }

  return created;
}

export async function updateAdminClass(
  id: string,
  payload: AdminClassFormData,
): Promise<AdminClassListItem> {
  const errors = validateClassPayload(payload);
  if (errors.length) {
    throw new Error(errors.join(" "));
  }

  const client = requireSanityWriteClient();
  await client.patch(id).set(toSanityClassDocument(payload)).commit();
  revalidateTag(SANITY_CACHE_TAG, { expire: 0 });

  const updated = await getAdminClass(id);
  if (!updated) {
    throw new Error("Class was saved but could not be read back.");
  }

  return updated;
}

export async function updateAdminClassSeatDisplay(
  id: string,
  seatsAvailable: number,
): Promise<void> {
  if (!Number.isFinite(seatsAvailable) || seatsAvailable < 0) {
    throw new Error("Seats available must be zero or greater.");
  }

  const client = requireSanityWriteClient();
  await client.patch(id).set({ seatsAvailable }).commit();
  revalidateTag(SANITY_CACHE_TAG, { expire: 0 });
}

export async function duplicateAdminClassPayload(
  id: string,
): Promise<AdminClassFormData | null> {
  const existing = await getAdminClass(id);
  if (!existing) {
    return null;
  }

  return {
    audience: existing.audience,
    capacity: existing.capacity,
    categoryId: existing.categoryId,
    certification: existing.certification,
    certificationBody: existing.certificationBody,
    date: "",
    description: existing.description,
    duration: existing.duration,
    endTime: existing.endTime,
    instructorId: existing.instructorId,
    legalRequirements: existing.legalRequirements,
    locationAddress: existing.locationAddress,
    locationCity: existing.locationCity,
    locationName: existing.locationName,
    locationState: existing.locationState,
    prerequisites: existing.prerequisites,
    price: existing.price,
    safetyRequirements: existing.safetyRequirements,
    seatsAvailable: existing.seatsAvailable,
    skillLevel: existing.skillLevel,
    slug: `${slugifyClassTitle(existing.title)}-copy`,
    startTime: existing.startTime,
    status: "closed",
    summary: existing.summary,
    title: existing.title,
    whatToBring: existing.whatToBring,
    whatYouWillLearn: existing.whatYouWillLearn,
  };
}
