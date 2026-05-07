import { defineField, defineType } from "sanity";

const stringListField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "array",
    of: [{ type: "string" }],
    options: {
      layout: "tags",
    },
  });

export const homepageContentType = defineType({
  name: "homepageContent",
  title: "Homepage Content",
  type: "document",
  description:
    "Controls homepage-only copy blocks. Scheduled classes are managed separately in Scheduled Classes.",
  fields: [
    defineField({
      name: "heroLabel",
      title: "Hero Label",
      description: "Small label above the homepage headline.",
      type: "string",
    }),
    defineField({
      name: "heroHeadline",
      title: "Hero Headline",
      description: "Main homepage headline.",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroBody",
      title: "Hero Body",
      description: "Supporting paragraph under the homepage headline.",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "heroTrustLine",
      title: "Hero Trust Line",
      description: "Short trust statement below the hero body.",
      type: "string",
    }),
    defineField({
      name: "heroBackgroundImage",
      title: "Hero Background Image",
      description: "Optional backdrop behind the homepage hero text.",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "heroBackgroundImageAlt",
      title: "Hero Background Image Alt Text",
      description: "Accessible description if the backdrop conveys meaning.",
      type: "string",
    }),
    defineField({
      name: "heroImage",
      title: "Hero Image",
      description: "Optional homepage hero image.",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "heroImageAlt",
      title: "Hero Image Alt Text",
      description: "Accessible description for the hero image.",
      type: "string",
    }),
    defineField({
      name: "sectionImage",
      title: "Section Image",
      description: "Optional image for the homepage learning panel area.",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "sectionImageAlt",
      title: "Section Image Alt Text",
      type: "string",
    }),
    stringListField(
      "learningPoints",
      "Learning Points",
      "Short points shown in the homepage learning panel.",
    ),
    stringListField(
      "trustStats",
      "Trust Stats",
      "Short credibility statements shown near the top of the homepage.",
    ),
    stringListField(
      "valuePoints",
      "Value Points",
      "Short reasons to train with NorCal MedTac.",
    ),
    stringListField(
      "expectations",
      "Expectations",
      "Short preparation and class-expectation statements.",
    ),
    stringListField(
      "credentials",
      "Credentials",
      "Credential labels shown in the homepage credentials section.",
    ),
    defineField({
      name: "primaryCtaLabel",
      title: "Primary CTA Label",
      type: "string",
    }),
    defineField({
      name: "primaryCtaHref",
      title: "Primary CTA Link",
      description: "Internal route such as /classes.",
      type: "string",
    }),
    defineField({
      name: "secondaryCtaLabel",
      title: "Secondary CTA Label",
      type: "string",
    }),
    defineField({
      name: "secondaryCtaHref",
      title: "Secondary CTA Link",
      description: "Internal route such as /group-training.",
      type: "string",
    }),
    defineField({
      name: "groupTrainingHeadline",
      title: "Group Training Headline",
      description: "Headline for the homepage group training callout section.",
      type: "string",
    }),
    defineField({
      name: "groupTrainingBody",
      title: "Group Training Body",
      description: "Supporting copy for the homepage group training callout.",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "groupTrainingCtaLabel",
      title: "Group Training CTA Label",
      type: "string",
    }),
    defineField({
      name: "groupTrainingCtaHref",
      title: "Group Training CTA Link",
      type: "string",
    }),
    defineField({
      name: "finalCtaHeadline",
      title: "Final CTA Headline",
      description: "Final homepage call-to-action headline.",
      type: "string",
    }),
    defineField({
      name: "finalCtaBody",
      title: "Final CTA Body",
      description: "Final homepage call-to-action supporting text.",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "finalCtaBackgroundImage",
      title: "Final CTA Background Image",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "finalCtaBackgroundImageAlt",
      title: "Final CTA Background Image Alt Text",
      type: "string",
    }),
    defineField({
      name: "finalPrimaryCtaLabel",
      title: "Final Primary CTA Label",
      type: "string",
    }),
    defineField({
      name: "finalPrimaryCtaHref",
      title: "Final Primary CTA Link",
      type: "string",
    }),
    defineField({
      name: "finalSecondaryCtaLabel",
      title: "Final Secondary CTA Label",
      type: "string",
    }),
    defineField({
      name: "finalSecondaryCtaHref",
      title: "Final Secondary CTA Link",
      type: "string",
    }),
  ],
  preview: {
    select: {
      title: "heroHeadline",
      subtitle: "heroLabel",
      media: "heroImage",
    },
  },
});
