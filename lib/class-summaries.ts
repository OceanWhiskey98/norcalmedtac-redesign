import type { TrainingClass } from "@/lib/data";
import { getClasses } from "@/lib/sanity/classes";

export type ClassSummary = Pick<
  TrainingClass,
  | "date"
  | "endTime"
  | "locationCity"
  | "locationName"
  | "locationState"
  | "slug"
  | "startTime"
  | "status"
  | "title"
>;

export type ClassSummaryMap = Record<string, ClassSummary>;

export async function getClassSummaryMap(): Promise<ClassSummaryMap> {
  const trainingClasses = await getClasses();

  return Object.fromEntries(
    trainingClasses.map((trainingClass) => [
      trainingClass.slug,
      {
        date: trainingClass.date,
        endTime: trainingClass.endTime,
        locationCity: trainingClass.locationCity,
        locationName: trainingClass.locationName,
        locationState: trainingClass.locationState,
        slug: trainingClass.slug,
        startTime: trainingClass.startTime,
        status: trainingClass.status,
        title: trainingClass.title,
      },
    ]),
  );
}
