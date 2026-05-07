import { defineField, defineType } from "sanity";

const titledSummaryArray = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    description,
    type: "array",
    of: [
      {
        type: "object",
        fields: [
          defineField({
            name: "title",
            title: "Title",
            type: "string",
            validation: (rule) => rule.required(),
          }),
          defineField({
            name: "summary",
            title: "Summary",
            type: "text",
            rows: 3,
          }),
        ],
        preview: {
          select: {
            title: "title",
            subtitle: "summary",
          },
        },
      },
    ],
  });

export const groupTrainingPageType = defineType({
  name: "groupTrainingPage",
  title: "Group Training Page",
  type: "document",
  description:
    "Page-level copy for Group Training, including inquiry form intro messaging and follow-up expectations.",
  fieldsets: [
    {
      name: "hero",
      title: "Hero",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "trainingOptionsIntro",
      title: "Training Options Intro",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "howItWorksIntro",
      title: "How It Works Intro",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "credentials",
      title: "Credentials",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "formIntro",
      title: "Form Intro",
      options: { collapsible: true, collapsed: false },
    },
  ],
  fields: [
    defineField({
      name: "heroLabel",
      title: "Hero Label",
      description: "Small label above the Group Training headline.",
      type: "string",
      fieldset: "hero",
    }),
    defineField({
      name: "heroHeadline",
      title: "Hero Headline",
      description: "Main Group Training page headline.",
      type: "text",
      rows: 2,
      fieldset: "hero",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroBody",
      title: "Hero Body",
      type: "text",
      rows: 3,
      fieldset: "hero",
    }),
    defineField({
      name: "heroImage",
      title: "Hero Image",
      type: "image",
      fieldset: "hero",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "heroImageAlt",
      title: "Hero Image Alt Text",
      type: "string",
      fieldset: "hero",
    }),
    titledSummaryArray(
      "useCases",
      "Use Cases",
      "Common group, workplace, club, and organization training needs.",
    ),
    defineField({
      name: "privateClassImage",
      title: "Private Class Image",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "privateClassImageAlt",
      title: "Private Class Image Alt Text",
      type: "string",
    }),
    defineField({
      name: "teamTrainingImage",
      title: "Team Training Image",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "teamTrainingImageAlt",
      title: "Team Training Image Alt Text",
      type: "string",
    }),
    defineField({
      name: "trainingOptionsLabel",
      title: "Training Options Label",
      type: "string",
      fieldset: "trainingOptionsIntro",
    }),
    defineField({
      name: "trainingOptionsHeadline",
      title: "Training Options Headline",
      type: "string",
      fieldset: "trainingOptionsIntro",
    }),
    titledSummaryArray(
      "trainingOptions",
      "Training Options",
      "Training formats available for groups.",
    ),
    defineField({
      name: "stepsLabel",
      title: "Steps Label",
      type: "string",
      fieldset: "howItWorksIntro",
    }),
    defineField({
      name: "stepsHeadline",
      title: "Steps Headline",
      type: "string",
      fieldset: "howItWorksIntro",
    }),
    titledSummaryArray(
      "steps",
      "How It Works Steps",
      "Steps from inquiry to training.",
    ),
    defineField({
      name: "credentialsLabel",
      title: "Credentials Label",
      type: "string",
      fieldset: "credentials",
    }),
    defineField({
      name: "credentialsHeadline",
      title: "Credentials Headline",
      type: "string",
      fieldset: "credentials",
    }),
    defineField({
      name: "credentialsBody",
      title: "Credentials Body",
      type: "text",
      rows: 3,
      fieldset: "credentials",
    }),
    defineField({
      name: "credentialsBackgroundImage",
      title: "Credentials Background Image",
      type: "image",
      fieldset: "credentials",
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: "credentialsBackgroundImageAlt",
      title: "Credentials Background Image Alt Text",
      type: "string",
      fieldset: "credentials",
    }),
    defineField({
      name: "formLabel",
      title: "Form Label",
      type: "string",
      fieldset: "formIntro",
    }),
    defineField({
      name: "formHeadline",
      title: "Form Headline",
      description: "Headline shown above the group inquiry form.",
      type: "string",
      fieldset: "formIntro",
    }),
    defineField({
      name: "formBody",
      title: "Form Body",
      description: "Supporting text for form expectations and response timing.",
      type: "text",
      rows: 3,
      fieldset: "formIntro",
    }),
  ],
  preview: {
    select: {
      title: "heroHeadline",
      subtitle: "heroLabel",
    },
  },
});
