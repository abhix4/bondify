import { fieldKey } from "./biodata-import";
import type { Customization, SceneEdits, SceneNode, ScenePage } from "./editor-scene";
import { PAGE_WIDTH as W, PAGE_HEIGHT as H, fontSettings } from "./page-metrics";
import { measure, wrapText } from "./print-text";
import { headingInk, type Template } from "./templates";

const sections = [
  ["personalDetails", "Personal details"],
  ["familyDetails", "Family details"],
  ["contactDetails", "Contact details"],
] as const;
const center = { align: "center" } as const;
const sans = { fontFamily: "DM Sans", fontStyle: "normal" };
const serif = { fontFamily: "Eczar", fontStyle: "normal" };

type Line = { nodes: SceneNode[]; height: number };
type Field = { id: string; label: string; value: string };

// Lay out the real fields directly in A4 points. Only rules and artwork are
// locked. The name, all fields and the portrait retain their original layer IDs.
export function stationeryPages(
  data: BiodataForm,
  custom: Customization,
  design: Template,
  images: string[],
  edits: SceneEdits,
  compact: boolean,
): ScenePage[] {
  const {
    layout,
    frame,
    bounds: [top, base, margin],
  } = design;
  const width = W - 2 * margin;
  const ink = headingInk(design.name, custom.headerColor);
  const paper = custom.backgroundColor || design.paper || "#ffffff";
  const label = custom.labelColor || "#574e4a";
  const body = custom.valueColor || "#282321";
  const bodySize = Number(custom.sectionSize) || 13;
  const headingSize = Number(custom.headerSize) || 18;
  const isAuto = !custom.font || custom.font === "auto";
  const bodyType = isAuto ? sans : fontSettings(custom.font);
  const headingType = design.type === "sans" ? { ...sans, fontStyle: "bold" } : serif;
  const nameType = design.displayFace
    ? { fontFamily: design.displayFace, fontStyle: "normal" }
    : design.type === "script"
      ? { fontFamily: "Alex Brush", fontStyle: "normal" }
      : { ...headingType, fontStyle: "bold" };
  const hasPhoto = custom.photoPlacement === "profile" && images.length > 0;
  const pages: ScenePage[] = [];
  const gap = compact ? 3.5 : 6.5;
  // Record the start of each section and row so shorter profiles can be
  // spaced out as a unit, including dividers and paired labels.
  const breaks = new Map<number, number>();
  let steps = 0;
  function markSpace(units: number) {
    steps += units;
    breaks.set(page.nodes.length, steps);
  }
  let y = top;
  let limit = base;
  let page: ScenePage;

  function type(
    id: string,
    text: string,
    x: number,
    w: number,
    size: number,
    fill: string,
    style: Partial<SceneNode> = {},
  ): SceneNode {
    const node: SceneNode = {
      id,
      kind: "text",
      text,
      width: w,
      height: 0,
      fontSize: size,
      fill,
      ...bodyType,
      ...style,
      ...edits[id],
      x,
      y,
    };
    if (/\p{Script=Devanagari}/u.test(node.text || "") && node.fontFamily !== "Eczar") {
      node.fontFamily = "Eczar";
    }
    // An edited width may belong to a wider column from an earlier layout.
    if (edits[id]?.x === undefined) node.width = Math.min(w, node.width);
    // Keep one line printable even in restored drafts with out-of-range sizes.
    node.fontSize = Math.min(200, node.fontSize || size);
    const lines = wrapText(node);
    node.printedText = lines.join("\n");
    node.height = Math.max(node.height, lines.length * (node.fontSize || size) * 1.3 + 0.4);
    return node;
  }
  // Extremely long titles, notes or custom headings are flowed as text
  // fields instead of exhausting the printable area of every page.
  const longFooter =
    custom.footerText &&
    type("biodata:0:footer", custom.footerText, margin, width, 11, ink, serif).height > 110;
  function rule(id: string, x: number, at: number, w: number, strength = 0.38) {
    if (w <= 1) return;
    page.nodes.push({
      id,
      kind: "rect",
      x,
      y: at,
      width: w,
      height: 0.78,
      fill: ink,
      opacity: strength,
      locked: true,
    });
  }
  function openPage(id: string): ScenePage {
    const art = design.artwork || design.border;
    const nodes: SceneNode[] = [
      {
        id: id + ":background",
        kind: "rect",
        x: 0,
        y: 0,
        width: W,
        height: H,
        locked: true,
        fill: paper,
      },
      {
        id: id + ":border",
        kind: art ? "image" : "rect",
        src: art,
        x: 20,
        y: 20,
        width: W - 40,
        height: H - 40,
        locked: true,
        fit: "stretch",
        tintPaper: !!art,
        stroke: art ? undefined : custom.borderColor,
      },
    ];
    y = top;
    limit = base;
    if (custom.footerText && !longFooter) {
      const footer = type(id + ":footer", custom.footerText, margin, width, 11, ink, {
        ...center,
        ...serif,
      });
      footer.y = base - footer.height;
      nodes.push(footer);
      limit = base - footer.height - 15;
    }
    const next = { id, nodes };
    pages.push(next);
    return next;
  }
  page = openPage("biodata:0");
  const firstContentIndex = page.nodes.length;
  const groups = sections.map(([key, title]) => ({
    key,
    title,
    rows: data[key].map((row, index) => {
      const id = key + ":" + (row.editorId || index);
      return {
        id,
        label: edits[id + ":label"]?.text ?? row.label,
        value: edits[id + ":value"]?.text ?? row.value,
      };
    }),
  }));
  if (longFooter)
    groups[2].rows.push({ id: "closing-note", label: "Note", value: custom.footerText! });
  const omit =
    custom.emptyFields === "omit" && groups.some((g) => g.rows.some((r) => r.value.trim()));
  const person = groups[0].rows.find(
    (r) =>
      (fieldKey(r.label) === "full name" || /^(पूरा नाम|नाम)$/.test(r.label.trim())) &&
      r.value.trim(),
  );
  const emblem = custom.imageUrl || (design.name === "basic" ? "/ganesha.png" : "");
  if (emblem) {
    page.nodes.push({
      id: "top-image",
      kind: "image",
      src: emblem,
      x: W / 2 - 23,
      y,
      width: 46,
      height: 46,
      fit: "contain",
    });
    y += 52;
  }

  const ledger = layout === "ledger";
  const right = layout === "signature" || ledger || design.name === "heirloom";
  const left = !right && (layout === "cameo" || layout === "folio");
  const middle = layout === "medallion";
  const alongside = layout === "classic";
  const photoW = middle ? (compact ? 76 : 88) : alongside ? 108 : 110;
  const photoH = frame === "circle" ? photoW : photoW * 1.16;
  const photoX = middle ? W / 2 - photoW / 2 : left ? margin : W - margin - photoW;
  let portraitBottom = 0;
  function portrait(at: number) {
    const photo: SceneNode = {
      id: "profile-photo",
      kind: "image",
      x: photoX,
      y: at,
      width: photoW,
      height: photoH,
      src: images[0],
      fit: "cover",
      frame,
      stroke: ink,
      strokeWidth: 1,
      photoPosition: Math.min(100, Math.max(0, Number(custom.photoPosition ?? 50))),
    };
    page.nodes.push(photo);
    portraitBottom = at + photoH;
  }
  if (hasPhoto && !alongside) {
    portrait(y);
    if (middle) y = portraitBottom + 10;
  }

  // A name replaces the generic title only if an actual name was supplied.
  // A very long name stays in the personal section at full body width.
  const headMargin = hasPhoto && (left || right) ? photoW + 20 : 0;
  const headX = margin + (left ? headMargin : 0);
  const headW = width - headMargin;
  const titleId = person ? person.id + ":value" : "header";
  const size =
    design.displayFace === "Instrument Serif"
      ? middle
        ? 42
        : 46
      : design.displayFace
        ? middle
          ? 34
          : 38
        : design.type === "script"
          ? middle
            ? 44
            : 50
          : middle
            ? 30
            : 34;
  let header = edits.header?.text ?? custom.headerText ?? "";
  const longHeader =
    header &&
    type("header", header, headX, headW, person ? 13 : size, ink, person ? serif : nameType)
      .height > 145;
  if (longHeader) {
    groups[0].rows.unshift({ id: "opening-note", label: "Introduction", value: header });
    header = "";
  }
  const headerId = longHeader ? "default-title" : "header";
  const defaultCaption = middle || design.minimal ? "" : "MARRIAGE BIODATA";
  const caption = person ? header || defaultCaption : "";
  const info = caption
    ? type(headerId, caption, headX, headW, header ? 13 : 9.5, ink, {
        ...center,
        ...(header ? serif : sans),
        letterSpacing: header ? 0 : 2.25,
        fontStyle: header ? "normal" : "bold",
      })
    : null;
  let name = type(
    person ? titleId : headerId,
    person?.value || header || "Marriage Biodata",
    headX,
    headW,
    size,
    ink,
    { ...nameType, ...center },
  );
  // Fit short names on one line beside a portrait. Longer names wrap naturally.
  if (person && !edits[titleId]?.fontSize && name.printedText?.includes("\n")) {
    const fit = Math.max(
      Math.ceil(size * 0.8),
      Math.floor((size * headW * 0.96) / measure(name)(person.value)),
    );
    if (fit < size)
      name = type(titleId, person.value, headX, headW, fit, ink, { ...nameType, ...center });
  }
  let promoted = !!person;
  if (person && name.height > 174) {
    promoted = false;
    Object.assign(
      name,
      type(headerId, header || "Marriage Biodata", headX, headW, header ? 13 : size, ink, {
        ...(header ? serif : nameType),
        ...center,
      }),
    );
  }
  const showCaption = promoted && info;
  const captionHeight = showCaption ? info.height + 9 : 0;
  const titleHeight = name.height + captionHeight;
  if (headMargin) y += Math.max(0, (photoH - titleHeight) / 2);
  if (showCaption) {
    info.y = y;
    if (!header && !edits.header && info.printedText === caption) {
      const side = (headW - measure(info)(caption)) / 2 - 10;
      const span = Math.min(side, 38);
      const mid = y + info.height / 2;
      rule("caption:left", headX + side - span, mid, span, 0.65);
      rule("caption:right", headX + headW - side, mid, span, 0.65);
    }
    page.nodes.push(info);
    y += captionHeight;
  }
  name.y = y;
  page.nodes.push(name);
  y = Math.max(y + name.height, portraitBottom) + (compact ? 13 : 22);
  if (hasPhoto && alongside) portrait(y + 4);

  const paired = middle || layout === "cameo";
  const folio = layout === "folio";
  const ornament =
    design.style === "Floral" ? "sprig" : design.style === "Traditional" ? "lotus" : "rosette";
  const textX = margin + (folio ? 116 : 0);
  const sectionGap = compact ? 13 : 22;
  function heading(key: string, title: string, continuation: boolean) {
    const id = key + (continuation ? ":continued:" + pages.length : ":heading");
    const text = continuation ? title + " (continued)" : title;
    const band =
      alongside && hasPhoto && y < portraitBottom + 6 && pages.length === 1
        ? width - photoW - 18
        : width;
    const headWidth = folio ? 101 : band;
    const head = type(id, text, margin, headWidth, headingSize, ink, {
      ...headingType,
      ...(middle || ledger ? center : {}),
    });
    if (head.height > 170) {
      // Keep enough room for at least one full line on a continuation.
      head.fontSize = headingSize;
      head.width = headWidth;
      head.printedText = wrapText(head).join("\n");
      head.height = head.printedText.split("\n").length * headingSize * 1.3 + 0.4;
    }
    const pad = compact ? (middle ? 3 : 5) : 9;
    return { head, band, height: folio ? 0 : head.height + pad };
  }
  function placeHeading({ head, band, height }: ReturnType<typeof heading>) {
    page.nodes.push(head);
    if (!edits[head.id] && folio) {
      rule(head.id + ":accent", margin, head.y + head.height + 4, 30, 0.8);
    } else if (!edits[head.id] && height > 0) {
      const mid = head.y + head.height / 2;
      const length = Math.max(...(head.printedText ?? "").split("\n").map(measure(head)));
      // Leave clear space around the lettering, including wide bold capitals.
      const side = (band - length) / 2 - 13;
      function flourish(id: string, start: number, end: number, reverse = false) {
        if (end - start < 30) return;
        if (design.minimal) {
          rule(id, start, mid, end - start, 0.3);
          return;
        }
        rule(id, start + (reverse ? 0 : 22), mid, end - start - 22, 0.4);
        page.nodes.push({
          id: id + ":tip",
          kind: "image",
          src: "/invitation/atelier/" + ornament + ".svg",
          x: reverse ? end - 18 : start,
          y: mid - 5.5,
          width: 18,
          height: 11,
          fit: "contain",
          locked: true,
        });
      }
      if (middle || ledger) {
        flourish(head.id + ":line-l", margin, margin + side, true);
        flourish(head.id + ":line-r", margin + band - side, margin + band);
      } else {
        flourish(head.id + ":line", margin + length + 13, margin + band);
      }
    }
    y += height;
  }

  function line(rows: Field[], at: number): Line {
    const nodes: SceneNode[] = [];
    const avoid = pages.length === 1 && alongside && at < portraitBottom + 6;
    const end = W - margin - (avoid ? photoW + 18 : 0);
    const available = end - textX;
    // Always align the values vertically, even when the last few rows
    // extend below the portrait and have room for longer values.
    const labelW =
      alongside && hasPhoto && pages.length === 1
        ? Math.min(145, (width - photoW - 18) * 0.43)
        : Math.min(available * (folio ? 0.43 : 0.405), 170);
    const cellW = rows.length === 1 ? available : (available - 24) / 2;
    let height = 0;
    rows.forEach(({ id, label: field, value }, i) => {
      const x = textX + i * (cellW + 24);
      const key = type(
        id + ":label",
        field,
        x,
        paired ? cellW : labelW,
        paired ? Math.max(10, bodySize - 2) : bodySize,
        label,
        paired
          ? {
              ...sans,
              fontStyle: "bold",
              fill: custom.labelColor || ink,
              ...(middle ? center : {}),
            }
          : ledger
            ? { align: "right", fill: custom.labelColor || ink, ...(isAuto ? serif : {}) }
            : {},
      );
      const gap = ledger ? 28 : 14;
      const val = type(
        id + ":value",
        value,
        paired ? x : x + labelW + gap,
        paired ? cellW : available - labelW - gap,
        bodySize,
        body,
        middle ? center : {},
      );
      key.y = at;
      val.y = at + (paired ? key.height + 1 : 0);
      height = Math.max(height, key.height, (paired ? key.height + 1 : 0) + val.height);
      nodes.push(key, val);
      if (!value && !edits[val.id]) {
        nodes.push({
          id: id + ":blank",
          kind: "rect",
          x: val.x,
          y: val.y + val.height - 2,
          width: val.width,
          height: 0.6,
          fill: ink,
          locked: true,
          opacity: 0.28,
        });
      }
    });
    return { nodes, height };
  }

  // Keep headings with their first row. Never charge the narrower portrait
  // column for text that was moved to a continuation page.
  for (const { key, title, rows } of groups) {
    const visible = rows.filter((r) => !(promoted && person === r) && (!omit || r.value.trim()));
    if (!visible.length && (omit || rows.length)) continue;
    const lines: Field[][] = [];
    const short = (r: Field) =>
      !r.value.includes("\n") && r.value.length <= 30 && r.label.length <= 27;
    for (let i = 0; i < visible.length; i++) {
      const field = visible[i];
      if (paired && short(field) && visible[i + 1] && short(visible[i + 1]))
        lines.push([field, visible[++i]]);
      else lines.push([field]);
    }
    let head = heading(key, title, false);
    // Keep short sections together. Long paragraphs can start on the
    // current page when they will need more than a sheet either way.
    const capacity = limit - top - head.height;
    const first = lines.length ? line(lines[0], y + head.height).height : 0;
    const section =
      lines.length <= 5
        ? lines.reduce(
            (sum, fields, i) => sum + line(fields, y + head.height + sum).height + (i ? gap : 0),
            0,
          )
        : Infinity;
    const needed = section <= capacity ? section : Math.min(first, capacity);
    if (
      y + Math.max(head.head.height, head.height + needed) > limit &&
      y > top &&
      (first <= capacity || limit - y - head.height < 100)
    ) {
      page = openPage("biodata:" + pages.length);
      head = heading(key, title, false);
    }
    if (pages.length === 1) markSpace(2);
    placeHeading(head);
    function nextPage() {
      page = openPage("biodata:" + pages.length);
      head = heading(key, title, true);
      placeHeading(head);
    }
    for (const fields of lines) {
      let block = line(fields, y);
      if (
        y + block.height > limit &&
        y > top + head.height + 1 &&
        (block.height <= capacity || limit - y < 100)
      ) {
        nextPage();
        block = line(fields, y);
      }
      // A long free-text field can span more than a full sheet. Carry the
      // text to the next page in line-sized runs instead of cropping it.
      if (pages.length === 1) markSpace(1);
      let part = 0;
      while (block.height > limit - y + 0.01) {
        const tail: SceneNode[] = [];
        for (const node of block.nodes) {
          if (node.kind !== "text") continue;
          const parts = (node.printedText ?? "").split("\n");
          const lineHeight = (node.fontSize ?? 13) * 1.3;
          const count = Math.max(0, Math.floor((limit - node.y - 0.4) / lineHeight));
          if (parts.length > count)
            tail.push({
              ...node,
              id: node.id.split(":part")[0] + ":part" + (part + 1),
              text: parts.slice(count).join("\n"),
              printedText: parts.slice(count).join("\n"),
              locked: true,
              height: (parts.length - count) * lineHeight + 0.4,
            });
          if (count > 0)
            page.nodes.push({
              ...node,
              printedText: parts.slice(0, count).join("\n"),
              height: Math.min(parts.length, count) * lineHeight + 0.4,
            });
        }
        if (!tail.length) {
          block = { nodes: [], height: 0 };
          break;
        }
        nextPage();
        part++;
        // Preserve the stack within each column when both label and value
        // continue onto the next sheet. A finished column consumes no space.
        const bottoms = new Map<number, number>();
        for (const node of tail) {
          node.y = paired ? (bottoms.get(node.x) ?? y) : y;
          bottoms.set(node.x, node.y + node.height + 1);
        }
        block = { nodes: tail, height: Math.max(...tail.map((n) => n.y + n.height - y)) };
      }
      page.nodes.push(...block.nodes);
      y += block.height + gap;
    }
    y =
      Math.max(y - gap, head.head.y + head.head.height, pages.length === 1 ? portraitBottom : 0) +
      sectionGap;
    if (folio) rule(head.head.id + ":divider", margin, y - sectionGap / 2, width, 0.27);
  }
  if (pages.length === 1) {
    const flow = page.nodes.slice(firstContentIndex);
    const bottom = flow.reduce((pos, node) => Math.max(pos, node.y + node.height), top);
    const spare = Math.max(0, limit - bottom - 4);
    const inset = Math.min(92, spare * 0.24);
    const space = Math.min(7, (spare * 0.55) / Math.max(1, steps));
    let units = 0;
    flow.forEach((node, index) => {
      units = breaks.get(firstContentIndex + index) ?? units;
      node.y += inset + (node.id === "profile-photo" && alongside ? 2 : units) * space;
    });
  }
  const remaining = hasPhoto ? images.slice(1) : images;
  if (remaining.length) {
    page = openPage("photographs");
    const photoTitle = type("photographs:heading", "Photographs", margin, width, headingSize, ink, {
      ...headingType,
      ...center,
    });
    page.nodes.push(photoTitle);
    y += photoTitle.height + 26;
    const cols = remaining.length === 1 ? 1 : 2;
    const count = Math.ceil(remaining.length / cols);
    const h = Math.min(
      (limit - y - 20 * (count - 1)) / count,
      ((width - 20 * (cols - 1)) / cols) * 1.25,
    );
    const w = h * 0.8;
    const start = y + (limit - y - count * h - (count - 1) * 20) / 2;
    remaining.forEach((src, i) => {
      const alone = remaining.length % 2 === 1 && i === remaining.length - 1;
      page.nodes.push({
        id: hasPhoto ? "additional-photo:" + i : "photograph:" + i,
        kind: "image",
        src,
        fit: "cover",
        frame: "square",
        stroke: ink,
        strokeWidth: 1,
        x: alone ? (W - w) / 2 : W / 2 + (i % 2 ? 10 : -w - 10),
        y: start + Math.floor(i / 2) * (h + 20),
        width: w,
        height: h,
      });
    });
  }
  return pages;
}
