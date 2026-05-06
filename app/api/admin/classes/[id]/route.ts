import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import type { AdminClassFormData } from "@/lib/admin/classes";
import {
  getAdminClass,
  listAdminClassInstructors,
  updateAdminClass,
} from "@/lib/sanity/admin-write";

export const dynamic = "force-dynamic";

function errorResponse(error: unknown, fallback: string, status = 400) {
  return NextResponse.json(
    {
      message: error instanceof Error && error.message ? error.message : fallback,
    },
    { status },
  );
}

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
      getAdminClass(id),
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
    return errorResponse(error, "Class could not be loaded.", 500);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  let payload: AdminClassFormData;
  try {
    payload = (await request.json()) as AdminClassFormData;
  } catch {
    return NextResponse.json(
      { message: "Invalid class payload." },
      { status: 400 },
    );
  }

  const { id } = await params;

  try {
    const classItem = await updateAdminClass(id, payload);
    return NextResponse.json({ classItem });
  } catch (error) {
    return errorResponse(error, "Class could not be saved.");
  }
}

