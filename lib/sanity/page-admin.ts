import "server-only";
import { groq } from "next-sanity";
import { revalidateTag } from "next/cache";
import {
  aboutPageContent,
  calendarPageContent,
  classesPageContent,
  contactPageContent,
  groupTrainingPageContent,
  homepageContent,
  registrationPageContent,
  siteSettings,
} from "@/lib/data";
import {
  getAdminPageDefinition,
  getAdminPageFields,
  type AdminPageDefinition,
  type AdminPageField,
} from "@/lib/admin/pages";
import { SANITY_CACHE_TAG } from "@/lib/sanity/cache";
import { requireSanityWriteClient } from "@/lib/sanity/admin-write";

export type AdminPageContent = Record<string, unknown>;

export type AdminPagePayload = {
  content: AdminPageContent;
};

const imageFieldNames = new Set([
  "heroBackgroundImage",
  "heroImage",
  "sectionImage",
  "finalCtaBackgroundImage",
  "logo",
  "missionImage",
  "instructorImage",
  "privateClassImage",
  "teamTrainingImage",
  "credentialsBackgroundImage",
]);

function isImageField(field: AdminPageField) {
  return field.kind === "image" || imageFieldNames.has(field.name);
}

function isObjectListKind(field: AdminPageField) {
  return (
    field.kind === "contactCards" ||
    field.kind === "faqs" ||
    field.kind === "linkCards" ||
    field.kind === "links" ||
    field.kind === "textItems" ||
    field.kind === "titledSummaries"
  );
}

function fieldProjection(field: AdminPageField) {
  if (isImageField(field)) {
    return `"${field.name}": ${field.name}.asset->url, "${field.name}AssetId": ${field.name}.asset._ref`;
  }

  if (field.kind === "stringList") {
    return field.name;
  }

  if (isObjectListKind(field)) {
    return `${field.name}[]`;
  }

  return field.name;
}

function buildPageQuery(definition: AdminPageDefinition) {
  const fields = getAdminPageFields(definition)
    .map(fieldProjection)
    .join(",\n    ");

  return groq`
    *[_type == $documentType && _id == $documentId][0] {
      _id,
      _type,
      ${fields}
    }
  `;
}

function fallbackContentForPage(id: string): AdminPageContent {
  switch (id) {
    case "site":
      return { ...siteSettings };
    case "home":
      return { ...homepageContent };
    case "about":
      return { ...aboutPageContent };
    case "group-training":
      return { ...groupTrainingPageContent };
    case "contact":
      return { ...contactPageContent };
    case "classes":
      return { ...classesPageContent };
    case "calendar":
      return { ...calendarPageContent };
    case "registration":
      return { ...registrationPageContent };
    default:
      return {};
  }
}

function mergeFallbackContent(
  fallback: AdminPageContent,
  content: AdminPageContent | null,
) {
  return {
    ...fallback,
    ...(content ?? {}),
  };
}

function isInternalHrefField(name: string) {
  return name.endsWith("Href") || name === "href";
}

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringList(value: unknown) {
  return Array.isArray(value)
    ? value.map(cleanString).filter(Boolean)
    : [];
}

function cleanObjectList(value: unknown, allowedKeys: string[]) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const source = item as Record<string, unknown>;
      const cleaned: Record<string, string> = {};
      allowedKeys.forEach((key) => {
        cleaned[key] = cleanString(source[key]);
      });

      const primary = cleaned.title ?? cleaned.label ?? cleaned.question ?? cleaned.text;
      return primary ? cleaned : null;
    })
    .filter((item): item is Record<string, string> => item !== null);
}

function allowedObjectKeys(field: AdminPageField) {
  switch (field.kind) {
    case "contactCards":
      return ["label", "title", "body", "tone"];
    case "faqs":
      return ["question", "answer"];
    case "linkCards":
      return ["title", "summary", "href"];
    case "links":
      return ["label", "url"];
    case "textItems":
      return ["text"];
    case "titledSummaries":
      return ["title", "summary"];
    default:
      return [];
  }
}

function validateInternalLinks(value: unknown, fieldName: string, errors: string[]) {
  if (typeof value !== "string" || !value.trim()) {
    return;
  }

  if (!value.trim().startsWith("/")) {
    errors.push(`${fieldName} must be an internal route that starts with /.`);
  }
}

