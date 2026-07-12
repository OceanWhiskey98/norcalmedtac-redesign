# Guided Page Admin Guide

Status: active staff guide

Last reviewed: 2026-07-12

Use `/admin/pages` for routine editing of structured public-page content. Sanity
remains the CMS and `/studio` remains the advanced recovery surface.

## Supported areas

- Site settings and header logo
- Homepage
- About
- Group Training
- Contact
- Classes page shell
- Calendar page shell
- Registration page shell

The editor exposes approved fields only. It is not a drag-and-drop page builder.

## Edit page content

1. Open `/admin/pages`.
2. Select the page or site settings entry.
3. Use the section navigation to locate the intended field.
4. Edit only verified copy, links, CTA labels, or images.
5. Review the inline preview for hierarchy and obvious errors.
6. Select `Save Page`.
7. Open the public page and verify the published result.

Saves publish immediately and invalidate the shared Sanity content cache.

## Images

- Upload JPEG, PNG, or WebP files up to the interface limit.
- Use approved, rights-cleared imagery.
- Add meaningful alt text when the image conveys information.
- Use empty alt text only for truly decorative imagery.
- Follow aspect ratios and photography direction in `docs/ai/BRAND_GUIDE.md`.
- Do not upload low-resolution legacy thumbnails as large public assets.

## CTA and link rules

- Header/global CTA: `View Upcoming Classes`.
- Homepage secondary CTA: `Request Group Training`.
- Use registration language for classes and shopping language only for merch.
- Do not point visible links to `#` as a substitute for an unfinished route.
- Verify external URLs and public route targets after saving.

## Content integrity

Do not invent or publish:

- Credentials or certification affiliations
- Student counts or performance claims
- Testimonials or attribution
- Legal, waiver, refund, cancellation, or safety policy
- Contact details not approved by the business

Use intentional placeholders or leave content unpublished until it is verified.

## When to use Sanity Studio

Use `/studio` for:

- Document history and recovery
- Advanced reference editing
- Instructor profiles
- Merch products
- Fields not exposed by the guided editor
- Manual cleanup of unusual document state

## Verification checklist

- [ ] Page heading and supporting copy are accurate.
- [ ] CTA labels and destinations match project rules.
- [ ] Logo/image displays at useful desktop and mobile sizes.
- [ ] Alt text is accurate.
- [ ] No unverified claims were added.
- [ ] No class ecommerce language appears.
- [ ] Public page reflects the save.
- [ ] Mobile layout remains readable.
