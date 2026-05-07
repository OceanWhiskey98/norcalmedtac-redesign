export const adminPageIds = [
  "site",
  "home",
  "about",
  "group-training",
  "contact",
  "classes",
  "calendar",
  "registration",
] as const;

export type AdminPageId = (typeof adminPageIds)[number];

export type AdminPageFieldKind =
  | "contactCards"
  | "faqs"
  | "image"
  | "linkCards"
  | "links"
  | "string"
  | "stringList"
  | "text"
  | "textItems"
  | "titledSummaries";

export type AdminPageField = {
  help?: string;
  kind: AdminPageFieldKind;
  label: string;
  name: string;
  rows?: number;
  required?: boolean;
};

export type AdminPageSection = {
  fields: AdminPageField[];
  title: string;
};

export type AdminPageDefinition = {
  description: string;
  documentId: string;
  documentType: string;
  href: string;
  id: AdminPageId;
  publicHref: string;
  sections: AdminPageSection[];
  title: string;
};

const heroFields: AdminPageField[] = [
  { kind: "string", label: "Hero Label", name: "heroLabel" },
  { kind: "text", label: "Hero Headline", name: "heroHeadline", required: true, rows: 2 },
  { kind: "text", label: "Hero Body", name: "heroBody", rows: 3 },
  { kind: "image", label: "Hero Image", name: "heroImage" },
  { kind: "string", label: "Hero Image Alt Text", name: "heroImageAlt" },
];

