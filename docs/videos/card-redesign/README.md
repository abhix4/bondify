# Indian wedding invitations in motion

[Watch and compare](index.html) · [Print the 17-page review](review.pdf) · [Find a film, scene or MP4](films.md) · [Read the regional research](../traditions.md)

Open `index.html` locally in a browser with the accompanying folders in place. Search for a film, city or ceremony. Select **Play film** and choose an event to move to its midpoint. The two stills follow the current chapter. Select either still to open every scene in that version.

## Collection

The [invitation registry](../../../lib/videos/invitation.ts), [stories](../../../lib/videos/stories.ts) and [regional programmes](../../../lib/videos/traditions) contain 99 distinct IDs. The [snapshot](inventory.json) records each ID, sample wording, couple, event order, venues, dates, start times and lengths before the redraw. The samples use Wedding wherever the template supports it. The three other invitations keep their supported occasions. Confetti uses Anniversary, Getaway uses Save the date and Wildflower uses Engagement. The regional programmes illustrate the choices of particular families. They cover a selection of Indian traditions.

| Collection                    | Films | Scene studies and design decisions                                             |
| ----------------------------- | ----: | ------------------------------------------------------------------------------ |
| Traditions                    |    32 | [Couples, customs, architectural settings and companion drawings](regional.md) |
| Journeys                      |    30 | [Street scenes, landscapes, vehicles and travelling figures](travel.md)        |
| Illustrated and wedding cards |    21 | [Nine illustrated invitations and twelve wedding cards](cards.md)              |
| Original collection           |    16 | [Two processions and fourteen shorter invitations](originals.md)               |

Each [MP4](videos/) is a portrait, 720 × 1280 H.264 film at 24 frames per second. Together the films run for 58 minutes and 16 seconds. The archive contains 38 individual examples including a parallel export of Raj Kankotri. The earlier Atelier, Illustrated, Story, Traditions and Wedding Cards reels are collection montages. The original artwork, clips, montages and supplied reference folder remain separate from the new gallery.

## Illustration

The [Haldi proof](proof/compare.jpg) places the original, the supplied portrait and the first redraw side by side. [Watch the four-second study](proof/haldi.mp4) or inspect [the full drawing](proof/redraw.png). The names, palace and boat in the supplied portrait belong to the reference alone.

The [163 WebP images](../../../public/videos/illustrated/) are individual style edits of the original files. [Compare original and illustrated images](images/index.html) or see [each film’s dependencies](images/manifest.json). Each edit uses the source asset for composition and the supplied portrait for style. The built-in image generator received both images. The original SVG cake was rendered on a transparent background for the input. The output files use the source dimensions, including transparent space for animated layers. Small details such as embroidery, fingers and individual petals can differ.

The [film directors](../../../lib/videos/films) still control placement, crops, motion and timing. Movement within a single painting comes from the camera and the animation overlays. A scooter party or a couple on a swing moves as one cutout. The dance retains four separate poses. Existing animated vehicles and ornaments continue to use their original drawing routines. The [renderer](../../../lib/videos/render.ts) loads images and lays out editable lettering. The [thumbnail](../../../components/videos/thumbnail.tsx), [player](../../../components/videos/player.tsx) and [exporter](../../../lib/videos/export.ts) share that renderer. The editor continues to accept personal photographs.

The generation prompts and source paths are grouped by [regional couples](images/covers.json), [companion paintings](images/details.json), [landscapes and collection artwork](images/scenery.json) and [ceremony images and cutouts](images/cards.json).

## Reading the checks

- `before/<id>.jpg` and `after/<id>.jpg` show each scene at its midpoint. The PDF pairs opening frames in gallery order.
- `before-edges/<id>.jpg`, `after-edges/<id>.jpg` and `check/<id>.jpg` have one column per scene. The five rows show the first frame, 9%, the midpoint, 91% and the last frame. The first two sheets come from the browser. The third comes from the finished MP4.
- Each `check/<id>.json` records the exact video frame indices and mean absolute RGB differences against the reduced preview. The browser samples fractional times. Video samples round to the nearest frame, so an advancing curtain or page turn can move slightly. JPEG compression and resampling can also change individual pixels.
- [Continuity results](continuity.json) record a second full decode at reduced luminance resolution. The scan flags near-uniform frames outside a half-second window around each cut and large one-frame changes that immediately reverse. The opening quarter-second of Golden Thar and Temple Bells matches the flat colour of each original reveal. A solid frame at a closed wipe is part of those transitions.
- [Long-name comparison](proof/comparison.jpg) shows browser previews above frames from the [personalised MP4](proof/personalized.mp4). The separate test uses long names and an explicit two-line venue. The default samples remain unchanged. A second check entered Telugu names and a two-line venue in the [live editor](proof/editor.jpg) and inspected [the downloaded film](proof/telugu.jpg).

## Timing and limits

The editable timeline is the timing source. The [earlier Post Delivered clip](../post-delivered.mp4) lasts 23.87 seconds. Its [full invitation](videos/post-delivered.mp4) runs for 38 seconds. Four older live recordings differ from their timelines by less than 0.07 seconds. The [film register](films.md) links to each available earlier encode.

[The original Raj Kankotri sheet](before/kankotri.jpg) shows the peacock garden captured before a concurrent change to the same template. The comparison in the gallery and PDF uses [the same sequence with its original image files](source/kankotri.jpg). The [new film](videos/kankotri.mp4) follows the revised peacock doors, swing and ceremony inserts. The couple, event details, ID and 45-second sequence are unchanged.

The source examples and default gallery films are silent. No source audio sync points were available. The editor retains its existing optional music and live recording path. The sample checks cover silent Chrome exports. They do not test every user-selected audio track, uploaded photo, browser or possible text combination. Visual reviews used scene samples and selected motion sequences. The automatic scans cover every decoded frame.

## Reproduce from the repository root

Use the project dependencies, Google Chrome with AVC encoding, Node, FFmpeg and FFprobe. The browser harness transpiles the project modules and serves local fonts in memory. It calls the application's `recordInvitation` function. It needs no running web server. Playwright can live in a separate temporary folder. The optional three-panel comparison in `proof.cjs` uses the supplied local reference at `Wedding-Style/reference/portrait.png`. The film renderer uses only the committed images.

```sh
npm install --prefix /tmp/invite-render --no-save playwright@1.63.0
export NODE_PATH=/tmp/invite-render/node_modules
d=docs/videos/card-redesign

node "$d/assets.cjs"
node "$d/render.cjs" source kankotri
JOBS=2 node "$d/render.cjs" collection
node "$d/render.cjs" personal haldi-noon
if [ -f Wedding-Style/reference/portrait.png ]; then node "$d/proof.cjs"; fi
node "$d/verify.cjs" personal haldi-noon
node "$d/verify.cjs"
node "$d/continuity.cjs"
node "$d/review.cjs"
node "$d/audit.cjs"

npm run test:videos
npm run test:weddings
npm run test:editor
node_modules/.bin/tsc --noEmit --incremental false
```

For a single invitation, append its ID to `after`, `videos` or `verify.cjs`. Group selectors are `regional`, `travel`, `cards` and `originals`. Use `RESUME=1` for interrupted video or verification batches. Omit it when artwork has changed. The render script protects the original snapshot. To check the current illustrations against the saved sheets without writing to them, run `node "$d/render.cjs" compare` in the same Chrome and font environment. Other browser builds can rasterise lettering differently.
