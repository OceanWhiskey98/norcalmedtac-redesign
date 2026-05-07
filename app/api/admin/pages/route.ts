import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import { getAdminPages } from "@/lib/sanity/page-admin";

export const dynamic = "force-dynamic";

function errorResponse(error: unknown, fallback: string, status = 400) {
  return NextResponse.json(
    {
      message: error instanceof Error && error.message ? error.message : fallback,
    },
    { status },
  );
}

export async function GET() {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  try {
    const pages = await getAdminPages();
    return NextResponse.json({ pages });
  } catch (error) {
    return errorResponse(error, "Pages could not be loaded.", 500);
  }
}
