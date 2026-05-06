import "server-only";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

export type AdminAuthResult =
  | { ok: true; token: string }
  | { message: string; ok: false; status: 401 | 403 };

export async function requireAdminToken(): Promise<AdminAuthResult> {
  const token = await convexAuthNextjsToken();

  if (!token) {
    return { message: "Not authenticated.", ok: false, status: 401 };
  }

  const viewer = await fetchQuery(api.admin.viewer, {}, { token });

  if (!viewer.isAdmin) {
    return { message: "Unauthorized.", ok: false, status: 403 };
  }

  return { ok: true, token };
}
