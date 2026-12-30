# Changes after independent review

The [first eight critiques](critique-one.md) and [remaining seven critiques](critique-two.md) are the independent assessments before revisions. Reviewers rated choreography from implementation and still frames. They did not score the final recordings. The table below records changes by the design and integration team. The current captures and motion files are indexed in [the collection guide](README.md).

| Invitation | Revision and verification |
| --- | --- |
| Rajwada | The closed doors carry grapheme-aware initials. Full names appear inside. On the measured mobile run, small door and court sources plus lazy loading reduced initial transfer from 1,021 to 797 KiB. The slowest observed interaction fell from 264 to 72 ms across two separate runs. |
| Gulmohar | The story branch now sits below the text in normal flow. A path strewn with scarlet petals opens the album. |
| The Wedding Editorial | The countdown uses a small ruled heading and the album uses a monochrome grid. Regional dates run horizontally. |
| Shubh Vivah | The lower fold uses a pale ground and dark inscription. The illustrated top and textile edges leave the lettering clear. |
| Kerala | Travel information has stronger typography. The gallery leads with the guest boat. The sticky menu measures its real height before jumping to a section. |
| Kolkata | Both rosettes now use a single transform. The discovery check verifies that the outside edges align at 768, 1024 and 1440 px. The Bengali example includes translated copy, dates, event filters and album controls. Server and client can differ in local calendar spelling, so the hydration exception is scoped to the formatted dates. |
| Mehfil | The wider court has lattice wings, its own small-screen source and isolated lantern light. A four-option date selector balances into two rows on phones. |
| The Bollywood Premiere | Chapter numbers follow the unfiltered programme and are present for assistive technology. Longer names scale less during the entrance. A filmstrip frames the gallery. |
| The Love Letter | The postmark year clears the stamp. The pressed stem blends into the footer paper. A postcard detail opens the album. |
| Haldi & Marigold | Garland and flower-bed artwork continues across wide screens with a strip of blooms along the sign-off. |
| The Himalayan Wedding | Reduced ridge travel keeps the planes close. A wider, level still follows the line of the mountains. |
| Modern Mandap | The phone date has a 13 px minimum. The desktop time column is wider. A level square print with straight controls respects the measured linework. The dinner is now an evening event. |
| Pichwai | Veined petals, a curved pond reveal and a fine reply ornament carry the botanical motif into the form. The date has extra clearance. |
| Our Story | The album starts with a separate photograph. Memories stay linked to their own photos, with captions in the viewer. The sundowner starts in the evening. A pencil stroke ends the notebook. |
| Saanjh | A wider view of the water, a fine amber event horizon, a level landscape print and the returning sun mark continue the sunset across the page. |

## Shared checks

Long compound names wrap without letter-by-letter splitting. Gallery and music controls use the chosen language. Photo enlargement uses a native dialog with Escape, swipe and arrow-key controls. All three opening gestures expose the same accessible name as their visible instruction. The editor warns about low contrast between the base swatches.

See the [first performance run](performance-initial.json) and the [new measurements](performance.md) for conditions and limitations. Results vary with the host. The accessibility scan leaves contrast over complex imagery for manual review. The tested palette and names cannot predict every custom photograph or freely positioned layer.

## Print and photography review, 30 December 2026

The [independent review](print-critique.md) compared the proofs for all 30 designs before final corrections. Its strongest examples included the depth through the palace and temple gates, the engraved skyline in Mehfil and the composition of The Wedding Editorial. It flagged repeated sample details, mismatched event symbols and the cropping of landscape galleries.

- All 30 gallery and editor thumbnails come from the live cover with the navigation and scroll control hidden. The gallery also remembers a shortlist in this browser. The first screen of a gated design is visible in the [opening sheet](openings.jpg).
- Day, venue, host and ceremony details now vary across sample weddings. The [photography ledger](photographs.md) documents the photographs. Illustration remains part of the collection, including paintings from earlier passes and the illustrated memories in Our Story.
- The wide carousel leaves space for both adjacent images at 1024 px. The mountain example opens with a horizontal landscape. The lake portrait keeps the boat visible. The event symbols distinguish the Bengali turmeric celebration, wedding and meal. Garba uses the drum.
- An early [mobile test](performance-before-scroll.json) highlighted the cost of the Haldi flower canopy. Its 15 moving strips now share a single SVG print. The scroll handler reads the section geometry before writing visual state and limits changing CSS properties to elements that use them. On the [repeat run](performance.json), the slowest sampled input for Haldi went from 576 to 184 ms and scroll callbacks averaged 60 per second, up from 49.1. This is a comparison of two lab runs on a shared host. Scheduling noise and other changes can also affect the difference.
- The [comparison film](motion/collection.mp4) uses six seconds of each of twelve Chrome recordings at their original speed. The [offline viewer](review.html) provides the complete scroll for every design. The 30 videos are silent. Real-device performance, subjective design preferences and user-uploaded image crops remain matters for review on the couple’s chosen device.

## Second visual review

A separate reviewer inspected the new gallery on desktop and phone, ten invitation interiors and the associated opening stills. The strongest elements were the gallery lakefront, sealed stationery and palm-framed palace. The reviewer flagged three problems.

- **The Bollywood Premiere** broke the last letter of “celebrations” onto a separate line on desktop. A browser range check found the same word splitting on Filmy Shaadi, Modern Mandap and Noor. The cinema titles now fit a smaller type scale and the modern designs use their letter-spaced section style. [The screenshot test](capture.cjs) measures word boundaries in sample headings, navigation and clock labels at each width.
- **Rajwada** placed the city over the central dome. The desktop painting now begins lower, leaving clear sky below the city. The scroll movement retains the same perspective. [Desktop example](screens/rajwada-1440.jpg).
- **The story and gallery repeated a photograph** even when other pictures were available. The story now starts with the second eligible print. The gallery keeps the couple’s original order. [Kerala](screens/kerala-390.jpg) and [Shubh Vivah](screens/shubh-390.jpg) show the difference most clearly.

The countdown illustrations also needed different proportions on a wide page. Each edge now keeps the aspect ratio of its own engraving. Ticket perforations and film corners fit inside the paper on small screens. Rechecking the complete set at all seven widths produced an [empty exception list](layout-checks.json).

## Illustration and motion review

[Independent review of all 30 designs](final-critique.md) covers the desktop and phone views. The review predates the last adjustments. The films in the viewer are regenerated from the working invitations.

- **Noor** previously showed two couples’ names at once during a shallow drag. The title now recedes while the shutters stay closed for the first 12% of travel. Reversing the drag reverses both actions. The incoming photograph fills the opening throughout. Gulab Mahal and Shubh Vivah use the same separation between the lettering and panels.
- **The Himalayan Wedding** keeps the city together when the date needs a second line. The two gateway scenes format the date and next-section action in the selected language. Mayil leaves more paper below the peacock. Pichwai Garden leaves more space between the city and birds.
- **The Wedding Editorial** uses a colour photograph for the sample so that the darkroom interaction changes the image. The adjusted image position applies to both layers. [Developed print](screens/cards/editorial-reveal.jpg).
- **Saanjh** moves the moon along the rim when switching between the two skies. The light changes without moving the shoreline. The night view includes a small [constellation](screens/cards/saanjh-reveal.jpg). A tap works without a drag. The printed invitation preserves the sunset.
- **Our Story** lets guests page through the loose photographs without scrolling the lower timeline. It keeps the two glasses of chai when no gallery is available.
- **Mehfil** originally printed the date on the illuminated courtyard. The date now sits above the roofline in the dark area below the names. [Print](screens/cards/mehfil.jpg).
