"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  adminPageDefinitions,
  getAdminPageDefinition,
  type AdminPageDefinition,
  type AdminPageField,
  type AdminPageSection,
} from "@/lib/admin/pages";

type PageListItem = AdminPageDefinition & {
  exists: boolean;
};

type PageListResponse = {
  message?: string;
  pages: PageListItem[];
};

type PageResponse = {
  content: Record<string, unknown>;
  definition: AdminPageDefinition;
  message?: string;
};

type UploadResponse = {
  asset?: {
    assetId: string;
    url: string;
  };
  message?: string;
};

const badgeTones = ["red", "olive", "gold", "graphite", "neutral"];

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function asList(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function formatStatus(value: boolean) {
  return value ? "CMS document exists" : "Will create on save";
}

export function AdminPagesListView() {
  const [pages, setPages] = useState<PageListItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    void fetch("/api/admin/pages")
      .then(async (response) => {
        const body = (await response.json()) as PageListResponse;
        if (!response.ok) {
          throw new Error(body.message ?? "Pages could not be loaded.");
        }
        if (active) {
          setPages(body.pages);
        }
      })
      .catch((error) => {
        if (active) {
          setMessage(error instanceof Error ? error.message : "Pages could not be loaded.");
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const rows = pages.length ? pages : adminPageDefinitions.map((definition) => ({
    ...definition,
    exists: false,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Pages"
        body="Edit core website copy, image slots, header logo, and approved CTA fields without opening Sanity Studio."
      />

      {message ? <PanelMessage label={message} tone="error" /> : null}
      {isLoading ? <PanelMessage label="Loading page editors..." /> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((page) => (
          <div
            className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm"
            key={page.id}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
                  {formatStatus(page.exists)}
                </p>
                <h2 className="mt-2 text-xl font-bold text-charcoal">{page.title}</h2>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-steel-gray">{page.description}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button href={page.href} variant="primary">
                Edit
              </Button>
              <Button href={page.publicHref} variant="outline">
                View Page
              </Button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export function AdminPageEditorView({ pageId }: { pageId: string }) {
  const fallbackDefinition = getAdminPageDefinition(pageId);
  const [definition, setDefinition] = useState<AdminPageDefinition | null>(
    fallbackDefinition,
  );
  const [content, setContent] = useState<Record<string, unknown>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<"error" | "neutral" | "success">("neutral");
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;

    void fetch(`/api/admin/pages/${pageId}`)
      .then(async (response) => {
        const body = (await response.json()) as PageResponse;
        if (!response.ok) {
          throw new Error(body.message ?? "Page content could not be loaded.");
        }
        if (active) {
          setDefinition(body.definition);
          setContent(body.content ?? {});
        }
      })
      .catch((error) => {
        if (active) {
          setTone("error");
          setMessage(
            error instanceof Error
              ? error.message
              : "Page content could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [pageId]);

  function updateField(name: string, value: unknown) {
    setContent((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function save() {
    setMessage(null);
    startTransition(() => {
      void fetch(`/api/admin/pages/${pageId}`, {
        body: JSON.stringify({ content }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      })
        .then(async (response) => {
          const body = (await response.json()) as PageResponse;
          if (!response.ok) {
            throw new Error(body.message ?? "Page content could not be saved.");
          }
          setDefinition(body.definition);
          setContent(body.content ?? {});
          setTone("success");
          setMessage("Page content saved and published.");
        })
        .catch((error) => {
          setTone("error");
          setMessage(error instanceof Error ? error.message : "Page content could not be saved.");
        });
    });
  }

  if (!definition && !isLoading) {
    return <PanelMessage label="Page editor was not found." tone="error" />;
  }

  if (!definition) {
    return <PanelMessage label="Loading page editor..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <PageHeader title={definition.title} body={definition.description} />
        <div className="flex flex-wrap gap-3">
          <Button href="/admin/pages" variant="outline">
            All Pages
          </Button>
          <Button href={definition.publicHref} variant="outline">
            View Page
          </Button>
          <Button href="/studio" variant="outline">
            Sanity Studio
          </Button>
        </div>
      </div>

      {message ? <PanelMessage label={message} tone={tone} /> : null}
      {isLoading ? <PanelMessage label="Loading page content..." /> : null}

      <section className="rounded-lg border border-muted-gold/30 bg-muted-gold/10 p-5 text-sm leading-6 text-charcoal shadow-sm">
        <h2 className="font-bold text-charcoal">Editor guide</h2>
        <p className="mt-2 text-charcoal/70">
          Sections are ordered the same way they appear on the public page.
          Button destination links are hidden in Advanced link settings to avoid
          accidental navigation changes.
        </p>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          {definition.sections.map((section) => (
            <SectionEditor
              content={content}
              definition={definition}
              key={section.title}
              section={section}
              onChange={updateField}
            />
          ))}

          <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-steel-gray">
              Saves publish live and revalidate the public Sanity content cache.
            </p>
            <Button disabled={isPending} type="submit" variant="primary">
              {isPending ? "Saving..." : "Save Page"}
            </Button>
          </div>
        </form>

        <PageMap definition={definition} />
      </div>
    </div>
  );
}

function SectionEditor({
  content,
  definition,
  onChange,
  section,
}: {
  content: Record<string, unknown>;
  definition: AdminPageDefinition;
  onChange: (name: string, value: unknown) => void;
  section: AdminPageSection;
}) {
  const visibleFields = section.fields.filter((field) => !field.advanced);
  const advancedFields = section.fields.filter((field) => field.advanced);
  const sectionHref = section.anchor
    ? `${definition.publicHref}#${section.anchor}`
    : definition.publicHref;

  return (
    <section
      className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm"
      id={`editor-${section.anchor ?? section.title.toLowerCase().replaceAll(" ", "-")}`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
            Appears on page as
          </p>
          <h2 className="mt-1 text-xl font-bold text-charcoal">
            {section.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-steel-gray">
            {section.description}
          </p>
        </div>
        {section.anchor ? (
          <Link
            className="text-sm font-semibold text-field-olive underline-offset-4 hover:underline"
            href={sectionHref}
          >
            View this section
          </Link>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {visibleFields.map((field) => (
          <FieldEditor
            content={content}
            field={field}
            key={field.name}
            onChange={onChange}
          />
        ))}
      </div>

      {advancedFields.length > 0 ? (
        <details className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
          <summary className="cursor-pointer text-sm font-bold text-charcoal">
            Advanced link settings
          </summary>
          <p className="mt-2 text-xs leading-5 text-steel-gray">
            These fields change where buttons or cards send visitors. Leave them
            unchanged unless you intentionally want to change navigation.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {advancedFields.map((field) => (
              <FieldEditor
                content={content}
                field={field}
                key={field.name}
                onChange={onChange}
              />
            ))}
          </div>
        </details>
      ) : null}

      <SectionPreview content={content} section={section} />
    </section>
  );
}

function FieldEditor({
  content,
  field,
  onChange,
}: {
  content: Record<string, unknown>;
  field: AdminPageField;
  onChange: (name: string, value: unknown) => void;
}) {
  const value = content[field.name];

  if (field.kind === "image") {
    return (
      <ImageInput
        field={field}
        url={asString(value)}
        onAsset={(assetId, url) => {
          onChange(field.name, url);
          onChange(`${field.name}AssetId`, assetId);
        }}
        onClear={() => {
          onChange(field.name, "");
          onChange(`${field.name}AssetId`, null);
        }}
      />
    );
  }

  if (field.kind === "text") {
    return (
      <label className="text-sm font-semibold text-charcoal md:col-span-2">
        {field.label}
        <textarea
          className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
          required={field.required}
          rows={field.rows ?? 3}
          value={asString(value)}
          onChange={(event) => onChange(field.name, event.target.value)}
        />
        {field.help ? <HelpText>{field.help}</HelpText> : null}
        {field.adminDescription ? <HelpText>{field.adminDescription}</HelpText> : null}
      </label>
    );
  }

  if (field.kind === "stringList") {
    return (
      <label className="text-sm font-semibold text-charcoal md:col-span-2">
        {field.label}
        <textarea
          className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
          rows={5}
          value={asList(value).join("\n")}
          onChange={(event) => onChange(field.name, event.target.value.split("\n"))}
        />
        <HelpText>Put each item on its own line.</HelpText>
        {field.adminDescription ? <HelpText>{field.adminDescription}</HelpText> : null}
      </label>
    );
  }

  if (field.kind === "textItems") {
    return (
      <ObjectListEditor
        field={field}
        keys={["text"]}
        value={asList(value)}
        onChange={(next) => onChange(field.name, next)}
      />
    );
  }

  if (field.kind === "titledSummaries") {
    return (
      <ObjectListEditor
        field={field}
        keys={["title", "summary"]}
        value={asList(value)}
        onChange={(next) => onChange(field.name, next)}
      />
    );
  }

  if (field.kind === "linkCards") {
    return (
      <ObjectListEditor
        field={field}
        keys={["title", "summary", "href"]}
        value={asList(value)}
        onChange={(next) => onChange(field.name, next)}
      />
    );
  }

  if (field.kind === "links") {
    return (
      <ObjectListEditor
        field={field}
        keys={["label", "url"]}
        value={asList(value)}
        onChange={(next) => onChange(field.name, next)}
      />
    );
  }

  if (field.kind === "faqs") {
    return (
      <ObjectListEditor
        field={field}
        keys={["question", "answer"]}
        value={asList(value)}
        onChange={(next) => onChange(field.name, next)}
      />
    );
  }

  if (field.kind === "contactCards") {
    return (
      <ObjectListEditor
        field={field}
        keys={["label", "title", "body", "tone"]}
        options={{ tone: badgeTones }}
        value={asList(value)}
        onChange={(next) => onChange(field.name, next)}
      />
    );
  }

  return (
    <label className="text-sm font-semibold text-charcoal">
      {field.label}
      <input
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        required={field.required}
        type="text"
        value={asString(value)}
        onChange={(event) => onChange(field.name, event.target.value)}
      />
      {field.help ? <HelpText>{field.help}</HelpText> : null}
      {field.adminDescription ? <HelpText>{field.adminDescription}</HelpText> : null}
    </label>
  );
}

function ImageInput({
  field,
  onAsset,
  onClear,
  url,
}: {
  field: AdminPageField;
  onAsset: (assetId: string, url: string) => void;
  onClear: () => void;
  url: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [isUploading, startUpload] = useTransition();

  return (
    <div className="text-sm font-semibold text-charcoal md:col-span-2">
      <p>{field.label}</p>
      {url ? (
        <div className="mt-2 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" className="h-44 w-full object-cover" src={url} />
        </div>
      ) : null}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          accept="image/*"
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm font-normal"
          disabled={isUploading}
          type="file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) {
              return;
            }

            setMessage(null);
            startUpload(() => {
              const formData = new FormData();
              formData.append("file", file);

              void fetch("/api/admin/assets", {
                body: formData,
                method: "POST",
              })
                .then(async (response) => {
                  const body = (await response.json()) as UploadResponse;
                  if (!response.ok || !body.asset) {
                    throw new Error(body.message ?? "Image could not be uploaded.");
                  }
                  onAsset(body.asset.assetId, body.asset.url);
                  event.target.value = "";
                })
                .catch((error) => {
                  setMessage(
                    error instanceof Error
                      ? error.message
                      : "Image could not be uploaded.",
                  );
                });
            });
          }}
        />
        {url ? (
          <button
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold text-charcoal transition hover:bg-neutral-50"
            type="button"
            onClick={onClear}
          >
            Clear
          </button>
        ) : null}
      </div>
      <HelpText>
        Upload JPEG, PNG, or WebP images up to 8 MB. Add alt text in the matching alt text field when the image is meaningful.
      </HelpText>
      {field.adminDescription ? <HelpText>{field.adminDescription}</HelpText> : null}
      {message ? <p className="mt-2 text-sm font-semibold text-medical-red">{message}</p> : null}
    </div>
  );
}

function ObjectListEditor({
  field,
  keys,
  onChange,
  options,
  value,
}: {
  field: AdminPageField;
  keys: string[];
  onChange: (value: Record<string, string>[]) => void;
  options?: Record<string, string[]>;
  value: unknown[];
}) {
  const rows = value.map((item) =>
    item && typeof item === "object" ? (item as Record<string, string>) : {},
  );

  function updateRow(index: number, key: string, nextValue: string) {
    onChange(
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [key]: nextValue } : row,
      ),
    );
  }

  return (
    <div className="md:col-span-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-charcoal">{field.label}</p>
        <button
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold text-charcoal transition hover:bg-neutral-50"
          type="button"
          onClick={() => onChange([...rows, {}])}
        >
          Add Item
        </button>
      </div>
      <div className="mt-3 space-y-3">
        {rows.length ? (
          rows.map((row, index) => (
            <div
              className="rounded-lg border border-neutral-200 bg-neutral-50 p-4"
              key={index}
            >
              <div className="grid gap-3 md:grid-cols-2">
                {keys.map((key) =>
                  options?.[key] ? (
                    <label className="text-xs font-semibold text-charcoal" key={key}>
                      {formatKey(key)}
                      <select
                        className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-normal"
                        value={asString(row[key])}
                        onChange={(event) => updateRow(index, key, event.target.value)}
                      >
                        <option value="">Choose...</option>
                        {options[key].map((option) => (
                          <option key={option} value={option}>
                            {formatKey(option)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <label
                      className={`text-xs font-semibold text-charcoal ${
                        key === "summary" || key === "body" || key === "answer"
                          ? "md:col-span-2"
                          : ""
                      }`}
                      key={key}
                    >
                      {formatKey(key)}
                      {key === "summary" || key === "body" || key === "answer" ? (
                        <textarea
                          className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-normal"
                          rows={3}
                          value={asString(row[key])}
                          onChange={(event) => updateRow(index, key, event.target.value)}
                        />
                      ) : (
                        <input
                          className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-normal"
                          value={asString(row[key])}
                          onChange={(event) => updateRow(index, key, event.target.value)}
                        />
                      )}
                    </label>
                  ),
                )}
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  className="text-sm font-semibold text-medical-red"
                  type="button"
                  onClick={() => onChange(rows.filter((_, rowIndex) => rowIndex !== index))}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-steel-gray">
            No items yet.
          </p>
        )}
      </div>
      {field.kind === "linkCards" ? (
        <HelpText>Support card links must be internal routes that start with /.</HelpText>
      ) : null}
      {field.adminDescription ? <HelpText>{field.adminDescription}</HelpText> : null}
    </div>
  );
}

function PageMap({ definition }: { definition: AdminPageDefinition }) {
  return (
    <aside className="xl:sticky xl:top-6 xl:self-start">
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
          Page Map
        </p>
        <h2 className="mt-2 text-lg font-bold text-charcoal">
          Editable sections
        </h2>
        <div className="mt-4 grid gap-2">
          {definition.sections.map((section) => (
            <a
              className="rounded-lg border border-neutral-200 px-3 py-2 text-sm font-semibold text-charcoal transition hover:border-neutral-300 hover:bg-neutral-50"
              href={`#editor-${section.anchor ?? section.title.toLowerCase().replaceAll(" ", "-")}`}
              key={section.title}
            >
              {section.title}
            </a>
          ))}
        </div>
        <p className="mt-4 text-xs leading-5 text-steel-gray">
          Use each section&apos;s live-page link after saving to check final
          layout.
        </p>
      </section>
    </aside>
  );
}

function SectionPreview({
  content,
  section,
}: {
  content: Record<string, unknown>;
  section: AdminPageSection;
}) {
  const imageField = section.fields.find(
    (field) => field.kind === "image" && asString(content[field.name]),
  );
  const labelField = section.fields.find((field) => field.name.endsWith("Label"));
  const headlineField = section.fields.find(
    (field) =>
      field.name.toLowerCase().includes("headline") ||
      field.name.toLowerCase().includes("heading") ||
      field.name === "businessName",
  );
  const bodyField = section.fields.find(
    (field) =>
      field.name.toLowerCase().includes("body") ||
      field.name.toLowerCase().includes("helptext") ||
      field.name === "tagline",
  );
  const listField = section.fields.find((field) =>
    ["stringList", "textItems", "titledSummaries", "contactCards", "faqs", "linkCards"].includes(field.kind),
  );
  const buttonField = section.fields.find(
    (field) =>
      !field.advanced &&
      (field.name.toLowerCase().includes("ctalabel") ||
        field.label.toLowerCase().includes("button text")),
  );
  const label = labelField ? asString(content[labelField.name]) : "";
  const title = headlineField ? asString(content[headlineField.name]) : "";
  const body = bodyField ? asString(content[bodyField.name]) : "";
  const button = buttonField ? asString(content[buttonField.name]) : "";
  const items = listField ? asList(content[listField.name]) : [];

  if (!imageField && !label && !title && !body && !button && items.length === 0) {
    return null;
  }

  return (
    <div className="mt-5 rounded-lg border border-neutral-200 bg-[#fbfaf7] p-4">
      <div className="flex flex-col gap-4 lg:flex-row">
        {imageField ? (
          <div className="overflow-hidden rounded-lg border border-neutral-200 bg-charcoal lg:w-56">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              className="h-36 w-full object-cover"
              src={asString(content[imageField.name])}
            />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-steel-gray">
            Section preview
          </p>
          <p className="mt-1 text-xs leading-5 text-steel-gray">
            This preview shows only this editable area, not the full page.
          </p>
          {label ? (
            <span className="mt-3 inline-flex rounded-full border border-field-olive/25 bg-field-olive/10 px-2.5 py-1 text-xs font-semibold text-field-olive">
              {label}
            </span>
          ) : null}
          {title ? (
            <h3 className="mt-3 text-xl font-bold leading-tight text-charcoal">
              {title}
            </h3>
          ) : null}
          {body ? (
            <p className="mt-2 text-sm leading-6 text-charcoal/65">{body}</p>
          ) : null}
          {items.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {items.slice(0, 4).map((item, index) => (
                <span
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-charcoal"
                  key={index}
                >
                  {previewItemTitle(item)}
                </span>
              ))}
              {items.length > 4 ? (
                <span className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-steel-gray">
                  +{items.length - 4} more
                </span>
              ) : null}
            </div>
          ) : null}
          {button ? (
            <div className="mt-4 inline-flex rounded-lg bg-medical-red px-4 py-2 text-sm font-semibold text-white">
              {button}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function previewItemTitle(item: unknown) {
  if (typeof item === "string") {
    return item;
  }

  if (item && typeof item === "object") {
    const value = item as Record<string, unknown>;
    return (
      asString(value.title) ||
      asString(value.label) ||
      asString(value.question) ||
      asString(value.text) ||
      "Item"
    );
  }

  return "Item";
}

function formatKey(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .split(/[-_\s]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function HelpText({ children }: { children: React.ReactNode }) {
  return <span className="mt-1 block text-xs leading-5 text-steel-gray">{children}</span>;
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
  tone?: "error" | "neutral" | "success";
}) {
  const toneClass =
    tone === "error"
      ? "border-medical-red/25 bg-medical-red/10 text-medical-red"
      : tone === "success"
        ? "border-field-olive/25 bg-field-olive/10 text-field-olive"
        : "border-neutral-200 bg-white text-steel-gray";

  return (
    <div className={`rounded-lg border p-5 text-sm font-semibold shadow-sm ${toneClass}`}>
      {label}{" "}
      {tone === "error" ? (
        <Link className="underline" href="/studio">
          Open Sanity Studio
        </Link>
      ) : null}
    </div>
  );
}
