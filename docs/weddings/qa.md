# Wedding invitation browser checks

## Results

All 30 templates passed the [mobile interaction suite](qa.json) in headless Chrome on 30 December 2026. This covers 30 samples, 60 editor drafts and 18 opening gestures. The initial concurrent run was interrupted by memory pressure. The new production build was checked with fewer concurrent browser sessions. The completed run recorded no page exceptions, console or HTTP errors, overflowing drafts or clipped names.

| Template | Draft language | Result |
| --- | --- | --- |
| Rajwada | Hindi | Pass |
| Gulmohar | Bengali | Pass |
| The Wedding Editorial | Tamil | Pass |
| Shubh Vivah | Telugu | Pass |
| Kerala | Malayalam | Pass |
| Kolkata | Gujarati | Pass |
| Mehfil | Punjabi | Pass |
| The Bollywood Premiere | Urdu | Pass |
| The Love Letter | Marathi | Pass |
| Haldi & Marigold | Hindi | Pass |
| The Himalayan Wedding | Bengali | Pass |
| Modern Mandap | Tamil | Pass |
| Pichwai | Telugu | Pass |
| Our Story | Malayalam | Pass |
| Saanjh | Gujarati | Pass |
| Gulab Mahal | Punjabi | Pass |
| Kashmir Letters | Urdu | Pass |
| Filmy Shaadi | Marathi | Pass |
| Noor | Hindi | Pass |
| Mayil | Bengali | Pass |
| Goa Calling | Tamil | Pass |
| Blue Sangeet | Telugu | Pass |
| Muhurtham | Malayalam | Pass |
| Jaipur Nights | Gujarati | Pass |
| Shaadi Express | Punjabi | Pass |
| Pichwai Garden | Urdu | Pass |
| Saat Phere | Marathi | Pass |
| Royal Udaipur | Hindi | Pass |
| Genda | Bengali | Pass |
| Modern Romance | Tamil | Pass |

## Artwork and card checks

All 30 sample downloads produced JPEG images at 1200 × 1800. The [card test](cards.cjs) opened the native viewer, decoded and downloaded each front, flipped the card, checked the directions link, turned it back by keyboard and tested dismissal and focus return. The Rajwada check includes touch input. The suite also taps the letter stamp and film ticket, changes the photograph in Our Story, and switches both the Editorial colour mask and the light in Saanjh. [Compare the fronts](keepsakes.jpg).

The 320 px editor checks were repeated with card downloads enabled in the guest preview for The Wedding Editorial, The Love Letter, Kolkata, The Bollywood Premiere and Rajwada. Both sides and their actions fit the small viewport. The controls returned to the draft preview after closing. The printed designs were checked on screen. Physical prints, native phone download behaviour and screen reader use still need device testing.

The [independent critique](final-critique.md) includes a stepped drag check for Noor and a recheck of the Dharamshala city line. The last pass changed the Editorial preview to use an original colour photograph for its reveal and adjusted Mayil and Pichwai Garden spacing. These layouts and Saanjh were captured again at all seven widths. The image and print tests point to a local production server. The gallery smoke test uses sample content.

## Timing under mobile emulation

The [full run](performance.md) recorded a largest contentful paint below 2.5 seconds and layout shift below 0.1 across all 30 samples. The longest interaction stayed below 200 ms on 27 samples. The [second cold run](performance-followup.md) measured a 416 ms interaction on Haldi & Marigold, 208 ms on Saanjh and 240 ms on Muhurtham. Shaadi Express rose from 53.7 to 60 scroll callbacks per second. Both sets of numbers are included because the host varies between runs.

The [timing data](performance-followup.json) show that on Haldi the browser spent 375 ms waiting to process the first click on Celebrations and 5 ms inside the click handler. A local experiment with separate compositing layers reduced the worst input time on Haldi and Saanjh, but increased it on Muhurtham. The experiment also disabled two dial transitions. It was left out of the collection. There is no field INP measurement or physical Android or iPhone test.

## Reproduce

Build and start the Next production server on port 3144. Use a machine with Chrome and Playwright installed. Set `PLAYWRIGHT_PATH` to the absolute path of the Playwright package if it is installed outside this project. Override the server origin with `WEDDING_URL` if needed.

```sh
npm run build
npm run start -- --port 3144
```

In another terminal run the full suite or pass individual theme keys to debug one flow.

```sh
node docs/weddings/qa.cjs
node docs/weddings/qa.cjs rajwada kolkata
node docs/weddings/portraits.cjs
node docs/weddings/cards.cjs
TEST_DRAFT_CARDS=1 node docs/weddings/qa.cjs editorial letter kolkata bollywood rajwada
```

The full run writes [qa.json](qa.json) after each theme. Subset runs leave this file untouched. The process exits with a failure code if an assertion fails, a console or page error occurs, the server returns an error status, or a draft's names exceed the cover bounds by more than two CSS pixels.

## Scope

A single isolated browser tab emulates a touch phone. Each theme uses three invitations.

