import { ContactForm } from "@/components/forms/contact-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContactPage } from "@/lib/sanity/contact";

export default async function ContactPage() {
  const content = await getContactPage();

  return (
    <>
      <PageHero
        actions={
          <>
            <Button href="#contact-form" size="lg">
              Send a Training Question
            </Button>
            <Button
              className="border-white/22 text-off-white hover:bg-white/10"
              href="/group-training"
              size="lg"
              variant="outline"
            >
              Request Group Training
            </Button>
          </>
        }
        body={content.heroBody}
        compact
        eyebrow={content.heroLabel}
        image={content.heroImage || undefined}
        imageAlt={content.heroImageAlt}
        title={content.heroHeadline}
      />

      <Section id="contact-form" tone="light">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-14">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              body={content.formBody}
              eyebrow={content.formLabel}
              title={content.formHeadline}
            />
            <p className="mt-6 border-l-2 border-medical-red pl-4 text-sm leading-6 text-charcoal/62">
              For private, workplace, club, or organizational training, use the dedicated group training request so the right planning details are included.
            </p>
            <Button className="mt-6" href="/group-training" variant="outline">
              Open Group Training Request
            </Button>
          </div>
          <ContactForm />
        </div>
      </Section>

      <Section id="contact-paths" tone="warm">
        <SectionHeading
          body="Choose the path that best matches your question so the relevant details are easy to review."
          eyebrow="Inquiry paths"
          title="Start with the right conversation."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {content.contactCards.map((card, index) => (
            <Card className="p-6" key={card.label}>
              <p className="font-mono text-xs font-semibold tracking-[0.14em] text-medical-red">
                {String(index + 1).padStart(2, "0")}
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-field-olive">
                {card.label}
              </p>
              <h2 className="mt-2 text-lg font-semibold text-charcoal">
                {card.title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-charcoal/62">
                {card.body}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="faq" tone="light">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <SectionHeading
            eyebrow={content.faqLabel}
            title={content.faqHeadline}
          />
          <div className="border-y border-charcoal/12">
            {content.faqs.map((faq) => (
              <article
                className="border-b border-charcoal/12 py-6 last:border-b-0"
                key={faq.question}
              >
                <h3 className="text-lg font-semibold text-charcoal">
                  {faq.question}
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-charcoal/62">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </div>
      </Section>

      <Section id="contact-next-step" tone="dark" spacing="compact">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-gold">
              Scheduled training
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-off-white">
              Ready to review current class options?
            </h2>
          </div>
          <Button href="/classes" size="lg">
            View Upcoming Classes
          </Button>
        </div>
      </Section>
    </>
  );
}
