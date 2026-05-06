import type {
  CertificationBody,
  ClassStatus,
  SkillLevel,
  TrainingClass,
} from "@/lib/data";

export const adminClassStatuses = [
  "open",
  "limited",
  "waitlist",
  "full",
  "closed",
] as const satisfies readonly ClassStatus[];

export const adminSkillLevels = [
  "beginner",
  "intermediate",
  "advanced",
  "allLevels",
] as const satisfies readonly SkillLevel[];

export const adminCertificationBodies = [
  "AHA",
  "ASHI",
  "ITLS",
  "EMT",
  "NRA",
  "CCW",
  "Internal",
  "none",
] as const satisfies readonly CertificationBody[];

export const adminClassCategories = [
  { label: "Medical & Certification Courses", value: "medical-certification" },
  { label: "Tactical Medicine", value: "tactical-medicine" },
  { label: "Defensive Firearms", value: "defensive-firearms" },
  { label: "Concealed Carry", value: "concealed-carry" },
  { label: "Private Instruction", value: "private-instruction" },
  { label: "Group / Workplace Training", value: "group-workplace" },
  { label: "Special Events", value: "special-events" },
  { label: "Handgun", value: "handgun" },
  { label: "Rifle", value: "rifle" },
  { label: "Shotgun", value: "shotgun" },
] as const;

export type AdminClassInstructor = {
  id: string;
  name: string;
};

export type AdminClassFormData = {
  id?: string;
  title: string;
  slug: string;
  categoryId: string;
  summary: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  locationName: string;
  locationCity: string;
  locationState: string;
  locationAddress: string;
  price: number;
  capacity: number;
  seatsAvailable: number;
  status: ClassStatus;
  skillLevel: SkillLevel;
  certification: string;
  certificationBody: CertificationBody;
  audience: string[];
  prerequisites: string[];
  whatYouWillLearn: string[];
  whatToBring: string[];
  safetyRequirements: string[];
  legalRequirements: string[];
  instructorId: string;
};

export type AdminClassListItem = AdminClassFormData & {
  createdAt?: string;
  updatedAt?: string;
};

export type AdminClassPayload = {
  classItem: AdminClassFormData;
  instructors: AdminClassInstructor[];
};

export function createEmptyAdminClassForm(): AdminClassFormData {
  return {
    audience: [],
    capacity: 0,
    categoryId: "medical-certification",
    certification: "none",
    certificationBody: "none",
    date: "",
    description: "",
    duration: "",
    endTime: "",
    instructorId: "",
    legalRequirements: [],
    locationAddress: "",
    locationCity: "",
    locationName: "",
    locationState: "CA",
    prerequisites: [],
    price: 0,
    safetyRequirements: [],
    seatsAvailable: 0,
    skillLevel: "allLevels",
    slug: "",
    startTime: "",
    status: "closed",
    summary: "",
    title: "",
    whatToBring: [],
    whatYouWillLearn: [],
  };
}

export function createAdminClassFormFromTrainingClass(
  trainingClass: TrainingClass,
): AdminClassFormData {
  return {
    audience: trainingClass.audience,
    capacity: trainingClass.capacity,
    categoryId: trainingClass.categoryId,
    certification: trainingClass.certification,
    certificationBody: trainingClass.certificationBody,
    date: trainingClass.date,
    description: trainingClass.description,
    duration: trainingClass.duration,
    endTime: trainingClass.endTime,
    id: trainingClass.id,
    instructorId: trainingClass.instructorIds[0] ?? "",
    legalRequirements: trainingClass.legalRequirements,
    locationAddress: trainingClass.locationAddress,
    locationCity: trainingClass.locationCity,
    locationName: trainingClass.locationName,
    locationState: trainingClass.locationState,
    prerequisites: trainingClass.prerequisites,
    price: trainingClass.price,
    safetyRequirements: trainingClass.safetyRequirements,
    seatsAvailable: trainingClass.seatsAvailable,
    skillLevel: trainingClass.skillLevel,
    slug: trainingClass.slug,
    startTime: trainingClass.startTime,
    status: trainingClass.status,
    summary: trainingClass.summary,
    title: trainingClass.title,
    whatToBring: trainingClass.whatToBring,
    whatYouWillLearn: trainingClass.whatYouWillLearn,
  };
}

export function slugifyClassTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

