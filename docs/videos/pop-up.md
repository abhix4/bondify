# Pop-up wedding invitations

The **Pop-up** gallery filter includes two illustrated invitations with faceless figures. No photos are required.

![The palace twirl, moonlit Sangeet and Jaipur scooter ride](./pop-up.jpg)

Watch the sample invitations [Shaadi Pop (20 seconds)](./shaadi-pop.mp4) and [Scooter Post (12 seconds)](./scooter-post.mp4).

* [Shaadi Pop](http://localhost:3000/videos/create?template=shaadi-pop&occasion=Wedding) opens painted peacock doors onto a lakeside palace. The couple dance among marigolds for Haldi, dip under lanterns for Sangeet, exchange garlands in the wedding scene and ride away on a scooter.
* [Scooter Post](http://localhost:3000/videos/create?template=scooter-post&occasion=Save+the+date) starts on the road in Jaipur. A moonlit wedding leads into the couple's final twirl.

## Personalising a film

Change the names, date and venue in the editor. A greeting, a family page, event titles, times, a closing message and RSVP details are editable. One event between the opening and closing pages makes a 12-second film. Add Haldi and Sangeet before the wedding for a 20-second invitation. The optional family and photo pages add time.

Leave the photo slots empty to keep the illustrations. An uploaded transparent PNG or WebP gets a narrow ivory paper edge. A rectangular photo gets an instant-print frame. The photos replace the figures throughout the film and appear in upload order in the closing album. Pick music using the existing editor controls. The soundtracks in the sample MP4s are separate from this template code.

## Artwork and playback

The illustrations were created with OpenAI image generation. Five poses, four scenic backdrops and nine decorative layers make up the two films. The clock drives all movement, including the hinged doors, folding figures and the two halves of a floral wipe. Seeking directly to a scene draws the same frame as playing up to it.

The source assets live in `public/videos/layers/pop*.webp` and `public/videos/stories/popup-lake.webp`. Playback copies under `public/videos/illustrated/videos` preserve dimensions and transparency. Each gallery poster loads a subset of the layers. The gallery, editor and export use the same renderer.

Run `npm run test:videos` to verify seeking, picture changes, photo replacement and asset dimensions. Run `npm run build` for the production check.
