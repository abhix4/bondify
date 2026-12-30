# Independent design review of invitations 01–08

I reviewed the initial full-page captures at 390 and 1440 pixels, plus the two closed invitations. The scores document the **first pass, before corrections**. Subsequent captures may replace these files. The highest priorities are the illegible Shubh opening, obscured Gulmohar story and incomplete desktop frame in Kolkata.

## Scores out of 10

| Category | Rajwada | Gulmohar | Editorial | Shubh | Kerala | Kolkata | Mehfil | Bollywood |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Originality | 7 | 8 | 7 | 6 | 7 | 8 | 7 | 9 |
| Art direction | 8 | 8 | 8 | 7 | 8 | 7 | 8 | 9 |
| Cultural authenticity | 8 | 8 | 7 | 8 | 9 | 7 | 7 | 8 |
| Typography | 7 | 8 | 8 | 6 | 7 | 7 | 7 | 8 |
| Visual hierarchy | 7 | 6 | 6 | 5 | 8 | 7 | 8 | 8 |
| Composition | 8 | 5 | 8 | 6 | 8 | 5 | 7 | 8 |
| Emotional impact | 8 | 8 | 7 | 6 | 8 | 7 | 8 | 9 |
| Motion quality | 8 | 7 | 8 | 7 | 7 | 7 | 7 | 8 |
| Mobile experience | 8 | 4 | 7 | 5 | 7 | 7 | 7 | 8 |
| Personalisation resilience | 6 | 6 | 7 | 6 | 7 | 6 | 7 | 6 |
| Performance | 5 | 7 | 7 | 7 | 8 | 7 | 6 | 6 |
| Accessibility | 7 | 4 | 7 | 3 | 7 | 6 | 7 | 7 |

The [capture script](capture.cjs) requests reduced motion. Motion scores assess choreography in the [theme code](../../components/weddings/collection), [opening](../../components/weddings/reveal.tsx) and [scroll handling](../../components/weddings/invitation.tsx). Smoothness, timing on a phone and successful interaction require separate playback and browser checks. Performance scores reflect the measured file sizes below and likely rendering cost. They exclude runtime metrics. Personalisation and accessibility scores combine visible defaults with code inspection. I did not independently operate the editor or a screen reader.

## Findings and recommended changes

### 01 · Rajwada

[Doors](screens/rajwada-opening.jpg) · [Phone](screens/rajwada-390.jpg) · [Desktop](screens/rajwada-1440.jpg)