- At 390 × 844 the sample loads with animation enabled. The test scrolls through the cover and records CSS animation names and scroll progress. On gated covers it checks partial movement during a short drag, cancellation and keyboard opening. The three architectural arrivals also check replay and skip. Muhurtham verifies the scroll cue, both portraits and their visibility on scroll. It then enables reduced motion and checks section focus, the schedule accordion and date filter, the map destination, calendar file title and UTC time, enlarged photo navigation, Escape, and RSVP validation and decline behavior.
- At 320 × 720 the editor opens a schema-validated draft from IndexedDB. With reduced motion enabled, a tap opens any gated cover. Missing photos and blank optional sections must leave no empty gallery, portrait or links. The test checks both names against the cover bounds and checks for horizontal overflow, correct language and direction, script font readiness and no running cover animations.
- At the same width a second draft includes a cover portrait, long greeting and city, introductions, a message, grandparents, a milestone, transport, lodging, contact, hashtag, optional audio and per-event RSVP fields. The test checks the position of the portrait, date, city and greeting, the guest limit and that audio starts paused. It plays and pauses the audio on Rajwada.

The draft fixtures pair a long Latin name with a name in a different script. They cycle through Hindi, Bengali, Tamil, Telugu, Malayalam, Gujarati, Punjabi, Urdu and Marathi across the collection. These checks verify rendering and layout in emulated Chrome. They do not assess translation quality or guarantee the same behavior on physical iOS and Android devices.

The [portrait check](portraits.cjs) adds two gallery photos through the desktop editor and links one to each introduction. It opens the guest preview with Space, removes the first photo, reloads the local draft and verifies the second portrait still belongs to its original partner.

The preview keeps RSVP submission disabled. The suite does not publish invitations, send guest responses or visit external maps. Screenshots and viewport measurements come from [capture.cjs](capture.cjs).

## Production and integration checks

The Next.js 16.1.1 production build completed all 29 static pages and the dynamic invitation, card and preview routes. TypeScript passed with incremental compilation disabled. The [wedding suite](../../tests/weddings.test.cjs) passed 24 tests and the [existing editor suite](../../tests/editor.test.cjs) passed 26.

- [Personalised preview](personalise.cjs) checked all 30 live prints, the 320 px form, anonymous URLs, arrow keys, replay, a phone inside the desktop preview, the party counter, draft handoff and reset. The unit suite also checks the change of year between adjacent events.
- [Invitation interactions](qa.cjs) exercised the countdown calendar on every sample, plus forward and keyboard-back actions in the 29 multi-photo story layouts. Our Story used a single eligible image because its other photos had already been paired with milestones.
- [Discovery](discovery.cjs) checked saving a favourite across reloads, removal from the shortlist, all 30 cards, all 15 new selection and preview links, the two regional results, the mobile frame, working section navigation and the correct design in the editor. It measured the two Kolkata ornaments at 768, 1024 and 1440 px. [Desktop gallery](screens/collection-1440.jpg) · [Phone gallery](screens/collection-390.jpg).
- [Screenshot testing](capture.cjs) captured all 210 design and width combinations. [The issue list](layout-checks.json) includes document overflow, text and action overflow, split heading words, clipped names and browser errors. It excludes the intentional cropping of oversized decorative art. The stills use reduced motion. Mobile and desktop cover sheets were visually reviewed in addition to the geometry checks.
- [axe-core 4.14.1](accessibility.json) reported no violations across 30 invitations, 18 opening screens and eight card states in the final run of the [accessibility checks](accessibility.cjs). The checks caught a hidden photo count and a label that replaced the card’s actual contents for assistive technology. Both were fixed and rechecked. The scan requests manual contrast verification where art, masking or backgrounds make the result indeterminate. These checks do not establish WCAG conformance. Screen-reader and device testing remain outstanding.
- [Published route checks](published.cjs) ran a second production server with a local HTTP fixture that replaced Supabase. For each of the 30 designs, Chrome opened a guest page, verified its opt-in title, fetched a generated JPEG and sent a two-person reply with an event preference and a note through the application's API. The harness verified the stored procedure arguments and confirmation screen. With sharing disabled it found no public names in the title and no social image. An unpublished slug returned 404. Example images are [Rajwada](screens/rajwada-share.jpg), [Kolkata](screens/kolkata-share.jpg) and [Modern Mandap](screens/mandap-share.jpg).
- A separate PostgreSQL 14.20 instance on a private local socket ran both migrations and [tests/weddings.sql](../../tests/weddings.sql). The test environment used minimal stand-ins for Supabase's roles, auth user table and storage bucket table. The transactional checks covered privilege restrictions, duplicate replies and slugs, party limits, disabled replies, unpublishing and cascading deletion. The test transaction rolled back and the server was stopped. No live account, private photo service, OTP or messaging recipient was involved.
- [Playback checks](playback.cjs) sent touch events to swipe each of the 28 default deck galleries. The enlarged view stayed closed on swipe. The two default grids were checked in the interactive suite through their enlarged image dialogs. Chrome loaded and started the films in the [offline viewer](review.html), then decoded the full phone, desktop draft and invitation card images.
