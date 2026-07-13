import { Button } from "@/components/ui/button";
import {
  getCategory,
  type SkillLevel,
  type TrainingClass,
} from "@/lib/data";

type SearchParamValue = string | string[] | undefined;

export type ClassFilterValues = {
  category: string;
  month: string;
  location: string;
  certification: string;
  level: string;
  availability: string;
};

type FilterOption = {
  value: string;
  label: string;
};

type FilterField = {
  name: keyof ClassFilterValues;
  label: string;
  allLabel: string;
  options: FilterOption[];
};

export type ClassFilterOptions = {
  categories: FilterOption[];
  months: FilterOption[];
  locations: FilterOption[];
  certifications: FilterOption[];
  skillLevels: FilterOption[];
  availability: FilterOption[];
};

type ClassDiscoveryFiltersProps = {
  action: "/classes" | "/calendar";
  values: ClassFilterValues;
  options: ClassFilterOptions;
  intro?: string;
  layout?: "bar" | "stacked";
  showSkillLevel?: boolean;
};

const skillLevelLabels: Record<SkillLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  allLevels: "All levels",
};

const skillLevelOrder: SkillLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
  "allLevels",
];

const availabilityOptions: FilterOption[] = [
  { value: "registering", label: "Registration open" },
  { value: "waitlist", label: "Waitlist available" },
  { value: "closed", label: "Sold out or closed" },
];

function scalarParam(value: SearchParamValue): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function locationValue(trainingClass: TrainingClass): string {
  return `${trainingClass.locationCity}, ${trainingClass.locationState}`;
}

function certificationValue(trainingClass: TrainingClass): string {
  if (trainingClass.certificationBody !== "none") {
    return trainingClass.certificationBody;
  }

  return trainingClass.certification === "none"
    ? ""
    : trainingClass.certification;
}

function monthLabel(value: string): string {
  const date = new Date(`${value}-01T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function uniqueOptions(
  entries: Array<[value: string, label: string]>,
): FilterOption[] {
  const options = new Map<string, string>();

  for (const [value, label] of entries) {
    if (value && !options.has(value)) {
      options.set(value, label);
    }
  }

  return [...options].map(([value, label]) => ({ value, label }));
}

export function readClassFilterValues(
  searchParams: Record<string, SearchParamValue>,
): ClassFilterValues {
  return {
    category: scalarParam(searchParams.category),
    month: scalarParam(searchParams.month),
    location: scalarParam(searchParams.location),
    certification: scalarParam(searchParams.certification),
    level: scalarParam(searchParams.level),
    availability: scalarParam(searchParams.availability),
  };
}

export function buildClassFilterOptions(
  trainingClasses: TrainingClass[],
): ClassFilterOptions {
  const categories = uniqueOptions(
    trainingClasses.map((trainingClass) => {
      const category = getCategory(trainingClass.categoryId);
      return [
        trainingClass.categoryId,
        category?.name ?? trainingClass.categoryId,
      ];
    }),
  ).sort((a, b) => a.label.localeCompare(b.label));

  const months = uniqueOptions(
    trainingClasses.map((trainingClass) => {
      const value = trainingClass.date.slice(0, 7);
      return [value, monthLabel(value)];
    }),
  ).sort((a, b) => a.value.localeCompare(b.value));

  const locations = uniqueOptions(
    trainingClasses.map((trainingClass) => {
      const value = locationValue(trainingClass);
      return [value, value];
    }),
  ).sort((a, b) => a.label.localeCompare(b.label));

  const certifications = uniqueOptions(
    trainingClasses.map((trainingClass) => {
      const value = certificationValue(trainingClass);
      return [value, value];
    }),
  ).sort((a, b) => a.label.localeCompare(b.label));

  const availableLevels = new Set(
    trainingClasses.map((trainingClass) => trainingClass.skillLevel),
  );
  const skillLevels = skillLevelOrder
    .filter((level) => availableLevels.has(level))
    .map((level) => ({ value: level, label: skillLevelLabels[level] }));

  return {
    categories,
    months,
    locations,
    certifications,
    skillLevels,
    availability: availabilityOptions,
  };
}

export function filterTrainingClasses(
  trainingClasses: TrainingClass[],
  values: ClassFilterValues,
): TrainingClass[] {
  return trainingClasses.filter((trainingClass) => {
    if (values.category && trainingClass.categoryId !== values.category) {
      return false;
    }

    if (values.month && !trainingClass.date.startsWith(values.month)) {
      return false;
    }

    if (values.location && locationValue(trainingClass) !== values.location) {
      return false;
    }

    if (
      values.certification &&
      certificationValue(trainingClass) !== values.certification
    ) {
      return false;
    }

    if (values.level && trainingClass.skillLevel !== values.level) {
      return false;
    }

    if (values.availability === "registering") {
      return trainingClass.status === "open" || trainingClass.status === "limited";
    }

    if (values.availability === "waitlist") {
      return trainingClass.status === "waitlist";
    }

    if (values.availability === "closed") {
      return trainingClass.status === "full" || trainingClass.status === "closed";
    }

    return true;
  });
}

export function hasActiveClassFilters(values: ClassFilterValues): boolean {
  return Object.values(values).some(Boolean);
}

export function ClassDiscoveryFilters({
  action,
  values,
  options,
  intro,
  layout = "bar",
  showSkillLevel = true,
}: ClassDiscoveryFiltersProps) {
  const fields: FilterField[] = [
    {
      name: "category",
      label: "Category",
      allLabel: "All categories",
      options: options.categories,
    },
    {
      name: "month",
      label: "Month",
      allLabel: "All months",
      options: options.months,
    },
    {
      name: "location",
      label: "Location",
      allLabel: "All locations",
      options: options.locations,
    },
    {
      name: "certification",
      label: "Certification",
      allLabel: "All certifications",
      options: options.certifications,
    },
  ];

  if (showSkillLevel) {
    fields.push({
      name: "level",
      label: "Skill level",
      allLabel: "All levels",
      options: options.skillLevels,
    });
  }

  fields.push({
    name: "availability",
    label: "Availability",
    allLabel: "All availability",
    options: options.availability,
  });

  return (
    <form
      action={action}
      className="rounded-xl border border-charcoal/10 bg-white p-5 shadow-[0_12px_36px_rgba(24,26,27,0.06)] md:p-6"
      method="get"
    >
      {intro ? (
        <p className="mb-5 text-sm leading-6 text-charcoal/62">{intro}</p>
      ) : null}
      <div
        className={
          layout === "stacked"
            ? "grid gap-4"
            : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
        }
      >
        {fields.map((field) => (
          <label
            className="grid gap-2 text-sm font-semibold text-charcoal"
            key={field.name}
          >
            {field.label}
            <select
              className="min-h-11 w-full rounded-lg border border-charcoal/18 bg-off-white px-3 text-sm font-normal text-charcoal outline-none transition-colors hover:border-charcoal/30 focus:border-medical-red"
              defaultValue={values[field.name]}
              name={field.name}
            >
              <option value="">{field.allLabel}</option>
              {field.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button type="submit">Apply filters</Button>
        <Button href={action} variant="outline">
          Clear filters
        </Button>
      </div>
    </form>
  );
}
