"use client";

import { useRef, useState } from "react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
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

function setFormValue(
  form: HTMLFormElement | null,
  name: string,
  value: string | null | undefined,
) {
  const field = form?.elements.namedItem(name);

  if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
    field.value = value ?? "";
  }
}

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<PublicFieldError | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [inquiryId, setInquiryId] = useState<string | null>(null);
  const [formStartedAt, setFormStartedAt] = useState(() => Date.now());
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(
    api.account.getProfile,
    isAuthenticated ? {} : "skip",
  );
  const profileFullName = [profile?.firstName, profile?.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <form
      ref={formRef}
      key={profile?._id ?? "anonymous-contact"}
      className="rounded-xl border border-charcoal/10 bg-white p-6 shadow-[0_18px_50px_rgba(24,26,27,0.08)] md:p-8"
      onSubmit={async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setSubmitted(false);
        setInquiryId(null);
        setErrorMessage(null);
        setFieldError(null);
        setSuccessMessage(null);

        const formElement = event.currentTarget;
        const formData = new FormData(formElement);
        const payload = {
          fullName: String(formData.get("fullName") ?? ""),
          email: String(formData.get("email") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          trainingInterest: String(formData.get("trainingInterest") ?? ""),
          message: String(formData.get("message") ?? ""),
          honeypot: String(formData.get("honeypot") ?? ""),
          elapsedMs: Date.now() - formStartedAt,
        };

        try {
          const response = await fetchWithTimeout("/api/contact-inquiries", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });

          const result = (await response.json()) as {
            message?: string;
            inquiryId?: string;
          };

          if (!response.ok) {
            throw new Error(result.message ?? "Inquiry could not be sent.");
          }

          setSubmitted(true);
          setInquiryId(result.inquiryId ?? null);
          setSuccessMessage(result.message ?? "Inquiry received.");
          formElement.reset();
          setFormStartedAt(Date.now());
        } catch (error) {
          const message =
            error instanceof RequestTimeoutError
              ? "The request timed out. Your message is still here; please try again."
              : error instanceof Error
                ? error.message
                : "Inquiry could not be sent.";
          const nextFieldError = matchPublicFieldError(message, [
            "email",
            "fullName",
            "message",
            "phone",
            "trainingInterest",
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
        <div className="mb-5 rounded-xl border border-field-olive/20 bg-field-olive/5 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-charcoal/70">
              Use your saved account profile to fill contact fields. Changes
              here only affect this inquiry.
            </p>
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={() => {
                setFormValue(formRef.current, "fullName", profileFullName);
                setFormValue(formRef.current, "email", profile.emailNormalized);
                setFormValue(formRef.current, "phone", profile.phone);
                setFormValue(
                  formRef.current,
                  "trainingInterest",
                  profile.trainingInterests,
                );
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
            defaultValue: profileFullName,
            label: "Name",
            name: "fullName",
            type: "text",
            autoComplete: "name",
            required: true,
          },
          {
            defaultValue: profile?.emailNormalized ?? "",
            label: "Email",
            name: "email",
            type: "email",
            autoComplete: "email",
            required: true,
          },
          {
            defaultValue: profile?.phone ?? "",
            label: "Phone",
            name: "phone",
            type: "tel",
            autoComplete: "tel",
            required: false,
          },
          {
            defaultValue: profile?.trainingInterests ?? "",
            label: "Training interest",
            name: "trainingInterest",
            type: "text",
            autoComplete: "off",
            required: false,
          },
        ].map((field) => (
          <label
            className="grid gap-2 text-sm font-semibold text-charcoal"
            key={field.name}
          >
            <span>
              {field.label}{" "}
              <span className="font-normal">
                ({field.required ? "Required" : "Optional"})
              </span>
            </span>
            <input
              aria-describedby={
                fieldError?.name === field.name
                  ? `${field.name}-error`
                  : undefined
              }
              aria-invalid={fieldError?.name === field.name || undefined}
              autoComplete={field.autoComplete}
              className="min-h-11 rounded-lg border border-charcoal/20 bg-white px-3 text-sm outline-none transition-colors focus:border-medical-red focus:ring-2 focus:ring-medical-red/12"
              defaultValue={field.defaultValue}
              maxLength={
                field.name === "email"
                  ? PUBLIC_FORM_LIMITS.email
                  : field.name === "phone"
                    ? PUBLIC_FORM_LIMITS.phone
                    : field.name === "trainingInterest"
                      ? PUBLIC_FORM_LIMITS.trainingInterest
                      : PUBLIC_FORM_LIMITS.fullName
              }
              minLength={
                field.name === "fullName"
                  ? 2
                  : field.name === "phone"
                    ? 7
                    : undefined
              }
              name={field.name}
              placeholder={field.label}
              required={field.required}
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
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-honeypot">Company</label>
        <input
          autoComplete="off"
          id="contact-honeypot"
          name="honeypot"
          tabIndex={-1}
          type="text"
        />
      </div>
      <label className="mt-4 grid gap-2 text-sm font-semibold text-charcoal">
        <span>
          Message <span className="font-normal">(Required)</span>
        </span>
        <textarea
          aria-describedby={
            fieldError?.name === "message" ? "contact-message-error" : undefined
          }
          aria-invalid={fieldError?.name === "message" || undefined}
          className="min-h-32 rounded-lg border border-charcoal/20 bg-white p-3 text-sm outline-none transition-colors focus:border-medical-red focus:ring-2 focus:ring-medical-red/12"
          name="message"
          maxLength={PUBLIC_FORM_LIMITS.contactMessage}
          minLength={10}
          placeholder="How can NorCal MedTac help?"
          required
        />
        {fieldError?.name === "message" ? (
          <span
            className="text-sm font-medium text-medical-red"
            id="contact-message-error"
          >
            {fieldError.message}
          </span>
        ) : null}
      </label>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Sending..." : "Contact Us"}
        </Button>
        {submitted ? (
          <p aria-live="polite" className="text-sm font-medium text-field-olive" role="status">
            {successMessage ?? "Inquiry received."}
            {inquiryId ? ` Reference: ${inquiryId}` : ""}
          </p>
        ) : null}
        {errorMessage ? (
          <p className="text-sm font-medium text-medical-red" role="alert">{errorMessage}</p>
        ) : null}
      </div>
    </form>
  );
}
