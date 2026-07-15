import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/error-response";
import {
  getAdminPage,
  updateAdminPage,
  type AdminPagePayload,
} from "@/lib/sanity/page-admin";

export const dynamic = "force-dynamic";

type AdminPageRouteContext = {
  params: Promise<{ pageId: string }>;
};

export async function GET(_request: Request, context: AdminPageRouteContext) {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const { pageId } = await context.params;

  try {
    const page = await getAdminPage(pageId);

    if (!page) {
      return NextResponse.json({ message: "Page editor was not found." }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    return adminErrorResponse(error, "Page content could not be loaded.", "page-load");
  }
}

export async function PATCH(request: Request, context: AdminPageRouteContext) {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const { pageId } = await context.params;
  let payload: AdminPagePayload;

  try {
    payload = (await request.json()) as AdminPagePayload;
  } catch {
    return NextResponse.json(
      { message: "Invalid page content payload." },
      { status: 400 },
    );
  }

  try {
    const page = await updateAdminPage(pageId, payload);

    if (!page) {
      return NextResponse.json({ message: "Page editor was not found." }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    return adminErrorResponse(error, "Page content could not be saved.", "page-update");
  }
}
