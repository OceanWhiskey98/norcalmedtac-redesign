export const SANITY_CACHE_TAG = "sanity-content";
export const SANITY_REVALIDATE_SECONDS = 60;

export function sanityFetchOptions() {
  return {
    next: {
      revalidate: SANITY_REVALIDATE_SECONDS,
      tags: [SANITY_CACHE_TAG],
    },
  };
}
