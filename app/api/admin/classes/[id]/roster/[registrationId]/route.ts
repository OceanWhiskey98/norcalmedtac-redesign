import { NextResponse } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { requireAdminToken } from "@/lib/admin/auth";
import { adminErrorResponse } from "@/lib/admin/error-response";
import {
  getAdminClass,
  updateAdminClassSeatDisplay,
} from "@/lib/sanity/admin-write";

type RosterAction = "drop" | "promote" | "promote_over_capacity";

type RosterActionBody = {
  action?: RosterAction;
};

const validActions = new Set<RosterAction>([
  "drop",
  "promote",
  "promote_over_capacity",
]);

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; registrationId: string }> },
) {
  const auth = await requireAdminToken();

  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  let body: RosterActionBody;
  try {
    body = (await request.json()) as RosterActionBody;
  } catch {
    return NextResponse.json(
      { message: "Invalid roster action." },
      { status: 400 },
    );
  }

  if (!body.action || !validActions.has(body.action)) {
    return NextResponse.json(
      { message: "Invalid roster action." },
      { status: 400 },
    );
  }

  const { id, registrationId } = await params;
  const classItem = await getAdminClass(id);

  if (!classItem) {
    return NextResponse.json({ message: "Class not found." }, { status: 404 });
  }

  try {
    const roster =
      body.action === "drop"
        ? await fetchMutation(
            api.admin.dropConfirmedRegistration,
            {
              classSlug: classItem.slug,
              id: registrationId as Id<"registrations">,
            },
            { token: auth.token },
          )
        : await fetchMutation(
            api.admin.promoteWaitlistRegistration,
            {
              classCapacity: classItem.capacity,
              classSlug: classItem.slug,
              id: registrationId as Id<"registrations">,
              overrideCapacity: body.action === "promote_over_capacity",
            },
            { token: auth.token },
          );

    const seatsAvailable = Math.max(
      classItem.capacity - roster.confirmedSeatCount,
      0,
    );
    let warning: string | undefined;

    try {
      await updateAdminClassSeatDisplay(id, seatsAvailable);
    } catch (error) {
      console.error("Admin public seat display sync failed.", {
        errorMessage:
          error instanceof Error ? error.message.slice(0, 500) : "Unknown error",
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
      warning = "Roster updated, but public seat display could not be synced.";
    }

    return NextResponse.json({
      classItem: { ...classItem, seatsAvailable },
      roster,
      warning,
    });
  } catch (error) {
    return adminErrorResponse(
      error,
      "Roster action could not be completed.",
      "roster-action",
      400,
    );
  }
}
