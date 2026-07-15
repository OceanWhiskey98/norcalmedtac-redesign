import "server-only";
import { fetchWithTimeout } from "@/lib/http/fetch-with-timeout";

type SubmissionPath =
  | "api/submissions/contact"
  | "api/submissions/group-training"
  | "api/submissions/registration";

type SubmissionResponse = {
  body: Record<string, unknown>;
  status: number;
};

function getSubmissionConfiguration() {
  const siteUrl = process.env.NEXT_PUBLIC_CONVEX_SITE_URL?.trim();
  const secret = process.env.CONVEX_SUBMISSION_SECRET?.trim();

  if (!siteUrl || !secret || secret.length < 32) {
    throw new Error("Convex submission service is not configured.");
  }

  const parsedSiteUrl = new URL(siteUrl);
  if (
    parsedSiteUrl.protocol !== "https:" &&
    !(parsedSiteUrl.protocol === "http:" && parsedSiteUrl.hostname === "localhost")
  ) {
    throw new Error("Convex submission service URL is invalid.");
  }

  return { secret, siteUrl: parsedSiteUrl };
}

export async function postConvexSubmission(
  path: SubmissionPath,
  body: Record<string, unknown>,
  options: { authToken?: string | null; clientIp?: string | null } = {},
): Promise<SubmissionResponse> {
  const { secret, siteUrl } = getSubmissionConfiguration();
  const endpoint = new URL(path, `${siteUrl.toString().replace(/\/$/, "")}/`);
  const headers = new Headers({
    "content-type": "application/json",
    "x-norcal-submission-secret": secret,
  });

  if (options.authToken) {
    headers.set("authorization", `Bearer ${options.authToken}`);
  }
  if (options.clientIp) {
    headers.set("x-norcal-client-ip", options.clientIp.slice(0, 128));
  }

  const response = await fetchWithTimeout(
    endpoint,
    {
      body: JSON.stringify(body),
      cache: "no-store",
      headers,
      method: "POST",
    },
    10_000,
  );

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch {
    responseBody = {};
  }

  return {
    body:
      responseBody && typeof responseBody === "object" && !Array.isArray(responseBody)
        ? (responseBody as Record<string, unknown>)
        : {},
    status: response.status,
  };
}
