import { NextResponse } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { requireAdminToken } from "@/lib/admin/auth";
import { getAdminClass } from "@/lib/sanity/admin-write";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const { id } = await params;

  try {
    const classItem = await getAdminClass(id);

    if (!classItem) {
      return NextResponse.json(
        { message: "Class not found." },
        { status: 404 },
      );
    }

    const roster = await fetchQuery(
      api.admin.getClassRoster,
      { classSlug: classItem.slug },
      { token: auth.token },
    );

    return NextResponse.json({ classItem, roster });
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Roster could not be loaded.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
