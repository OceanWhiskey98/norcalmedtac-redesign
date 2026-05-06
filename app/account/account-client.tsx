"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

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
      void Promise.all([syncProfile({}), linkRecords({})]);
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

export function AccountDashboard() {
  const dashboard = useQuery(api.account.dashboard);

  if (dashboard === undefined) {
    return <EmptyState label="Loading account records..." />;
  }

  const metrics = [
    ["Registration records", dashboard.totals.registrations],
    ["Confirmed", dashboard.totals.confirmedRegistrations],
    ["Waitlist requests", dashboard.totals.waitlistRequests],
    ["Contact inquiries", dashboard.totals.contactInquiries],
    ["Group inquiries", dashboard.totals.groupTrainingInquiries],
  ] as const;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Account Overview"
        body="Review saved registration requests, waitlist requests, and inquiries connected to your verified email."
      />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.map(([label, value]) => (
          <Card className="p-5" key={label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-steel-gray">
              {label}
            </p>
            <p className="mt-3 text-3xl font-bold text-charcoal">{value}</p>
          </Card>
        ))}
      </section>
      <section className="grid gap-5 lg:grid-cols-3">
        <RecentRegistrations rows={dashboard.registrations} title="Recent registrations" />
        <RecentInquiries rows={dashboard.contactInquiries} title="Recent contact inquiries" />
        <RecentInquiries rows={dashboard.groupTrainingInquiries} title="Recent group inquiries" />
      </section>
    </div>
  );
}

function RecentRegistrations({
  rows,
  title,
}: {
  rows: Doc<"registrations">[];
  title: string;
}) {
  return (
    <Card className="p-5">
      <h2 className="text-lg font-bold text-charcoal">{title}</h2>
      <div className="mt-4 space-y-3">
        {rows.length ? (
          rows.map((row) => <RegistrationSummary key={row._id} registration={row} />)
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
  registration,
}: {
  registration: Doc<"registrations">;
}) {
  return (
    <article className="border-t border-neutral-100 pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-charcoal">{registration.classSlug}</p>
          <p className="mt-1 text-xs text-charcoal/58">
            {formatDate(registration._creationTime)}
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
          <p className="mt-1 text-xs text-charcoal/58">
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
  kind,
}: {
  kind: "registration" | "waitlist";
}) {
  const registrations = useQuery(api.account.listRegistrations, { kind });
  const isWaitlist = kind === "waitlist";

  if (registrations === undefined) {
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
        {registrations.map((registration) => (
          <RegistrationRecord key={registration._id} registration={registration} />
        ))}
        {registrations.length === 0 ? (
          <EmptyState
            label={
              isWaitlist
                ? "No waitlist requests are connected to this account."
                : "No registration records are connected to this account."
            }
          />
        ) : null}
      </div>
    </div>
  );
}

function RegistrationRecord({
  registration,
}: {
  registration: Doc<"registrations">;
}) {
  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-charcoal">{registration.classSlug}</h2>
          <p className="mt-2 text-sm text-charcoal/62">
            Submitted {formatDate(registration._creationTime)}
          </p>
        </div>
        <Badge tone={statusTone(registration.registrationStatus)}>
          {registrationStatusLabel(registration.registrationStatus)}
        </Badge>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Attendee" value={`${registration.firstName} ${registration.lastName}`} />
        <Field label="Seats" value={registration.seats} />
        <Field label="Class price" value={formatMoney(registration.amountDue)} />
        <Field label="Payment" value="Unpaid" />
      </dl>
      {registration.notes ? (
        <div className="mt-5 rounded-lg bg-neutral-50 p-4">
          <Field label="Notes" value={registration.notes} />
        </div>
      ) : null}
    </Card>
  );
}

export function AccountInquiriesView() {
  const inquiries = useQuery(api.account.listInquiries);

  if (inquiries === undefined) {
    return <EmptyState label="Loading inquiries..." />;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Inquiries"
        body="Review contact and group training inquiries connected to your verified email."
      />
      <InquirySection rows={inquiries.contactInquiries} title="Contact Inquiries" />
      <InquirySection rows={inquiries.groupTrainingInquiries} title="Group Training Inquiries" />
    </div>
  );
}

function InquirySection({
  rows,
  title,
}: {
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
                firstName: String(formData.get("firstName") ?? ""),
                lastName: String(formData.get("lastName") ?? ""),
                notes: String(formData.get("notes") ?? ""),
                phone: String(formData.get("phone") ?? ""),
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
          </div>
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
