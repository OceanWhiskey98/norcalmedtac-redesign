"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  adminCertificationBodies,
  adminClassCategories,
  adminClassStatuses,
  adminSkillLevels,
  createEmptyAdminClassForm,
  slugifyClassTitle,
  type AdminClassFormData,
  type AdminClassInstructor,
  type AdminClassListItem,
} from "@/lib/admin/classes";
import { formatCurrency, getCategory, getClassCtaLabel } from "@/lib/data";

type ClassesResponse = {
  classes: AdminClassListItem[];
  instructors: AdminClassInstructor[];
  message?: string;
};

type ClassPayloadResponse = {
  classItem: AdminClassFormData;
  instructors?: AdminClassInstructor[];
  message?: string;
};

const timelineFilters = ["upcoming", "past", "all"] as const;
type TimelineFilter = (typeof timelineFilters)[number];

function formatLabel(value: string) {
  return value
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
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

function minutesToTimeInput(value: string): string {
  const minutes = parseTimeToMinutes(value);

  if (minutes === null) {
    return "";
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function minutesToDisplayTime(value: string): string {
  const minutes = parseTimeToMinutes(value);

  if (minutes === null) {
    return value;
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

function isUpcoming(date: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const classDate = new Date(`${date}T00:00:00`);
  return classDate >= today;
}

function sortClasses(classes: AdminClassListItem[]) {
  return [...classes].sort((a, b) => {
    const aUpcoming = isUpcoming(a.date);
    const bUpcoming = isUpcoming(b.date);

    if (aUpcoming !== bUpcoming) {
      return aUpcoming ? -1 : 1;
    }

    return a.date.localeCompare(b.date) || a.title.localeCompare(b.title);
  });
}

export function AdminClassesListView() {
  const [classes, setClasses] = useState<AdminClassListItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [status, setStatus] = useState("all");
  const [timeline, setTimeline] = useState<TimelineFilter>("upcoming");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    void fetch("/api/admin/classes")
      .then(async (response) => {
        const body = (await response.json()) as ClassesResponse;
        if (!response.ok) {
          throw new Error(body.message ?? "Classes could not be loaded.");
        }
        if (isActive) {
          setClasses(body.classes);
        }
      })
      .catch((error) => {
        if (isActive) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Classes could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const visibleClasses = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return sortClasses(classes).filter((classItem) => {
      const timelineMatches =
        timeline === "all" ||
        (timeline === "upcoming"
          ? isUpcoming(classItem.date)
          : !isUpcoming(classItem.date));
      const statusMatches = status === "all" || classItem.status === status;
      const searchMatches =
        !normalizedSearch ||
        [
          classItem.title,
          classItem.slug,
          classItem.locationName,
          classItem.locationCity,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedSearch));

      return timelineMatches && statusMatches && searchMatches;
    });
  }, [classes, search, status, timeline]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <PageHeader
          title="Classes"
          body="Add, update, close, or duplicate scheduled classes without opening Sanity Studio."
        />
        <Button href="/admin/classes/new" variant="primary">
          Add Class
        </Button>
      </div>

      <div className="grid gap-4 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <SelectField
          label="Show"
          options={timelineFilters.map((value) => ({
            label: formatLabel(value),
            value,
          }))}
          value={timeline}
          onChange={(value) => setTimeline(value as TimelineFilter)}
        />
        <SelectField
          label="Status"
          options={[
            { label: "All", value: "all" },
            ...adminClassStatuses.map((value) => ({
              label: formatLabel(value),
              value,
            })),
          ]}
          value={status}
          onChange={setStatus}
        />
        <label className="text-sm font-semibold text-charcoal md:col-span-2">
          Search
          <input
            className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      {isLoading ? (
        <PanelMessage label="Loading classes..." />
      ) : message ? (
        <PanelMessage label={message} tone="error" />
      ) : visibleClasses.length ? (
        <div className="space-y-4">
          {visibleClasses.map((classItem) => (
            <ClassListRow classItem={classItem} key={classItem.id} />
          ))}
        </div>
      ) : (
        <PanelMessage label="No classes match the current filters." />
      )}
    </div>
  );
}

function ClassListRow({ classItem }: { classItem: AdminClassListItem }) {
  const category = getCategory(classItem.categoryId);

  return (
    <article className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-field-olive/25 bg-field-olive/10 px-2.5 py-1 text-xs font-semibold text-field-olive">
              {category?.name ?? "Training"}
            </span>
            <span className="rounded-full border border-muted-gold/35 bg-muted-gold/15 px-2.5 py-1 text-xs font-semibold text-charcoal">
              {formatLabel(classItem.status)}
            </span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-charcoal">
            {classItem.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-steel-gray">
            {classItem.date || "No date"} · {classItem.locationCity},{" "}
            {classItem.locationState} · {classItem.seatsAvailable}/
            {classItem.capacity} seats available
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button href={`/classes/${classItem.slug}`} variant="outline">
            View Public Page
          </Button>
          <Button href={`/admin/classes/${classItem.id}/roster`} variant="outline">
            Roster
          </Button>
          <Button href={`/admin/classes/${classItem.id}`} variant="outline">
            Edit
          </Button>
          <Button
            href={`/admin/classes/new?duplicate=${encodeURIComponent(classItem.id ?? "")}`}
            variant="secondary"
          >
            Duplicate
          </Button>
        </div>
      </div>
    </article>
  );
}

export function AdminClassFormView({
  duplicateId,
  id,
  mode,
}: {
  duplicateId?: string;
  id?: string;
  mode: "create" | "edit";
}) {
  const [formData, setFormData] = useState<AdminClassFormData>(
    createEmptyAdminClassForm(),
  );
  const [instructors, setInstructors] = useState<AdminClassInstructor[]>([]);
  const [loadMessage, setLoadMessage] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(mode === "edit" || Boolean(duplicateId));
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let isActive = true;

    const endpoint =
      mode === "edit" && id
        ? `/api/admin/classes/${id}`
        : duplicateId
          ? `/api/admin/classes/${duplicateId}/duplicate`
          : "/api/admin/classes";

    void fetch(endpoint)
      .then(async (response) => {
        const body = (await response.json()) as
          | ClassesResponse
          | ClassPayloadResponse;
        if (!response.ok) {
          throw new Error(body.message ?? "Class editor could not be loaded.");
        }

        if (!isActive) {
          return;
        }

        if ("classItem" in body) {
          setFormData(body.classItem);
          setSavedSlug(body.classItem.slug);
        }

        setInstructors(body.instructors ?? []);
      })
      .catch((error) => {
        if (isActive) {
          setLoadMessage(
            error instanceof Error
              ? error.message
              : "Class editor could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [duplicateId, id, mode]);

  function updateField<K extends keyof AdminClassFormData>(
    field: K,
    value: AdminClassFormData[K],
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateTitle(value: string) {
    setFormData((current) => ({
      ...current,
      slug:
        mode === "create" && !current.id
          ? slugifyClassTitle(value)
          : current.slug,
      title: value,
    }));
  }

  function updateClassTime(field: "startTime" | "endTime", value: string) {
    const displayTime = minutesToDisplayTime(value);

    setFormData((current) => {
      const next = {
        ...current,
        [field]: displayTime,
      };

      return {
        ...next,
        duration: calculateDuration(next.startTime, next.endTime),
      };
    });
  }

  function saveClass() {
    setSaveMessage(null);

    startTransition(() => {
      const endpoint = mode === "edit" && id ? `/api/admin/classes/${id}` : "/api/admin/classes";
      const method = mode === "edit" && id ? "PATCH" : "POST";

      void fetch(endpoint, {
        body: JSON.stringify(formData),
        headers: { "Content-Type": "application/json" },
        method,
      })
        .then(async (response) => {
          const body = (await response.json()) as ClassPayloadResponse;
          if (!response.ok) {
            throw new Error(body.message ?? "Class could not be saved.");
          }

          setFormData(body.classItem);
          setSavedSlug(body.classItem.slug);
          setSaveMessage("Class saved and published.");

          if (mode === "create") {
            window.location.assign(`/admin/classes/${body.classItem.id}`);
          }
        })
        .catch((error) => {
          setSaveMessage(
            error instanceof Error ? error.message : "Class could not be saved.",
          );
        });
    });
  }

  if (isLoading) {
    return <PanelMessage label="Loading class editor..." />;
  }

  if (loadMessage) {
    return <PanelMessage label={loadMessage} tone="error" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <PageHeader
          title={mode === "edit" ? "Edit Class" : "Add Class"}
          body="Use this guided form for routine class updates. Sanity Studio remains available for images and advanced edits."
        />
        <div className="flex flex-wrap gap-3">
          <Button href="/admin/classes" variant="outline">
            Back to Classes
          </Button>
          {savedSlug ? (
            <Button href={`/classes/${savedSlug}`} variant="outline">
              View Public Page
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            saveClass();
          }}
        >
          <FormSection title="What is the class?">
            <TextInput
              required
              label="Class title"
              value={formData.title}
              onChange={updateTitle}
            />
            <TextInput
              required
              help="Used in the public class URL. Keep it stable after publishing."
              label="Class URL slug"
              value={formData.slug}
              onChange={(value) => updateField("slug", slugifyClassTitle(value))}
            />
            <SelectInput
              required
              label="Training category"
              options={adminClassCategories}
              value={formData.categoryId}
              onChange={(value) => updateField("categoryId", value)}
            />
            <TextareaInput
              required
              help="One or two concise sentences for cards and page introductions."
              label="Short summary"
              rows={3}
              value={formData.summary}
              onChange={(value) => updateField("summary", value)}
            />
            <TextareaInput
              required
              label="Full class description"
              rows={6}
              value={formData.description}
              onChange={(value) => updateField("description", value)}
            />
          </FormSection>

          <FormSection title="When is it?">
            <TextInput
              required
              label="Date"
              type="date"
              value={formData.date}
              onChange={(value) => updateField("date", value)}
            />
            <TimeInput
              required
              label="Start time"
              value={formData.startTime}
              onChange={(value) => updateClassTime("startTime", value)}
            />
            <TimeInput
              required
              label="End time"
              value={formData.endTime}
              onChange={(value) => updateClassTime("endTime", value)}
            />
            <TextInput
              required
              readOnly
              help="Automatically calculated from the start and end times."
              label="Duration"
              value={formData.duration}
              onChange={(value) => updateField("duration", value)}
            />
          </FormSection>

          <FormSection title="Where is it?">
            <TextInput
              required
              label="Location name"
              value={formData.locationName}
              onChange={(value) => updateField("locationName", value)}
            />
            <TextInput
              required
              label="City"
              value={formData.locationCity}
              onChange={(value) => updateField("locationCity", value)}
            />
            <TextInput
              required
              label="State"
              value={formData.locationState}
              onChange={(value) => updateField("locationState", value)}
            />
            <TextInput
              help="Use only public-safe location details."
              label="Address or location note"
              value={formData.locationAddress}
              onChange={(value) => updateField("locationAddress", value)}
            />
          </FormSection>

          <FormSection title="Registration settings">
            <NumberInput
              required
              help="This is the registration price only. No payment is collected on the site."
              label="Price"
              value={formData.price}
              onChange={(value) => updateField("price", value)}
            />
            <NumberInput
              required
              label="Capacity"
              value={formData.capacity}
              onChange={(value) => updateField("capacity", value)}
            />
            <NumberInput
              required
              label="Seats available"
              value={formData.seatsAvailable}
              onChange={(value) => updateField("seatsAvailable", value)}
            />
            <SelectInput
              required
              label="Registration status"
              options={adminClassStatuses.map((value) => ({
                label: formatLabel(value),
                value,
              }))}
              value={formData.status}
              onChange={(value) =>
                updateField("status", value as AdminClassFormData["status"])
              }
            />
            <SelectInput
              required
              label="Skill level"
              options={adminSkillLevels.map((value) => ({
                label: formatLabel(value),
                value,
              }))}
              value={formData.skillLevel}
              onChange={(value) =>
                updateField("skillLevel", value as AdminClassFormData["skillLevel"])
              }
            />
            <TextInput
              required
              label="Certification"
              value={formData.certification}
              onChange={(value) => updateField("certification", value)}
            />
            <SelectInput
              required
              label="Certification body"
              options={adminCertificationBodies.map((value) => ({
                label: formatLabel(value),
                value,
              }))}
              value={formData.certificationBody}
              onChange={(value) =>
                updateField(
                  "certificationBody",
                  value as AdminClassFormData["certificationBody"],
                )
              }
            />
            <SelectInput
              label="Instructor"
              options={[
                { label: "No instructor selected", value: "" },
                ...instructors.map((instructor) => ({
                  label: instructor.name,
                  value: instructor.id,
                })),
              ]}
              value={formData.instructorId}
              onChange={(value) => updateField("instructorId", value)}
            />
          </FormSection>

          <FormSection title="Student-facing details">
            <ListInput
              label="Audience"
              value={formData.audience}
              onChange={(value) => updateField("audience", value)}
            />
            <ListInput
              label="Prerequisites"
              value={formData.prerequisites}
              onChange={(value) => updateField("prerequisites", value)}
            />
            <ListInput
              label="What students will learn"
              value={formData.whatYouWillLearn}
              onChange={(value) => updateField("whatYouWillLearn", value)}
            />
            <ListInput
              label="What to bring"
              value={formData.whatToBring}
              onChange={(value) => updateField("whatToBring", value)}
            />
            <ListInput
              label="Safety requirements"
              value={formData.safetyRequirements}
              onChange={(value) => updateField("safetyRequirements", value)}
            />
            <ListInput
              label="Legal requirements"
              value={formData.legalRequirements}
              onChange={(value) => updateField("legalRequirements", value)}
            />
          </FormSection>

          <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <Button disabled={isPending} type="submit" variant="primary">
              {isPending ? "Saving..." : "Save and Publish"}
            </Button>
            {saveMessage ? (
              <p
                className={`text-sm font-semibold ${
                  saveMessage.includes("could not") ||
                  saveMessage.includes("required") ||
                  saveMessage.includes("exceed") ||
                  saveMessage.includes("Invalid")
                    ? "text-medical-red"
                    : "text-field-olive"
                }`}
              >
                {saveMessage}
              </p>
            ) : null}
          </div>
        </form>

        <aside className="xl:sticky xl:top-6 xl:self-start">
          <ClassPreview classItem={formData} />
        </aside>
      </div>
    </div>
  );
}

function ClassPreview({ classItem }: { classItem: AdminClassFormData }) {
  const category = getCategory(classItem.categoryId);

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
        Preview
      </p>
      <div className="mt-4 rounded-lg border border-neutral-200 bg-[#fbfaf7] p-5">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-field-olive/25 bg-field-olive/10 px-2.5 py-1 text-xs font-semibold text-field-olive">
            {category?.name ?? "Training"}
          </span>
          <span className="rounded-full border border-muted-gold/35 bg-muted-gold/15 px-2.5 py-1 text-xs font-semibold text-charcoal">
            {formatLabel(classItem.status)}
          </span>
        </div>
        <h2 className="mt-4 text-2xl font-bold leading-tight text-charcoal">
          {classItem.title || "Class title"}
        </h2>
        <p className="mt-3 text-sm leading-6 text-charcoal/65">
          {classItem.summary || "Short class summary will appear here."}
        </p>
        <dl className="mt-5 grid gap-3 border-t border-neutral-200 pt-5 text-sm">
          <PreviewField label="Date" value={classItem.date || "Not set"} />
          <PreviewField label="Time" value={classItem.startTime || "Not set"} />
          <PreviewField
            label="Location"
            value={
              classItem.locationCity
                ? `${classItem.locationCity}, ${classItem.locationState}`
                : "Not set"
            }
          />
          <PreviewField label="Price" value={formatCurrency(classItem.price)} />
          <PreviewField
            label="Capacity"
            value={`${classItem.seatsAvailable}/${classItem.capacity} seats available`}
          />
        </dl>
        <div className="mt-5 rounded-lg bg-medical-red px-4 py-3 text-center text-sm font-semibold text-white">
          {getClassCtaLabel(classItem.status)}
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-steel-gray">
        Images, related classes, and advanced content remain in Sanity Studio.
      </p>
    </section>
  );
}

function PreviewField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-charcoal/55">{label}</dt>
      <dd className="text-right font-semibold text-charcoal">{value}</dd>
    </div>
  );
}

function FormSection({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-charcoal">{title}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

function TextInput({
  help,
  label,
  onChange,
  readOnly,
  required,
  type = "text",
  value,
}: {
  help?: string;
  label: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  required?: boolean;
  type?: string;
  value: string;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal">
      {label}
      <input
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        readOnly={readOnly}
        required={required}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {help ? <span className="mt-1 block text-xs leading-5 text-steel-gray">{help}</span> : null}
    </label>
  );
}

function TimeInput({
  label,
  onChange,
  required,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  required?: boolean;
  value: string;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal">
      {label}
      <input
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        required={required}
        step={900}
        type="time"
        value={minutesToTimeInput(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function NumberInput({
  help,
  label,
  onChange,
  required,
  value,
}: {
  help?: string;
  label: string;
  onChange: (value: number) => void;
  required?: boolean;
  value: number;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal">
      {label}
      <input
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        min={0}
        required={required}
        type="number"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {help ? <span className="mt-1 block text-xs leading-5 text-steel-gray">{help}</span> : null}
    </label>
  );
}

function TextareaInput({
  help,
  label,
  onChange,
  required,
  rows,
  value,
}: {
  help?: string;
  label: string;
  onChange: (value: string) => void;
  required?: boolean;
  rows: number;
  value: string;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal md:col-span-2">
      {label}
      <textarea
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        required={required}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {help ? <span className="mt-1 block text-xs leading-5 text-steel-gray">{help}</span> : null}
    </label>
  );
}

function SelectInput({
  label,
  onChange,
  options,
  required,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }> | readonly { label: string; value: string }[];
  required?: boolean;
  value: string;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal">
      {label}
      <select
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function SelectField({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
  value: string;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal">
      {label}
      <select
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ListInput({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string[]) => void;
  value: string[];
}) {
  return (
    <label className="text-sm font-semibold text-charcoal md:col-span-2">
      {label}
      <textarea
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        rows={4}
        value={value.join("\n")}
        onChange={(event) => onChange(event.target.value.split("\n"))}
      />
      <span className="mt-1 block text-xs leading-5 text-steel-gray">
        Put each item on its own line.
      </span>
    </label>
  );
}

function PageHeader({ body, title }: { body: string; title: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
        Admin
      </p>
      <h1 className="mt-2 text-3xl font-bold text-charcoal">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-steel-gray">{body}</p>
    </div>
  );
}

function PanelMessage({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "error" | "neutral";
}) {
  return (
    <div
      className={`rounded-lg border p-8 text-sm font-semibold shadow-sm ${
        tone === "error"
          ? "border-medical-red/25 bg-medical-red/10 text-medical-red"
          : "border-neutral-200 bg-white text-steel-gray"
      }`}
    >
      {label}{" "}
      {tone === "error" ? (
        <Link className="underline" href="/studio">
          Open Sanity Studio
        </Link>
      ) : null}
    </div>
  );
}
