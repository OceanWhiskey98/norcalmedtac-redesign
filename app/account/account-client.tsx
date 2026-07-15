"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type {
  AccountClassSummary,
  AccountClassSummaryMap,
} from "@/app/account/class-summaries";

type RegistrationStatus =
  | "pending"
  | "confirmed"
  | "waitlist_requested"
  | "canceled";
type InquiryStatus = "new" | "in_review" | "responded" | "closed";

const navItems = [
  { href: "/account", label: "Overview" },
  { href: "/account/registrations", label: "My Registrations" },
  { href: "/account/waitlist", label: "Waitlist" },
  { href: "/account/inquiries", label: "Inquiries" },
  { href: "/account/profile", label: "Profile" },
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

function formatClassTime(classSummary: AccountClassSummary) {
  return `${classSummary.startTime} - ${classSummary.endTime}`;
}

function formatClassLocation(classSummary: AccountClassSummary) {
  return [
    classSummary.locationName,
    [classSummary.locationCity, classSummary.locationState]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join(" - ");
}

function accountClassStatusLabel(status: AccountClassSummary["status"]) {
  const labels: Record<AccountClassSummary["status"], string> = {
    closed: "Closed",
    full: "Sold Out",
    limited: "Limited Seats",
    open: "Open",
    waitlist: "Waitlist",
  };

  return labels[status];
}

function registrationStatusLabel(status: RegistrationStatus) {
  const labels: Record<RegistrationStatus, string> = {
    canceled: "Canceled",
    confirmed: "Confirmed",
    pending: "Received",
    waitlist_requested: "Waitlist Requested",
  };
  return labels[status];
}

function inquiryStatusLabel(status: InquiryStatus) {
  const labels: Record<InquiryStatus, string> = {
    closed: "Closed",
    in_review: "Received",
    new: "Received",
    responded: "Responded",
  };
  return labels[status];
}

function statusTone(status: RegistrationStatus | InquiryStatus) {
  if (status === "confirmed" || status === "responded") {
    return "olive";
  }
  if (status === "waitlist_requested" || status === "in_review") {
    return "gold";
  }
  if (status === "canceled" || status === "closed") {
    return "neutral";
  }
  return "red";
}

function nextStepCopy(status: RegistrationStatus) {
  const copy: Record<RegistrationStatus, string> = {
    canceled:
      "This record is no longer active. Contact NorCal MedTac if you have questions about this class record.",
    confirmed:
      "Staff has marked this registration confirmed. Review the class details, arrival expectations, and what to bring before attending.",
    pending:
      "Your registration request was received. Staff will review the request and follow up as needed. No payment has been collected.",
    waitlist_requested:
      "Your waitlist request was received. Staff can follow up if a seat becomes available or if another class date is a better fit. No payment has been collected.",
  };

  return copy[status];
}

function EmptyState({ label }: { label: string }) {
  return (
    <Card className="border-dashed p-8">
      <p className="text-sm font-semibold text-charcoal/62">{label}</p>
    </Card>
  );
}

function PageHeader({ body, title }: { body: string; title: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
        Account
      </p>
      <h1 className="mt-2 text-3xl font-bold text-charcoal">{title}</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-charcoal/62">
        {body}
      </p>
    </div>
  );
}

export function AccountSignInPanel() {
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [isPending, startTransition] = useTransition();
  const nextPath = searchParams.get("next") ?? "/account";

  useEffect(() => {
    if (shouldRedirect && !isLoading && isAuthenticated) {
      window.location.assign(nextPath);
    }
  }, [isAuthenticated, isLoading, nextPath, shouldRedirect]);

  return (
    <section className="bg-charcoal px-5 py-20 text-white">
      <div className="mx-auto max-w-md rounded-lg border border-white/10 bg-off-white p-8 text-charcoal shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
          Account Access
        </p>
        <h1 className="mt-3 text-3xl font-bold">Sign in to your account</h1>
        <p className="mt-3 text-sm leading-6 text-steel-gray">
          Use Google to review saved registrations, waitlist requests, and
          inquiries connected to your verified email.
        </p>
        <Button
          className="mt-6 w-full"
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
          <p className="mt-4 rounded-lg border border-medical-red/25 bg-medical-red/10 px-3 py-2 text-sm font-semibold text-medical-red">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function AccountFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const viewer = useQuery(api.account.viewer);
  const syncProfile = useMutation(api.account.getOrCreateProfile);
  const linkRecords = useMutation(api.account.linkMatchingEmailRecords);
  const { signOut } = useAuthActions();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (viewer?.isAuthenticated) {
      let canceled = false;
      void syncProfile({});
      void (async () => {
        try {
          let cursors = {
            contactCursor: null as string | null,
            groupCursor: null as string | null,
            registrationCursor: null as string | null,
          };
          while (!canceled) {
            const result = await linkRecords(cursors);
            if (result.isDone) break;
            cursors = {
              contactCursor: result.cursors.contact,
              groupCursor: result.cursors.group,
              registrationCursor: result.cursors.registration,
            };
          }
        } catch (error) {
          console.error("Account record linking is temporarily unavailable.", {
            errorName: error instanceof Error ? error.name : "UnknownError",
          });
        }
      })();
      return () => {
        canceled = true;
      };
    }
  }, [linkRecords, syncProfile, viewer?.isAuthenticated]);

  return (
    <section className="bg-off-white px-5 py-10 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm lg:sticky lg:top-28 lg:self-start">
          <div className="border-b border-neutral-200 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
              Account
            </p>
            <p className="mt-2 text-sm font-semibold text-charcoal">
              {viewer?.email ?? "Signed in"}
            </p>
          </div>
          <nav className="mt-4 grid gap-1" aria-label="Account navigation">
            {navItems.map((item) => (
              <Link
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  pathname === item.href
                    ? "bg-field-olive/10 text-field-olive"
                    : "text-charcoal/70 hover:bg-neutral-100 hover:text-charcoal"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button
            className="mt-5 w-full"
            disabled={isPending}
            variant="outline"
            onClick={() =>
              startTransition(() => {
                void signOut().then(() => {
                  window.location.assign("/");
                });
              })
            }
          >
            Sign out
          </Button>
        </aside>
        <div>{children}</div>
      </div>
    </section>
  );
}

export function AccountDashboard({
  classSummaries,
}: {
  classSummaries: AccountClassSummaryMap;
}) {
  const dashboard = useQuery(api.account.dashboard);

  if (dashboard === undefined) {
    return <EmptyState label="Loading account records..." />;
  }

  const metrics = [
    ["Registration records", dashboard.totals.registrations, dashboard.partialTotals.registrations],
    ["Confirmed", dashboard.totals.confirmedRegistrations, dashboard.partialTotals.confirmedRegistrations],
    ["Waitlist requests", dashboard.totals.waitlistRequests, dashboard.partialTotals.waitlistRequests],
    ["Contact inquiries", dashboard.totals.contactInquiries, dashboard.partialTotals.contactInquiries],
    ["Group inquiries", dashboard.totals.groupTrainingInquiries, dashboard.partialTotals.groupTrainingInquiries],
  ] as const;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Account Overview"
        body="Review saved registration requests, waitlist requests, and inquiries connected to your verified email."
      />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.map(([label, value, isPartial]) => (
          <Card className="p-5" key={label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-steel-gray">
              {label}
            </p>
            <p className="mt-3 text-3xl font-bold text-charcoal">
              {value}{isPartial ? "+" : ""}
            </p>
          </Card>
        ))}
      </section>
      <section className="grid gap-5 lg:grid-cols-3">
        <RecentRegistrations
          classSummaries={classSummaries}
          rows={dashboard.registrations}
          title="Recent registrations"
        />
        <RecentInquiries rows={dashboard.contactInquiries} title="Recent contact inquiries" />
        <RecentInquiries rows={dashboard.groupTrainingInquiries} title="Recent group inquiries" />
      </section>
    </div>
  );
}

function RecentRegistrations({
  classSummaries,
  rows,
  title,
}: {
  classSummaries: AccountClassSummaryMap;
  rows: Doc<"registrations">[];
  title: string;
}) {
  return (
    <Card className="p-5">
      <h2 className="text-lg font-bold text-charcoal">{title}</h2>
      <div className="mt-4 space-y-3">
        {rows.length ? (
          rows.map((row) => (
            <RegistrationSummary
              classSummary={classSummaries[row.classSlug]}
              key={row._id}
              registration={row}
            />
          ))
        ) : (
          <p className="text-sm text-charcoal/62">No records found.</p>
        )}
      </div>
    </Card>
  );
}

function RecentInquiries({
  rows,
  title,
}: {
  rows: Array<Doc<"contactInquiries"> | Doc<"groupTrainingInquiries">>;
  title: string;
}) {
  return (
    <Card className="p-5">
      <h2 className="text-lg font-bold text-charcoal">{title}</h2>
      <div className="mt-4 space-y-3">
        {rows.length ? (
          rows.map((row) => <InquirySummary inquiry={row} key={row._id} />)
        ) : (
          <p className="text-sm text-charcoal/62">No records found.</p>
        )}
      </div>
    </Card>
  );
}

function RegistrationSummary({
  classSummary,
  registration,
}: {
  classSummary?: AccountClassSummary;
  registration: Doc<"registrations">;
}) {
  const detailHref =
    registration.registrationStatus === "waitlist_requested"
      ? `/account/waitlist/${registration._id}`
      : `/account/registrations/${registration._id}`;

  return (
    <article className="border-t border-neutral-100 pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link className="font-semibold text-charcoal hover:text-medical-red" href={detailHref}>
            {classSummary?.title ?? registration.classSlug}
          </Link>
          <p className="mt-1 text-xs text-charcoal/64">
            {classSummary
              ? `${formatClassDate(classSummary.date)} - ${formatClassTime(classSummary)} - ${formatClassLocation(classSummary)} - ${accountClassStatusLabel(classSummary.status)}`
              : `Submitted ${formatDate(registration._creationTime)}`}
          </p>
        </div>
        <Badge tone={statusTone(registration.registrationStatus)}>
          {registrationStatusLabel(registration.registrationStatus)}
        </Badge>
      </div>
    </article>
  );
}

function InquirySummary({
  inquiry,
}: {
  inquiry: Doc<"contactInquiries"> | Doc<"groupTrainingInquiries">;
}) {
  return (
    <article className="border-t border-neutral-100 pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-charcoal">{inquiry.fullName}</p>
          <p className="mt-1 text-xs text-charcoal/64">
            {formatDate(inquiry._creationTime)}
          </p>
        </div>
        <Badge tone={statusTone(inquiry.status)}>
          {inquiryStatusLabel(inquiry.status)}
        </Badge>
      </div>
    </article>
  );
}

export function AccountRegistrationsView({
  classSummaries,
  kind,
}: {
  classSummaries: AccountClassSummaryMap;
  kind: "registration" | "waitlist";
}) {
  const registrations = usePaginatedQuery(
    api.account.listRegistrations,
    { kind },
    { initialNumItems: 25 },
  );
  const isWaitlist = kind === "waitlist";

  if (registrations.status === "LoadingFirstPage") {
    return <EmptyState label="Loading account records..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isWaitlist ? "Waitlist Requests" : "My Registrations"}
        body={
          isWaitlist
            ? "Review waitlist requests connected to your verified email."
            : "Review registration requests connected to your verified email."
        }
      />
      <div className="space-y-4">
        {registrations.results.map((registration) => (
          <RegistrationRecord
            classSummary={classSummaries[registration.classSlug]}
            key={registration._id}
            registration={registration}
          />
        ))}
        {registrations.results.length === 0 ? (
          <EmptyState
            label={
              isWaitlist
                ? "No waitlist requests are connected to this account."
                : "No registration records are connected to this account."
            }
          />
        ) : null}
        {registrations.status === "CanLoadMore" ? (
          <Button variant="outline" onClick={() => registrations.loadMore(25)}>
            Load More
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function RegistrationRecord({
  classSummary,
  registration,
}: {
  classSummary?: AccountClassSummary;
  registration: Doc<"registrations">;
}) {
  const detailHref =
    registration.registrationStatus === "waitlist_requested"
      ? `/account/waitlist/${registration._id}`
      : `/account/registrations/${registration._id}`;

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-charcoal">
            {classSummary?.title ?? registration.classSlug}
          </h2>
          <p className="mt-2 text-sm text-charcoal/62">
            {classSummary
              ? `${formatClassDate(classSummary.date)} - ${formatClassTime(classSummary)}`
              : `Submitted ${formatDate(registration._creationTime)}`}
          </p>
          {classSummary ? (
            <p className="mt-1 text-sm text-charcoal/62">
              {formatClassLocation(classSummary)}
            </p>
          ) : null}
        </div>
        <Badge tone={statusTone(registration.registrationStatus)}>
          {registrationStatusLabel(registration.registrationStatus)}
        </Badge>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Attendee" value={`${registration.firstName} ${registration.lastName}`} />
        <Field label="Seats" value={registration.seats} />
        {classSummary ? (
          <Field
            label="Class status"
            value={accountClassStatusLabel(classSummary.status)}
          />
        ) : null}
        <Field label="Class price" value={formatMoney(registration.amountDue)} />
        <Field label="Payment" value="Unpaid" />
      </dl>
      <p className="mt-5 rounded-lg bg-neutral-50 p-4 text-sm leading-6 text-charcoal/70">
        {nextStepCopy(registration.registrationStatus)}
      </p>
      {registration.notes ? (
        <div className="mt-5 rounded-lg bg-neutral-50 p-4">
          <Field label="Notes" value={registration.notes} />
        </div>
      ) : null}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button href={detailHref} size="sm">
          View Record
        </Button>
        {classSummary ? (
          <Button href={`/classes/${classSummary.slug}`} size="sm" variant="outline">
            Class Details
          </Button>
        ) : null}
      </div>
    </Card>
  );
}

export function AccountRegistrationDetailView({
  classSummaries,
  id,
  kind,
}: {
  classSummaries: AccountClassSummaryMap;
  id: string;
  kind: "registration" | "waitlist";
}) {
  const registration = useQuery(api.account.getRegistration, {
    id: id as Id<"registrations">,
  });
  const isWaitlist = kind === "waitlist";

  if (registration === undefined) {
    return <EmptyState label="Loading account record..." />;
  }

  if (!registration) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Record Not Found"
          body="This account could not access the requested registration or waitlist record."
        />
        <Button href={isWaitlist ? "/account/waitlist" : "/account/registrations"}>
          Back to Records
        </Button>
      </div>
    );
  }

  const classSummary = classSummaries[registration.classSlug];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isWaitlist ? "Waitlist Record" : "Registration Record"}
        body="Review the class information and submitted attendee details connected to this account."
      />
      <Card className="p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-medical-red">
              {isWaitlist ? "Waitlist Request" : "Training Registration"}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-charcoal">
              {classSummary?.title ?? registration.classSlug}
            </h2>
            <p className="mt-2 text-sm text-charcoal/62">
              Submitted {formatDate(registration._creationTime)}
            </p>
          </div>
          <Badge tone={statusTone(registration.registrationStatus)}>
            {registrationStatusLabel(registration.registrationStatus)}
          </Badge>
        </div>

        {classSummary ? (
          <dl className="mt-6 grid gap-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Class date" value={formatClassDate(classSummary.date)} />
            <Field label="Time" value={formatClassTime(classSummary)} />
            <Field label="Location" value={formatClassLocation(classSummary)} />
            <Field
              label="Class status"
              value={accountClassStatusLabel(classSummary.status)}
            />
          </dl>
        ) : (
          <p className="mt-6 rounded-lg border border-muted-gold/30 bg-muted-gold/10 p-4 text-sm leading-6 text-charcoal/70">
            Current class details are not available. The submitted class slug is{" "}
            <span className="font-semibold">{registration.classSlug}</span>.
          </p>
        )}

        <section className="mt-6">
          <h3 className="text-lg font-bold text-charcoal">Attendee Information</h3>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field
              label="Attendee"
              value={`${registration.firstName} ${registration.lastName}`}
            />
            <Field label="Email" value={registration.email} />
            <Field label="Phone" value={registration.phone} />
            <Field label="Seats" value={registration.seats} />
            <Field label="Class price" value={formatMoney(registration.amountDue)} />
            <Field label="Payment" value="Unpaid" />
          </dl>
        </section>

        <section className="mt-6 rounded-lg bg-neutral-50 p-4">
          <h3 className="text-sm font-bold text-charcoal">What Happens Next</h3>
          <p className="mt-2 text-sm leading-6 text-charcoal/70">
            {nextStepCopy(registration.registrationStatus)}
          </p>
        </section>

        {registration.notes ? (
          <section className="mt-6 rounded-lg bg-neutral-50 p-4">
            <Field label="Submitted notes" value={registration.notes} />
          </section>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button href={isWaitlist ? "/account/waitlist" : "/account/registrations"}>
            Back to Records
          </Button>
          {classSummary ? (
            <Button href={`/classes/${classSummary.slug}`} variant="outline">
              Class Details
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

export function AccountInquiriesView() {
  const contactInquiries = usePaginatedQuery(
    api.account.listContactInquiries,
    {},
    { initialNumItems: 25 },
  );
  const groupInquiries = usePaginatedQuery(
    api.account.listGroupTrainingInquiries,
    {},
    { initialNumItems: 25 },
  );

  if (
    contactInquiries.status === "LoadingFirstPage" ||
    groupInquiries.status === "LoadingFirstPage"
  ) {
    return <EmptyState label="Loading inquiries..." />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Inquiries"
        body="Review contact and group training inquiries connected to your verified email."
      />
      <InquirySection
        canLoadMore={contactInquiries.status === "CanLoadMore"}
        loadMore={() => contactInquiries.loadMore(25)}
        rows={contactInquiries.results}
        title="Contact Inquiries"
      />
      <InquirySection
        canLoadMore={groupInquiries.status === "CanLoadMore"}
        loadMore={() => groupInquiries.loadMore(25)}
        rows={groupInquiries.results}
        title="Group Training Inquiries"
      />
    </div>
  );
}

function InquirySection({
  canLoadMore,
  loadMore,
  rows,
  title,
}: {
  canLoadMore: boolean;
  loadMore: () => void;
  rows: Array<Doc<"contactInquiries"> | Doc<"groupTrainingInquiries">>;
  title: string;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-charcoal">{title}</h2>
      {rows.map((inquiry) => (
        <Card className="p-5" key={inquiry._id}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-charcoal">{inquiry.fullName}</h3>
              <p className="mt-2 text-sm text-charcoal/62">
                Submitted {formatDate(inquiry._creationTime)}
              </p>
            </div>
            <Badge tone={statusTone(inquiry.status)}>
              {inquiryStatusLabel(inquiry.status)}
            </Badge>
          </div>
          <p className="mt-5 rounded-lg bg-neutral-50 p-4 text-sm leading-6 text-charcoal/70">
            {inquiry.message}
          </p>
        </Card>
      ))}
      {rows.length === 0 ? (
        <EmptyState label={`No ${title.toLowerCase()} are connected to this account.`} />
      ) : null}
      {canLoadMore ? (
        <Button variant="outline" onClick={loadMore}>
          Load More
        </Button>
      ) : null}
    </section>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-steel-gray">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-charcoal">{value || "Not provided"}</dd>
    </div>
  );
}

export function AccountProfileView() {
  const profile = useQuery(api.account.getProfile);
  const updateProfile = useMutation(api.account.updateProfile);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (profile === undefined) {
    return <EmptyState label="Loading profile..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        body="Save contact basics for future form prefill. Profile edits do not change prior registrations or inquiries."
      />
      <Card className="p-6 md:p-8">
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            setMessage(null);
            const formData = new FormData(event.currentTarget);
            startTransition(() => {
              void updateProfile({
                emergencyContactName: String(
                  formData.get("emergencyContactName") ?? "",
                ),
                emergencyContactPhone: String(
                  formData.get("emergencyContactPhone") ?? "",
                ),
                firstName: String(formData.get("firstName") ?? ""),
                lastName: String(formData.get("lastName") ?? ""),
                notes: String(formData.get("notes") ?? ""),
                phone: String(formData.get("phone") ?? ""),
                trainingInterests: String(
                  formData.get("trainingInterests") ?? "",
                ),
              })
                .then(() => setMessage("Profile saved."))
                .catch((error) =>
                  setMessage(
                    error instanceof Error
                      ? error.message
                      : "Profile could not be saved.",
                  ),
                );
            });
          }}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-neutral-900">
              First name
              <input
                className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
                defaultValue={profile?.firstName ?? ""}
                name="firstName"
              />
            </label>
            <label className="grid gap-2 text-sm font-medium text-neutral-900">
              Last name
              <input
                className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
                defaultValue={profile?.lastName ?? ""}
                name="lastName"
              />
            </label>
            <label className="grid gap-2 text-sm font-medium text-neutral-900">
              Phone
              <input
                className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
                defaultValue={profile?.phone ?? ""}
                name="phone"
                type="tel"
              />
            </label>
            <div className="grid gap-2 text-sm font-medium text-neutral-900">
              Verified email
              <p className="flex min-h-11 items-center rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm text-charcoal/70">
                {profile?.emailNormalized ?? "Signed in with Google"}
              </p>
            </div>
            <label className="grid gap-2 text-sm font-medium text-neutral-900">
              Emergency contact name
              <input
                className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
                defaultValue={profile?.emergencyContactName ?? ""}
                name="emergencyContactName"
              />
            </label>
            <label className="grid gap-2 text-sm font-medium text-neutral-900">
              Emergency contact phone
              <input
                className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
                defaultValue={profile?.emergencyContactPhone ?? ""}
                name="emergencyContactPhone"
                type="tel"
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-medium text-neutral-900">
            Training interests
            <textarea
              className="min-h-24 rounded-xl border border-neutral-300 bg-white p-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
              defaultValue={profile?.trainingInterests ?? ""}
              name="trainingInterests"
              placeholder="CPR, first aid, concealed carry, group training, or other areas of interest."
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-neutral-900">
            Notes/preferences
            <textarea
              className="min-h-32 rounded-xl border border-neutral-300 bg-white p-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
              defaultValue={profile?.notes ?? ""}
              name="notes"
            />
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button disabled={isPending} type="submit">
              {isPending ? "Saving..." : "Save Profile"}
            </Button>
            {message ? (
              <p className="text-sm font-semibold text-field-olive">{message}</p>
            ) : null}
          </div>
        </form>
      </Card>
    </div>
  );
}
