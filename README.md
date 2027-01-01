# Biodata editor

Create and customise Indian wedding biodata and interactive wedding invitations in the browser. Built with Next.js, React Hook Form, Jotai, React Konva, Motion, and Supabase.

![Wedding design gallery](docs/weddings/phones.jpg)

## Getting started

```sh
npm install
npm run dev
```

Open `/create` to enter biodata and edit its layout. Form changes appear immediately.
Select text or a photo, drag to move, and drag a corner to resize proportionally.
Use arrow keys to nudge (Shift moves 10 points), and Ctrl/Cmd+Z to undo.
Redo, reset, font size, and preview zoom are available in the editor toolbar.
Decorative borders stay locked. Layout edits and undo histories are kept separately
for each template during the current session.

## Editor architecture

- `lib/editor-scene.ts` builds a shared scene of text, photos, and locked decorations
  from the form and template. Page coordinates are A4 points, independent of zoom.
- `atoms/user.ts` holds form data and per-template geometry/history. A completed
  drag or resize commits one history entry; pointer movements stay within Konva.
- `components/biodata-editor.tsx` renders the scene using React Konva, with separate
  background and interactive layers. Uploaded photos are also shown on a photo page.
- `lib/editor-canvas.ts` shares drawing attributes and image fitting between preview
  and export. The same scene is rendered at 300 DPI by `lib/export-biodata.ts` and
  embedded into an A4 PDF with jsPDF only when Download PDF is clicked.

PDF pages are raster images: they match the canvas, but text is not selectable.
The form, customization, photos, and current layouts autosave to localStorage and
are restored when you reload. Undo and redo history stays in memory.

## Template pricing and purchases

See [Set up the template store](docs/template-payments.md) for the Supabase migration,
Razorpay checkout and webhook configuration, receipt delivery and rollout checks.
Templates start free. Administrators manage prices and orders at `/admin`.
Guest buyers can restore purchases with an email code at `/purchases`.

## Illustrated wedding videos

[Watch and compare the 99 invitation films](docs/videos/card-redesign/index.html)
or [view the printable before-and-after review](docs/videos/card-redesign/review.pdf).
The [rendering guide](docs/videos/card-redesign/README.md) covers editable artwork,
individual MP4s, timing, personalization checks and verification.

