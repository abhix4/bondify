# Independent design review of invitations 09–15

I compared the first set of 390 px and 1440 px captures from cover to footer, including the closed Love Letter. These scores describe the initial designs. The linked screenshots may be replaced as corrections land.

## Scores out of 10

| Category | Love Letter | Haldi | Himalayan | Mandap | Pichwai | Our Story | Saanjh |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Originality | 8 | 7 | 6 | 9 | 8 | 8 | 7 |
| Art direction | 8 | 8 | 8 | 8 | 9 | 8 | 8 |
| Cultural authenticity | 7 | 8 | 7 | 8 | 9 | 9 | 8 |
| Typography | 7 | 7 | 8 | 8 | 8 | 8 | 8 |
| Visual hierarchy | 8 | 8 | 7 | 7 | 8 | 7 | 8 |
| Composition | 8 | 6 | 8 | 8 | 9 | 7 | 8 |
| Emotional impact | 9 | 8 | 8 | 7 | 8 | 9 | 8 |
| Motion quality | 8 | 7 | 6 | 8 | 7 | 8 | 7 |
| Mobile experience | 8 | 9 | 8 | 8 | 8 | 8 | 9 |
| Personalisation resilience | 7 | 8 | 7 | 8 | 7 | 7 | 7 |
| Performance | 7 | 7 | 8 | 9 | 7 | 8 | 8 |
| Accessibility | 7 | 8 | 7 | 7 | 7 | 7 | 7 |

The [stills](capture.cjs) use reduced motion. I evaluated choreography from the [theme styles and components](../../components/weddings/collection), [opening gesture](../../components/weddings/reveal.tsx) and [scroll logic](../../components/weddings/invitation.tsx). I used the [professional references](direction.md) and [cultural notes](culture.md) as benchmarks. I did not operate a screen reader, inspect playback or run another browser session.

## Browser evidence available at review

The [performance report](performance-initial.json) for build `_EzHWeRk_D7WcHxjq8tY9` used one cold Chrome session per theme at 390 × 844, 5 Mbps down, 80 ms latency and 2× CPU slowdown. The [test](performance.cjs) sampled animation callbacks during a 1.1 second scroll and timed a handful of interactions. All seven averaged 60 callbacks per second. The slowest recorded interaction is a lab observation. Field INP, frame delivery over the whole invitation and physical phone performance remain unverified. The Love Letter LCP measures the closed invitation.

| Theme | Initial KiB | LCP in ms | CLS | Slowest interaction in ms | Language in 320 px draft |
| --- | ---: | ---: | ---: | ---: | --- |
| Love Letter | 889 | 688 | 0.00156 | 80 | Marathi |
| Haldi | 871 | 436 | 0.00380 | 160 | Hindi |
| Himalayan | 782 | 528 | 0.00046 | 144 | Bengali |
| Mandap | 723 | 408 | 0 | 56 | Tamil |
| Pichwai | 879 | 1148 | 0.00022 | 72 | Telugu |
| Our Story | 737 | 696 | 0.00545 | 72 | Malayalam |
| Saanjh | 821 | 572 | 0 | 88 | Gujarati |

The [browser checks](qa.json) recorded a pass for each theme on gallery interaction, events, navigation, RSVP preview, optional content, reduced motion and the long-name draft without photos. The Letter also passed the partial drag, cancel and Enter checks. These results support the scores for resilience and accessibility. The [test scope](qa.md) excludes live form submission. Screen reader users still get generic numbered photos, and English gallery controls remain in the [shared album](../../components/weddings/guest.tsx) when the surrounding invitation changes language. Localise the control names and offer captions wherever accurate descriptions are available.

## Findings and changes to prioritise

### 09 · The Love Letter

[Opening](screens/letter-opening.jpg) · [Phone](screens/letter-390.jpg) · [Desktop](screens/letter-1440.jpg)

The pressed stem moves from the sealed envelope to the address corner on a phone, then fills the left leaf of a folded desktop sheet. The couple's postcard story gives that object a reason to exist, as in Keepsake Vow. The unadorned Bengaluru address feels personal without assuming a rite. Both the stamp and the signature have their own reveal after the flap opens. The control accepts a tap or keyboard activation and the code bypasses the completion animation for reduced motion.

The stamp hides most of the cancellation year. Move the ring left far enough to read all four digits. The bouquet returns above the sign-off in a conspicuous white square at both widths. Give the isolated footer an ivory background for the multiply blend. Keep the script for short lines and check a long, translated address in the narrow right column.

### 10 · Haldi & Marigold

[Phone](screens/haldi-390.jpg) · [Desktop](screens/haldi-1440.jpg)

