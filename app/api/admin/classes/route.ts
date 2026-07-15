import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/error-response";
import type { AdminClassFormData } from "@/lib/admin/classes";
import {
  createAdminClass,
  listAdminClasses,
  listAdminClassInstructors,
} from "@/lib/sanity/admin-write";

export const dynamic = "force-dynamic";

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
    return adminErrorResponse(error, "Classes could not be loaded.", "classes-list");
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
    return adminErrorResponse(error, "Class could not be saved.", "class-create");
  }
}
