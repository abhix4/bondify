import { useState, type ReactNode } from "react";
import {
  AlignLeft,
  AlignRight,
  AlignCenter,
  Bold,
  Italic,
  Underline,
  CaseUpper,
  Copy,
  Trash2,
  RotateCcw,
  Lock,
  ImageIcon,
  CalendarDays,
} from "lucide-react";
import {
  getLook,
  isGroup,
  isSection,
  headings,
  fonts,
  hex,
  clamp,
  groups,
  placeExtra,
  type Group,
  type Look,
} from "@/lib/weddings/layout";
import {
  inverseSection,
  themes,
  inks,
  type Invitation,
} from "@/lib/weddings/model";
import { label, type Edit, type SetStyle } from "./layers";
import css from "./workspace.module.css";

function Num({
  title,
  value,
  min,
  max,
  step = 1,
  apply,
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  apply: (n: number) => void;
}) {
  const [edit, setEdit] = useState<string>();
  return (
    <label className={css.num}>
      <span>{title}</span>
      <input
        aria-label={title}
        type="number"
        value={edit ?? Number(value.toFixed(2))}
        min={min}
        max={max}
        step={step}
        onChange={(event) => {
          setEdit(event.target.value);
          const n = event.target.valueAsNumber;
          if (n >= min && n <= max) apply(n);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        onBlur={() => {
          if (edit && (+edit > max || +edit < min)) apply(clamp(+edit, min, max));
          setEdit(undefined);
        }}
      />
    </label>
  );
}
// Compare the two base swatches. Photography and per-layer overrides still need a visual check.
function contrast(foreground: string, background: string) {
  function luminance(hex: string) {
    const [r, g, b] = [1, 3, 5].map((offset) => {
      const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const a = luminance(foreground),
    b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function Color({
  title,
  value,
  apply,
}: {
  title: string;
  value: string;
  apply: (v: string) => void;
}) {
  const [edit, setEdit] = useState<string>();
  return (
    <label className={css.colour}>
      <span>{title}</span>
      <input
        type="color"
        aria-label={title}
        value={value}
        onChange={(e) => apply(e.target.value)}
      />
      <input
        aria-label={title + " hex"}
        value={edit ?? value.toUpperCase()}
        maxLength={7}
        onChange={(e) => {
          const v = e.target.value;
          setEdit(v);
          const next = v.startsWith("#") ? v : "#" + v;
          if (hex.safeParse(next).success) apply(next);
        }}
        onBlur={() => setEdit(undefined)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </label>
  );
}
function Block({ name, children }: { name: string; children: ReactNode }) {
  return (
    <fieldset className={css.block}>
      <legend>{name}</legend>
      {children}
    </fieldset>
  );
}
function Font({
  value,
  onChange,
}: {
  value: Invitation["font"];
  onChange: (font: Invitation["font"]) => void;
}) {
  return (
    <select
      aria-label="Font family"
      value={value}
      onChange={(e) => onChange(e.target.value as Invitation["font"])}
    >
      {Object.entries(fonts).map(([key, name]) => (
        <option key={key} value={key}>
          {name}
        </option>
      ))}
    </select>
  );
}

type Props = {
  id: string;
  data: Invitation;
  change: Edit;
  style: SetStyle;
  reset: () => void;
  remove: () => void;
  duplicate: () => void;
  content: (tab: "Events" | "Photos") => void;
};
export default function Inspector({
  id,
  data,
  change,
  style,
  reset,
  duplicate,
  remove,
  content,
}: Props) {
  const look = getLook(data, id);
  const extra = data.extras?.find((item) => item.id === id);
  const group = isGroup(id);
  const section = isSection(id);
  const image = id === "portrait" || extra?.kind === "image";
  const shape = extra && extra.kind !== "text" && !image;
  const text = !shape && !image && (!group || section);
  const paper = data.paper || themes[data.theme].paper;
  const inverse = inverseSection(data.theme, id);
  const handDrawn = themes[data.theme].opening === "letter";
  function set(patch: Look) {
    style(id, patch, Object.keys(patch)[0]);
  }
  function num(
    title: string,
    key: keyof Look,
    fallback: number,
    min: number,
    max: number,
    step = 1,
  ) {
    return (
      <Num
        key={key}
        title={title}
        value={Number(look[key] ?? fallback)}
        min={min}
        max={max}
        step={step}
        apply={(n) => set({ [key]: n })}
      />
    );
  }
  function field(
    key: "first" | "second" | "city" | "greeting" | "closing" | "family" | "story",
    title: string,
    length: number,
    example = "",
  ) {
    const props = {
      maxLength: length,
      value: data[key],
      placeholder: example,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        change({ [key]: e.target.value }, key),
    };
    return (
      <label>
        {title}
        {length > 100 ? <textarea rows={3} {...props} /> : <input {...props} />}
      </label>
    );
  }
  if (!id)
    return (
      <div className={css.inspector}>
        <div className={css.inspectorTitle}>Page settings</div>
        <Block name="Colours">
          <Color title="Ink" value={data.ink} apply={(ink) => change({ ink }, "ink")} />
          <Color title="Paper" value={paper} apply={(paper) => change({ paper }, "paper")} />
          <div className={css.palette}>
            {inks.map((ink) => (
              <button
                key={ink}
                style={{ background: ink }}
                aria-label={"Use " + ink}
                onClick={() => change({ ink })}
              />
            ))}
          </div>
          {contrast(data.ink, paper) < 4.5 && (
            <small role="status">
              These colours may be hard to read together. Choose more contrast for smaller text.
            </small>
          )}
          {(data.ink !== themes[data.theme].ink || paper !== themes[data.theme].paper) && (
            <button
              type="button"
              onClick={() => change({ ink: themes[data.theme].ink, paper: undefined })}
            >
              Restore design colours
            </button>
          )}
        </Block>
        <Block name="Couple’s names">
          <Font
            value={data.font}
            onChange={(font) =>
              change({
                font,
                looks: {
                  ...data.looks,
                  names: { ...data.looks?.names, font: undefined, italic: undefined },
                },
              })
            }
          />
        </Block>
        <Block name="Guest experience">
          <label className={css.check}>
            <input
              type="checkbox"
              checked={data.envelope !== false}
              onChange={(e) => change({ envelope: e.target.checked })}
            />
            Animated opening
          </label>
          <label className={css.check}>
            <input
              type="checkbox"
              checked={!!data.music}
              onChange={(e) => change({ music: e.target.checked ? "dawn" : undefined })}
            />
            Offer music · Dawn
          </label>
          <p>Guests can choose to play this original flute instrumental.</p>
          <label className={css.check}>
            <input
              type="checkbox"
              checked={!!data.sharePreview}
              onChange={(e) => change({ sharePreview: e.target.checked })}
            />
            Show names in link previews
          </label>
          <p>When enabled, messaging apps may cache your names and invitation artwork.</p>
        </Block>
        <p>Choose a layer or click the invitation to style it. Double-click text to edit it.</p>
      </div>
    );
  const baseFont =
    id === "names"
      ? data.font
      : section || (handDrawn && (id === "greeting" || id === "date"))
        ? themes[data.theme].heading
        : id === "date"
          ? "serif"
          : "sans";
  const font = look.font || baseFont;
  const fontSize =
    id === "storyText" || id === "familyText"
      ? 16
      : id === "names"
        ? data.font === "script" || data.font === "caveat" || data.font === "gaegu"
          ? 66
          : data.font === "cormorant"
            ? 59
            : 47
        : id === "date"
          ? handDrawn
            ? 28
            : 21
          : section
            ? handDrawn
              ? 39
              : 32
            : id === "closing"
              ? 16
              : id === "greeting" && handDrawn
                ? 23
                : 12;
  return (
    <div className={css.inspector}>
      <div className={css.inspectorTitle}>
        <span>{label(data, id)}</span>
        {extra && (
          <button title="Duplicate layer" onClick={duplicate}>
            <Copy />
          </button>
        )}
        {!extra && (
          <button title="Reset style" onClick={reset}>
            <RotateCcw />
          </button>
        )}
        {extra && (
          <button title="Delete layer" onClick={remove}>
            <Trash2 />
          </button>
        )}
      </div>
      {look.locked && (
        <button className={css.control} onClick={() => set({ locked: false })}>
          <Lock />
          Unlock to move or resize
        </button>
      )}
      {extra && !look.locked && (
        <Block name="Layer">
          <select
            aria-label="Parent section"
            value={extra.parent}
            onChange={(e) =>
              change({
                extras: placeExtra(data.extras ?? [], id, e.target.value as Group, {
                  x: 50,
                  y: 50,
                }),
              })
            }
          >
            {Object.entries(groups)
              .filter(
                ([key]) =>
                  !isSection(key) ||
                  (data.order.includes(key) &&
                    (key !== "gallery" || data.photos.length > 0) &&
                    (key !== "countdown" || data.ceremony.time)),
              )
              .map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
          </select>
          <label className={css.check}>
            <input
              type="checkbox"
              checked={!!look.behind}
              onChange={(e) => set({ behind: e.target.checked })}
            />
            Behind section content
          </label>
        </Block>
      )}
      {((section && !data.order.includes(id)) || look.hidden) && (
        <button
          className={css.control}
          onClick={() =>
            section ? change({ order: [...data.order, id] }) : set({ hidden: false })
          }
        >
          Show layer
        </button>
      )}
      {(!group && !(shape || image)) || section || id === "portrait" ? (
        <Block name="Content">
          {id === "names" && (
            <>
              {field("first", "First partner’s name", 60, "Ananya")}
              {field("second", "Second partner’s name", 60, "Aarav")}
            </>
          )}
          {id === "greeting" && field("greeting", "Invitation wording", 180)}
          {id === "city" && field("city", "City", 80)}
          {id === "closing" && field("closing", "Closing message", 200)}
          {section && (
            <input
              aria-label="Section title"
              maxLength={80}
              value={look.title ?? headings[id]}
              placeholder={headings[id]}
              onChange={(e) => set({ title: e.target.value })}
            />
          )}
          {(id === "story" || id === "storyText") && field("story", "Our story", 2000)}
          {(id === "family" || id === "familyText") && field("family", "Our families", 1000)}
          {extra?.kind === "text" && (
            <textarea
              aria-label="Layer text"
              rows={2}
              value={extra.text}
              maxLength={500}
              onChange={(e) =>
                change(
                  {
                    extras: data.extras?.map((item) =>
                      item === extra ? { ...extra, text: e.target.value } : item,
                    ),
                  },
                  "text",
                )
              }
            />
          )}
          {(id === "date" || id === "countdown") && (
            <label>
              Wedding date and time (IST)
              <input
                type="datetime-local"
                value={data.ceremony.time}
                onChange={(e) =>
                  change({ ceremony: { ...data.ceremony, time: e.target.value } }, "date")
                }
              />
            </label>
          )}
          {(id === "events" || id === "date") && (
            <button className={css.control} onClick={() => content("Events")}>
              <CalendarDays />
              Edit events
            </button>
          )}
          {(id === "portrait" || id === "gallery") && (
            <button className={css.control} onClick={() => content("Photos")}>
              <ImageIcon />
              Manage photos
            </button>
          )}
        </Block>
      ) : null}
      {!group && !look.locked && (
        <Block name={extra ? "Position in section (%)" : "Position offset"}>
          <div className={css.pair}>
            {num("X", "x", extra ? 50 : 0, extra ? 0 : -390, extra ? 100 : 390)}
            {num("Y", "y", extra ? 50 : 0, extra ? 0 : -390, extra ? 100 : 390)}
            {num(
              "Width %",
              "width",
              extra
                ? 20
                : id === "portrait" && data.theme !== "romance" && data.theme !== "noor"
                  ? 54
                  : 100,
              3,
              100,
            )}
            {num("Angle °", "rotation", 0, -180, 180)}
          </div>
        </Block>
      )}
      {text && (
        <Block name={section ? "Heading" : "Typography"}>
          <Font value={font} onChange={(font) => set({ font, italic: font === "italic" })} />
          <div className={css.pair}>
            {num("Size", "size", fontSize, 8, 140)}
            {num(
              "Height",
              "leading",
              id === "names" ? 1.06 : section || extra ? 1.2 : 1.65,
              0.8,
              2.5,
              0.05,
            )}
            {num("Spacing", "tracking", id === "greeting" || id === "city" ? 1.1 : 0, -3, 15, 0.1)}
            <div className={css.segment}>
              {[AlignLeft, AlignCenter, AlignRight].map((Icon, i) => {
                const align = (["left", "center", "right"] as const)[i];
                return (
                  <button
                    title={"Align " + align}
                    key={align}
                    aria-pressed={(look.align ?? "center") === align}
                    onClick={() => set({ align })}
                  >
                    <Icon />
                  </button>
                );
              })}
            </div>
          </div>
          <div className={css.segment}>
            {(
              [
                ["bold", Bold],
                ["italic", Italic],
                ["underline", Underline],
                ["uppercase", CaseUpper],
              ] as const
            ).map(([key, Icon]) => {
              const active =
                look[key] ??
                ((key === "italic" && font === "italic") ||
                  (key === "uppercase" &&
                    ((id === "greeting" && !handDrawn) ||
                      (id === "names" && data.font === "gaegu") ||
                      (handDrawn && id === "city"))));
              return (
                <button
                  key={key}
                  title={key[0].toUpperCase() + key.slice(1)}
                  aria-pressed={active}
                  onClick={() => set({ [key]: !active })}
                >
                  <Icon />
                </button>
              );
            })}
          </div>
        </Block>
      )}
      <Block name="Appearance">
        {!shape && !image && (
          <Color
            title="Text colour"
            value={look.color ?? (inverse ? paper : data.ink)}
            apply={(color) => set({ color })}
          />
        )}
        {(group || shape) && (
          <Color
            title="Fill"
            value={
              look.fill ??
              (inverse || shape
                ? data.ink
                : id === "cover" && data.theme === "genda"
                  ? "#ffe999"
                  : paper)
            }
            apply={(fill) => set({ fill })}
          />
        )}
        {group && id !== "cover" && num("Padding", "spacing", 48, 0, 160)}
        {id === "gallery" &&
          (
            <label>
              Gallery layout
              <select
                value={
                  look.columns === 0
                    ? ""
                    : (look.columns ??
                      (data.theme === "editorial" || data.theme === "bollywood"
                        ? Math.min(data.photos.length, 3)
                        : ""))
                }
                onChange={(event) =>
                  set({
                    columns:
                      Number(event.target.value) ||
                      (data.theme === "editorial" || data.theme === "bollywood" ? 0 : undefined),
                  })
                }
              >
                <option value="">Swipeable album</option>
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    Grid · {n} {n === 1 ? "column" : "columns"}
                  </option>
                ))}
              </select>
            </label>
          )}
        {!group && (
          <label className={css.slider}>
            Opacity
            <input
              aria-label="Opacity"
              type="range"
              min={0}
              max={100}
              value={look.opacity ?? 100}
              onChange={(e) => set({ opacity: e.target.valueAsNumber })}
            />
            <span>{look.opacity ?? 100}%</span>
          </label>
        )}
        {(image || extra?.kind === "rectangle" || id === "gallery") &&
          num("Radius %", "radius", 0, 0, 50)}
        {(image || extra?.kind === "rectangle" || extra?.kind === "ellipse") &&
          num("Ratio", "ratio", id === "portrait" ? 0.8 : 1, 0.2, 5, 0.05)}
        {image && num("Focus %", "focus", 50, 0, 100)}
      </Block>
    </div>
  );
}
