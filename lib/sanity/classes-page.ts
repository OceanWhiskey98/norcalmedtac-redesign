import { groq } from "next-sanity";
import {
  classesPageContent as fallbackClassesPageContent,
  type ClassesPageContent,
  type LinkSummary,
} from "@/lib/data";
import { sanityFetchOptions } from "@/lib/sanity/cache";
import { sanityClient } from "@/lib/sanity/client";

type SanityLinkSummary = Partial<LinkSummary>;
type SanityClassesPageDocument = Partial<
  Omit<ClassesPageContent, "supportCards"> & {
    supportCards: SanityLinkSummary[];
  }
>;

const classesPageQuery = groq`
  *[_type == "classesPage"][0] {
    heroLabel,
    heroHeadline,
    heroBody,
    "heroImage": heroImage.asset->url,
    heroImageAlt,
    filterHelperText,
    featuredClassLabel,
    groupTrainingCtaHeadline,
    groupTrainingCtaBody,
    groupTrainingCtaLabel,
    groupTrainingCtaHref,
    supportSectionHeadline,
    supportCards[] {
      title,
      summary,
      href
    }
  }
`;

function mergeSupportCards(
  value: SanityLinkSummary[] | undefined,
  fallback: LinkSummary[],
): LinkSummary[] {
  if (!Array.isArray(value) || value.length === 0) {
    return fallback;
  }

  const normalized = value.reduce<LinkSummary[]>((acc, item, index) => {
      const fallbackItem = fallback[index];
      const title = item.title ?? fallbackItem?.title;

      if (!title) {
        return acc;
      }

      acc.push({
        title,
        summary: item.summary ?? fallbackItem?.summary ?? "",
        href: item.href ?? fallbackItem?.href,
      });

      return acc;
    }, []);

  return normalized.length > 0 ? normalized : fallback;
}

function normalizeClassesPageContent(
  document: SanityClassesPageDocument | null,
): ClassesPageContent {
  return {
    heroLabel: document?.heroLabel ?? fallbackClassesPageContent.heroLabel,
    heroHeadline:
      document?.heroHeadline ?? fallbackClassesPageContent.heroHeadline,
    heroBody: document?.heroBody ?? fallbackClassesPageContent.heroBody,
    heroImage: document?.heroImage ?? fallbackClassesPageContent.heroImage,
    heroImageAlt:
      document?.heroImageAlt ?? fallbackClassesPageContent.heroImageAlt,
    filterHelperText:
      document?.filterHelperText ?? fallbackClassesPageContent.filterHelperText,
    featuredClassLabel:
      document?.featuredClassLabel ??
      fallbackClassesPageContent.featuredClassLabel,
    groupTrainingCtaHeadline:
      document?.groupTrainingCtaHeadline ??
      fallbackClassesPageContent.groupTrainingCtaHeadline,
    groupTrainingCtaBody:
      document?.groupTrainingCtaBody ??
      fallbackClassesPageContent.groupTrainingCtaBody,
    groupTrainingCtaLabel:
      document?.groupTrainingCtaLabel ??
      fallbackClassesPageContent.groupTrainingCtaLabel,
    groupTrainingCtaHref:
      document?.groupTrainingCtaHref ??
      fallbackClassesPageContent.groupTrainingCtaHref,
    supportSectionHeadline:
      document?.supportSectionHeadline ??
      fallbackClassesPageContent.supportSectionHeadline,
    supportCards: mergeSupportCards(
      document?.supportCards,
      fallbackClassesPageContent.supportCards,
    ),
  };
}

export async function getClassesPage(): Promise<ClassesPageContent> {
  if (!sanityClient) {
    return fallbackClassesPageContent;
  }

  try {
    const document =
      await sanityClient.fetch<SanityClassesPageDocument | null>(
        classesPageQuery,
        {},
        sanityFetchOptions(),
      );

    return normalizeClassesPageContent(document);
  } catch (error) {
    console.warn(
      "Sanity classes page fetch failed; falling back to local data.",
      error,
    );
    return fallbackClassesPageContent;
  }
}
