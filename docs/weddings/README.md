# Indian wedding collection

[Compare the three updated phone designs](screens/website-comparison.jpg) or [view their desktop layouts](screens/website-desktop.jpg). The gallery opens with The Himalayan Wedding, Goa Calling and Modern Mandap. The photo album adapts to the template and the number of photos. Guests can select a print, swipe or use the arrow keys to turn the page. Escape closes the viewer and returns focus to the selected print.

The [eleven-page lookbook](lookbook.pdf) pairs each desktop cover with its celebration schedule and phone design. The images work offline. Select a row to open that design in the local app on port 3000.

Start the app with `npm run dev`, then [browse all 33 designs](http://localhost:3000/weddings). Choose **Watercolour** for the three painted invitations, **New collection** for the eighteen newest designs or **Interactive** for the eighteen with a tap or drag opening. Open a name below to try its motion, switch between the phone and desktop views on a larger screen, or choose **Use design**. The preview has sample events and a disabled submit button. Editing starts with an empty draft or the four details you chose to preview.

| Watercolour invitation | Type and palette | Guest experience |
| --- | --- | --- |
| [Phulkari](http://localhost:3000/weddings/preview/phulkari?view=invitation) | Cormorant Garamond and DM Sans in burgundy and ivory | A pair of embroidered birds welcomes guests. A stitched star marks the wedding day on a calendar. |
| [Chandni](http://localhost:3000/weddings/preview/chandni?view=invitation) | Italiana, Instrument Serif and DM Sans in midnight blue and gold | A brass astrolabe frames the palace. Choose **Make a wish** to send a shooting star across the lake. |
| [Palm Grove](http://localhost:3000/weddings/preview/palmgrove?view=invitation) | Bodoni Moda and Outfit in palm green and coral | Press the illustrated postmark to move from the beach postcard to the itinerary tickets. The reply travels by airmail. |

Use the menu to jump to celebrations or RSVP. Open the envelope under the countdown to turn over or download the invitation card. Each cover has separate desktop and phone artwork. Reduced motion keeps the illustrations still.

In [Mayil](http://localhost:3000/weddings/preview/mayil), expand a celebration to set the hands of the peacock clock to its local time. [Shaadi Express](http://localhost:3000/weddings/preview/baraat) moves the rickshaw to the selected stop. [Blue Sangeet](http://localhost:3000/weddings/preview/sangeet) changes the record label. The [Kashmir Letters](http://localhost:3000/weddings/preview/shikara) moon switches the lake to night, and the sun stamp in [Goa Calling](http://localhost:3000/weddings/preview/goa) opens a keepsake card.

The [watercolour artwork](../../public/weddings/collection) includes six covers and a shared sheet of event illustrations in `moments.webp`. The [original prompts](watercolour-prompts.json) correspond to each WebP filename and were used with the built-in image generator.

Choose **Try your names** on the [gallery](http://localhost:3000/weddings) to fit the collection to two names, an optional city and the wedding date and time in India. The play control runs the actual opening on a card. In a full preview, use the side arrows or the left and right keys to change designs. Replay starts the current invitation again. The pencil edits the preview or restores the samples. [View a personalised example](screens/personalised-1440.jpg).

Names and details in this preview stay in tab session storage. Opening **Use design** transfers only those four fields into a new editor document. A normal editor save will then store the draft on the device. Sample celebrations move with the chosen wedding day and retain their local times. They remain examples, including any venues, accompanying photography and family text.

[Review the previous 30 designs offline](review.html) with mobile walkthroughs, phone and desktop pages, matching cards and multilingual samples. The [new design review](print-critique.md) records the critique before the final adjustments. See the [photographer credits](photographs.md) for the local photography. Hearts in the gallery save a shortlist on the current device.

[See six interactions](motion/interactions.mp4) · [Watch all 18 openings in 36 seconds](motion/openings.mp4) · [Watch twelve designs in 24 seconds](motion/collection.mp4) · [Compare the three gateways side by side](motion/gateways.mp4) · [Invitation cards](keepsakes.jpg) · [Phone covers](phones.jpg) · [Desktop covers](desktops.jpg) · [Opening gestures](openings.jpg) · [All screenshots](screens) · [All recordings](motion)

| Interactive preview | What to try | Phone | Desktop | Scroll |
| --- | --- | --- | --- | --- |
| [Muhurtham](http://localhost:3000/weddings/preview/muhurtham?view=invitation) | Tap the initials, pass through the gopuram and scroll past the mandap to meet the couple. | [390](screens/muhurtham-390.jpg) | [1440](screens/muhurtham-1440.jpg) | [MP4](motion/muhurtham.mp4) |
| [Jaipur Nights](http://localhost:3000/weddings/preview/jaipur?view=invitation) | Enter a painted gateway and watch the fireworks unfold over the procession. | [390](screens/jaipur-390.jpg) | [1440](screens/jaipur-1440.jpg) | [MP4](motion/jaipur.mp4) |
| [Rajwada](http://localhost:3000/weddings/preview/rajwada) | Rose sandstone doors open onto a miniature palace garden. | [390](screens/rajwada-390.jpg) | [1440](screens/rajwada-1440.jpg) | [MP4](motion/rajwada.mp4) |
| [Gulmohar](http://localhost:3000/weddings/preview/gulmohar) | Scarlet branches unfold across warm botanical paper. | [390](screens/gulmohar-390.jpg) | [1440](screens/gulmohar-1440.jpg) | [MP4](motion/gulmohar.mp4) |
| [The Wedding Editorial](http://localhost:3000/weddings/preview/editorial) | Move over the black-and-white portrait to reveal colour, or tap to develop the whole print. | [390](screens/editorial-390.jpg) | [1440](screens/editorial-1440.jpg) | [MP4](motion/editorial.mp4) |
| [Shubh Vivah](http://localhost:3000/weddings/preview/shubh) | A vermilion block print unfolds along the seams of the invitation. | [390](screens/shubh-390.jpg) | [1440](screens/shubh-1440.jpg) | [MP4](motion/shubh.mp4) |
| [Kerala](http://localhost:3000/weddings/preview/kerala) | A kasavu-inspired edge and a slow reveal across the backwaters. | [390](screens/kerala-390.jpg) | [1440](screens/kerala-1440.jpg) | [MP4](motion/kerala.mp4) |
| [Kolkata](http://localhost:3000/weddings/preview/kolkata) | Alpana lines trace a crimson and ivory bookplate. | [390](screens/kolkata-390.jpg) | [1440](screens/kolkata-1440.jpg) | [MP4](motion/kolkata.mp4) |
| [Mehfil](http://localhost:3000/weddings/preview/mehfil) | Candlelight fills a midnight arch as the evening begins. | [390](screens/mehfil-390.jpg) | [1440](screens/mehfil-1440.jpg) | [MP4](motion/mehfil.mp4) |
| [The Bollywood Premiere](http://localhost:3000/weddings/preview/bollywood) | Open the ticket, then tap the fan on the stub to keep a miniature poster. | [390](screens/bollywood-390.jpg) | [1440](screens/bollywood-1440.jpg) | [MP4](motion/bollywood.mp4) |
| [The Love Letter](http://localhost:3000/weddings/preview/letter) | Lift the sealed flap, then tap the postage stamp for the keepsake. | [390](screens/letter-390.jpg) | [1440](screens/letter-1440.jpg) | [MP4](motion/letter.mp4) |
| [Haldi & Marigold](http://localhost:3000/weddings/preview/haldi) | Strings of marigolds fall above scalloped paper and two peacocks. | [390](screens/haldi-390.jpg) | [1440](screens/haldi-1440.jpg) | [MP4](motion/haldi.mp4) |
| [The Himalayan Wedding](http://localhost:3000/weddings/preview/himalayan) | The couple stands in a meadow below the first light on the peaks. | [390](screens/website-comparison.jpg) | [1440](screens/website-desktop.jpg) | [Earlier version](motion/himalayan.mp4) |
| [Modern Mandap](http://localhost:3000/weddings/preview/mandap) | A floral pavilion and peacock frame the ivory invitation. | [390](screens/website-comparison.jpg) | [1440](screens/website-desktop.jpg) | [Earlier version](motion/mandap.mp4) |
| [Pichwai](http://localhost:3000/weddings/preview/lotus) | Painted lotuses and paired herons emerge from a green pond. | [390](screens/lotus-390.jpg) | [1440](screens/lotus-1440.jpg) | [MP4](motion/lotus.mp4) |
| [Our Story](http://localhost:3000/weddings/preview/storybook) | Swipe the taped print to turn through the photographs, then follow the handwritten timeline. | [390](screens/storybook-390.jpg) | [1440](screens/storybook-1440.jpg) | [MP4](motion/storybook.mp4) |
| [Saanjh](http://localhost:3000/weddings/preview/saanjh) | Tap the moon on the dial to light the stars over the lake. | [390](screens/saanjh-390.jpg) | [1440](screens/saanjh-1440.jpg) | [MP4](motion/saanjh.mp4) |
| [Gulab Mahal](http://localhost:3000/weddings/preview/gulab) | Slide apart the floral panels to reveal a rose block print. | [390](screens/gulab-390.jpg) | [1440](screens/gulab-1440.jpg) | [MP4](motion/gulab.mp4) |
| [Kashmir Letters](http://localhost:3000/weddings/preview/shikara) | Turn a postcard over to find a lone boat on the lake. | [390](screens/shikara-390.jpg) | [1440](screens/shikara-1440.jpg) | [MP4](motion/shikara.mp4) |
| [Filmy Shaadi](http://localhost:3000/weddings/preview/filmy) | Slide the cinema ticket to unveil a scooter poster. | [390](screens/filmy-390.jpg) | [1440](screens/filmy-1440.jpg) | [MP4](motion/filmy.mp4) |
| [Noor](http://localhost:3000/weddings/preview/noor) | Part the monochrome print and swipe through a pair of portraits. | [390](screens/noor-390.jpg) | [1440](screens/noor-1440.jpg) | [MP4](motion/noor.mp4) |
| [Mayil](http://localhost:3000/weddings/preview/mayil) | Turn the rangoli to reveal an engraved peacock. | [390](screens/mayil-390.jpg) | [1440](screens/mayil-1440.jpg) | [MP4](motion/mayil.mp4) |
| [Goa Calling](http://localhost:3000/weddings/preview/goa) | Open the boarding pass to reveal a coastal travel poster. | [390](screens/website-comparison.jpg) | [1440](screens/website-desktop.jpg) | [Earlier version](motion/goa.mp4) |
| [Blue Sangeet](http://localhost:3000/weddings/preview/sangeet) | Open a blue-ink envelope to join the dancers. | [390](screens/sangeet-390.jpg) | [1440](screens/sangeet-1440.jpg) | [MP4](motion/sangeet.mp4) |
| [Shaadi Express](http://localhost:3000/weddings/preview/baraat) | Unfold a pink print with a hand-drawn wedding auto. | [390](screens/baraat-390.jpg) | [1440](screens/baraat-1440.jpg) | [MP4](motion/baraat.mp4) |
| [Pichwai Garden](http://localhost:3000/weddings/preview/pichwai) | Part the garden doors to meet two peacocks. | [390](screens/pichwai-390.jpg) | [1440](screens/pichwai-1440.jpg) | [MP4](motion/pichwai.mp4) |
| [Saat Phere](http://localhost:3000/weddings/preview/pheras) | Open the vermilion doors to a courtyard of lamps. | [390](screens/pheras-390.jpg) | [1440](screens/pheras-1440.jpg) | [MP4](motion/pheras.mp4) |
| [Royal Udaipur](http://localhost:3000/weddings/preview/udaipur) | Step through the arch above the lake. | [390](screens/udaipur-390.jpg) | [1440](screens/udaipur-1440.jpg) | [MP4](motion/udaipur.mp4) |
| [Genda](http://localhost:3000/weddings/preview/genda) | Draw back the marigold garlands. | [390](screens/genda-390.jpg) | [1440](screens/genda-1440.jpg) | [MP4](motion/genda.mp4) |
| [Modern Romance](http://localhost:3000/weddings/preview/romance) | Untie a bow to reveal a garden portrait. | [390](screens/romance-390.jpg) | [1440](screens/romance-1440.jpg) | [MP4](motion/romance.mp4) |

The existing Pichwai Garden retains the key `pichwai`. The new Pichwai invitation uses `lotus` so published links keep their original design.

## Invitation cards

The **Invitation card** control beside **Save event** opens a portrait print. Tap it, swipe across it or use the arrow keys to turn it over. The front saves as a 1200 × 1800 JPEG, sized for 4 × 6 inches at 300 pixels per inch. The reverse shows the date, with a time and venue when the couple has included those event details. The directions link opens Google Maps only on request. Try the postage stamp on [The Love Letter](http://localhost:3000/weddings/preview/letter) or the fan on [The Bollywood Premiere](http://localhost:3000/weddings/preview/bollywood) for a shortcut.

[Front](screens/cards/rajwada-stage.jpg) · [Reverse](screens/cards/rajwada-back.jpg) · [All prints](keepsakes.jpg) · [Moonlight](screens/cards/saanjh-reveal.jpg) · [Colour reveal](screens/cards/editorial-reveal.jpg)

[The card viewer](../../components/weddings/keepsake.tsx) loads the [canvas renderer](../../lib/weddings/keepsake.ts) on demand. The browser draws the visible names, wedding date and optional city with local type and packaged artwork. No upload or server rendering is involved. The card uses the design’s print composition and palette. Live edits to page positioning and guest photographs are left out. Hiding the date or names disables the card. The countdown must be present for its controls to appear. The [offline gallery](review.html) shows reduced copies for review.

## Review materials

- The [design brief](direction.md) and [cultural research](culture.md) identify references and explain the treatment of regional and devotional forms. The [inventory](assets.md) covers local fonts, artwork, generated assets, music and rights.
- [The collection review](final-critique.md) scores all 30 designs, with specific findings on the opening transition, lettering, crop and mobile spacing.
- Two independent reviewers scored all twelve requested categories for [invitations 1–8](critique-one.md) and [invitations 9–15](critique-two.md). These are first-pass scores. The [change log](refinements.md) records the responses to their findings. The scores were left as reported.
- [Browser QA](qa.md) includes tested interactions, [raw results](qa.json) and reproduction steps. See the [network and performance report](performance.md), [follow-up on slower interactions](performance-followup.md), [accessibility checks](accessibility.json) and [layout exceptions](layout-checks.json). Empty exception lists indicate no detected failures.
- The seven widths are 320, 375, 390, 430, 768, 1024 and 1440 CSS pixels. The 390 and 1440 captures include the entire page, while the other widths show the first viewport. Stills use reduced motion so final positions can be compared. The 390 × 844 recordings use normal motion, open any gate, scroll the full invitation, turn the story and gallery prints where available, tap the second celebration and finish at the closing interaction. The recordings are silent. The walkthroughs use browser frames resampled at 30 fps. The [recording cleanup](trim-waits.cjs) shortens long static holds introduced by the capture machine. The moving parts play at their original speed. The performance harness measures frame timings separately.

## Opening sequence

[Muhurtham](http://localhost:3000/weddings/preview/muhurtham?view=invitation) follows the mobile reference most closely. Tap the seal or slide up or sideways. A short drag springs back. Enter and Space work on the focused button. Tap again during the approach to skip ahead. Use **Replay opening** at the end to return to the gate. Reduced motion goes directly to the open invitation. Couples can disable the opening under Page settings.

[Arrival](../../components/weddings/arrival.tsx) uses one Motion value for the near leaves, two hinged doors, a moving wall and the view behind the arch. Two SVG cutouts follow the painted openings. The actual invitation sits behind each one. A perspective projection enlarges the entrance as the camera approaches. The court moves more slowly, then settles into the scrollable cover. The 2.24-second path is shortened in proportion to the distance already dragged. A resize observer keeps the illustration in view while the doors open, including when names wrap or an uploaded portrait makes the page taller.

To add individual portraits, upload gallery photos in **Photos**, then select them under **Content → Details → Personal message & introductions**. Hiding the gallery also hides these portraits. Deleting a photo removes its assignment and preserves later selections. The framed introductions appear on scroll. The sample photographs are confined to the preview.

The Love Letter and Shubh Vivah use [Reveal](../../components/weddings/reveal.tsx) to move the real page in step with the flap and folds. The [current benchmark](performance.md) covers all 30 designs. The [earlier opening benchmark](opening-performance.md) is retained as a baseline.

## Interactive collection

[Catalogue](../../components/weddings/catalogue.tsx) shows rendered prints at rest. Hovering briefly on a fine pointer or pressing Play loads the [live cover](../../components/weddings/proof.tsx). The cover uses the same opening, typography and text layout as the full invitation. Its parent is inert and the proof leaves out forms, audio, navigation and page scroll handlers. Personalised prints render only near the viewport. [Preview data](../../lib/weddings/try-on.ts) is validated on read. Published and existing draft routes do not read that preview state.

[Story](../../components/weddings/story.tsx) pairs text with one of nine treatments including a carved opening, a garland, a film reel and a two-photo spread. The story excludes pictures used by milestones and respects the visibility of the main album. With several eligible photographs the story begins on the second photograph. With one it becomes a still print, and with none it uses the couple’s initials. [Guest interactions](../../components/weddings/guest.tsx) pair six celebration layouts with six album treatments. [Correspondence](../../components/weddings/correspondence.tsx) supplies the marks on the reply, family and countdown sections. The clock offers an Indian-time calendar download when the ceremony is visible.

## Implementation

1. **Content and defaults** live in [model.ts](../../lib/weddings/model.ts), [details.ts](../../lib/weddings/details.ts) and [collection.ts](../../lib/weddings/collection.ts). `emptyInvitation` creates the editable document. It has one editable ceremony, no fixed religious event list, no sample photos and a theme-specific section order. `example` adds fictional data only for discovery. The schema accepts previous saved invitations without the new keys.
2. **Composition** lives in [collection](../../components/weddings/collection). The [original seven](../../components/weddings/classic.tsx), [six illustrated covers](../../components/weddings/collection/series.tsx) and [scene openings](../../components/weddings/arrival.tsx) retain their existing design keys. Each [registered design](../../components/weddings/collection/registry.ts) supplies a typed cover and a locally scoped page class with its own grids, decorative elements, typography, responsive layout and motion. [EditionCover](../../components/weddings/collection/cover.tsx) supplies editable, direction-aware content nodes. Keep those layer IDs stable so the editor can find them. The body shares semantic sections, focus handling, countdown and reply logic. Each theme owns section styles, order and treatment.
3. **Motion** uses Motion for React for spring interactions, touch gestures, shared layout changes and photo navigation. [Reveal](../../components/weddings/reveal.tsx) handles paper, doors and envelope progress, cancellation and keyboard activation. [InvitationPage](../../components/weddings/invitation.tsx) updates CSS variables once per scroll frame. `--travel` measures cover progress and `--read` measures reading progress. IntersectionObserver marks sections and memories with `data-seen`. One-shot animations run under `data-live=true` and the no-preference motion query. Keep content visible before any animation starts. The browser owns scroll position.
4. **Guest interactions** in [guest.tsx](../../components/weddings/guest.tsx) cover date filtering, venue details, map URLs, UTC calendar downloads from Indian wall time, swipe, arrow keys and a native image dialog. The editorial and cinema editions default to grids. Mandap uses a level square print and the landscapes use wide prints. Photo-linked memories supply captions. Removing a gallery photo updates the draft without changing a memory into a different one.
5. **Personalisation** in [fields.tsx](../../components/weddings/fields.tsx) and [inspector.tsx](../../components/weddings/inspector.tsx) supports wording, scripts, colours, section visibility and ordering, cover photos, memories, family, travel, contact information, guest limits, attendance preferences and optional audio. Each partner's name permits up to 60 characters. The layout switches to compact names after ten characters. The shared validation caps events at 12, photos at seven including the cover and image layers, memories at 12 and extra layers at 32. Images are compressed before saving. Custom colours trigger a contrast warning below 4.5 to 1 and can be reset to the original pair. Layer overrides and text over artwork still need visual review.
6. **Languages** use [local strings](../../lib/weddings/translations.ts) for ten language choices and [script-aware font loading](../../components/weddings/scripts.module.css). Urdu uses RTL and free text has its own direction. The couple controls names, greetings, event titles, descriptions and rites. Shubh Vivah's Devanagari inscription can be switched off. Changing the language does not translate personal messages. A few operational messages such as API errors remain English.
7. **Storage and sharing** reuse local IndexedDB drafts, Supabase owner authentication and the private photo bucket. See [publishing setup](../../README.md#enable-publishing). The [public route](../../app/w/%5Bslug%5D/page.tsx) removes hidden details through `guestView`. It uses generic unlisted metadata by default. Opting in includes names and a [1200 × 630 image](../../lib/weddings/sharing.ts) from the selected artwork. Link previews omit private uploads, addresses and family details. Anyone with a published link can open it. There are no individual guest tokens. The dashboard supports QR downloads, copying the link and a WhatsApp compose link. The selected occasions are saved with the reply note, within 500 characters. Apply [the server-side party limit](../../supabase/migrations/202612290002_wedding_rsvp_limit.sql) after the original migration.

## Add a design

1. Pick a permanent key. Add an entry with the name, category, artwork path, ink, paper, fonts, greeting, interaction and short description to [collection.ts](../../lib/weddings/collection.ts). Supply a new preview story, dates and section order. Keep sample URLs out of saved documents.
2. Add a component implementing [Composition](../../components/weddings/collection/types.ts) and a CSS module exporting `.page`. Register them in [registry.ts](../../components/weddings/collection/registry.ts). Choose a story frame in `story.tsx`, a programme and album in `guest.tsx` and a print in `correspondence.tsx`. The theme maps are checked by TypeScript. Set the gallery order in `lib/weddings/designs.ts` and keep the offline viewer and contact sheet list in sync. Use container queries so layouts work in the canvas and preview as well as on guests' devices. Provide a photo-free composition. Set the art dimensions, keep decorative images out of the accessibility tree and preserve the shared nodes for editable names, date and city.
3. Add the signature interaction with a static end state and reduced-motion fallback. For a new physical gesture, extend [Reveal](../../components/weddings/reveal.tsx) and include drag cancellation and keyboard tests. Document the assets and any new font licences.
4. Register the matching print in the typed `treatments` map in [keepsake.ts](../../lib/weddings/keepsake.ts) and check the generated image for clearance around both names and date.
5. Build and run the production server. Generate the new WebP with `node docs/weddings/proofs.cjs KEY`, then rerun the full checks below. Review both screen sizes, the film, the minimal guest preview and a portrait draft with long names. Keep older theme keys stable.

## Reproduce the review

Run from the project root with the application dependencies, Node, Chrome, Playwright, axe-core and FFmpeg available. The browser runners accept `PLAYWRIGHT_PATH` for an external installation and Node resolves axe-core from its usual module search path. QA tools are separate from the production bundle. Start the server in a separate terminal before the browser checks.

```sh
npm run test:weddings
npm run test:editor
npx tsc --noEmit --incremental false
npm run build
npm run start -- -H 127.0.0.1 -p 3144
```

```sh
node docs/weddings/proofs.cjs
node docs/weddings/discovery.cjs
node docs/weddings/personalise.cjs
node docs/weddings/performance.cjs
node docs/weddings/performance.cjs --outliers
node docs/weddings/performance.cjs --openings
node docs/weddings/capture.cjs
CAPTURE_DRAFTS=1 node docs/weddings/qa.cjs
node docs/weddings/portraits.cjs
node docs/weddings/cards.cjs
node docs/weddings/accessibility.cjs
node docs/weddings/record.cjs
node docs/weddings/trim-waits.cjs
node docs/weddings/playback.cjs
node docs/weddings/sheets.cjs
node docs/weddings/reel.cjs
node docs/weddings/published.cjs
```

The discovery check exercises category filters, responsive previews and design selection. The published-route harness starts a second local server and a temporary HTTP fixture in place of Supabase. It uses fictional guests only. For live deployment, run the SQL checks and publishing smoke test from the [root README](../../README.md#verification). Physical-device touch behavior, actual WhatsApp previews, native-speaker proofreading, screen-reader testing and field INP need separate review.
