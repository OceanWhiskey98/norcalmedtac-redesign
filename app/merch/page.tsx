import { ProductCard } from "@/components/domain/product-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { getMerchProducts } from "@/lib/sanity/merch";

export default async function MerchPage() {
  const products = await getMerchProducts();

  return (
    <>
      <PageHero
        actions={
          <>
            <Button href="/classes" size="lg">
              View Upcoming Classes
            </Button>
            <Button
              className="border-white/22 text-off-white hover:bg-white/10"
              href="#merch-preview"
              size="lg"
              variant="outline"
            >
              Browse Merch Preview
            </Button>
          </>
        }
        body="Browse NorCal MedTac merchandise separately from class registration. Online merchandise purchasing is not active unless an item links to an external shop."
        compact
        eyebrow="Merch"
        title="Merchandise stays separate from training registration."
      />

      <Section id="merch-preview" tone="light">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            body="This is a preview of branded merchandise. Class registration, attendee information, and training fees are never placed in a merchandise cart."
            eyebrow="Merch preview"
            title="Branded gear without checkout confusion."
          />
          <Button href="/contact" variant="outline">
            Ask About Availability
          </Button>
        </div>

        {products.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              body="Merchandise will appear here when preview items are published. Training classes and registration remain available separately."
              primaryHref="/classes"
              primaryLabel="View Upcoming Classes"
              secondaryHref="/contact"
              secondaryLabel="Contact Us"
              title="No merchandise is published yet."
            />
          </div>
        )}
      </Section>

      <Section id="merch-availability" tone="warm" spacing="compact">
        <Card className="grid gap-6 border-l-4 border-l-muted-gold p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-field-olive">
              Merch availability
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-charcoal">
              Online purchasing is limited to verified external item links.
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-charcoal/62">
              Items without an active shopping link remain preview-only. No local merchandise cart, shipping flow, inventory management, or payment processing is active on this site.
            </p>
          </div>
          <Button href="/contact" variant="outline">
            Contact NorCal MedTac
          </Button>
        </Card>
      </Section>
    </>
  );
}
