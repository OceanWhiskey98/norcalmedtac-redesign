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
  adminDescription?: string;
  advanced?: boolean;
  frontendSection?: string;
  help?: string;
  kind: AdminPageFieldKind;
  label: string;
  name: string;
  rows?: number;
  required?: boolean;
};

export type AdminPageSection = {
  anchor?: string;
  description: string;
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

const pageIntroFields: AdminPageField[] = [
  {
    kind: "string",
    label: "Small Label Above Heading",
    name: "heroLabel",
  },
  {
    kind: "text",
    label: "Main Page Heading",
    name: "heroHeadline",
    required: true,
    rows: 2,
  },
  {
    kind: "text",
    label: "Intro Paragraph",
    name: "heroBody",
    rows: 3,
  },
  {
    adminDescription: "Optional image shown beside or below the top page intro.",
    kind: "image",
    label: "Top Intro Image",
    name: "heroImage",
  },
  {
    kind: "string",
    label: "Top Intro Image Alt Text",
    name: "heroImageAlt",
  },
];

export const adminPageDefinitions: AdminPageDefinition[] = [
  {
    description: "Global business details, header logo, and contact basics.",
    documentId: "siteSettings",
    documentType: "siteSettings",
    href: "/admin/pages/site",
    id: "site",
    publicHref: "/",
    title: "Site Settings",
    sections: [
      {
        anchor: "top",
        description: "Controls the brand name and logo in the top-left header.",
        title: "Header Brand Area",
        fields: [
          {
            adminDescription: "Shown when no logo is uploaded and reused in selected page copy.",
            kind: "string",
            label: "Business Name",
            name: "businessName",
            required: true,
          },
          {
            adminDescription: "Used as fallback support copy in selected areas.",
            kind: "string",
            label: "Short Tagline",
            name: "tagline",
          },
          {
            adminDescription: "Public service region used by contact and about copy.",
            kind: "string",
            label: "Service Area",
            name: "serviceArea",
          },
          {
            adminDescription: "Appears in the top-left header instead of text when uploaded.",
            kind: "image",
            label: "Header Logo",
            name: "logo",
          },
          {
            kind: "string",
            label: "Logo Alt Text",
            name: "logoAlt",
          },
        ],
      },
      {
        description: "Contact information reused by public contact/support copy.",
        title: "Contact Basics",
        fields: [
          { kind: "string", label: "Public Contact Email", name: "contactEmail" },
          { kind: "string", label: "Public Phone Number", name: "phone" },
          {
            advanced: true,
            help: "Usually leave this alone unless social links should be shown by future page sections.",
            kind: "links",
            label: "Social Links",
            name: "socialLinks",
          },
        ],
      },
    ],
  },
  {
    description: "Homepage fields are ordered the same way they appear on the public page.",
    documentId: "homepageContent",
    documentType: "homepageContent",
    href: "/admin/pages/home",
    id: "home",
    publicHref: "/",
    title: "Homepage",
    sections: [
      {
        anchor: "hero",
        description: "The first screen of the homepage, behind the main headline.",
        title: "Top Hero Banner",
        fields: [
          { kind: "string", label: "Small Label Above Main Headline", name: "heroLabel" },
          { kind: "text", label: "Main Homepage Headline", name: "heroHeadline", required: true, rows: 2 },
          { kind: "text", label: "Intro Paragraph Under Headline", name: "heroBody", rows: 3 },
          { kind: "string", label: "Small Trust Line Under Intro", name: "heroTrustLine" },
          { kind: "image", label: "Hero Background Image", name: "heroBackgroundImage" },
          { kind: "string", label: "Hero Background Image Alt Text", name: "heroBackgroundImageAlt" },
          { kind: "string", label: "Primary Button Text", name: "primaryCtaLabel" },
          { kind: "string", label: "Secondary Button Text", name: "secondaryCtaLabel" },
          {
            advanced: true,
            help: "Changing this route changes where the main hero button sends visitors.",
            kind: "string",
            label: "Primary Button Destination",
            name: "primaryCtaHref",
          },
          {
            advanced: true,
            help: "Changing this route changes where the secondary hero button sends visitors.",
            kind: "string",
            label: "Secondary Button Destination",
            name: "secondaryCtaHref",
          },
        ],
      },
      {
        anchor: "learning",
        description: "The white panel next to the top hero that lists practical skills.",
        title: "What You Will Learn Panel",
        fields: [
          { kind: "image", label: "Panel Image", name: "sectionImage" },
          { kind: "string", label: "Panel Image Alt Text", name: "sectionImageAlt" },
          { kind: "stringList", label: "Learning Points", name: "learningPoints" },
        ],
      },
      {
        anchor: "trusted-training",
        description: "The row of credibility statements below the hero.",
        title: "Trusted Training Statements",
        fields: [
          { kind: "stringList", label: "Trust Statements", name: "trustStats" },
        ],
      },
      {
        anchor: "why-train",
        description: "Short reasons shown under the Why Train With NorCal MedTac section.",
        title: "Why Train With NorCal MedTac",
        fields: [
          { kind: "stringList", label: "Value Points", name: "valuePoints" },
        ],
      },
      {
        anchor: "credentials",
        description: "Credential labels shown in the dark credentials band.",
        title: "Credentials Band",
        fields: [
          { kind: "stringList", label: "Credential Labels", name: "credentials" },
        ],
      },
      {
        anchor: "group-training",
        description: "The light callout section titled Group Training near the lower half of the homepage.",
        title: "Group Training Callout",
        fields: [
          { kind: "string", label: "Group Training Callout Headline", name: "groupTrainingHeadline" },
          { kind: "text", label: "Group Training Callout Body", name: "groupTrainingBody", rows: 3 },
          { kind: "string", label: "Group Training Button Text", name: "groupTrainingCtaLabel" },
          {
            advanced: true,
            help: "Usually keep this set to /group-training.",
            kind: "string",
            label: "Group Training Button Destination",
            name: "groupTrainingCtaHref",
          },
        ],
      },
      {
        anchor: "expectations",
        description: "The card grid under What To Expect.",
        title: "What To Expect Cards",
        fields: [
          { kind: "stringList", label: "Expectation Cards", name: "expectations" },
        ],
      },
      {
        anchor: "final-callout",
        description: "The final dark callout at the bottom of the homepage.",
        title: "Final Callout",
        fields: [
          { kind: "string", label: "Final Callout Headline", name: "finalCtaHeadline" },
          { kind: "text", label: "Final Callout Body", name: "finalCtaBody", rows: 2 },
          { kind: "image", label: "Final Callout Background Image", name: "finalCtaBackgroundImage" },
          { kind: "string", label: "Final Background Image Alt Text", name: "finalCtaBackgroundImageAlt" },
          { kind: "string", label: "First Button Text", name: "finalPrimaryCtaLabel" },
          { kind: "string", label: "Second Button Text", name: "finalSecondaryCtaLabel" },
          { advanced: true, kind: "string", label: "First Button Destination", name: "finalPrimaryCtaHref" },
          { advanced: true, kind: "string", label: "Second Button Destination", name: "finalSecondaryCtaHref" },
        ],
      },
    ],
  },
  {
    description: "About page sections are ordered from top to bottom.",
    documentId: "aboutPage",
    documentType: "aboutPage",
    href: "/admin/pages/about",
    id: "about",
    publicHref: "/about",
    title: "About Page",
    sections: [
      { anchor: "hero", description: "The top intro and large image on the About page.", fields: pageIntroFields, title: "Top Page Intro" },
      {
        anchor: "mission",
        description: "The mission section immediately below the top intro.",
        title: "Mission Section",
        fields: [
          { kind: "string", label: "Small Label Above Mission", name: "missionLabel" },
          { kind: "string", label: "Mission Heading", name: "missionHeadline" },
          { kind: "text", label: "Mission Paragraph", name: "missionBody", rows: 4 },
          { kind: "image", label: "Mission Image", name: "missionImage" },
          { kind: "string", label: "Mission Image Alt Text", name: "missionImageAlt" },
        ],
      },
      {
        anchor: "audiences",
        description: "The audience card grid.",
        title: "Who The Training Serves",
        fields: [
          { kind: "string", label: "Small Label Above Audience Section", name: "audiencesLabel" },
          { kind: "string", label: "Audience Section Heading", name: "audiencesHeadline" },
          { kind: "textItems", label: "Audience Cards", name: "audiences" },
        ],
      },
      {
        anchor: "philosophy",
        description: "The principle cards below the audience cards.",
        title: "Philosophy Cards",
        fields: [
          { kind: "titledSummaries", label: "Philosophy Cards", name: "philosophyPoints" },
        ],
      },
      {
        anchor: "instructors",
        description: "The intro above instructor cards and the image above them.",
        title: "Instructor Section",
        fields: [
          { kind: "string", label: "Small Label Above Instructor Section", name: "instructorLabel" },
          { kind: "string", label: "Instructor Section Heading", name: "instructorHeadline" },
          { kind: "image", label: "Instructor Section Image", name: "instructorImage" },
          { kind: "string", label: "Instructor Image Alt Text", name: "instructorImageAlt" },
        ],
      },
      {
        anchor: "final-callout",
        description: "The final dark callout at the bottom of the About page.",
        title: "Final Callout",
        fields: [
          { kind: "string", label: "Small Label Above Final Callout", name: "finalCtaLabel" },
          { kind: "string", label: "Final Callout Heading", name: "finalCtaHeadline" },
          { kind: "text", label: "Final Callout Body", name: "finalCtaBody", rows: 3 },
          { kind: "image", label: "Final Callout Background Image", name: "finalCtaBackgroundImage" },
          { kind: "string", label: "Final Background Image Alt Text", name: "finalCtaBackgroundImageAlt" },
        ],
      },
    ],
  },
  {
    description: "Group training fields are ordered by visible page section.",
    documentId: "groupTrainingPage",
    documentType: "groupTrainingPage",
    href: "/admin/pages/group-training",
    id: "group-training",
    publicHref: "/group-training",
    title: "Group Training Page",
    sections: [
      { anchor: "hero", description: "The top intro and wide group training image.", fields: pageIntroFields, title: "Top Page Intro" },
      {
        anchor: "use-cases",
        description: "The first grid of group training use-case cards plus the two images below it.",
        title: "Use Case Cards",
        fields: [
          { kind: "titledSummaries", label: "Use Case Cards", name: "useCases" },
          { kind: "image", label: "Left Image Under Use Cases", name: "privateClassImage" },
          { kind: "string", label: "Left Image Alt Text", name: "privateClassImageAlt" },
          { kind: "image", label: "Right Image Under Use Cases", name: "teamTrainingImage" },
          { kind: "string", label: "Right Image Alt Text", name: "teamTrainingImageAlt" },
        ],
      },
      {
        anchor: "training-options",
        description: "The Training Options card grid.",
        title: "Training Options Cards",
        fields: [
          { kind: "string", label: "Small Label Above Training Options", name: "trainingOptionsLabel" },
          { kind: "string", label: "Training Options Heading", name: "trainingOptionsHeadline" },
          { kind: "titledSummaries", label: "Training Option Cards", name: "trainingOptions" },
        ],
      },
      {
        anchor: "how-it-works",
        description: "The numbered process cards.",
        title: "How It Works Steps",
        fields: [
          { kind: "string", label: "Small Label Above Steps", name: "stepsLabel" },
          { kind: "string", label: "Steps Heading", name: "stepsHeadline" },
          { kind: "titledSummaries", label: "Step Cards", name: "steps" },
        ],
      },
      {
        anchor: "credentials",
        description: "The dark credentials band above the form.",
        title: "Credentials Band",
        fields: [
          { kind: "string", label: "Small Label Above Credentials", name: "credentialsLabel" },
          { kind: "string", label: "Credentials Heading", name: "credentialsHeadline" },
          { kind: "text", label: "Credentials Body", name: "credentialsBody", rows: 3 },
          { kind: "image", label: "Credentials Background Image", name: "credentialsBackgroundImage" },
          { kind: "string", label: "Credentials Background Alt Text", name: "credentialsBackgroundImageAlt" },
        ],
      },
      {
        anchor: "inquiry-form",
        description: "The text block beside the group training inquiry form.",
        title: "Inquiry Form Intro",
        fields: [
          { kind: "string", label: "Small Label Beside Form", name: "formLabel" },
          { kind: "string", label: "Form Intro Heading", name: "formHeadline" },
          { kind: "text", label: "Form Intro Body", name: "formBody", rows: 3 },
        ],
      },
    ],
  },
  {
    description: "Contact page fields are ordered by visible page section.",
    documentId: "contactPage",
    documentType: "contactPage",
    href: "/admin/pages/contact",
    id: "contact",
    publicHref: "/contact",
    title: "Contact Page",
    sections: [
      { anchor: "hero", description: "The top contact intro section.", fields: pageIntroFields, title: "Top Page Intro" },
      {
        anchor: "contact-form",
        description: "The text block beside the contact form.",
        title: "Contact Form Intro",
        fields: [
          { kind: "string", label: "Small Label Beside Form", name: "formLabel" },
          { kind: "string", label: "Form Intro Heading", name: "formHeadline" },
          { kind: "text", label: "Form Intro Body", name: "formBody", rows: 3 },
        ],
      },
      {
        anchor: "contact-cards",
        description: "The three support cards below the contact form.",
        title: "Contact Support Cards",
        fields: [
          { kind: "contactCards", label: "Contact Support Cards", name: "contactCards" },
        ],
      },
      {
        anchor: "faq",
        description: "The FAQ summary cards at the bottom of the page.",
        title: "FAQ Section",
        fields: [
          { kind: "string", label: "Small Label Above FAQ", name: "faqLabel" },
          { kind: "string", label: "FAQ Section Heading", name: "faqHeadline" },
          { kind: "faqs", label: "FAQ Cards", name: "faqs" },
        ],
      },
    ],
  },
  {
    description: "Classes page shell fields around the dynamic class list.",
    documentId: "classesPage",
    documentType: "classesPage",
    href: "/admin/pages/classes",
    id: "classes",
    publicHref: "/classes",
    title: "Classes Page",
    sections: [
      { anchor: "hero", description: "The top intro section above filters and class listings.", fields: pageIntroFields, title: "Top Page Intro" },
      {
        anchor: "class-discovery",
        description: "The filters and featured upcoming class area.",
        title: "Class Discovery Area",
        fields: [
          { kind: "string", label: "Small Helper Text Under Page Intro", name: "filterHelperText" },
          { kind: "string", label: "Featured Class Label", name: "featuredClassLabel" },
        ],
      },
      {
        anchor: "group-training",
        description: "The group training callout below the class list.",
        title: "Group Training Callout",
        fields: [
          { kind: "string", label: "Group Training Callout Heading", name: "groupTrainingCtaHeadline" },
          { kind: "text", label: "Group Training Callout Body", name: "groupTrainingCtaBody", rows: 3 },
          { kind: "string", label: "Group Training Button Text", name: "groupTrainingCtaLabel" },
          { advanced: true, help: "Usually keep this set to /group-training.", kind: "string", label: "Group Training Button Destination", name: "groupTrainingCtaHref" },
        ],
      },
      {
        anchor: "support",
        description: "The support cards below the group training callout.",
        title: "Support Cards",
        fields: [
          { kind: "string", label: "Support Section Heading", name: "supportSectionHeadline" },
          { kind: "linkCards", label: "Support Cards", name: "supportCards" },
        ],
      },
    ],
  },
  {
    description: "Calendar page shell fields around the dynamic schedule.",
    documentId: "calendarPage",
    documentType: "calendarPage",
    href: "/admin/pages/calendar",
    id: "calendar",
    publicHref: "/calendar",
    title: "Calendar Page",
    sections: [
      { anchor: "hero", description: "The top calendar intro section.", fields: pageIntroFields, title: "Top Page Intro" },
      {
        anchor: "filters",
        description: "The helper copy in the calendar filter sidebar.",
        title: "Filter Sidebar",
        fields: [
          { kind: "text", label: "Filter Sidebar Helper Text", name: "filterIntroCopy", rows: 2 },
        ],
      },
      {
        anchor: "schedule",
        description: "The message shown when no classes are scheduled.",
        title: "Empty Schedule Message",
        fields: [
          { kind: "string", label: "Empty Schedule Heading", name: "emptyStateHeadline" },
          { kind: "text", label: "Empty Schedule Body", name: "emptyStateBody", rows: 3 },
        ],
      },
    ],
  },
  {
    description: "Registration page shell fields around class-specific details.",
    documentId: "registrationPage",
    documentType: "registrationPage",
    href: "/admin/pages/registration",
    id: "registration",
    publicHref: "/register/cpr-aed-first-aid-may",
    title: "Registration Page",
    sections: [
      { anchor: "hero", description: "The top registration intro. Waitlist classes override this text with waitlist-specific copy.", fields: pageIntroFields, title: "Top Page Intro" },
      {
        anchor: "registration-summary",
        description: "Messages shown above the attendee information form.",
        title: "Registration Summary Messages",
        fields: [
          { kind: "string", label: "No-Payment Message", name: "noPaymentNote" },
          { kind: "string", label: "Seat Availability Fallback Message", name: "seatAvailabilityFallbackMessage" },
        ],
      },
      {
        anchor: "attendee-form",
        description: "Copy shown at the top of the attendee information form.",
        title: "Attendee Form Intro",
        fields: [
          { kind: "string", label: "Form Intro Heading", name: "formIntroHeadline" },
          { kind: "text", label: "Form Intro Help Text", name: "formIntroHelpText", rows: 3 },
        ],
      },
      {
        description: "Confirmation copy shown after a successful registration request.",
        title: "Success Message",
        fields: [
          { kind: "string", label: "Success Label", name: "successLabel" },
          { kind: "string", label: "Success Heading", name: "successHeadline" },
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
