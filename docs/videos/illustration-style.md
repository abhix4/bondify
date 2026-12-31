# Community invitation illustration guide

The original community paintings in [the illustrated collection](../../public/videos/illustrated/videos/traditions/) set Bondify’s visual style. Open the matching cover and companion image before making a new scene. Use them as image references throughout the film, including the moving foreground assets and the homepage poster.

| Community | Original cover | Portrait adaptation | Continuity check |
| --- | --- | --- | --- |
| Bengali | ![Bengali couple](../../public/videos/illustrated/videos/traditions/bengali.webp) | ![Shubho Drishti](../../public/videos/portraits/bengali0.webp) | Red sari with gold motifs, white shola headpieces, green shutters and a betel leaf |
| Tamil | ![Tamil couple](../../public/videos/illustrated/videos/traditions/tamil.webp) | ![Oonjal Songs](../../public/videos/portraits/tamil0.webp) | Magenta checks, jasmine braid, white veshti with gold edging and carved swing |
| Goan Catholic | ![Goan couple](../../public/videos/illustrated/videos/traditions/goan.webp) | ![Chapel Bells](../../public/videos/portraits/goan0.webp) | Ivory lace, lilies, navy suit, bougainvillea and terracotta steps |

## Keep the characters consistent

- Keep faces blank, with a clean profile silhouette and flat skin colour. Convey affection through gestures, eye-level alignment and posture. Avoid painted eyes, lips, facial modelling, photorealistic skin and glossy 3D lighting.
- Match the original hair shapes, clothing, jewellery and proportions from shot to shot. Use crisp shapes, rich flat colour and fine ornament on fabric and architecture. Keep the same treatment for flowers, objects and transparent layers.
- Give each community its own setting. Read the regional notes linked in [the programmes](traditions.md). Check the family’s actual ceremony names and avoid importing unrelated customs.
- Compose one continuous portrait environment. Leave naturally quiet space for live type. Avoid split backgrounds, oval insets, and a repeated pavilion. Keep names, dates and locations editable.
- Use WebP image layers for the artwork and the shared image renderer for previews and downloads. Keep canvas out of community films. Anchor the moving elements to the setting and hold the type still while guests read.

## Preparing a portrait sequence

Keep four 9:16 WebPs in [portraits](../../public/videos/portraits/) for each portrait film. The file ending in `0` is its cover. Files `1` through `3` follow the named ceremonies in the [community programme](../../lib/videos/traditions/). Check this order whenever a programme changes. The preview follows ceremony names even when a couple rearranges events.

Set the type position, camera travel and foreground motion for each painting in [portrait-direction.ts](../../lib/videos/portrait-direction.ts). Use the 720 × 1280 frame for coordinates. For example, the Lucknow candle flames follow the lamps in the Mehndi painting, and the golden rice in Talambralu falls from the bride’s hand. The Bengali, Tamil and Goan films have separate choreography in [portrait-scenes.ts](../../lib/videos/portrait-scenes.ts). Phulkari Morning uses the pavilion and cast in [image-film.ts](../../lib/videos/image-film.ts).

## Review before delivery

Compare the original to the opening, each event, and the closing at phone size. Check long names, two-line venues, user photos, manual scene choices and reverse seeks. Watch the motion through transitions. Verify the carousel, editor, exported MP4 and any matching posters in public/landing. Reject a scene if the character style changes between shots.
