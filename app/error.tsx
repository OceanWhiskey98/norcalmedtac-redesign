"use client";

import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <section className="bg-off-white px-5 py-20 text-charcoal sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl rounded-xl border border-charcoal/10 bg-white p-8 shadow-[0_18px_50px_rgba(24,26,27,0.08)]">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-medical-red">
          Page unavailable
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold">
          This page could not be loaded.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-charcoal/72">
          Your information has not been cleared. Try loading the page again, or
          return to the class schedule.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button onClick={reset}>Try Again</Button>
          <Button href="/classes" variant="outline">
            View Upcoming Classes
          </Button>
        </div>
      </div>
    </section>
  );
}
