export default function Loading() {
  return (
    <section
      aria-live="polite"
      className="bg-off-white px-5 py-20 text-charcoal sm:px-6 lg:px-8"
      role="status"
    >
      <div className="mx-auto max-w-2xl rounded-xl border border-charcoal/10 bg-white p-8 shadow-[0_18px_50px_rgba(24,26,27,0.06)]">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-field-olive">
          Loading
        </p>
        <p className="mt-3 font-display text-2xl font-bold">
          Preparing current training information...
        </p>
      </div>
    </section>
  );
}