The scalloped arch, pink façade, central reflection and paired elephants make the strongest architectural sequence here. The near arch and far court move at different rates in CSS, a convincing application of the shared setting in [The Met’s Jagniwas painting](https://www.metmuseum.org/art/collection/search/825711). The small arches above the countdown maintain that connection. The closed placard already announces Mira and Aditya, so the doors reveal their names twice. Put initials or a short welcome on the doors. Keep the full names inside, especially since the opening helper substitutes generic English copy beyond its length threshold. The doors and courtyard together weigh 438,404 bytes. Size the doors for phones and check the cost of loading both scenes before opening.

### 02 · Gulmohar

[Phone](screens/gulmohar-390.jpg) · [Desktop](screens/gulmohar-1440.jpg)

The diagonal branch leads into the offset italic second name. The small first-meeting line and story about walking slowly give the flowers a personal meaning. The three delayed canopy crops and smaller family blossom follow the change of scale in [Komal & Color’s stationery](https://komalandcolor.com/weddings). **At 390 pixels around y=1020–1110, flowers cross the last three lines of the story.** The desktop paragraph clears the branch. On narrow screens put the story ornament in normal flow below the paragraph and verify it with extended copy. Reusing a 125,826-byte image is economical. Check the seams between animated masks at full speed.

### 03 · The Wedding Editorial

[Phone](screens/editorial-390.jpg) · [Desktop](screens/editorial-1440.jpg)

The offset Bodoni names, ruled folio and close crop of jewellery and cloth earn the comparison with [Wedding Editorial](https://www.framer.com/marketplace/templates/wedding-editorial/). A straight wipe and short name stagger suit that grid. The fallback image weighs 149,944 bytes and gives a photo-free invitation a credible cover. The sideways date becomes harder to scan on a phone. Test a horizontal date for longer scripts. On desktop, **THE COUNTDOWN** dwarfs its figures because the wide-screen heading size overrides the label style. Restore the small ruled label used on Our story. Use a flat monochrome contact sheet in place of the tilted photo pile to carry the opening grid through the gallery.

### 04 · Shubh Vivah

[Fold](screens/shubh-opening.jpg) · [Phone](screens/shubh-390.jpg) · [Desktop](screens/shubh-1440.jpg)

The optional Devanagari heading, two-ink elephants and repeated textile edge form a coherent suite. The two rotating folds support the physical gesture in [Lacre](https://www.framer.com/marketplace/templates/lacre/). **The opening names practically disappear.** The cream text `#fff8df` over the central `#fffef7` field in [bandhani.svg](../../public/invitation/bandhani.svg) has a calculated contrast of 1.05 to 1 before shadow. Set the text in vermilion on a solid pale inset clear of the repeating borders. Centre it between the fold and the slider. Check two wrapped names there. The 129,036-byte illustration is used on both sides of the interaction. Consider a detail crop on the fold to leave the whole procession for the interior.

### 05 · Kerala

[Phone](screens/kerala-390.jpg) · [Desktop](screens/kerala-1440.jpg)

The narrow threaded border, tiled roof and canoe are convincing through restraint. A ferry anecdote becomes practical information about the guest jetty. The neutral ceremony title respects the regional distinctions in the [cultural notes](culture.md). A mist overlay and gentle zoom make the 115,328-byte landscape the focus of the scroll. The five small navigation labels compete for width, especially Travel and RSVP. Following the [Awwwards mobile checklist](https://www.awwwards.com/mobile-excellence-guidelines.pdf) cited in the brief, preserve direct access to both actions, raise the 10px label floor and account for the actual sticky header height when it wraps. Give the jetty meeting time stronger emphasis in the travel section.

### 06 · Kolkata

[Phone](screens/kolkata-390.jpg) · [Desktop](screens/kolkata-1440.jpg)

The mobile rosettes frame Bengali names and numerals with generous space. Staggered SVG strokes and smaller sprigs fit the [alpona reference](culture.md) and the continuity of [The Creatives Jaipur’s invitation suites](https://thecreativesjaipur.com/services/wedding-invitations). The external sprig is just 1,135 bytes. The larger inline rosettes add many animated paths. **Only the left rosette appears at 1440**, leaving the double rules disconnected on the right. Anchor the second illustration inside the right edge and verify both after rotation. The initial capture log also recorded a hydration mismatch. Check server and client date output. Translate the sample family, event and closing copy together with date filters and gallery controls. Preserve each couple’s own wording.

### 07 · Mehfil

[Phone](screens/mehfil-390.jpg) · [Desktop](screens/mehfil-1440.jpg)

The light pools, crescent, dark inscription and courtyard create depth. The illuminated event diamond carries the light into the programme, a useful echo of the motif-led navigation in [Cartier in Time](https://immersive-g.com/projects/cartier-in-time/). The flexible central sky allows taller Urdu lines. At 1440 the 538px court floats between broad patterned wings. Extend the architecture into the sides or enlarge the court proportionally. At 390 the 13 February filter sits alone under the other three. Use a balanced two-row grid there. The 197,158-byte court darkens as a whole while the names fade. Animate the lamps separately to keep the inscription bright and reduce filter work.

### 08 · The Bollywood Premiere

[Phone](screens/bollywood-390.jpg) · [Desktop](screens/bollywood-1440.jpg)

The sloping title, coastal road, garlanded car and cinema anecdote work particularly well together. The staggered title and chapter stamps extend the individually composed chapters in the [Cartier retrospective](https://www.commarts.com/webpicks/365-a-year-of-cartier). The 229,134-byte poster has substantial texture. Compare a smaller phone export at the same crop. Leave room for long names during the initial 1.56× scale. The [itinerary](../../components/weddings/guest.tsx) numbers events after filtering. A later chapter can become Chapter 01 when its date is selected. Keep the original chronological number and make the chapter label accessible instead of generating it only on an aria-hidden span. Frame gallery images as individual film stills.

## Shared quality checks

The eight covers have recognisably different silhouettes. The recurring fanned album, same photograph of hands and same footer action make the lower halves less individual. Prioritise the two gallery treatments above. Keep the existing swipe, arrow controls and native dialog. The three sample gallery images total 228,510 bytes on disk. Confirm lazy loading with a network trace because the screenshot script explicitly makes images eager. The calculated default ink and paper pairs range from 6.33 to 15.37 to 1. Those values exclude artwork, opacity, custom colours and the closed invitations. Recheck actual text over images after every adjustment.
