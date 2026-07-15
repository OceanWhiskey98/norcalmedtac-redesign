import { classes as fallbackClasses } from "../lib/data";
import { fetchWithTimeout } from "../lib/http/fetch-with-timeout";
import type { ClassStatus } from "../lib/data";

export type ClassRegistrationPolicy = {
  capacity: number;
  slug: string;
  status: ClassStatus;
  unitPriceCents: number;
};

export type ClassAuthorityResult =
  | { policy: ClassRegistrationPolicy; status: "found" }
  | { status: "missing" }
  | { status: "unavailable" };

type SanityClassDocument = {
  capacity?: unknown;
  price?: unknown;
  slug?: unknown;
  status?: unknown;
};

type SanityAuthorityResponse = {
  result?: {
    classCount?: unknown;
    matchingClass?: SanityClassDocument | null;
  };
};

const authorityQuery = `{
  "matchingClass": *[_type == "scheduledClass" && slug.current == $slug][0] {
    capacity,
    price,
    "slug": slug.current,
    status
  },
  "classCount": count(*[_type == "scheduledClass" && defined(slug.current)])
}`;

function normalizeStatus(value: unknown): ClassStatus {
  switch (value) {
    case "limited":
    case "waitlist":
    case "closed":
      return value;
    case "full":
    case "soldOut":
      return "full";
    case "open":
    case null:
    case undefined:
      return "open";
    default:
      throw new Error("Invalid class status.");
  }
}

function normalizePolicy(document: SanityClassDocument): ClassRegistrationPolicy {
  if (
    typeof document.slug !== "string" ||
    typeof document.capacity !== "number" ||
    !Number.isInteger(document.capacity) ||
    document.capacity < 0 ||
    typeof document.price !== "number" ||
    !Number.isFinite(document.price) ||
    document.price < 0
  ) {
    throw new Error("Invalid authoritative class data.");
  }

  return {
    capacity: document.capacity,
    slug: document.slug,
    status: normalizeStatus(document.status),
    unitPriceCents: Math.round(document.price * 100),
  };
}

function fallbackPolicy(slug: string): ClassAuthorityResult {
  const trainingClass = fallbackClasses.find((item) => item.slug === slug);
  if (!trainingClass) {
    return { status: "missing" };
  }

  return {
    policy: {
      capacity: trainingClass.capacity,
      slug: trainingClass.slug,
      status: trainingClass.status,
      unitPriceCents: Math.round(trainingClass.price * 100),
    },
    status: "found",
  };
}

export async function resolveClassRegistrationPolicy(
  slug: string,
): Promise<ClassAuthorityResult> {
  const projectId = process.env.SANITY_PROJECT_ID?.trim();
  const dataset = process.env.SANITY_DATASET?.trim();

  if (!projectId && !dataset) {
    return fallbackPolicy(slug);
  }
  if (!projectId || !dataset) {
    return { status: "unavailable" };
  }

  const apiVersion = process.env.SANITY_API_VERSION?.trim() || "2025-01-01";
  if (
    !/^[a-z0-9-]+$/.test(projectId) ||
    !/^[A-Za-z0-9_-]+$/.test(dataset) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(apiVersion)
  ) {
    return { status: "unavailable" };
  }

  const url = new URL(
    `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${encodeURIComponent(dataset)}`,
  );
  url.searchParams.set("query", authorityQuery);
  url.searchParams.set("$slug", JSON.stringify(slug));

  try {
    const response = await fetchWithTimeout(
      url,
      { headers: { accept: "application/json" } },
      8_000,
    );
    if (!response.ok) {
      return { status: "unavailable" };
    }

    const payload = (await response.json()) as SanityAuthorityResponse;
    const result = payload.result;
    if (!result || typeof result.classCount !== "number") {
      return { status: "unavailable" };
    }

    if (result.matchingClass) {
      return { policy: normalizePolicy(result.matchingClass), status: "found" };
    }

    return result.classCount === 0 ? fallbackPolicy(slug) : { status: "missing" };
  } catch {
    return { status: "unavailable" };
  }
}
