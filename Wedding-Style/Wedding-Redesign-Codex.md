# Redesign my existing wedding videos as animated Indian wedding illustrations

Work in this repository. Find the existing wedding invitation video templates, redesign their artwork, implement the changes and render the results. My current videos look too close to real life. I want the charm of an illustrated Indian wedding card that gently comes alive.

## Start by looking

Open `reference/card.png` and `reference/portrait.png` alongside this prompt. Inspect `example/couple.svg` at normal size and close up. Sample `reference/motion.mp4` at 2, 6, 11 and 17 seconds and watch a short continuous section if possible. If I provided only this prompt, use my attached reference and the visual rules below. Never claim to have viewed an unavailable file.

**Match the way things are drawn. Preserve what happens in each template.** The reference establishes the simplicity of faces, clothes, scenery and motion. Its names, dates, colors, palace, boat and swans are specific to that scene. Keep them out of unrelated invitations. Exclude this reference folder from the videos you process.

## Preserve each template’s identity

1. Read project instructions and identify the template registry, scene files, source artwork, editable data, preview player and export pipeline. List the actual wedding templates and their scenes. Distinguish unique videos from alternate encodes. Keep the existing stack.
2. Extract representative frames from each scene. Note each template’s defining setting, couple, attire, cultural details, palette, action and composition. Identify what creates realism in that particular shot, such as detailed skin, film lighting, glossy fabric or a photographic background.
3. Keep the original story, ceremony, language, names, dates, addresses, event order, duration, audio, sync points, aspect ratios and customization controls. Preserve intentional differences across families and traditions. Keep existing IDs, routes and saved invitations working. Leave original media intact and put new renders in a separate output directory.
4. If only finished MP4s exist, use them as shot and timing guides. Rebuild scenes with clean illustrated layers and editable text. Carry over the supplied audio where available. Flag any illegible wording instead of guessing.

## Art direction

**Flat, faceless 2D vector figures over soft watercolor scenery.** At phone size it should be obvious that an illustrator drew the people by hand. The principal contrast is between crisp figures, simplified architectural shapes and loose washes of color in the distance.

- **People.** Use adult proportions and recognizable silhouettes. Preserve individual skin tones, hairstyles, clothing and accessories. Give each face one uninterrupted skin-color shape. Leave out eyes, eyebrows, nose, mouth, cheek highlights and modeled facial shadows. Group hair into clean masses. Convey affection through the angle of a head, a hand held, a playful wave or two shoulders leaning together.
- **Clothing.** Start with a solid main color. Use a few broad shapes for folds, a narrow border and a small repeated motif. For example, a green sari can read clearly with three pleat shapes, a yellow edge and dots on the blouse. A red sherwani can use a collar, one seam and a row of gold buttons. Remove individual threads, fabric grain, realistic wrinkles and metallic shine.
- **Scenery.** Draw buildings as clean elevations with repeated arches, simple domes and restrained perspective. Paint clouds as broad soft washes. Use broken horizontal strokes for water, grouped foliage for greenery and distinct petals for flowers. Give props readable shapes and sparse internal lines. Leave quiet space for the invitation.
- **Color and light.** Retain the template’s palette. Use matte fills, soft daylight or a flat twilight gradient and at most one or two broad shadow tones per material. Exclude cinematic lighting, lens blur, bokeh, volumetric rays, glossy 3D surfaces, photoreal textures and glitter overlays. Avoid exaggerated cartoon heads or thick black comic outlines.
- **Lettering.** Keep all invitation text live and data-driven. Use expressive calligraphy for names where the script supports it and a readable serif or appropriate native-script typeface for details. Preserve script shaping and diacritics. Check long names, long venue lines and mobile safe areas. Keep the details steady long enough to read.

## Apply the style to the existing scene

For a Haldi scene, simplify the marigolds into grouped yellow and orange blossoms and animate one gentle petal fall. For a Sangeet scene, preserve the dance and beat with clear arm poses, broad skirt shapes and flat strings of lights. For a beach wedding, use layered blue wave strokes, sand shapes and curved palms. These are examples. Use the scenes and customs already present in my project.

Build the couple, hands, hair, clothing, props, background and foreground as separately controllable layers where motion requires it. Prefer SVG paths, reusable vector components or the existing renderer’s 2D drawing tools for people. The example SVG includes named groups and rotation pivots in viewBox coordinates. Adapt the construction to each pose. A painted background can be a separate static asset. Keep generated imagery free of lettering.

If any frame still looks like a photograph with the face erased, redraw the remaining realistic surfaces. Color grading, posterization, smoothing and cartoon filters alone do not meet this brief. Do not regenerate every video frame independently.

## Motion

Keep the existing timing. Use a steady camera, smooth easing and actions suited to each scene. Rotate a hand around the wrist, anchor sleeves at the shoulder and keep hands connected. Let nearby fabric follow the gesture with a small delay. Animate ripples, drifting clouds or a swaying garland independently. Keep feet grounded, silhouettes consistent and foreground objects clear of the text. For a quiet shot, one character gesture and one environmental movement can be enough.

## Prove the style before scaling it

Choose the most realistic people-heavy scene first. Save a side-by-side comparison of the original frame, the reference and the redraw. Render 3–5 seconds and inspect at phone size and at full resolution. Compare faces, garment folds, background texture, pose, palette and legibility separately. Fix mismatches before continuing automatically through the remaining templates.

A useful test is to cover the faces. Do the clothes, venue, flowers and props still look clearly illustrated? If any part still looks photographed or rendered in 3D, simplify that layer and check again.

Reuse drawing primitives, motion helpers and type rules across the collection. Keep each template’s distinct poses, environment, colors and composition. Make sure the preview and exported video use the same art.

## Finish the work

- Run the applicable project checks. Render each redesigned template through the real export path. Refresh previews and thumbnails that still show the old art.
- Inspect the first, middle and last frames of each scene and frames around transitions. Check for flicker, drifting faces, disconnected limbs, broken masks, clipping, missing glyphs, text collisions and accidental blank frames. Compare duration, resolution and audio sync against the original.
- Test personalization with a long couple name and multiline venue. Confirm that changing the details updates both preview and export. Restore the original values after testing.
- Return a review sheet with one before-and-after pair per template, the updated video paths, commands to reproduce the renders, and a short list of anything you could not verify. Account for every template. Do not stop after a plan or a single demo.
