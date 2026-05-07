"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  adminPageDefinitions,
  getAdminPageDefinition,
  type AdminPageDefinition,
  type AdminPageField,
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

  const fields = useMemo(
    () => definition?.sections.flatMap((section) => section.fields) ?? [],
    [definition],
  );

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

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          {definition.sections.map((section) => (
            <section
              className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm"
              key={section.title}
            >
              <h2 className="text-lg font-bold text-charcoal">{section.title}</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {section.fields.map((field) => (
                  <FieldEditor
                    content={content}
                    field={field}
                    key={field.name}
                    onChange={updateField}
                  />
                ))}
              </div>
            </section>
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

        <PagePreview content={content} definition={definition} fields={fields} />
      </div>
    </div>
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
    </div>
  );
}

function PagePreview({
  content,
  definition,
  fields,
}: {
  content: Record<string, unknown>;
  definition: AdminPageDefinition;
  fields: AdminPageField[];
}) {
  const imageField = fields.find((field) => field.kind === "image" && asString(content[field.name]));
  const title =
    asString(content.heroHeadline) ||
    asString(content.businessName) ||
    definition.title;
  const label = asString(content.heroLabel) || "Preview";
  const body =
    asString(content.heroBody) ||
    asString(content.tagline) ||
    definition.description;
  const primaryCta = asString(content.primaryCtaLabel || content.groupTrainingCtaLabel);

  return (
    <aside className="xl:sticky xl:top-6 xl:self-start">
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
          Inline Preview
        </p>
        <div className="mt-4 overflow-hidden rounded-lg border border-neutral-200 bg-[#fbfaf7]">
          {imageField ? (
            <div className="relative h-44 bg-charcoal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                className="h-full w-full object-cover opacity-80"
                src={asString(content[imageField.name])}
              />
            </div>
          ) : null}
          <div className="p-5">
            <span className="inline-flex rounded-full border border-field-olive/25 bg-field-olive/10 px-2.5 py-1 text-xs font-semibold text-field-olive">
              {label}
            </span>
            <h2 className="mt-4 text-2xl font-bold leading-tight text-charcoal">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-charcoal/65">{body}</p>
            {primaryCta ? (
              <div className="mt-5 rounded-lg bg-medical-red px-4 py-3 text-center text-sm font-semibold text-white">
                {primaryCta}
              </div>
            ) : null}
          </div>
        </div>
        <p className="mt-4 text-xs leading-5 text-steel-gray">
          Preview is simplified. Open the public page after saving for final layout QA.
        </p>
      </section>
    </aside>
  );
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
