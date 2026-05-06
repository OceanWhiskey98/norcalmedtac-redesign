"use client";

import { useRef, useState } from "react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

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

export function GroupInquiryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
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
      key={profile?._id ?? "anonymous-group"}
      className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm md:p-8"
      onSubmit={async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setSubmitted(false);
        setInquiryId(null);
        setErrorMessage(null);
        setSuccessMessage(null);

        const formElement = event.currentTarget;
        const formData = new FormData(formElement);
        const payload = {
          fullName: String(formData.get("fullName") ?? ""),
          organization: String(formData.get("organization") ?? ""),
          email: String(formData.get("email") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          groupSize: String(formData.get("groupSize") ?? ""),
          trainingType: String(formData.get("trainingType") ?? ""),
          preferredDateRange: String(formData.get("preferredDateRange") ?? ""),
          location: String(formData.get("location") ?? ""),
          message: String(formData.get("message") ?? ""),
          honeypot: String(formData.get("honeypot") ?? ""),
          elapsedMs: Date.now() - formStartedAt,
        };

        try {
          const response = await fetch("/api/group-training-inquiries", {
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
          setErrorMessage(
            error instanceof Error ? error.message : "Inquiry could not be sent.",
          );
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
              here only affect this group training inquiry.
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
                  "trainingType",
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
            required: true,
          },
          {
            defaultValue: "",
            label: "Organization",
            name: "organization",
            type: "text",
            required: false,
          },
          {
            defaultValue: profile?.emailNormalized ?? "",
            label: "Email",
            name: "email",
            type: "email",
            required: true,
          },
          {
            defaultValue: profile?.phone ?? "",
            label: "Phone",
            name: "phone",
            type: "tel",
            required: false,
          },
          {
            defaultValue: "",
            label: "Group size",
            name: "groupSize",
            type: "number",
            required: false,
            min: 1,
            max: 5000,
          },
          {
            defaultValue: profile?.trainingInterests ?? "",
            label: "Training type",
            name: "trainingType",
            type: "text",
            required: false,
          },
          {
            defaultValue: "",
            label: "Preferred date range",
            name: "preferredDateRange",
            type: "text",
            required: false,
          },
          {
            defaultValue: "",
            label: "Location",
            name: "location",
            type: "text",
            required: false,
          },
        ].map((field) => (
          <label
            className="grid gap-2 text-sm font-medium text-neutral-900"
            key={field.name}
          >
            {field.label}
            <input
              className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
              defaultValue={field.defaultValue}
              max={field.max}
              min={field.min}
              name={field.name}
              placeholder={field.label}
              required={field.required}
              type={field.type}
            />
          </label>
        ))}
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="group-honeypot">Company</label>
        <input
          autoComplete="off"
          id="group-honeypot"
          name="honeypot"
          tabIndex={-1}
          type="text"
        />
      </div>
      <label className="mt-4 grid gap-2 text-sm font-medium text-neutral-900">
        Message
        <textarea
          className="min-h-32 rounded-xl border border-neutral-300 bg-white p-3 text-sm outline-none transition-all duration-200 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
          name="message"
          placeholder="Tell us about your group training needs."
          required
        />
      </label>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Sending..." : "Request Group Training"}
        </Button>
        {submitted ? (
          <p className="text-sm font-medium text-field-olive">
            {successMessage ?? "Inquiry received."}
            {inquiryId ? ` Reference: ${inquiryId}` : ""}
          </p>
        ) : null}
        {errorMessage ? (
          <p className="text-sm font-medium text-medical-red">{errorMessage}</p>
        ) : null}
      </div>
    </form>
  );
}
