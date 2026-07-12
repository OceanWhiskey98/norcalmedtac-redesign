# NorCal MedTac Brand Modernization Directions

Status: Obsidian Field selected

Prepared: 2026-07-12

Selected: 2026-07-12

## Purpose

This document records the evaluated modernization directions and the approved
selection for the NorCal MedTac public website. `docs/ai/BRAND_GUIDE.md` remains
the active implementation source of truth.

## Approved decision

- Core direction: Obsidian Field
- Theme: dark-dominant, calm, modern, and professional
- Supporting influence: Clinical Command precision for schedules, metadata,
  statuses, and registration details
- Supporting influence: Heritage Forge warmth only where it improves instructor
  credibility and storytelling
- Palette: the five approved colors below; field olive and muted gold are optional

## Fixed constraints

All directions must:

- Preserve the NorCal MedTac name and combined medical/firearms identity.
- Keep a dark-dominant public presentation.
- Feel calm, capable, practical, and safety-first.
- Avoid grunge, camouflage, stencil typography, aggressive military theater,
  bright category colors, and generic ecommerce styling.
- Keep classes as registrations rather than products.
- Preserve existing Sanity, Convex, account, admin, and fallback behavior.
- Use red as controlled brand/action emphasis rather than decoration everywhere.
- Support readable class schedules, requirements, forms, and policies.
- Use authentic instruction and training photography when approved assets exist.

The legacy site is evidence of brand heritage, not a literal template for modern
layout, typography, or color values.

## Direction A — Obsidian Field

Decision: approved core direction

### Character

Dark, confident, human, and disciplined. It balances defensive-training
authority with approachable medical and instructional professionalism.

### Palette

| Role | Value |
| --- | --- |
| Charcoal foundation | `#181A1B` |
| Off-white | `#F4F2ED` |
| Medical red | `#B2332F` |
| Optional field olive | `#4B5A3C` |
| Optional muted gold | `#B98A2E` |

Final usage must be contrast-tested before these values become production tokens.
No separate graphite, cool gray, or additional accent is approved yet. Elevated
dark surfaces should initially use tonal/opacity treatments of charcoal rather
than introducing an unapproved color.

### Typography

- Headings and navigation: Archivo 500–700
- Body and interface: Source Sans 3 400–600
- Optional editorial accent: none by default; the system remains clean and direct

### Composition

- Dark header and hero with an asymmetric text/image split.
- Large authentic photography balanced by structured training information.
- Warm-light reading sections used selectively for long class details, policies,
  and form-heavy content.
- Dark elevated cards with restrained borders rather than heavy shadows.
- Medium radii and compact metadata grouping.
- One medical-red primary action per decision area.

### Imagery

- Natural, documentary-style instruction.
- Calm student/instructor interaction.
- Medical and firearms training shown in balanced proportion.
- Controlled neutral grade with warm skin tones and restrained saturation.

### Strengths

- Best overall balance of modernization and legacy continuity.
- Works across firearms, medical, certification, and group-training content.
- Premium without feeling exclusive or theatrical.
- Flexible enough for both dark marketing sections and readable operational pages.

### Risk

Without authentic photography and a legible logo asset, it could still feel like
a polished generic training template.

## Direction B — Clinical Command

Recommendation: strong secondary reference, not preferred as the full brand

### Character

Technical, structured, and precise. It emphasizes emergency-response clarity,
certification, schedules, data, and operational confidence.

### Palette

| Role | Value |
| --- | --- |
| Blue-black foundation | `#0B0F12` |
| Technical slate | `#151B20` |
| Cool reading surface | `#E7ECEE` |
| Signal red | `#B63B37` |
| Cool steel | `#50606A` |
| Soft sage | `#768B78` |

### Typography

- Headings and interface: IBM Plex Sans 500–700
- Body: IBM Plex Sans 400–500
- Metadata and technical labels: IBM Plex Mono 400–500, used sparingly

### Composition

- Thin rules, compact modules, and visible alignment grids.
- Dense but orderly schedule and metadata presentation.
- Square-to-small-radius controls and cards.
- Technical labels and icon-supported status systems.
- Red used as a signal, with steel and sage carrying secondary states.

### Imagery

- Close instructional detail: hands, equipment preparation, medical procedures,
  range setup, and demonstrations.
- Cooler grade with disciplined framing.
- Less lifestyle storytelling and more observable process.

### Strengths

- Excellent for course schedules, certification, registration detail, and admin
  clarity.
- Feels current, credible, and operationally serious.
- Strong separation from consumer ecommerce styling.

### Risk

The full public site could feel institutional, clinical, or impersonal. This
direction is better used as a supporting influence for metadata, schedules, and
status patterns than as the complete emotional brand.