Choose **Indian traditions** in [the video gallery](http://localhost:3000/videos)
to see 32 illustrated invitations. Browse by region or community, or search
for a ceremony. **Use these event names** adds an editable programme while
keeping your wedding date, time and venue.

Read the [regional research guide and sample programmes](docs/videos/traditions.md).
Run `npm run test:videos` to check the gallery, scene timing and recording options.

## Wedding websites

Visit [the gallery](http://localhost:3000/weddings) or browse the [illustrated lookbook](docs/weddings/lookbook.pdf) to compare all 33 wedding designs.
Choose **Watercolour** to try [Phulkari](http://localhost:3000/weddings/preview/phulkari),
[Chandni](http://localhost:3000/weddings/preview/chandni) and
[Palm Grove](http://localhost:3000/weddings/preview/palmgrove).
Use the heart to save a shortlist in this browser. The [collection guide](docs/weddings/README.md)
links to every interactive preview and describes the gestures and artwork in each invitation.

The [24-second film](docs/weddings/motion/collection.mp4) compares twelve designs.

### Opening sequences

**Interactive** filters for the eighteen invitations that open with a gesture.
Blue Sangeet and Shaadi Express use illustrated stationery. Pichwai Garden,
Saat Phere and Royal Udaipur open through folding doors. Genda has a marigold
canopy and Modern Romance opens with a bow.

[Muhurtham](http://localhost:3000/weddings/preview/muhurtham?view=invitation),
Rajwada and Jaipur Nights take guests through a temple or palace gateway.
Tap, drag or use the keyboard to enter. A second tap skips the sequence.
Couples can turn off the opening in the page settings. With reduced motion,
a tap opens the invitation immediately. See the [opening walkthrough](docs/weddings/README.md#opening-sequence).

The Interactive filter also shows Gulab Mahal, Kashmir Letters, Filmy Shaadi, Noor,
Mayil and Goa Calling. These use Motion for React. Drag the slider or activate
it with a tap, Enter or Space. The closing section can replay the opening.
With a visible gallery, guests can flip a short story over to see a photo.
Guests can filter celebrations by day, expand venue details, save individual
events to a calendar, and swipe through photos or use the arrow keys.
Select the gallery in the editor to switch from a swipeable stack to a grid.
Noor uses the couple's own cover photo. Sample portraits stay in the previews.

### Drafts

The editor at `/weddings/create` saves drafts and compressed photos in the browser's
separate `bondify-weddings` IndexedDB database. Anyone using the same browser profile
can access local drafts. The biodata editor and its localStorage data are independent.

### Enable publishing

1. Create a Supabase project and run
   [the wedding migration](supabase/migrations/202612290001_weddings.sql)
   once in the SQL editor. This creates the private photo bucket, invitation
   and response tables, and the transactional RSVP function. Then apply
   [the RSVP limit migration](supabase/migrations/202612290002_wedding_rsvp_limit.sql)
   to enforce each invitation's guest limit on the server. Existing projects only need the second migration.
2. Enable Supabase email login and new signups. Put `{{ .Token }}` in both
   the **Confirm sign up** and **Magic link or OTP** email templates.
   Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
   to deliver codes to addresses outside the project team.
3. Configure the following variables in `.env.local` and on the deployment.
   Supply the public variables at build time. Keep the secret key on the
   server only. Restart the dev server or rebuild the deployment after changes.

```dotenv
NEXT_PUBLIC_SITE_URL=https://bondify.art
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SERVER_SECRET_KEY
```

Publishing verifies the owner's email. The dashboard at `/weddings/dashboard`
manages links and replies. The share URL uses the current site's origin.
Set `NEXT_PUBLIC_SITE_URL` to the deployed origin for social preview images.
Couples can opt in to sharing their names in the preview. The image uses the
theme illustration and excludes uploaded photos. Third-party messaging apps
may keep cached previews. Each link keeps its original address when republished.
Local edits stay on the device until the next publish. All times are in India Standard Time.

Guest links at `/w/<slug>` are unlisted. Anyone with the link can open the
invitation and submit a reply when RSVP is enabled. The server strips hidden
sections before rendering. Unpublishing closes the page and replies. Previously
issued signed photo URLs can work for up to one hour. Deleting removes the
invitation and replies, requests photo removal, and clears the draft on the
current browser. Check server logs for storage cleanup failures.

### Editing the wedding design

Select a layer in the sidebar or on the canvas. Drag to move, pull a corner
to resize, or double-click text to edit. Press Enter to finish or Escape to
cancel an inline edit. Use the Design panel for exact values. On small screens
the panels open from the bottom toolbar. Content contains the event and photo
forms. The guest preview omits empty fields and editor placeholders.

| Action | Shortcut |
| --- | --- |
| Select | `V` |
| Pan | `H`, or hold `Space` |
| Add text / rectangle / ellipse / heart / image | `T` / `R` / `O` / `F` / `I` |
| Nudge layer | Arrow keys (`Shift` for 10×) |
| Skip centre snapping | Hold `Alt` while dragging |
| Duplicate added layer | `Ctrl/Cmd+D` |
| Delete layer | `Delete` |
| Undo / redo | `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z` |

Built-in text and portrait offsets use a 390px reference width. Added layers
use percentages relative to their section. Drag them across section boundaries
or change their parent in Design. Check both phone and desktop previews before
publishing, especially when overlapping layers. Up to 32 added layers and
seven photos across the whole invitation are supported. Layout settings save
with the invitation. Undo history lasts for the current editing session.

## Checks

```sh
npm run test:editor
npm run test:weddings
npx tsc --noEmit
npm run build
```

Run [the SQL checks](tests/weddings.sql) in a disposable migrated Supabase
project. The checks run in a rolled-back transaction.

For a publishing smoke test, publish with a photo, open the link in another
browser, send an RSVP, verify its headcount in the owner's dashboard, then
unpublish and confirm the guest page is unavailable.