export const adminPageDefinitions: AdminPageDefinition[] = [
  {
    description: "Global business details and the header logo.",
    documentId: "siteSettings",
    documentType: "siteSettings",
    href: "/admin/pages/site",
    id: "site",
    publicHref: "/",
    title: "Site Settings",
    sections: [
      {
        title: "Brand",
        fields: [
          { kind: "string", label: "Business Name", name: "businessName", required: true },
          { kind: "string", label: "Tagline", name: "tagline" },
          { kind: "string", label: "Service Area", name: "serviceArea" },
          { kind: "image", label: "Header Logo", name: "logo" },
          { kind: "string", label: "Logo Alt Text", name: "logoAlt" },
        ],
      },
      {
        title: "Contact",
        fields: [
          { kind: "string", label: "Contact Email", name: "contactEmail" },
          { kind: "string", label: "Phone", name: "phone" },
          { kind: "links", label: "Social Links", name: "socialLinks" },
        ],
      },
    ],
  },
  {
    description: "Homepage hero, trust sections, CTAs, and image slots.",
    documentId: "homepageContent",
    documentType: "homepageContent",
    href: "/admin/pages/home",
    id: "home",
    publicHref: "/",
    title: "Homepage",
    sections: [
      {
        title: "Hero",
        fields: [
          { kind: "string", label: "Hero Label", name: "heroLabel" },
          { kind: "text", label: "Hero Headline", name: "heroHeadline", required: true, rows: 2 },
          { kind: "text", label: "Hero Body", name: "heroBody", rows: 3 },
          { kind: "string", label: "Hero Trust Line", name: "heroTrustLine" },
          { kind: "image", label: "Hero Background Image", name: "heroBackgroundImage" },
          { kind: "string", label: "Hero Background Alt Text", name: "heroBackgroundImageAlt" },
          { kind: "string", label: "Primary CTA Label", name: "primaryCtaLabel" },
          { kind: "string", label: "Primary CTA Link", name: "primaryCtaHref", help: "Use an internal route such as /classes." },
          { kind: "string", label: "Secondary CTA Label", name: "secondaryCtaLabel" },
          { kind: "string", label: "Secondary CTA Link", name: "secondaryCtaHref", help: "Use an internal route such as /group-training." },
        ],
      },
      {
        title: "Learning & Trust",
        fields: [
          { kind: "image", label: "Section Image", name: "sectionImage" },
          { kind: "string", label: "Section Image Alt Text", name: "sectionImageAlt" },
          { kind: "stringList", label: "Learning Points", name: "learningPoints" },
          { kind: "stringList", label: "Trust Stats", name: "trustStats" },
          { kind: "stringList", label: "Value Points", name: "valuePoints" },
          { kind: "stringList", label: "Credentials", name: "credentials" },
          { kind: "stringList", label: "Expectations", name: "expectations" },
        ],
      },
      {
        title: "CTA Sections",
        fields: [
          { kind: "string", label: "Group Training Headline", name: "groupTrainingHeadline" },
          { kind: "text", label: "Group Training Body", name: "groupTrainingBody", rows: 3 },
          { kind: "string", label: "Group Training CTA Label", name: "groupTrainingCtaLabel" },
          { kind: "string", label: "Group Training CTA Link", name: "groupTrainingCtaHref" },
          { kind: "string", label: "Final CTA Headline", name: "finalCtaHeadline" },
          { kind: "text", label: "Final CTA Body", name: "finalCtaBody", rows: 2 },
          { kind: "image", label: "Final CTA Background Image", name: "finalCtaBackgroundImage" },
          { kind: "string", label: "Final CTA Background Alt Text", name: "finalCtaBackgroundImageAlt" },
          { kind: "string", label: "Final Primary CTA Label", name: "finalPrimaryCtaLabel" },
          { kind: "string", label: "Final Primary CTA Link", name: "finalPrimaryCtaHref" },
          { kind: "string", label: "Final Secondary CTA Label", name: "finalSecondaryCtaLabel" },
          { kind: "string", label: "Final Secondary CTA Link", name: "finalSecondaryCtaHref" },
        ],
      },
    ],
  },
  {
    description: "About page copy and supporting imagery.",
    documentId: "aboutPage",
    documentType: "aboutPage",
    href: "/admin/pages/about",
    id: "about",
    publicHref: "/about",
    title: "About Page",
    sections: [
      { title: "Hero", fields: heroFields },
      {
        title: "Mission",
        fields: [
          { kind: "string", label: "Mission Label", name: "missionLabel" },
          { kind: "string", label: "Mission Headline", name: "missionHeadline" },
          { kind: "text", label: "Mission Body", name: "missionBody", rows: 4 },
          { kind: "image", label: "Mission Image", name: "missionImage" },
          { kind: "string", label: "Mission Image Alt Text", name: "missionImageAlt" },
        ],
      },
      {
        title: "Audience & Philosophy",
        fields: [
          { kind: "string", label: "Audiences Label", name: "audiencesLabel" },
          { kind: "string", label: "Audiences Headline", name: "audiencesHeadline" },
          { kind: "textItems", label: "Audiences", name: "audiences" },
          { kind: "titledSummaries", label: "Philosophy Points", name: "philosophyPoints" },
        ],
      },
      {
        title: "Instructors & CTA",
        fields: [
          { kind: "string", label: "Instructor Label", name: "instructorLabel" },
          { kind: "string", label: "Instructor Headline", name: "instructorHeadline" },
          { kind: "image", label: "Instructor Section Image", name: "instructorImage" },
          { kind: "string", label: "Instructor Image Alt Text", name: "instructorImageAlt" },
          { kind: "string", label: "Final CTA Label", name: "finalCtaLabel" },
          { kind: "string", label: "Final CTA Headline", name: "finalCtaHeadline" },
          { kind: "text", label: "Final CTA Body", name: "finalCtaBody", rows: 3 },
          { kind: "image", label: "Final CTA Background Image", name: "finalCtaBackgroundImage" },
          { kind: "string", label: "Final CTA Background Alt Text", name: "finalCtaBackgroundImageAlt" },
        ],
      },
    ],
  },
  {
    description: "Group training page sections and inquiry intro.",
    documentId: "groupTrainingPage",
    documentType: "groupTrainingPage",
    href: "/admin/pages/group-training",
    id: "group-training",
    publicHref: "/group-training",
    title: "Group Training Page",
    sections: [
      { title: "Hero", fields: heroFields },
      {
        title: "Use Cases & Options",
        fields: [
          { kind: "titledSummaries", label: "Use Cases", name: "useCases" },
          { kind: "image", label: "Private Class Image", name: "privateClassImage" },
          { kind: "string", label: "Private Class Image Alt Text", name: "privateClassImageAlt" },
          { kind: "image", label: "Team Training Image", name: "teamTrainingImage" },
          { kind: "string", label: "Team Training Image Alt Text", name: "teamTrainingImageAlt" },
          { kind: "string", label: "Training Options Label", name: "trainingOptionsLabel" },
          { kind: "string", label: "Training Options Headline", name: "trainingOptionsHeadline" },
          { kind: "titledSummaries", label: "Training Options", name: "trainingOptions" },
        ],
      },
      {
        title: "Workflow & Credentials",
        fields: [
          { kind: "string", label: "Steps Label", name: "stepsLabel" },
          { kind: "string", label: "Steps Headline", name: "stepsHeadline" },
          { kind: "titledSummaries", label: "Steps", name: "steps" },
          { kind: "string", label: "Credentials Label", name: "credentialsLabel" },
          { kind: "string", label: "Credentials Headline", name: "credentialsHeadline" },
          { kind: "text", label: "Credentials Body", name: "credentialsBody", rows: 3 },
          { kind: "image", label: "Credentials Background Image", name: "credentialsBackgroundImage" },
          { kind: "string", label: "Credentials Background Alt Text", name: "credentialsBackgroundImageAlt" },
        ],
      },
      {
        title: "Form Intro",
        fields: [
          { kind: "string", label: "Form Label", name: "formLabel" },
          { kind: "string", label: "Form Headline", name: "formHeadline" },
          { kind: "text", label: "Form Body", name: "formBody", rows: 3 },
        ],
      },
    ],
  },
  {
    description: "Contact page copy, cards, FAQs, and optional hero image.",
    documentId: "contactPage",
    documentType: "contactPage",
    href: "/admin/pages/contact",
    id: "contact",
    publicHref: "/contact",
    title: "Contact Page",
    sections: [
      { title: "Hero", fields: heroFields },
      {
        title: "Form",
        fields: [
          { kind: "string", label: "Form Label", name: "formLabel" },
          { kind: "string", label: "Form Headline", name: "formHeadline" },
          { kind: "text", label: "Form Body", name: "formBody", rows: 3 },
        ],
      },
      {
        title: "Cards & FAQs",
        fields: [
          { kind: "contactCards", label: "Contact Cards", name: "contactCards" },
          { kind: "string", label: "FAQ Label", name: "faqLabel" },
          { kind: "string", label: "FAQ Headline", name: "faqHeadline" },
          { kind: "faqs", label: "FAQ Summaries", name: "faqs" },
        ],
      },
    ],
  },
  {
    description: "Classes listing shell copy and support cards.",
    documentId: "classesPage",
    documentType: "classesPage",
    href: "/admin/pages/classes",
    id: "classes",
    publicHref: "/classes",
    title: "Classes Page",
    sections: [
      { title: "Hero", fields: heroFields },
      {
        title: "Class Discovery",
        fields: [
          { kind: "string", label: "Filter Helper Text", name: "filterHelperText" },
          { kind: "string", label: "Featured Class Label", name: "featuredClassLabel" },
        ],
      },
      {
        title: "Group CTA & Support",
        fields: [
          { kind: "string", label: "Group Training CTA Headline", name: "groupTrainingCtaHeadline" },
          { kind: "text", label: "Group Training CTA Body", name: "groupTrainingCtaBody", rows: 3 },
          { kind: "string", label: "Group Training CTA Label", name: "groupTrainingCtaLabel" },
          { kind: "string", label: "Group Training CTA Link", name: "groupTrainingCtaHref" },
          { kind: "string", label: "Support Section Headline", name: "supportSectionHeadline" },
          { kind: "linkCards", label: "Support Cards", name: "supportCards" },
        ],
      },
    ],
  },
  {
    description: "Calendar shell copy, filter intro, and empty state.",
    documentId: "calendarPage",
    documentType: "calendarPage",
    href: "/admin/pages/calendar",
    id: "calendar",
    publicHref: "/calendar",
    title: "Calendar Page",
    sections: [
      { title: "Hero", fields: heroFields },
      {
        title: "Filters & Empty State",
        fields: [
          { kind: "text", label: "Filter Intro Copy", name: "filterIntroCopy", rows: 2 },
          { kind: "string", label: "Empty-State Headline", name: "emptyStateHeadline" },
          { kind: "text", label: "Empty-State Body", name: "emptyStateBody", rows: 3 },
        ],
      },
    ],
  },
  {
    description: "Registration shell copy around class-specific details.",
    documentId: "registrationPage",
    documentType: "registrationPage",
    href: "/admin/pages/registration",
    id: "registration",
    publicHref: "/register/cpr-aed-first-aid-may",
    title: "Registration Page",
    sections: [
      { title: "Hero", fields: heroFields },
      {
        title: "Registration Notes",
        fields: [
          { kind: "string", label: "No-Payment Note", name: "noPaymentNote" },
          { kind: "string", label: "Seat Availability Fallback Message", name: "seatAvailabilityFallbackMessage" },
          { kind: "string", label: "Form Intro Headline", name: "formIntroHeadline" },
          { kind: "text", label: "Form Intro Help Text", name: "formIntroHelpText", rows: 3 },
        ],
      },
      {
        title: "Success State",
        fields: [
          { kind: "string", label: "Success Label", name: "successLabel" },
          { kind: "string", label: "Success Headline", name: "successHeadline" },
          { kind: "text", label: "Success Body", name: "successBody", rows: 3 },
        ],
      },
    ],
  },
];

export function getAdminPageDefinition(id: string): AdminPageDefinition | null {
  return adminPageDefinitions.find((definition) => definition.id === id) ?? null;
}

export function getAdminPageFields(
  definition: AdminPageDefinition,
): AdminPageField[] {
  return definition.sections.flatMap((section) => section.fields);
}
