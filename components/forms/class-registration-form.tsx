"use client";

import { useMemo, useRef, useState } from "react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { api } from "@/convex/_generated/api";
import {
  formatCurrency,
  getClassStatusLabel,
  isClassRegistrationOpen,
  isClassWaitlist,
  type RegistrationPageContent,
  type TrainingClass,
} from "@/lib/data";
import {
  fetchWithTimeout,
  RequestTimeoutError,
} from "@/lib/http/fetch-with-timeout";
import { PUBLIC_FORM_LIMITS } from "@/lib/forms/public-form-limits";
import {
  focusPublicFieldError,
  matchPublicFieldError,
  type PublicFieldError,
} from "@/lib/forms/field-errors";

type ClassRegistrationFormProps = {
  content: Pick<
    RegistrationPageContent,
    | "formIntroHeadline"
    | "formIntroHelpText"
    | "successLabel"
    | "successHeadline"
    | "successBody"
  >;
  remainingSeats: number | null;
  trainingClass: TrainingClass;
};

function formatRemainingSeats(remainingSeats: number): string {
  return `${remainingSeats} ${remainingSeats === 1 ? "seat" : "seats"} remaining`;
}

function normalizeRegistrationErrorMessage(message: string): string {
  const remainingSeatsMatch = message.match(
    /^(?:Only )?(\d+) seat\(s\) remaining for this class\.$/,
  );

  if (!remainingSeatsMatch) {
    return message;
  }

  return `${formatRemainingSeats(Number(remainingSeatsMatch[1]))} for this class.`;
}

function setFormValue(
  form: HTMLFormElement | null,
  name: string,
  value: string | null | undefined,
) {
  const field = form?.elements.namedItem(name);

  if (
    field instanceof HTMLInputElement ||
    field instanceof HTMLTextAreaElement
  ) {
    field.value = value ?? "";
  }
}

