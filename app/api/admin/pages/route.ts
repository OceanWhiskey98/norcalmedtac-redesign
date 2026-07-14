import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/error-response";
import { getAdminPages } from "@/lib/sanity/page-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  try {
    const pages = await getAdminPages();
    return NextResponse.json({ pages });
  } catch (error) {
    return adminErrorResponse(error, "Pages could not be loaded.", "pages-list");
  }
}