## Direction C — Heritage Forge

Recommendation: use as a selective influence if stronger legacy warmth is desired

### Character

Established, warm, and editorial. It is the closest visual evolution of the old
site’s charcoal, red, gold, serif copy, and instructor-history character.

### Palette

| Role | Value |
| --- | --- |
| Warm charcoal | `#14110F` |
| Brown graphite | `#211B18` |
| Bone reading surface | `#E9E1D4` |
| Oxblood | `#8F302C` |
| Heritage olive | `#6A6B4E` |
| Aged brass | `#B08B4F` |

### Typography

- Headings and navigation: Montserrat 500–700
- Narrative body: Merriweather 400–700
- Interface and metadata: Montserrat 400–600

### Composition

- Wide editorial photography with generous captions.
- Strong wordmark and heritage-tagline presentation.
- Warm reading panels, fine brass rules, and quieter calls to action.
- Instructor biographies and company history receive greater visual weight.
- Less modular than Clinical Command and more narrative than Obsidian Field.

### Imagery

- Instructor-led storytelling.
- Established facilities, equipment, and real training environments.
- Warmer grade and more environmental context.

### Strengths

- Strongest continuity with the legacy brand.
- Premium and credible for instructor history and long-form trust content.
- Helps distinguish NorCal MedTac from generic modern software-like sites.

### Risk

Too much serif copy, brass detail, brown warmth, or centered editorial composition
could retain the visual age the modernization is meant to remove.

## Comparison

| Dimension | Obsidian Field | Clinical Command | Heritage Forge |
| --- | --- | --- | --- |
| Modern public appeal | Strongest | Strong | Moderate |
| Legacy continuity | Strong | Moderate | Strongest |
| Human warmth | Strong | Lowest | Strongest |
| Technical clarity | Strong | Strongest | Moderate |
| Firearms/medical balance | Strongest | Medical/technical leaning | Heritage/instructor leaning |
| Schedule and form usability | Strong | Strongest | Moderate |
| Risk of generic presentation | Moderate | Moderate | Lowest |
| Risk of feeling dated | Lowest | Lowest | Highest |
| Recommended role | Primary direction | Supporting system influence | Selective editorial influence |

## Approved synthesis

Use Obsidian Field as the core direction, then borrow selectively:

- Clinical Command’s metadata, calendar, status, and registration precision.
- Heritage Forge’s instructor storytelling, muted brass detail, and restrained
  editorial warmth.

This synthesis should still be treated as one coherent design system—not three
styles assigned to different pages.

## Implementation decisions

The public-site redesign may proceed with these decisions:

1. Use an Archivo text wordmark as the website-header fallback until an approved
   horizontal vector lockup exists.
2. Use the existing curated training placeholders until approved original
   photography is available; keep replacement paths explicit.
3. Treat the refined `NCMT Badge 1B`-derived shield as a secondary badge, patch,
   merchandise, and presentation direction rather than the header identity.
4. Use “Prepared to respond. Trained to save.” as an approved secondary tagline.
5. Review the EMS-star motif before final publication so the mark does not imply
   an affiliation, certification, or authorization the organization does not hold.

These decisions remove the logo and photography blockers from public-component
implementation without treating draft raster artwork as a production asset.

## Preferred badge direction — refined `NCMT Badge 1B`

The refined shield concept is approved as the preferred secondary badge
direction and as a mood/palette reference, not yet as a production logo asset.
`NCMT Badge 1A` remains the preferred high-detail merchandise reference.

Qualities to carry forward:

- Strong charcoal/off-white contrast.
- Medical red as the dominant identity accent.
- Optional muted-gold and field-olive linework used sparingly.
- A confident badge silhouette that can support patches and merchandise.
- Clear NorCal MedTac naming.
- A monochrome variant concept.

Refinements required before production:

- Create a clean vector master and flat-color versions without relying on bevel,
  metallic, texture, or photorealistic effects.
- Simplify the mark enough to remain legible in the website header, favicon, and
  small mobile contexts.
- Develop separate horizontal wordmark, compact badge, symbol-only, and
  monochrome lockups rather than forcing one detailed badge into every use.
- Rebalance the medical/firearms relationship so the identity communicates
  instruction and preparedness rather than primarily weapon hardware.
- Retain the preferred EMS-star motif only after affiliation and usage review;
  avoid ambiguous or inaccurate medical iconography.
- Remove manufacturer-specific firearm marks, model identifiers, or protected
  trade dress from a final proprietary mark unless explicitly cleared.
- Use “Prepared to respond. Trained to save.” as supporting brand copy rather
  than a replacement for specific page headlines.
