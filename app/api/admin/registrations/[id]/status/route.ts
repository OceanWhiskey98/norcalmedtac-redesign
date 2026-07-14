import { NextResponse } from "next/server";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { adminErrorResponse } from "@/lib/admin/error-response";
import { getClassBySlug } from "@/lib/sanity/classes";

type RegistrationStatus = "pending" | "confirmed" | "waitlist_requested" | "canceled";

type StatusRequestBody = {
  status?: RegistrationStatus;
};

const validStatuses = new Set<RegistrationStatus>([
  "pending",
  "confirmed",
  "waitlist_requested",
  "canceled",
]);

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = await convexAuthNextjsToken();

  if (!token) {
    return NextResponse.json({ message: "Not authenticated." }, { status: 401 });
  }

  let body: StatusRequestBody;
  try {
    body = (await request.json()) as StatusRequestBody;
  } catch {
    return NextResponse.json({ message: "Invalid status update." }, { status: 400 });
  }

  if (!body.status || !validStatuses.has(body.status)) {
    return NextResponse.json({ message: "Invalid registration status." }, { status: 400 });
  }

  const { id } = await params;
  const registrationId = id as Id<"registrations">;
  const registration = await fetchQuery(
    api.admin.getRegistration,
    { id: registrationId },
    { token },
  );

  if (!registration) {
    return NextResponse.json({ message: "Registration not found." }, { status: 404 });
  }

  let classCapacity: number | undefined;
  const currentlyConsumesCapacity =
    !registration.canceledAt &&
    (registration.registrationStatus === "pending" ||
      registration.registrationStatus === "confirmed");
  const nextConsumesCapacity =
    body.status === "pending" || body.status === "confirmed";

  if (!currentlyConsumesCapacity && nextConsumesCapacity) {
    const trainingClass = await getClassBySlug(registration.classSlug);

    if (!trainingClass) {
      return NextResponse.json(
        { message: "Class capacity could not be verified." },
        { status: 409 },
      );
    }

    classCapacity = trainingClass.capacity;
  }

  try {
    const updatedRegistration = await fetchMutation(
      api.admin.updateRegistrationStatus,
      {
        id: registrationId,
        status: body.status,
        ...(classCapacity === undefined ? {} : { classCapacity }),
      },
      { token },
    );

    return NextResponse.json({ registration: updatedRegistration });
  } catch (error) {
    return adminErrorResponse(
      error,
      "Registration status could not be updated.",
      "registration-status-update",
      400,
    );
  }
}
