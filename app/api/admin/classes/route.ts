import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import type { AdminClassFormData } from "@/lib/admin/classes";
import {
  createAdminClass,
  listAdminClasses,
  listAdminClassInstructors,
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

export async function GET() {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  try {
    const [classes, instructors] = await Promise.all([
      listAdminClasses(),
      listAdminClassInstructors(),
    ]);

    return NextResponse.json({ classes, instructors });
  } catch (error) {
    return errorResponse(error, "Classes could not be loaded.", 500);
  }
}

export async function POST(request: Request) {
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

  try {
    const classItem = await createAdminClass(payload);
    return NextResponse.json({ classItem }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Class could not be saved.");
  }
}

