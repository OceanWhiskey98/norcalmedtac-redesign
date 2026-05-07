import { groq } from "next-sanity";
import {
  calendarPageContent as fallbackCalendarPageContent,
  type CalendarPageContent,
} from "@/lib/data";
import { sanityFetchOptions } from "@/lib/sanity/cache";
import { sanityClient } from "@/lib/sanity/client";

type SanityCalendarPageDocument = Partial<CalendarPageContent>;

const calendarPageQuery = groq`
  *[_type == "calendarPage"][0] {
    heroLabel,
    heroHeadline,
    heroBody,
    "heroImage": heroImage.asset->url,
    heroImageAlt,
    filterIntroCopy,
    emptyStateHeadline,
    emptyStateBody
  }
`;

function normalizeCalendarPageContent(
  document: SanityCalendarPageDocument | null,
): CalendarPageContent {
  return {
    heroLabel: document?.heroLabel ?? fallbackCalendarPageContent.heroLabel,
    heroHeadline:
      document?.heroHeadline ?? fallbackCalendarPageContent.heroHeadline,
    heroBody: document?.heroBody ?? fallbackCalendarPageContent.heroBody,
    heroImage: document?.heroImage ?? fallbackCalendarPageContent.heroImage,
    heroImageAlt:
      document?.heroImageAlt ?? fallbackCalendarPageContent.heroImageAlt,
    filterIntroCopy:
      document?.filterIntroCopy ??
      fallbackCalendarPageContent.filterIntroCopy,
    emptyStateHeadline:
      document?.emptyStateHeadline ??
      fallbackCalendarPageContent.emptyStateHeadline,
    emptyStateBody:
      document?.emptyStateBody ?? fallbackCalendarPageContent.emptyStateBody,
  };
}

export async function getCalendarPage(): Promise<CalendarPageContent> {
  if (!sanityClient) {
    return fallbackCalendarPageContent;
  }

  try {
    const document =
      await sanityClient.fetch<SanityCalendarPageDocument | null>(
        calendarPageQuery,
        {},
        sanityFetchOptions(),
      );

    return normalizeCalendarPageContent(document);
  } catch (error) {
    console.warn(
      "Sanity calendar page fetch failed; falling back to local data.",
      error,
    );
    return fallbackCalendarPageContent;
  }
}
