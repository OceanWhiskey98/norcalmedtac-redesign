"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import type { ClassSummary, ClassSummaryMap } from "@/lib/class-summaries";

type RegistrationStatus =
  | "pending"
  | "confirmed"
  | "waitlist_requested"
  | "canceled";

type InquiryStatus = "new" | "in_review" | "responded" | "closed";

type InquiryKind = "contact" | "groupTraining";

const registrationStatuses: Array<RegistrationStatus | "all"> = [
  "all",
  "pending",
  "confirmed",
  "waitlist_requested",
  "canceled",
];

const inquiryStatuses: Array<InquiryStatus | "all"> = [
  "all",
  "new",
  "in_review",
  "responded",
  "closed",
];

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/classes", label: "Classes" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/inquiries/contact", label: "Contact Inquiries" },
  { href: "/admin/inquiries/group-training", label: "Group Training" },
];

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    style: "currency",
  }).format(cents / 100);
}

function formatClassDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function formatClassTime(classSummary: ClassSummary) {
  return `${classSummary.startTime} - ${classSummary.endTime}`;
}

function formatClassLocation(classSummary: ClassSummary) {
  return [
    classSummary.locationName,
    [classSummary.locationCity, classSummary.locationState]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join(" - ");
}

function classStatusLabel(status: ClassSummary["status"]) {
  const labels: Record<ClassSummary["status"], string> = {
    closed: "Closed",
    full: "Sold Out",
    limited: "Limited Seats",
    open: "Open",
    waitlist: "Waitlist",
  };

  return labels[status];
}

function formatStatus(status: string) {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function statusBadgeClass(status: string) {
  if (status === "confirmed" || status === "responded") {
    return "border-field-olive/30 bg-field-olive/10 text-field-olive";
  }

  if (status === "waitlist_requested" || status === "in_review") {
    return "border-muted-gold/40 bg-muted-gold/15 text-charcoal";
  }

  if (status === "canceled" || status === "closed") {
    return "border-neutral-300 bg-neutral-100 text-steel-gray";
  }

  return "border-medical-red/25 bg-medical-red/10 text-medical-red";
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(status)}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-steel-gray">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-charcoal">{value || "Not provided"}</dd>
    </div>
  );
}

