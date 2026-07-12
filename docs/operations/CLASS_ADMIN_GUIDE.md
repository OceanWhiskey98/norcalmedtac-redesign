# Guided Class Admin Guide

Status: active staff guide

Last reviewed: 2026-07-12

Use `/admin/classes` for routine scheduled-class work. Sanity remains the CMS,
and saves publish directly to the public content source.

## Before editing

- Sign in with an allowlisted staff account.
- Confirm the correct environment and class.
- Check whether registrations or waitlist requests already exist.
- Preserve class registration language; do not use shop, cart, product, quantity,
  or checkout language.

## Add a class

1. Open `/admin/classes`.
2. Select `Add Class`.
3. Complete class basics, schedule, location, registration settings, instructor,
   and student-facing details.
4. Review the preview panel.
5. Keep the class `closed` until dates, venue, requirements, capacity, and price
   are confirmed.
6. Select `Save and Publish`.
7. Use `View Public Page` and verify the class detail and registration state.

## Edit a class

1. Open `/admin/classes` and select `Edit`.
2. Review the existing public state before changing schedule, capacity, price, or
   registration status.
3. Make the smallest intended change.
4. Select `Save and Publish`.
5. Verify `/classes`, `/calendar`, the class detail, and registration page when
   the change affects discovery or registration.

## Duplicate a class

1. Find the most similar existing class.
2. Select `Duplicate`.
3. Review every copied value.
4. Set the new date, time, venue, capacity, available seats, price, and current
   requirements.
5. Keep the duplicate `closed` until confirmed.
6. Save and verify the new slug and public page.

Do not assume copied legal, safety, ammunition, equipment, certification, or
location requirements are still correct.

## Registration status

- `Open` — accepts normal registration requests.
- `Limited` — accepts requests and communicates limited availability.
- `Waitlist` — sends visitors through the waitlist flow.
- `Full` — displays sold-out behavior and blocks normal registration.
- `Closed` — stops registration requests.

Open and limited requests store `pending`. Waitlist requests store
`waitlist_requested`.

## Capacity and seat display

- `capacity` is the total intended class capacity.
- Public `seatsAvailable` is a Sanity display value.
- Convex registrations are the operational source for roster state.
- Roster promotions and drops recalculate the Sanity display value from confirmed
  seats and clamp it at zero.

Before reducing capacity or changing status on an active class, review its roster
and pending requests.

## Roster

Select `Roster` from the class list to:

- Review confirmed attendees.
- Review waitlist requests oldest first.
- Promote a waitlist request when capacity allows.
- Use the distinct over-capacity action only with explicit authority.
- Drop a confirmed attendee without deleting the record.
- Print a roster for approved operational use.

See `docs/operations/CONVEX_WORKFLOW.md` for status and data-handling guidance.

## When to use Sanity Studio

Use `/studio` for:

- Class images and image alt text
- Related-class links
- Instructor profile creation/editing
- Document history and recovery
- Advanced cleanup or unusual document operations

Do not use Studio to bypass business rules for active rosters or registration
statuses.

## Verification checklist

- [ ] Title, slug, category, date, and time are correct.
- [ ] Venue and address/display-safe location are correct.
- [ ] Price, capacity, and status are current.
- [ ] Prerequisites, legal, safety, equipment, and ammunition requirements are current.
- [ ] Instructor assignment and certification claims are verified.
- [ ] CTA matches class status.
- [ ] Class detail and registration page render correctly.
- [ ] No ecommerce language appears.
- [ ] Related public links work.
