"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { Doc } from "@/convex/_generated/dataModel";
import type { AdminClassListItem } from "@/lib/admin/classes";

type RosterData = {
  confirmed: Doc<"registrations">[];
  confirmedSeatCount: number;
  waitlist: Doc<"registrations">[];
  waitlistSeatCount: number;
};

type RosterResponse = {
  classItem: AdminClassListItem;
  message?: string;
  roster: RosterData;
  warning?: string;
};

type RosterAction = "drop" | "promote" | "promote_over_capacity";

function formatDateTime(timestamp: number | undefined) {
  if (!timestamp) {
    return "Not updated";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

function formatClassDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function formatLabel(value: string) {
  return value
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function contactName(registration: Doc<"registrations">) {
  return `${registration.firstName} ${registration.lastName}`;
}

function overCapacityCount(classItem: AdminClassListItem, roster: RosterData) {
  return Math.max(roster.confirmedSeatCount - classItem.capacity, 0);
}

export function AdminClassRosterView({ id }: { id: string }) {
  const [classItem, setClassItem] = useState<AdminClassListItem | null>(null);
  const [roster, setRoster] = useState<RosterData | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<"error" | "success">("success");
  const [isLoading, setIsLoading] = useState(true);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let isActive = true;

    void fetch(`/api/admin/classes/${encodeURIComponent(id)}/roster`)
      .then(async (response) => {
        const body = (await response.json()) as RosterResponse;
        if (!response.ok) {
          throw new Error(body.message ?? "Roster could not be loaded.");
        }
        if (isActive) {
          setClassItem(body.classItem);
          setRoster(body.roster);
        }
      })
      .catch((error) => {
        if (isActive) {
          setMessageTone("error");
          setMessage(
            error instanceof Error ? error.message : "Roster could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  const availableDisplaySeats = useMemo(() => {
    if (!classItem || !roster) {
      return 0;
    }

    return Math.max(classItem.capacity - roster.confirmedSeatCount, 0);
  }, [classItem, roster]);

  function runRosterAction(
    registrationId: string,
    action: RosterAction,
    successMessage: string,
  ) {
    setMessage(null);
    setActiveActionId(registrationId);

    startTransition(() => {
      void fetch(
        `/api/admin/classes/${encodeURIComponent(id)}/roster/${encodeURIComponent(registrationId)}`,
        {
          body: JSON.stringify({ action }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        },
      )
        .then(async (response) => {
          const body = (await response.json()) as RosterResponse;
          if (!response.ok) {
            throw new Error(body.message ?? "Roster action failed.");
          }

          setClassItem(body.classItem);
          setRoster(body.roster);
          setMessageTone(body.warning ? "error" : "success");
          setMessage(body.warning ?? successMessage);
        })
        .catch((error) => {
          setMessageTone("error");
          setMessage(
            error instanceof Error ? error.message : "Roster action failed.",
          );
        })
        .finally(() => {
          setActiveActionId(null);
        });
    });
  }

  if (isLoading) {
    return <PanelMessage label="Loading roster..." />;
  }

  if (!classItem || !roster) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Class Roster"
          body="Roster details could not be loaded for this class."
        />
        <PanelMessage label={message ?? "Roster could not be loaded."} tone="error" />
      </div>
    );
  }

  const overCapacitySeats = overCapacityCount(classItem, roster);

  return (
    <div className="space-y-6 roster-print-scope">
      <style jsx global>{`
        @media print {
          header,
          nav,
          .admin-print-hidden {
            display: none !important;
          }

          body {
            background: white !important;
          }

          .roster-print-scope {
            color: #181a1b !important;
          }

          .roster-print-section {
            break-inside: avoid;
            box-shadow: none !important;
          }
        }
      `}</style>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <PageHeader
          title="Class Roster"
          body="Confirmed roster and waitlist management for this scheduled class."
        />
        <div className="flex flex-wrap gap-3 admin-print-hidden">
          <Button href="/admin/classes" variant="outline">
            Back to Classes
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => window.print()}
          >
            Print Roster
          </Button>
        </div>
      </div>

      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm roster-print-section">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
              {formatLabel(classItem.status)}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-charcoal">
              {classItem.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-steel-gray">
              {formatClassDate(classItem.date)} - {classItem.startTime} to{" "}
              {classItem.endTime} - {classItem.locationName},{" "}
              {classItem.locationCity}, {classItem.locationState}
            </p>
          </div>
          <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:min-w-[32rem] lg:grid-cols-3">
            <Metric label="Capacity" value={classItem.capacity} />
            <Metric label="Confirmed seats" value={roster.confirmedSeatCount} />
            <Metric label="Waitlist requests" value={roster.waitlist.length} />
            <Metric label="Waitlist seats" value={roster.waitlistSeatCount} />
            <Metric label="Public available seats" value={availableDisplaySeats} />
            <Metric label="Class slug" value={classItem.slug} />
          </dl>
        </div>
        {overCapacitySeats > 0 ? (
          <p className="mt-5 rounded-lg border border-medical-red/25 bg-medical-red/10 p-4 text-sm font-semibold text-medical-red">
            This roster is {overCapacitySeats} seat
            {overCapacitySeats === 1 ? "" : "s"} over capacity. Public seat
            availability remains clamped at zero.
          </p>
        ) : null}
        {message ? (
          <p
            className={`mt-5 rounded-lg border p-4 text-sm font-semibold ${
              messageTone === "error"
                ? "border-medical-red/25 bg-medical-red/10 text-medical-red"
                : "border-field-olive/25 bg-field-olive/10 text-field-olive"
            }`}
          >
            {message}
          </p>
        ) : null}
      </section>

      <RosterTable
        actionLabel="Drop from roster"
        emptyLabel="No confirmed students on this roster."
        isPending={isPending}
        rows={roster.confirmed}
        title="Confirmed Roster"
        activeActionId={activeActionId}
        onAction={(registrationId) =>
          runRosterAction(
            registrationId,
            "drop",
            "Student dropped from roster.",
          )
        }
      />

      <RosterTable
        emptyLabel="No active waitlist requests for this class."
        isPending={isPending}
        rows={roster.waitlist}
        title="Waitlist"
        activeActionId={activeActionId}
        waitlist
        onAction={(registrationId) =>
          runRosterAction(
            registrationId,
            "promote",
            "Waitlist request promoted to roster.",
          )
        }
        onOverrideAction={(registrationId) =>
          runRosterAction(
            registrationId,
            "promote_over_capacity",
            "Waitlist request promoted over capacity.",
          )
        }
      />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-steel-gray">
        {label}
      </dt>
      <dd className="mt-1 font-semibold text-charcoal">{value}</dd>
    </div>
  );
}

function RosterTable({
  actionLabel,
  activeActionId,
  emptyLabel,
  isPending,
  onAction,
  onOverrideAction,
  rows,
  title,
  waitlist = false,
}: {
  actionLabel?: string;
  activeActionId: string | null;
  emptyLabel: string;
  isPending: boolean;
  onAction: (registrationId: string) => void;
  onOverrideAction?: (registrationId: string) => void;
  rows: Doc<"registrations">[];
  title: string;
  waitlist?: boolean;
}) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm roster-print-section">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-charcoal">{title}</h2>
          <p className="mt-1 text-sm text-steel-gray">
            {waitlist
              ? "Oldest active waitlist requests appear first."
              : "Confirmed students currently on the active roster."}
          </p>
        </div>
        <p className="text-sm font-semibold text-charcoal">{rows.length} records</p>
      </div>

      {rows.length ? (
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-xs font-semibold uppercase tracking-wide text-steel-gray">
                {waitlist ? <th className="px-3 py-3">Position</th> : null}
                <th className="px-3 py-3">Student</th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">Seats</th>
                <th className="px-3 py-3">Submitted notes</th>
                <th className="px-3 py-3">Submitted</th>
                <th className="px-3 py-3">Last updated</th>
                <th className="px-3 py-3 admin-print-hidden">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((registration, index) => (
                <tr
                  className="border-b border-neutral-100 align-top last:border-b-0"
                  key={registration._id}
                >
                  {waitlist ? (
                    <td className="px-3 py-4 font-semibold text-charcoal">
                      #{index + 1}
                    </td>
                  ) : null}
                  <td className="px-3 py-4 font-semibold text-charcoal">
                    {contactName(registration)}
                  </td>
                  <td className="px-3 py-4 text-charcoal/70">
                    <div>{registration.email}</div>
                    <div>{registration.phone}</div>
                  </td>
                  <td className="px-3 py-4 text-charcoal/70">
                    {registration.seats}
                  </td>
                  <td className="max-w-xs px-3 py-4 text-charcoal/70">
                    {registration.notes || "No notes submitted."}
                  </td>
                  <td className="px-3 py-4 text-charcoal/70">
                    {formatDateTime(registration._creationTime)}
                  </td>
                  <td className="px-3 py-4 text-charcoal/70">
                    {registration.updatedAt
                      ? `${formatDateTime(registration.updatedAt)} by ${
                          registration.updatedByEmail ?? "staff"
                        }`
                      : "Not updated"}
                  </td>
                  <td className="px-3 py-4 admin-print-hidden">
                    <div className="flex min-w-48 flex-col gap-2">
                      <button
                        className="min-h-10 rounded-lg border border-neutral-300 px-3 text-sm font-semibold text-charcoal transition hover:border-field-olive hover:text-field-olive disabled:opacity-60"
                        disabled={isPending || activeActionId === registration._id}
                        type="button"
                        onClick={() => onAction(registration._id)}
                      >
                        {activeActionId === registration._id
                          ? "Updating..."
                          : actionLabel ?? "Add to roster"}
                      </button>
                      {onOverrideAction ? (
                        <button
                          className="min-h-10 rounded-lg border border-medical-red/35 px-3 text-sm font-semibold text-medical-red transition hover:bg-medical-red/10 disabled:opacity-60"
                          disabled={isPending || activeActionId === registration._id}
                          type="button"
                          onClick={() => onOverrideAction(registration._id)}
                        >
                          Add over capacity
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-5 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-6 text-sm font-semibold text-steel-gray">
          {emptyLabel}
        </p>
      )}
    </section>
  );
}

function PageHeader({ body, title }: { body: string; title: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
        Admin
      </p>
      <h1 className="mt-2 text-3xl font-bold text-charcoal">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-steel-gray">{body}</p>
    </div>
  );
}

function PanelMessage({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "error" | "neutral";
}) {
  return (
    <div
      className={`rounded-lg border p-8 text-sm font-semibold shadow-sm ${
        tone === "error"
          ? "border-medical-red/25 bg-medical-red/10 text-medical-red"
          : "border-neutral-200 bg-white text-steel-gray"
      }`}
    >
      {label}
    </div>
  );
}
