# Biodata editor

Next.js, React Hook Form, Jotai, and React Konva.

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
Existing React PDF template files remain as legacy references and are no longer
used by the editor or download flow. The form, customization, photos, and current layouts autosave to localStorage
and are restored when you reload. Undo and redo history stays in memory.

## Checks

```sh
npm run test:editor
npx tsc --noEmit
npm run build
```

## Wedding websites

Visit `/weddings` for the three sample designs. The editor at `/weddings/create`
saves drafts and compressed photos in the browser's separate `bondify-weddings`
IndexedDB database. Anyone using the same browser profile can access local
drafts. The biodata editor and its localStorage data are independent.

### Enable publishing

1. Create a Supabase project and run
   [the wedding migration](supabase/migrations/202612290001_weddings.sql)
   once in the SQL editor. This creates the private photo bucket, invitation
   and response tables, and the transactional RSVP function.
2. Enable Supabase email login and new signups. Put `{{ .Token }}` in both
   the **Confirm sign up** and **Magic link or OTP** email templates.
   Configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
   to deliver codes to addresses outside the project team.
3. Configure the following variables in `.env.local` and on the deployment.
   Supply the public variables at build time. Keep the secret key on the
   server only. Restart the dev server or rebuild the deployment after changes.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SERVER_SECRET_KEY
```

Publishing verifies the owner's email. The dashboard at `/weddings/dashboard`
manages links and replies. The share URL uses the current site's origin.
Each link keeps its original address when republished. Local edits stay on
the device until the next publish. All times are in India Standard Time.

Guest links at `/w/<slug>` are unlisted. Anyone with the link can open the
invitation and submit a reply when RSVP is enabled. The server strips hidden
sections before rendering. Unpublishing closes the page and replies. Previously
issued signed photo URLs can work for up to one hour. Deleting removes the
invitation and replies, requests photo removal, and clears the draft on the
current browser. Check server logs for storage cleanup failures.

### Verification

Run `npm run test:weddings`, `npm run test:editor`, `npx tsc --noEmit` and
`npm run build`. Run [the SQL checks](tests/weddings.sql) in a disposable
migrated Supabase project. The checks run in a rolled-back transaction.
For a publishing smoke test, publish with a photo, open the link in another
browser, send an RSVP, verify its headcount in the owner's dashboard, then
unpublish and confirm the guest page is unavailable.