export function AdminFrame({ children }: { children: React.ReactNode }) {
  const viewer = useQuery(api.admin.viewer);
  const { signOut } = useAuthActions();
  const [isPending, startTransition] = useTransition();

  if (viewer === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-off-white px-6">
        <p className="text-sm font-semibold text-steel-gray">Loading admin...</p>
      </div>
    );
  }

  if (!viewer.isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-off-white px-6">
        <section className="w-full max-w-xl rounded-lg border border-neutral-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-medical-red">
            Sign in required
          </p>
          <h1 className="mt-3 text-3xl font-bold text-charcoal">
            Admin access requires staff login
          </h1>
          <p className="mt-3 text-sm leading-6 text-steel-gray">
            Your browser does not currently have an active staff session.
          </p>
          <div className="mt-6">
            <Button href="/admin/sign-in" variant="primary">
              Staff Login
            </Button>
          </div>
        </section>
      </div>
    );
  }

  if (!viewer.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-off-white px-6">
        <section className="w-full max-w-xl rounded-lg border border-neutral-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-medical-red">
            Unauthorized
          </p>
          <h1 className="mt-3 text-3xl font-bold text-charcoal">
            Admin access is restricted
          </h1>
          <p className="mt-3 text-sm leading-6 text-steel-gray">
            {viewer.email
              ? `${viewer.email} is signed in but is not on the admin allowlist.`
              : "Sign in with an allowlisted staff account to view this area."}
          </p>
          <div className="mt-6">
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() =>
                startTransition(() => {
                  void signOut();
                })
              }
            >
              Sign out
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-off-white">
      <header className="border-b border-neutral-800 bg-charcoal text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-gold">
              NorCal MedTac
            </p>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-200">
            <span>{viewer.email}</span>
            <button
              className="rounded-lg border border-white/20 px-3 py-2 font-semibold transition hover:bg-white/10 disabled:opacity-60"
              disabled={isPending}
              type="button"
              onClick={() =>
                startTransition(() => {
                  void signOut();
                })
              }
            >
              Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-5 pb-4 lg:px-8">
          {navItems.map((item) => (
            <Link
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-neutral-200 transition hover:bg-white/10 hover:text-white"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">{children}</div>
    </div>
  );
}

export function SignInPanel() {
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [isPending, startTransition] = useTransition();
  const nextPath = searchParams.get("next") ?? "/admin";

  useEffect(() => {
    if (shouldRedirect && !isLoading && isAuthenticated) {
      window.location.assign(nextPath);
    }
  }, [isAuthenticated, isLoading, nextPath, shouldRedirect]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal px-5 py-10">
      <section className="w-full max-w-md rounded-lg border border-white/10 bg-off-white p-8 shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
          Staff Access
        </p>
        <h1 className="mt-3 text-3xl font-bold text-charcoal">
          Sign in to admin
        </h1>
        <p className="mt-3 text-sm leading-6 text-steel-gray">
          Use an allowlisted Google account. Public accounts do not grant staff access.
        </p>
        <div
          className="mt-6 space-y-4"
        >
          <Button
            className="w-full"
            disabled={isPending || shouldRedirect}
            type="button"
            onClick={() => {
              setError(null);
              startTransition(() => {
                void signIn("google", { redirectTo: nextPath })
                  .then(({ redirect }) => {
                    if (redirect) {
                      window.location.assign(redirect.toString());
                      return;
                    }

                    setShouldRedirect(true);
                  })
                  .catch((signInError) => {
                    setError(
                      signInError instanceof Error
                        ? signInError.message
                        : "Google sign in failed.",
                    );
                  });
              });
            }}
          >
            {isPending || shouldRedirect ? "Opening Google..." : "Sign in with Google"}
          </Button>
          {error ? (
            <p className="rounded-lg border border-medical-red/25 bg-medical-red/10 px-3 py-2 text-sm font-semibold text-medical-red">
              {error}
            </p>
          ) : null}
          {shouldRedirect ? (
            <p className="rounded-lg border border-field-olive/25 bg-field-olive/10 px-3 py-2 text-sm font-semibold text-field-olive">
              Signed in. Opening admin...
            </p>
          ) : null}
          <p className="text-xs leading-5 text-steel-gray">
            Your Google email must be listed in the admin allowlist.
          </p>
        </div>
      </section>
    </div>
  );
}

export function DashboardView() {
  const dashboard = useQuery(api.admin.dashboard);

  if (dashboard === undefined) {
    return <LoadingBlock label="Loading dashboard..." />;
  }

  const metrics = [
    ["Pending registrations", dashboard.counts.pendingRegistrations, dashboard.partialCounts.pendingRegistrations],
    ["Confirmed registrations", dashboard.counts.confirmedRegistrations, dashboard.partialCounts.confirmedRegistrations],
    ["Waitlist requests", dashboard.counts.waitlistRequests, dashboard.partialCounts.waitlistRequests],
    ["New contact inquiries", dashboard.counts.newContactInquiries, dashboard.partialCounts.newContactInquiries],
    ["New group inquiries", dashboard.counts.newGroupTrainingInquiries, dashboard.partialCounts.newGroupTrainingInquiries],
  ] as const;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Operations Dashboard"
        body="Current class management, registration, and inquiry workflows."
      />
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
              Content Management
            </p>
            <h2 className="mt-2 text-xl font-bold text-charcoal">
              Guided class editor
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-steel-gray">
              Add, edit, close, or duplicate scheduled classes without using
              Sanity Studio. Use Studio only for images and advanced content.
            </p>
          </div>
          <Button href="/admin/classes" variant="primary">
            Manage Classes
          </Button>
        </div>
      </section>
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
              Website Content
            </p>
            <h2 className="mt-2 text-xl font-bold text-charcoal">
              Guided webpage editor
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-steel-gray">
              Update core page text, approved CTA fields, image slots, and the
              header logo without using Sanity Studio.
            </p>
          </div>
          <Button href="/admin/pages" variant="primary">
            Manage Pages
          </Button>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.map(([label, value, isPartial]) => (
          <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm" key={label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-steel-gray">
              {label}
            </p>
            <p className="mt-3 text-3xl font-bold text-charcoal">
              {value}{isPartial ? "+" : ""}
            </p>
            {isPartial ? (
              <p className="mt-2 text-xs font-medium text-charcoal/64">
                Paginated list contains additional records.
              </p>
            ) : null}
          </div>
        ))}
      </section>
      <section className="grid gap-5 lg:grid-cols-3">
        <RecentPanel
          href="/admin/registrations"
          items={dashboard.recentRegistrations.map((row) => ({
            meta: `${row.classSlug} · ${formatDate(row._creationTime)}`,
            status: row.registrationStatus,
            title: `${row.firstName} ${row.lastName}`,
          }))}
          title="Recent registrations"
        />
        <RecentPanel
          href="/admin/inquiries/contact"
          items={dashboard.recentContactInquiries.map((row) => ({
            meta: formatDate(row._creationTime),
            status: row.status,
            title: row.fullName,
          }))}
          title="Recent contact inquiries"
        />
        <RecentPanel
          href="/admin/inquiries/group-training"
          items={dashboard.recentGroupTrainingInquiries.map((row) => ({
            meta: `${row.organization ?? "No organization"} · ${formatDate(row._creationTime)}`,
            status: row.status,
            title: row.fullName,
          }))}
          title="Recent group inquiries"
        />
      </section>
    </div>
  );
}

