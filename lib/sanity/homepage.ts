import { groq } from "next-sanity";
import {
  homepageContent as fallbackHomepageContent,
  type HomepageContent,
} from "@/lib/data";
import { sanityFetchOptions } from "@/lib/sanity/cache";
import { sanityClient } from "@/lib/sanity/client";

type SanityHomepageContentDocument = Partial<HomepageContent>;

const homepageContentQuery = groq`
  *[_type == "homepageContent"][0] {
    heroLabel,
    heroHeadline,
    heroBody,
    heroTrustLine,
    "heroBackgroundImage": heroBackgroundImage.asset->url,
    heroBackgroundImageAlt,
    "heroImage": heroImage.asset->url,
    heroImageAlt,
    "sectionImage": sectionImage.asset->url,
    sectionImageAlt,
    learningPoints,
    trustStats,
    valuePoints,
    expectations,
    credentials,
    primaryCtaLabel,
    primaryCtaHref,
    secondaryCtaLabel,
    secondaryCtaHref,
    groupTrainingHeadline,
    groupTrainingBody,
    groupTrainingCtaLabel,
    groupTrainingCtaHref,
    finalCtaHeadline,
    finalCtaBody,
    "finalCtaBackgroundImage": finalCtaBackgroundImage.asset->url,
    finalCtaBackgroundImageAlt,
    finalPrimaryCtaLabel,
    finalPrimaryCtaHref,
    finalSecondaryCtaLabel,
    finalSecondaryCtaHref
  }
`;

function stringListOrFallback(
  value: string[] | undefined,
  fallback: string[],
): string[] {
  return Array.isArray(value) && value.length > 0 ? value : fallback;
}

function normalizeHomepageContent(
  document: SanityHomepageContentDocument | null,
): HomepageContent {
  return {
    heroLabel: document?.heroLabel ?? fallbackHomepageContent.heroLabel,
    heroHeadline:
      document?.heroHeadline ?? fallbackHomepageContent.heroHeadline,
    heroBody: document?.heroBody ?? fallbackHomepageContent.heroBody,
    heroTrustLine:
      document?.heroTrustLine ?? fallbackHomepageContent.heroTrustLine,
    heroBackgroundImage:
      document?.heroBackgroundImage ??
      fallbackHomepageContent.heroBackgroundImage,
    heroBackgroundImageAlt:
      document?.heroBackgroundImageAlt ??
      fallbackHomepageContent.heroBackgroundImageAlt,
    heroImage: document?.heroImage ?? fallbackHomepageContent.heroImage,
    heroImageAlt:
      document?.heroImageAlt ?? fallbackHomepageContent.heroImageAlt,
    sectionImage:
      document?.sectionImage ?? fallbackHomepageContent.sectionImage,
    sectionImageAlt:
      document?.sectionImageAlt ?? fallbackHomepageContent.sectionImageAlt,
    learningPoints: stringListOrFallback(
      document?.learningPoints,
      fallbackHomepageContent.learningPoints,
    ),
    trustStats: stringListOrFallback(
      document?.trustStats,
      fallbackHomepageContent.trustStats,
    ),
    valuePoints: stringListOrFallback(
      document?.valuePoints,
      fallbackHomepageContent.valuePoints,
    ),
    expectations: stringListOrFallback(
      document?.expectations,
      fallbackHomepageContent.expectations,
    ),
    credentials: stringListOrFallback(
      document?.credentials,
      fallbackHomepageContent.credentials,
    ),
    primaryCtaLabel:
      document?.primaryCtaLabel ?? fallbackHomepageContent.primaryCtaLabel,
    primaryCtaHref:
      document?.primaryCtaHref ?? fallbackHomepageContent.primaryCtaHref,
    secondaryCtaLabel:
      document?.secondaryCtaLabel ?? fallbackHomepageContent.secondaryCtaLabel,
    secondaryCtaHref:
      document?.secondaryCtaHref ?? fallbackHomepageContent.secondaryCtaHref,
    groupTrainingHeadline:
      document?.groupTrainingHeadline ??
      fallbackHomepageContent.groupTrainingHeadline,
    groupTrainingBody:
      document?.groupTrainingBody ?? fallbackHomepageContent.groupTrainingBody,
    groupTrainingCtaLabel:
      document?.groupTrainingCtaLabel ??
      fallbackHomepageContent.groupTrainingCtaLabel,
    groupTrainingCtaHref:
      document?.groupTrainingCtaHref ??
      fallbackHomepageContent.groupTrainingCtaHref,
    finalCtaHeadline:
      document?.finalCtaHeadline ?? fallbackHomepageContent.finalCtaHeadline,
    finalCtaBody:
      document?.finalCtaBody ?? fallbackHomepageContent.finalCtaBody,
    finalCtaBackgroundImage:
      document?.finalCtaBackgroundImage ??
      fallbackHomepageContent.finalCtaBackgroundImage,
    finalCtaBackgroundImageAlt:
      document?.finalCtaBackgroundImageAlt ??
      fallbackHomepageContent.finalCtaBackgroundImageAlt,
    finalPrimaryCtaLabel:
      document?.finalPrimaryCtaLabel ??
      fallbackHomepageContent.finalPrimaryCtaLabel,
    finalPrimaryCtaHref:
      document?.finalPrimaryCtaHref ??
      fallbackHomepageContent.finalPrimaryCtaHref,
    finalSecondaryCtaLabel:
      document?.finalSecondaryCtaLabel ??
      fallbackHomepageContent.finalSecondaryCtaLabel,
    finalSecondaryCtaHref:
      document?.finalSecondaryCtaHref ??
      fallbackHomepageContent.finalSecondaryCtaHref,
  };
}

export async function getHomepageContent(): Promise<HomepageContent> {
  if (!sanityClient) {
    return fallbackHomepageContent;
  }

  try {
    const document =
      await sanityClient.fetch<SanityHomepageContentDocument | null>(
        homepageContentQuery,
        {},
        sanityFetchOptions(),
      );

    return normalizeHomepageContent(document);
  } catch (error) {
    console.warn(
      "Sanity homepage content fetch failed; falling back to local data.",
      error,
    );
    return fallbackHomepageContent;
  }
}
