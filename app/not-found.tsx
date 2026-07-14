import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="bg-off-white px-5 py-20 text-charcoal sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl rounded-xl border border-charcoal/10 bg-white p-8 shadow-[0_18px_50px_rgba(24,26,27,0.08)]">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-medical-red">
          Page not found
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold">
          That page is not available.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-charcoal/72">
          The link may be outdated, or the class may no longer be listed. Use
          the current schedule to continue.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button href="/classes">View Upcoming Classes</Button>
          <Button href="/" variant="outline">
            Return Home
          </Button>
        </div>
      </div>
    </section>
  );
}
