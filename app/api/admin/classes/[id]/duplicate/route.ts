import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/error-response";
import {
  duplicateAdminClassPayload,
  listAdminClassInstructors,
} from "@/lib/sanity/admin-write";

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
    const [classItem, instructors] = await Promise.all([
      duplicateAdminClassPayload(id),
      listAdminClassInstructors(),
    ]);

    if (!classItem) {
      return NextResponse.json(
        { message: "Class not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ classItem, instructors });
  } catch (error) {
    return adminErrorResponse(
      error,
      "Class could not be duplicated.",
      "class-duplicate",
    );
  }
}