function validateObjectLinks(value: unknown, field: AdminPageField, errors: string[]) {
  if (!Array.isArray(value)) {
    return;
  }

  value.forEach((item, index) => {
    if (!item || typeof item !== "object") {
      return;
    }

    const source = item as Record<string, unknown>;
    const href = source.href;
    if (typeof href === "string" && href.trim() && !href.trim().startsWith("/")) {
      errors.push(`${field.label} item ${index + 1} link must start with /.`);
    }
  });
}

function imagePatchFromAsset(assetId: unknown) {
  if (assetId === null) {
    return null;
  }

  if (typeof assetId !== "string" || !assetId.trim()) {
    return undefined;
  }

  if (!assetId.startsWith("image-")) {
    throw new Error("Invalid Sanity image asset id.");
  }

  return {
    _type: "image",
    asset: {
      _ref: assetId,
      _type: "reference",
    },
  };
}

function buildPatch(definition: AdminPageDefinition, content: AdminPageContent) {
  const errors: string[] = [];
  const set: Record<string, unknown> = {
    _type: definition.documentType,
  };
  const unset: string[] = [];

  getAdminPageFields(definition).forEach((field) => {
    if (isImageField(field)) {
      const assetPatch = imagePatchFromAsset(content[`${field.name}AssetId`]);

      if (assetPatch === null) {
        unset.push(field.name);
      } else if (assetPatch) {
        set[field.name] = assetPatch;
      }

      return;
    }

    if (field.kind === "stringList") {
      set[field.name] = cleanStringList(content[field.name]);
      return;
    }

    if (isObjectListKind(field)) {
      const value = content[field.name];
      validateObjectLinks(value, field, errors);
      set[field.name] = cleanObjectList(value, allowedObjectKeys(field));
      return;
    }

    const value = cleanString(content[field.name]);
    if (field.required && !value) {
      errors.push(`${field.label} is required.`);
    }

    if (isInternalHrefField(field.name)) {
      validateInternalLinks(value, field.label, errors);
    }

    set[field.name] = value;
  });

  if (errors.length > 0) {
    throw new Error(errors.join(" "));
  }

  return { set, unset };
}

export async function getAdminPages() {
  const client = requireSanityWriteClient();

  const rows = await Promise.all(
    getAdminPageDefinitions().map(async (definition) => {
      const existing = await client.fetch<{ _id?: string } | null>(
        groq`*[_type == $documentType && _id == $documentId][0] { _id }`,
        {
          documentId: definition.documentId,
          documentType: definition.documentType,
        },
      );

      return {
        ...definition,
        exists: Boolean(existing?._id),
      };
    }),
  );

  return rows;
}

export function getAdminPageDefinitions() {
  return getAdminPageIds().map((id) => {
    const definition = getAdminPageDefinition(id);
    if (!definition) {
      throw new Error(`Unknown admin page id: ${id}`);
    }
    return definition;
  });
}

function getAdminPageIds() {
  return [
    "site",
    "home",
    "about",
    "group-training",
    "contact",
    "classes",
    "calendar",
    "registration",
  ];
}

export async function getAdminPage(id: string) {
  const definition = getAdminPageDefinition(id);

  if (!definition) {
    return null;
  }

  const client = requireSanityWriteClient();
  const content = await client.fetch<AdminPageContent | null>(
    buildPageQuery(definition),
    {
      documentId: definition.documentId,
      documentType: definition.documentType,
    },
  );

  return {
    definition,
    content: mergeFallbackContent(fallbackContentForPage(id), content),
  };
}

export async function updateAdminPage(id: string, payload: AdminPagePayload) {
  const definition = getAdminPageDefinition(id);

  if (!definition) {
    return null;
  }

  const client = requireSanityWriteClient();
  const { set, unset } = buildPatch(definition, payload.content ?? {});
  await client.createIfNotExists({
    _id: definition.documentId,
    _type: definition.documentType,
  });

  let patch = client.patch(definition.documentId).set(set);

  if (unset.length > 0) {
    patch = patch.unset(unset);
  }

  await patch.commit();
  revalidateTag(SANITY_CACHE_TAG, { expire: 0 });

  return getAdminPage(id);
}

export async function uploadAdminImage(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image uploads are supported.");
  }

  const maxBytes = 8 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error("Images must be 8 MB or smaller.");
  }

  const client = requireSanityWriteClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const asset = await client.assets.upload("image", buffer, {
    contentType: file.type,
    filename: file.name || "admin-upload",
  });

  revalidateTag(SANITY_CACHE_TAG, { expire: 0 });

  return {
    assetId: asset._id,
    url: asset.url,
  };
}
