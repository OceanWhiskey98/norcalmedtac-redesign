import { NextResponse } from "next/server";
import { requireAdminToken } from "@/lib/admin/auth";
import {
  getAdminPage,
  updateAdminPage,
  type AdminPagePayload,
} from "@/lib/sanity/page-admin";

export const dynamic = "force-dynamic";

type AdminPageRouteContext = {
  params: Promise<{ pageId: string }>;
};

function errorResponse(error: unknown, fallback: string, status = 400) {
  return NextResponse.json(
    {
      message: error instanceof Error && error.message ? error.message : fallback,
    },
    { status },
  );
}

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
    return errorResponse(error, "Page content could not be loaded.", 500);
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
    return errorResponse(error, "Page content could not be saved.");
  }
}
