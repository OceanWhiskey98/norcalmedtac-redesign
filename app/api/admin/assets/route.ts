import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import { uploadAdminImage } from "@/lib/sanity/page-admin";

export const dynamic = "force-dynamic";

function errorResponse(error: unknown, fallback: string, status = 400) {
  return NextResponse.json(
    {
      message: error instanceof Error && error.message ? error.message : fallback,
    },
    { status },
  );
}

export async function POST(request: Request) {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: "Invalid upload payload." }, { status: 400 });
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "Image file is required." }, { status: 400 });
  }

  try {
    const asset = await uploadAdminImage(file);
    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Image could not be uploaded.");
  }
}