function RecentPanel({
  href,
  items,
  title,
}: {
  href: string;
  items: Array<{ meta: string; status: string; title: string }>;
  title: string;
}) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-charcoal">{title}</h2>
        <Link className="text-sm font-semibold text-field-olive" href={href}>
          View all
        </Link>
      </div>
      <div className="mt-4 space-y-3">
        {items.length ? (
          items.map((item, index) => (
            <div className="border-t border-neutral-100 pt-3 first:border-t-0 first:pt-0" key={`${item.title}-${index}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-charcoal">{item.title}</p>
                  <p className="mt-1 text-xs text-steel-gray">{item.meta}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-steel-gray">No recent records.</p>
        )}
      </div>
    </div>
  );
}

export function RegistrationsView({
  classSummaries,
}: {
  classSummaries: ClassSummaryMap;
}) {
  const [status, setStatus] = useState<RegistrationStatus | "all">("all");
  const [classSlug, setClassSlug] = useState("");
  const [search, setSearch] = useState("");
  const args = useMemo(
    () => ({
      ...(status === "all" ? {} : { status }),
      ...(classSlug.trim() ? { classSlug: classSlug.trim() } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    }),
    [classSlug, search, status],
  );
  const registrations = usePaginatedQuery(api.admin.listRegistrations, args, {
    initialNumItems: 25,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registrations"
        body="Review registration and waitlist requests, then update staff workflow status."
      />
      <FilterBar>
        <SelectFilter
          label="Status"
          value={status}
          options={registrationStatuses}
          onChange={(value) => setStatus(value as RegistrationStatus | "all")}
        />
        <TextFilter label="Class slug" value={classSlug} onChange={setClassSlug} />
        <TextFilter label="Search" value={search} onChange={setSearch} />
      </FilterBar>
      {registrations.status === "LoadingFirstPage" ? (
        <LoadingBlock label="Loading registrations..." />
      ) : (
        <div className="space-y-4">
          {registrations.results.map((registration) => (
            <RegistrationRow
              classSummary={classSummaries[registration.classSlug]}
              key={registration._id}
              registration={registration}
            />
          ))}
          {registrations.results.length === 0 ? <EmptyState label="No registrations found." /> : null}
          {registrations.status === "CanLoadMore" ? (
            <Button variant="outline" onClick={() => registrations.loadMore(25)}>
              Load more
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function RegistrationRow({
  classSummary,
  registration,
}: {
  classSummary?: ClassSummary;
  registration: Doc<"registrations">;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <article className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold text-charcoal">
              {registration.firstName} {registration.lastName}
            </h2>
            <StatusBadge status={registration.registrationStatus} />
          </div>
          <p className="mt-2 text-sm text-steel-gray">
            {registration.classSlug} · {formatDate(registration._creationTime)}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            className="min-h-11 rounded-lg border border-neutral-300 px-3 text-sm font-semibold text-charcoal transition hover:border-field-olive hover:text-field-olive"
            type="button"
            onClick={() => setIsExpanded((current) => !current)}
          >
            {isExpanded ? "Collapse" : "View Details"}
          </button>
          <select
            className="min-h-11 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-semibold text-charcoal"
            disabled={isPending}
            value={registration.registrationStatus}
            onChange={(event) => {
              const nextStatus = event.target.value as RegistrationStatus;
              setMessage(null);
              startTransition(() => {
                void fetch(`/api/admin/registrations/${registration._id}/status`, {
                  body: JSON.stringify({ status: nextStatus }),
                  headers: { "Content-Type": "application/json" },
                  method: "POST",
                })
                  .then(async (response) => {
                    const body = (await response.json()) as { message?: string };
                    if (!response.ok) {
                      throw new Error(body.message ?? "Status update failed.");
                    }
                    setMessage("Status updated.");
                  })
                  .catch((error) => {
                    setMessage(
                      error instanceof Error
                        ? error.message
                        : "Status update failed.",
                    );
                  });
              });
            }}
          >
          {registrationStatuses
            .filter((item) => item !== "all")
            .map((item) => (
              <option key={item} value={item}>
                {formatStatus(item)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Email" value={registration.email} />
        <Field label="Phone" value={registration.phone} />
        <Field label="Seats" value={registration.seats} />
        <Field label="Amount due" value={formatMoney(registration.amountDue)} />
        <Field label="Payment" value={formatStatus(registration.paymentStatus)} />
      </dl>
      {registration.notes ? (
        <div className="mt-5 rounded-lg bg-neutral-50 p-4">
          <Field label="Notes" value={registration.notes} />
        </div>
      ) : null}
      {isExpanded ? (
        <RegistrationDetailPanel
          classSummary={classSummary}
          registration={registration}
        />
      ) : null}
      {message ? <p className="mt-4 text-sm font-semibold text-field-olive">{message}</p> : null}
    </article>
  );
}

function RegistrationDetailPanel({
  classSummary,
  registration,
}: {
  classSummary?: ClassSummary;
  registration: Doc<"registrations">;
}) {
  return (
    <div className="mt-5 border-t border-neutral-200 pt-5">
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-lg bg-neutral-50 p-4">
          <h3 className="text-sm font-bold text-charcoal">Registration Details</h3>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field
              label="Attendee"
              value={`${registration.firstName} ${registration.lastName}`}
            />
            <Field label="Email" value={registration.email} />
            <Field label="Phone" value={registration.phone} />
            <Field label="Seats" value={registration.seats} />
            <Field label="Amount due" value={formatMoney(registration.amountDue)} />
            <Field label="Payment status" value={formatStatus(registration.paymentStatus)} />
            <Field
              label="Registration status"
              value={formatStatus(registration.registrationStatus)}
            />
            <Field label="Submitted" value={formatDate(registration._creationTime)} />
            <Field
              label="Last updated"
              value={
                registration.updatedAt
                  ? `${formatDate(registration.updatedAt)} by ${registration.updatedByEmail ?? "staff"}`
                  : "Not updated"
              }
            />
            <Field
              label="Account token"
              value={registration.accountTokenIdentifier ? "Present" : "Not linked"}
            />
            <Field
              label="Normalized email"
              value={registration.emailNormalized ? "Present" : "Missing"}
            />
          </dl>
          <div className="mt-5 rounded-lg bg-white p-4">
            <Field
              label="Submitted public notes"
              value={registration.notes ?? "No public notes submitted."}
            />
          </div>
        </section>

        <section className="rounded-lg bg-neutral-50 p-4">
          <h3 className="text-sm font-bold text-charcoal">Class Context</h3>
          {classSummary ? (
            <dl className="mt-4 grid gap-4">
              <Field label="Class" value={classSummary.title} />
              <Field label="Date" value={formatClassDate(classSummary.date)} />
              <Field label="Time" value={formatClassTime(classSummary)} />
              <Field label="Location" value={formatClassLocation(classSummary)} />
              <Field label="Class status" value={classStatusLabel(classSummary.status)} />
            </dl>
          ) : (
            <p className="mt-4 rounded-lg border border-muted-gold/30 bg-muted-gold/10 p-4 text-sm leading-6 text-charcoal/70">
              Current class details are not available. Submitted class slug:{" "}
              <span className="font-semibold">{registration.classSlug}</span>.
            </p>
          )}
        </section>
      </div>
      <InternalNotes registrationId={registration._id} />
    </div>
  );
}

function InternalNotes({
  registrationId,
}: {
  registrationId: Id<"registrations">;
}) {
  const notes = useQuery(api.admin.listRegistrationNotes, { registrationId });
  const addNote = useMutation(api.admin.addRegistrationNote);
  const [body, setBody] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<"error" | "success">("success");
  const [isPending, startTransition] = useTransition();

  return (
    <section className="mt-5 rounded-lg border border-neutral-200 bg-white p-4">
      <h3 className="text-sm font-bold text-charcoal">Internal Staff Notes</h3>
      <div className="mt-4 space-y-3">
        {notes === undefined ? (
          <p className="text-sm font-semibold text-steel-gray">Loading notes...</p>
        ) : notes.length ? (
          notes.map((note) => (
            <article
              className="rounded-lg border border-neutral-200 bg-neutral-50 p-4"
              key={note._id}
            >
              <p className="text-sm leading-6 text-charcoal">{note.body}</p>
              <p className="mt-3 text-xs font-semibold text-steel-gray">
                {formatDate(note._creationTime)} by {note.createdByEmail}
              </p>
            </article>
          ))
        ) : (
          <p className="text-sm text-steel-gray">No internal notes yet.</p>
        )}
      </div>
      <form
        className="mt-5 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(null);

          if (!body.trim()) {
            setMessageTone("error");
            setMessage("Internal note cannot be empty.");
            return;
          }

          startTransition(() => {
            void addNote({ body, registrationId })
              .then(() => {
                setBody("");
                setMessageTone("success");
                setMessage("Internal note saved.");
              })
              .catch((error) => {
                setMessageTone("error");
                setMessage(
                  error instanceof Error
                    ? error.message
                    : "Internal note could not be saved.",
                );
              });
          });
        }}
      >
        <label className="grid gap-2 text-sm font-semibold text-charcoal">
          Add internal note
          <textarea
            className="min-h-28 rounded-lg border border-neutral-300 bg-white p-3 text-sm font-normal outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
            disabled={isPending}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button disabled={isPending} type="submit">
            {isPending ? "Saving..." : "Save Note"}
          </Button>
          {message ? (
            <p
              className={`text-sm font-semibold ${
                messageTone === "error" ? "text-medical-red" : "text-field-olive"
              }`}
            >
              {message}
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}

export function InquiryListView({ kind }: { kind: InquiryKind }) {
  const [status, setStatus] = useState<InquiryStatus | "all">("all");
  const [search, setSearch] = useState("");
  const args = useMemo(
    () => ({
      ...(status === "all" ? {} : { status }),
      ...(search.trim() ? { search: search.trim() } : {}),
    }),
    [search, status],
  );
  const query =
    kind === "contact"
      ? api.admin.listContactInquiries
      : api.admin.listGroupTrainingInquiries;
  const inquiries = usePaginatedQuery(query, args, { initialNumItems: 25 });

  return (
    <div className="space-y-6">
      <PageHeader
        title={kind === "contact" ? "Contact Inquiries" : "Group Training Inquiries"}
        body="Triage staff follow-up status without changing public form behavior."
      />
      <FilterBar>
        <SelectFilter
          label="Status"
          value={status}
          options={inquiryStatuses}
          onChange={(value) => setStatus(value as InquiryStatus | "all")}
        />
        <TextFilter label="Search" value={search} onChange={setSearch} />
      </FilterBar>
      {inquiries.status === "LoadingFirstPage" ? (
        <LoadingBlock label="Loading inquiries..." />
      ) : (
        <div className="space-y-4">
          {inquiries.results.map((inquiry) => (
            <InquiryRow inquiry={inquiry} key={inquiry._id} kind={kind} />
          ))}
          {inquiries.results.length === 0 ? <EmptyState label="No inquiries found." /> : null}
          {inquiries.status === "CanLoadMore" ? (
            <Button variant="outline" onClick={() => inquiries.loadMore(25)}>
              Load more
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function InquiryRow({
  inquiry,
  kind,
}: {
  inquiry: Doc<"contactInquiries"> | Doc<"groupTrainingInquiries">;
  kind: InquiryKind;
}) {
  const updateContact = useMutation(api.admin.updateContactInquiryStatus);
  const updateGroup = useMutation(api.admin.updateGroupTrainingInquiryStatus);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isGroup = kind === "groupTraining";
  const groupInquiry = isGroup ? (inquiry as Doc<"groupTrainingInquiries">) : null;

  return (
    <article className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold text-charcoal">{inquiry.fullName}</h2>
            <StatusBadge status={inquiry.status} />
          </div>
          <p className="mt-2 text-sm text-steel-gray">
            {inquiry.email} · {formatDate(inquiry._creationTime)}
          </p>
        </div>
        <select
          className="min-h-11 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-semibold text-charcoal"
          disabled={isPending}
          value={inquiry.status}
          onChange={(event) => {
            const nextStatus = event.target.value as InquiryStatus;
            setMessage(null);
            startTransition(() => {
              const update =
                kind === "contact"
                  ? updateContact({
                      id: inquiry._id as Id<"contactInquiries">,
                      status: nextStatus,
                    })
                  : updateGroup({
                      id: inquiry._id as Id<"groupTrainingInquiries">,
                      status: nextStatus,
                    });

              void update
                .then(() => setMessage("Status updated."))
                .catch((error) =>
                  setMessage(
                    error instanceof Error
                      ? error.message
                      : "Status update failed.",
                  ),
                );
            });
          }}
        >
          {inquiryStatuses
            .filter((item) => item !== "all")
            .map((item) => (
              <option key={item} value={item}>
                {formatStatus(item)}
              </option>
            ))}
        </select>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Phone" value={inquiry.phone} />
        {groupInquiry ? (
          <>
            <Field label="Organization" value={groupInquiry.organization} />
            <Field label="Group size" value={groupInquiry.groupSize} />
            <Field label="Training type" value={groupInquiry.trainingType} />
            <Field label="Preferred date" value={groupInquiry.preferredDateRange} />
            <Field label="Location" value={groupInquiry.location} />
          </>
        ) : (
          <Field
            label="Training interest"
            value={(inquiry as Doc<"contactInquiries">).trainingInterest}
          />
        )}
      </dl>
      <div className="mt-5 rounded-lg bg-neutral-50 p-4">
        <Field label="Message" value={inquiry.message} />
      </div>
      {message ? <p className="mt-4 text-sm font-semibold text-field-olive">{message}</p> : null}
    </article>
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

function FilterBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-4 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm sm:grid-cols-3">
      {children}
    </div>
  );
}

function SelectFilter({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: readonly string[];
  value: string;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal">
      {label}
      <select
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {formatStatus(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

function TextFilter({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label className="text-sm font-semibold text-charcoal">
      {label}
      <input
        className="mt-2 w-full rounded-lg border border-neutral-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-muted-gold focus:ring-2 focus:ring-muted-gold/30"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function LoadingBlock({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-8 text-sm font-semibold text-steel-gray shadow-sm">
      {label}
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-sm font-semibold text-steel-gray">
      {label}
    </div>
  );
}
