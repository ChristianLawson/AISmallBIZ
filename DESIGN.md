# Design Brief: AISmallBiz

## Direction
Keep the established warm orange, zinc, white card and occasional indigo visual language; this pass changes text pairings, not layout or content.

## Tone
Calm editorial clarity for busy small business owners, with readable details in both themes.

## Differentiation
The existing numbered learning ladder keeps its orange active nodes and indigo completed markers while copy remains fully opaque.

## Color Palette

| Token | Light RGB | Dark RGB | Role |
| --- | --- | --- | --- |
| background | 249 249 251 | 9 9 11 | Existing zinc canvas |
| foreground | 9 9 11 | 249 249 251 | Main copy |
| card | 255 255 255 | 24 24 27 | Raised reading surface |
| muted foreground | 113 113 122 | 161 161 170 | Secondary copy |
| primary | 245 158 11 | 251 191 36 | Existing orange fill |
| primary foreground | 9 9 11 | 9 9 11 | Dark ink on amber |
| primary text | 180 83 9 | 253 186 116 | Orange lettering on pale or dark surfaces |
| accent indigo text | 67 56 202 | 165 180 252 | Readable indigo lettering, distinct from accent fill |
| success text | 22 101 52 | 74 222 128 | Readable status labels |
| warning text | 133 77 14 | 250 204 21 | Readable status labels |

## Typography
- Display: Lora for editorial titles, as currently self hosted.
- Body: General Sans for paragraph and UI text, as currently self hosted.
- Scale: hero clamp 1.25rem to 3.2rem; section clamp 1.5rem to 2rem; body 1rem; pill 0.75rem.

## Elevation & Depth
Keep the existing white card, fine border and subtle shadow hierarchy, without using opacity on a whole text card.

## Structural Zones

| Zone | Background | Border | Text rule |
| --- | --- | --- | --- |
| Header | card with scroll blur | bottom border | Foreground and muted foreground over effective glass surface |
| Hero | cream and zinc gradient | none | Foreground, readable orange for emphasized text |
| Learning and cards | background and card | border | Fully opaque foreground and muted foreground |
| Orange statistics band | orange gradient | none | Near black ink even at dark orange edge |
| Footer | subtle muted | top border | Opaque foreground and muted foreground |
| Newsletter and status | card with tinted badges | border | Text specific tokens, never unmodified fill colors |

## Spacing & Rhythm
Keep existing section padding at 80px, compact sections at 48px and card inset spacing at 1.25rem to 1.75rem.

## Component Patterns
- Buttons: keep orange 8px rounded fills and hovers; ink labels replace white.
- Cards: preserve existing radii and elevation; expired state uses a border cue instead of fading the entire text card.
- Badges: retain lightly tinted pill backgrounds; use darker semantic text shades in light mode.
- Links: shared frontend owner should check hover, visited, transparent overlays and focus across pages; do not apply brand fill orange as link lettering.

## Motion
- Entrance: existing fade in and verification confirmation timings remain.
- Hover: existing subtle card lift and button hover remain.
- Decorative: existing marquee and progress motion remain unchanged.

## Contrast Pairs
| Actual pair | Approx. ratio | Guidance |
| --- | ---: | --- |
| zinc 900 `#09090b` on light orange `#f59e0b` | 9.4:1 | Ordinary text on primary buttons and badges |
| zinc 900 `#09090b` on dark orange `#d97706` | 5.7:1 | Ordinary text at gradient and hover dark edge |
| white `#ffffff` on light orange `#f59e0b` | 2.2:1 | Never use for text |
| zinc 500 `#71717a` on canvas `#f9f9fb` | 4.6:1 | Minimum for small muted text on canvas only |
| zinc 700 `#3f3f46` on white `#ffffff` | 10.4:1 | Safer text on cards and translucent tints |
| burnt orange `#b45309` on warm cream `#fff7ed` | 4.8:1 | Orange body text on pale hero |
| indigo text `#4338ca` on white `#ffffff` | 7.9:1 | Indigo text, not the brighter decorative fill |
| dark muted `#a1a1aa` on zinc 800 `#27272a` | 5.7:1 | Small text on darkest raised surface |
| light foreground `#f9f9fb` on zinc 900 `#09090b` | 19:1 | Dark canvas body text |

## Constraints
- Preserve current fonts, routes, hierarchy, orange fills, indigo accents, shadows and existing copy.
- Ordinary text needs 4.5:1; large text needs 3:1 against the final painted surface, including gradients and alpha compositing.
- Do not reduce text opacity to imply secondary status; use fully opaque semantic foreground shades instead.
- Shared frontend owner should check utility overrides, link states and unused selectors in pages before deleting any CSS; this token pass is not a route audit.
- Preview illustrates color relationships only; its links, statistics and imagery are not verified site content and must not be added.
- No contractions, em dashes or en dashes in changed copy.

## Signature Detail
Orange ladder nodes remain bright while their numerals become ink dark, retaining progress cues without sacrificing legibility.
