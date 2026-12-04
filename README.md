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