export function ClassRegistrationForm({
  content,
  remainingSeats,
  trainingClass,
}: ClassRegistrationFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<PublicFieldError | null>(null);
  const [seatsRemainingAfterRegistration, setSeatsRemainingAfterRegistration] =
    useState<number | null>(null);
  const [seats, setSeats] = useState(1);
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(
    api.account.getProfile,
    isAuthenticated ? {} : "skip",
  );
  const total = useMemo(
    () => trainingClass.price * seats,
    [seats, trainingClass.price],
  );
  const isWaitlist = isClassWaitlist(trainingClass.status);
  const isRegistrationOpen = isClassRegistrationOpen(trainingClass.status);
  const seatsMaximum = isWaitlist
    ? Math.max(Math.min(trainingClass.capacity, 10), 1)
    : Math.max(remainingSeats ?? 0, 1);
  const disabled =
    (!isWaitlist && !isRegistrationOpen) ||
    (isRegistrationOpen && (remainingSeats === null || remainingSeats === 0));
  const availabilityLabel =
    remainingSeats === null
      ? "Live seat availability is temporarily unavailable."
      : formatRemainingSeats(remainingSeats);
  const formBadge = isWaitlist ? "Waitlist Request" : "Attendee Information";
  const formHeadline = isWaitlist ? "Join Waitlist" : content.formIntroHeadline;
  const formHelpText = isWaitlist
    ? "Submit attendee details for the waitlist. No payment is collected, and the team will follow up if space becomes available or details change."
    : content.formIntroHelpText;
  const successLabel = isWaitlist
    ? "Waitlist request received"
    : content.successLabel;
  const successHeadline = isWaitlist
    ? "Waitlist request received"
    : content.successHeadline;
  const successBody = isWaitlist
    ? "Your waitlist request has been saved. No payment was collected. The team will follow up if space becomes available or details change."
    : content.successBody;
  const submitLabel = isWaitlist ? "Submit Waitlist Request" : "Reserve Seat";
  const submittingLabel = isWaitlist
    ? "Submitting Waitlist..."
    : "Saving Registration...";
  const fallbackErrorMessage = isWaitlist
    ? "Waitlist request could not be saved."
    : "Registration could not be saved.";
  const seatsLabel = isWaitlist ? "Requested spots" : "Number of seats";
  const summaryLabel = isWaitlist
    ? "Waitlist Request Summary"
    : "Registration Summary";
  const totalLabel = isWaitlist ? "Class price" : "Total price";
  const supportHeading = isWaitlist
    ? "Waitlist support"
    : "Registration support";
  const trustBullets = isWaitlist
    ? [
        "Waitlist request details are saved after submission",
        "No payment is collected during the waitlist request",
        "The team will follow up if space becomes available or details change",
      ]
    : [
        "Confirmation details shown after submission",
        "Certification information stays tied to this class",
        "What to bring and prerequisites are included before class day",
      ];

  if (submitted) {
    return (
      <div aria-live="polite" role="status">
        <Card className="overflow-hidden">
          <div className="border-l-4 border-field-olive p-6 md:p-8">
            <SectionHeading
              body={successBody}
              eyebrow={successLabel}
              title={successHeadline}
            />
            {!isWaitlist && seatsRemainingAfterRegistration !== null ? (
              <p className="mt-4 text-sm font-semibold text-field-olive">
                {formatRemainingSeats(seatsRemainingAfterRegistration)} after
                this registration request.
              </p>
            ) : null}
          </div>
          <div className="grid gap-7 border-t border-charcoal/10 bg-charcoal/[0.025] p-6 md:grid-cols-3 md:p-8">
            <div>
              <h3 className="font-semibold text-charcoal">What To Bring</h3>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-charcoal/68">
                {trainingClass.whatToBring.map((item) => (
                  <li className="flex gap-2" key={item}>
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-medical-red" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-charcoal">Prerequisites</h3>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-charcoal/68">
                {[
                  ...trainingClass.prerequisites,
                  ...trainingClass.legalRequirements,
                ].map((item) => (
                  <li className="flex gap-2" key={item}>
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-medical-red" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-charcoal">
                Arrival / Location
              </h3>
              <p className="mt-3 text-sm leading-6 text-charcoal/68">
                {trainingClass.locationName}, {trainingClass.locationCity},{" "}
                {trainingClass.locationState}. Arrival notes are confirmed
                before class day when applicable.
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start">
      <Card className="p-6 md:p-8">
        <SectionHeading
          body={formHelpText}
          eyebrow={formBadge}
          title={formHeadline}
        />
        <form
          aria-busy={isSubmitting}
          ref={formRef}
          key={profile?._id ?? "anonymous-registration"}
          className="mt-8 grid gap-6"
          onSubmit={async (event) => {
            event.preventDefault();
            setErrorMessage(null);
            setFieldError(null);
            setIsSubmitting(true);

            const formData = new FormData(event.currentTarget);
            idempotencyKeyRef.current ??= crypto.randomUUID();
            const payload = {
              classSlug: trainingClass.slug,
              firstName: String(formData.get("firstName") ?? ""),
              lastName: String(formData.get("lastName") ?? ""),
              email: String(formData.get("email") ?? ""),
              idempotencyKey: idempotencyKeyRef.current,
              phone: String(formData.get("phone") ?? ""),
              seats,
              notes: String(formData.get("notes") ?? ""),
            };

            try {
              const response = await fetchWithTimeout("/api/registrations", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
              });

              const result = (await response.json()) as {
                message?: string;
                seatsRemaining?: number;
              };

              if (!response.ok) {
                throw new Error(
                  result.message ?? "Registration could not be saved.",
                );
              }

              setSeatsRemainingAfterRegistration(
                typeof result.seatsRemaining === "number"
                  ? result.seatsRemaining
                  : null,
              );
              setSubmitted(true);
            } catch (error) {
              const message =
                error instanceof RequestTimeoutError
                  ? "Registration is taking longer than expected. Your details are still here; please try again."
                  : error instanceof Error
                    ? normalizeRegistrationErrorMessage(error.message)
                    : fallbackErrorMessage;
              const nextFieldError = matchPublicFieldError(message, [
                "email",
                "firstName",
                "lastName",
                "notes",
                "phone",
                "seats",
              ]);
              setErrorMessage(message);
              setFieldError(nextFieldError);
              focusPublicFieldError(formRef.current, nextFieldError);
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          {profile ? (
            <div className="rounded-lg border border-field-olive/25 bg-field-olive/[0.07] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-6 text-charcoal/68">
                  Use your saved account profile to fill attendee contact
                  fields. Changes here only affect this submission.
                </p>
                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFormValue(
                      formRef.current,
                      "firstName",
                      profile.firstName,
                    );
                    setFormValue(formRef.current, "lastName", profile.lastName);
                    setFormValue(
                      formRef.current,
                      "email",
                      profile.emailNormalized,
                    );
                    setFormValue(formRef.current, "phone", profile.phone);
                  }}
                >
                  Use Profile Info
                </Button>
              </div>
            </div>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                autoComplete: "given-name",
                defaultValue: profile?.firstName ?? "",
                label: "First name",
                name: "firstName",
                type: "text",
              },
              {
                autoComplete: "family-name",
                defaultValue: profile?.lastName ?? "",
                label: "Last name",
                name: "lastName",
                type: "text",
              },
              {
                autoComplete: "email",
                defaultValue: profile?.emailNormalized ?? "",
                label: "Email",
                name: "email",
                type: "email",
              },
              {
                autoComplete: "tel",
                defaultValue: profile?.phone ?? "",
                label: "Phone",
                name: "phone",
                type: "tel",
              },
            ].map((field) => (
              <label
                className="grid gap-2 text-sm font-semibold text-charcoal"
                key={field.name}
              >
                <span>
                  {field.label} <span className="font-normal">(Required)</span>
                </span>
                <input
                  aria-describedby={
                    fieldError?.name === field.name
                      ? `${field.name}-error`
                      : undefined
                  }
                  aria-invalid={fieldError?.name === field.name || undefined}
                  autoComplete={field.autoComplete}
                  className="min-h-12 rounded-lg border border-charcoal/18 bg-off-white/30 px-3.5 text-base text-charcoal outline-none transition focus:border-medical-red focus:ring-2 focus:ring-medical-red/15"
                  defaultValue={field.defaultValue}
                  maxLength={
                    field.name === "email"
                      ? PUBLIC_FORM_LIMITS.email
                      : field.name === "phone"
                        ? PUBLIC_FORM_LIMITS.phone
                        : PUBLIC_FORM_LIMITS.firstName
                  }
                  minLength={field.name === "phone" ? 7 : undefined}
                  name={field.name}
                  placeholder={field.label}
                  required
                  type={field.type}
                />
                {fieldError?.name === field.name ? (
                  <span
                    className="text-sm font-medium text-medical-red"
                    id={`${field.name}-error`}
                  >
                    {fieldError.message}
                  </span>
                ) : null}
              </label>
            ))}
          </div>
          <label className="grid gap-2 text-sm font-semibold text-charcoal">
            <span>
              {seatsLabel} <span className="font-normal">(Required)</span>
            </span>
            <input
              aria-describedby={
                fieldError?.name === "seats"
                  ? "seat-availability seats-error"
                  : "seat-availability"
              }
              aria-invalid={fieldError?.name === "seats" || undefined}
              className="min-h-12 rounded-lg border border-charcoal/18 bg-off-white/30 px-3.5 text-base text-charcoal outline-none transition focus:border-medical-red focus:ring-2 focus:ring-medical-red/15"
              disabled={disabled}
              inputMode="numeric"
              max={seatsMaximum}
              min={1}
              name="seats"
              onChange={(event) => {
                const requestedSeats = Number(event.target.value);
                if (Number.isFinite(requestedSeats)) {
                  setSeats(
                    Math.min(
                      Math.max(Math.trunc(requestedSeats), 1),
                      seatsMaximum,
                    ),
                  );
                }
              }}
              type="number"
              value={seats}
            />
            {fieldError?.name === "seats" ? (
              <span
                className="text-sm font-medium text-medical-red"
                id="seats-error"
              >
                {fieldError.message}
              </span>
            ) : null}
          </label>
          {isWaitlist ? (
            <p
              className="text-sm font-medium leading-6 text-charcoal/62"
              id="seat-availability"
            >
              Request up to {seatsMaximum}{" "}
              {seatsMaximum === 1 ? "spot" : "spots"}. The team will follow up
              if space becomes available or details change.
            </p>
          ) : (
            <p
              aria-live="polite"
              className="text-sm font-medium text-charcoal/62"
              id="seat-availability"
            >
              Live availability: {availabilityLabel}
            </p>
          )}
          <label className="grid gap-2 text-sm font-semibold text-charcoal">
            <span>
              Notes/questions <span className="font-normal">(Optional)</span>
            </span>
            <textarea
              aria-describedby={
                fieldError?.name === "notes" ? "notes-error" : undefined
              }
              aria-invalid={fieldError?.name === "notes" || undefined}
              autoComplete="off"
              className="min-h-32 rounded-lg border border-charcoal/18 bg-off-white/30 p-3.5 text-base text-charcoal outline-none transition focus:border-medical-red focus:ring-2 focus:ring-medical-red/15"
              name="notes"
              maxLength={PUBLIC_FORM_LIMITS.notes}
              placeholder="Share any questions before registration."
            />
            {fieldError?.name === "notes" ? (
              <span
                className="text-sm font-medium text-medical-red"
                id="notes-error"
              >
                {fieldError.message}
              </span>
            ) : null}
          </label>
          <Button
            className="mt-1 w-full sm:w-fit"
            disabled={disabled || isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? submittingLabel
              : isWaitlist
                ? submitLabel
                : `${submitLabel} - ${formatCurrency(total)}`}
          </Button>
          <p className="text-sm leading-6 text-charcoal/58">
            {isWaitlist
              ? "After submission, your waitlist request is saved. No payment is collected."
              : "After submission, your registration request is saved and this page shows preparation details. No payment is collected."}
          </p>
          {errorMessage ? (
            <p
              className="rounded-lg border border-medical-red/25 bg-medical-red/[0.06] p-3 text-sm font-semibold text-medical-red"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}
          {disabled ? (
            <p
              className="rounded-lg border border-medical-red/25 bg-medical-red/[0.06] p-3 text-sm font-semibold text-medical-red"
              role="alert"
            >
              {remainingSeats === 0
                ? "Registration is unavailable because this class has no seats remaining."
                : remainingSeats === null
                  ? "Registration is temporarily unavailable while live seat availability is checked."
                  : getClassStatusLabel(trainingClass.status)}
            </p>
          ) : null}
        </form>
      </Card>

      <Card
        className="order-first p-6 lg:order-none lg:sticky lg:top-28"
        variant="dark"
      >
        <Badge
          className="border-white/12 bg-white/[0.06] text-off-white/76"
          tone="neutral"
        >
          {summaryLabel}
        </Badge>
        <h2 className="mt-4 text-xl font-semibold text-off-white">
          {summaryLabel}
        </h2>
        <dl className="mt-5 grid gap-4 text-sm leading-6 text-off-white/66">
          <div className="border-b border-white/10 pb-3">
            <dt className="font-semibold text-off-white">Class</dt>
            <dd className="mt-1">{trainingClass.title}</dd>
          </div>
          <div className="border-b border-white/10 pb-3">
            <dt className="font-semibold text-off-white">{seatsLabel}</dt>
            <dd className="mt-1">{seats}</dd>
          </div>
          {!isWaitlist ? (
            <div className="border-b border-white/10 pb-3">
              <dt className="font-semibold text-off-white">Remaining Seats</dt>
              <dd className="mt-1">{availabilityLabel}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-semibold text-off-white">{totalLabel}</dt>
            <dd className="mt-1 text-lg font-semibold text-off-white">
              {formatCurrency(total)}
            </dd>
          </div>
        </dl>
        <div className="mt-6 border-t border-white/10 pt-5">
          <h3 className="text-sm font-semibold text-off-white">
            {supportHeading}
          </h3>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-off-white/64">
            {trustBullets.map((item) => (
              <li className="flex gap-2" key={item}>
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-gold" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
