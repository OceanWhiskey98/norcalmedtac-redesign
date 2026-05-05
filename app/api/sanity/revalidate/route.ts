import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SANITY_CACHE_TAG } from "@/lib/sanity/cache";

export const dynamic = "force-dynamic";

type SanityRevalidateBody = {
  _id?: string;
  _type?: string;
  slug?: string;
};

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;

  if (!secret) {
    return NextResponse.json(
      { message: "Sanity revalidation secret is not configured." },
      { status: 500 },
    );
  }

  let parsedBody: Awaited<ReturnType<typeof parseBody<SanityRevalidateBody>>>;

  try {
    parsedBody = await parseBody<SanityRevalidateBody>(request, secret);
  } catch (error) {
    console.error("Sanity revalidation webhook parsing failed.", error);
    return NextResponse.json(
      { message: "Invalid Sanity revalidation request." },
      { status: 400 },
    );
  }

  if (parsedBody.isValidSignature !== true) {
    return NextResponse.json(
      { message: "Invalid Sanity webhook signature." },
      { status: 401 },
    );
  }

  revalidateTag(SANITY_CACHE_TAG, { expire: 0 });

  return NextResponse.json({
    revalidated: true,
    tag: SANITY_CACHE_TAG,
    document: parsedBody.body
      ? {
          _id: parsedBody.body._id,
          _type: parsedBody.body._type,
          slug: parsedBody.body.slug,
        }
      : null,
  });
}
