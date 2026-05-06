import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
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
    return NextResponse.json(
      {
        message:
          error instanceof Error && error.message
            ? error.message
            : "Class could not be duplicated.",
      },
      { status: 500 },
    );
  }
}