The phone cover comes closest to the supplied marigold stationery. Scallops protect the lettering, flower strings describe a canopy, and two small rosettes turn with scroll while the date stays still. A separate stretchable centre lets the inscription grow. The programme carries the turmeric and pink into alternating rows, with a printed date on every row so colour carries no essential information.

At 1440 px the art stops abruptly about 440 px from each edge, cutting through the flower bed. The nearly empty pink sides also contain faint fragments of a second garland at the top. Give the central sheet a definite printed edge and remove the ghost flowers, or continue the flower bed across the width. Retain the full-bleed phone frame. The oval crop under the closing message would be stronger as a strip of those same blooms.

### 11 · The Himalayan Wedding

[Phone](screens/himalayan-390.jpg) · [Desktop](screens/himalayan-1440.jpg)

The wide ridge and the tall valley both leave calm sky behind the names. The miniature mountain rule under the date is a distinctive detail. The wrong-turn anecdote and specific arrangements for the car park and accommodation make the trip feel real. The split travel guide on desktop stacks in reading order on mobile. Its position after the family note gives the Travel link real value.

The two moving planes are different crops of one 45 KiB image. The distant ridge travels 12% of its height while the pines scale by 6% from the base. This risks a doubled treeline where the masks meet. Review midpoint frames, reduce the ridge movement and preserve the dark field behind the date. Carry the viewpoint into the gallery with a level landscape print. The shared pile of snapshots loses the sense of place that the Jagniwas reference sustains between scenes.

### 12 · Modern Mandap

[Phone](screens/mandap-390.jpg) · [Desktop](screens/mandap-1440.jpg)

The four posts, hanging bead and plinth frame the names with unusual economy. The expandable shafts keep the roof and steps proportional when the names wrap. The stroke animation builds upward into the canopy, and the names settle separately. The square gallery controls, ruled RSVP fields and numbered itinerary echo the architecture. The tilted, shadowed prints between those elements break the alignment. Use a level contact sheet aligned with the event rules.

The mobile date is appreciably smaller than the event titles. At 320 px the dateline rule computes to about 10.4 px. Give it a 13 px floor and keep the existing wrapping. The sample's first event reads “Dinner” at 11 am. Give that event an evening time independently of the following morning's ceremony. On desktop, reserve room for the time zone on the same line as the time.

### 13 · Pichwai

[Phone](screens/lotus-390.jpg) · [Desktop](screens/lotus-1440.jpg)

The strongest responsive composition here. Two painted banks flank the desktop inscription and form a single pond below the phone text. Paired birds echo the couple's drawing story. A cropped detail beneath the family note recalls The Creatives Jaipur's use of one illustration across a stationery suite. The [cultural guidance](culture.md) is evident in the restraint around religious imagery. No deity or shrine is used as an ornament or control.

The flat vector flower above the greeting has much less detail than the painting. Its inner and outer petals animate independently, while the entire pond appears through one rectangular clip. Use a softer reveal that follows the painted banks and match the crest's outlines to the painted veins. Carry a fine botanical rule into the peach reply sheet. Keep the date on plain green and check its clearance when a portrait and a long city are both present.

### 14 · Our Story

[Phone](screens/storybook-390.jpg) · [Desktop](screens/storybook-1440.jpg)

The cutting chai, monsoon taxi and shared umbrella give this couple a recognisable Mumbai. The alternating desktop captions turn into a straightforward sequence on the phone. The image lands before the strip of tape finishes attaching, a purposeful physical gesture in the spirit of Lacre. An illustrated pair of glasses takes over when there are no photographs. The dated text remains independent of the picture.

The opening chai appears again in the first memory and a third time in the gallery, immediately after the same sequence. Keep access to enlargement, but lead the gallery with a distinct image or let guests enlarge memories in place. Use their captions in the viewer where available. “Wedding photo 1” conveys position alone. Move the 11 am “Sundowner” to the evening. Keep the red-pencil motif for the final line to link the plain reply section back to the notebook.

### 15 · Saanjh

[Phone](screens/saanjh-390.jpg) · [Desktop](screens/saanjh-1440.jpg)

The offset upright and italic names let a column of reflected light run down the phone cover. The lake pavilions and welcome supper establish the setting without imposing a ceremony. The desktop crop keeps the sun and loses most of its reflection. Try a wider source crop that includes the waterline beneath the ridge. Retain the dark backing behind the date and test longer names where they approach the amber band.

The scroll logic darkens the lake, story and reply. In the static sequence night falls behind the story, then a broad pale programme returns before the dark RSVP. The change of light could feel more continuous. Borrow the chapter pacing in the Cartier retrospective by carrying a narrow amber horizon into the first evening event and returning to the same sun mark in the footer. Replace the tilted photo stack with a wider still that follows the horizon.
