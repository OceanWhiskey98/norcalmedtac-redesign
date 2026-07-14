# Staff Registration and Inquiry Operations

Status: active staff runbook

Last reviewed: 2026-07-12

Use `/admin` for routine work. Convex Dashboard is a privileged fallback and
debugging surface, not the normal daily staff interface.

## Access

- Sign in through `/admin/sign-in` with an approved Google account.
- The account email must be included in `ADMIN_EMAIL_ALLOWLIST` on the matching
  Convex deployment.
- Public account access does not grant staff access.
- Do not share Convex deploy keys, OAuth secrets, or Sanity write tokens with staff.

## Daily cadence

Because the system does not send notifications:

1. Check `/admin` at the start of the business day.
2. Review new registrations and inquiries near midday.
3. Complete an end-of-day check for untouched `pending`, `waitlist_requested`,
   or `new` records.
4. Increase cadence around newly announced or high-demand classes.

## Registration queue

Operational statuses:

- `pending` — open/limited class registration request awaiting staff workflow.
- `confirmed` — accepted active roster registration.
- `waitlist_requested` — waitlist interest, not a guaranteed seat.
- `canceled` — no longer active and does not consume capacity.

Recommended workflow:

1. Open `/admin/registrations`.
2. Filter by status or class.
3. Open the registration detail.
4. Review attendee details, seats requested, class summary, and public notes.
5. Add an internal note when staff context must remain with the record.
6. Update status only when the business action has actually occurred.

Do not put secrets, payment data, medical details, or unnecessary sensitive
information in internal notes.

## Class rosters and waitlists

Open a class in `/admin/classes` and select its roster.

The roster shows:

- Confirmed registrations
- Waitlist requests ordered oldest first
- Submitted attendee notes
- Capacity and confirmed-seat context
- Print-friendly output

Actions:

- **Promote:** moves a waitlist request to `confirmed` when capacity allows.
- **Promote over capacity:** explicit override for an authorized business decision.
- **Drop:** changes a confirmed registration to `canceled`; it does not delete it.

After promotion or drop, verify the displayed Sanity `seatsAvailable` value was
recalculated and the public class page remains accurate.

`pending` registrations stay in registration triage and do not appear as
confirmed roster members.

## Contact inquiries

1. Open `/admin/inquiries/contact`.
2. Review records with `status = new`.
3. Contact the person through approved business communication channels.
4. Use `in_review`, `responded`, or `closed` to reflect actual workflow state.

## Group training inquiries

1. Open `/admin/inquiries/group-training`.
2. Review new organization, group size, training type, preferred date, location,
   and message details.
3. Follow up through approved business channels.
4. Update status as work progresses.

Contact and group inquiries remain separate from class registrations.

## Convex Dashboard fallback

Privileged maintainers may use Convex Dashboard when:

- The admin site cannot load data.
- A record must be inspected for debugging.
- An approved export is required.
- An unexpected status or data-integrity issue needs technical review.

Application tables:

```text
registrations
registrationAdminNotes
contactInquiries
groupTrainingInquiries
userProfiles
```

Do not perform casual manual edits. Prefer the guided admin actions because they
enforce authorization and workflow rules.

## Exports

- Export only when there is a defined business need.
- Use a date and dataset in the filename, such as
  `registrations-2026-07-12.csv`.
- Store files only in approved business storage.
- Treat attendee and inquiry exports as sensitive personal data.
- Delete temporary local copies after the approved workflow is complete.

## Escalation triggers

Escalate for technical review when:

- A successful public confirmation has no matching Convex record.
- Capacity or seat-display values disagree.
- Legitimate inquiries repeatedly receive rate-limit responses.
- Authentication redirects to the wrong environment.
- Non-allowlisted users can access staff data.
- Unexpected status values appear.
- Guided Sanity saves fail or appear published but public content stays stale.
- Error volume changes materially.

## Current limitations

- No automated email/SMS notifications
- No destructive submission deletes
- No general-purpose submission editing
- No payment handling
- No automatic CRM integration
- No automated connected-service or deployed-browser end-to-end suite

Public submission writes are no longer directly reachable as public Convex
mutations. They enter through the authenticated Convex HTTP Action and private
mutations. Configure `INQUIRY_IP_HASH_SALT` in each intended Convex deployment,
where hashing and rate enforcement occur.
