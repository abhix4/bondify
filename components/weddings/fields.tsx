import { useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, Check, Plus, Trash2, Upload, X } from "lucide-react";
import {
  design,
  fonts,
  inks,
  maxEvents,
  maxPhotos,
  sectionNames,
  sections,
  themes,
  themeList,
  type Celebration,
  type Invitation,
  type Section,
} from "@/lib/weddings/model";
import { readPhoto } from "@/lib/weddings/local";
import css from "./studio.module.css";

export const tabs = ["Details", "Events", "Photos", "Design"] as const;
export type Tab = (typeof tabs)[number];
type Props = { data: Invitation; change: (patch: Partial<Invitation>) => void };
type EventProps = { event: Celebration; patch: (event: Celebration) => void; main?: boolean };
function EventFields({ event, patch, main }: EventProps) {
  return (
    <>
      <label>
        Event name
        <input
          value={event.name}
          maxLength={80}
          placeholder="e.g. Mehendi"
          onChange={(e) => patch({ ...event, name: e.target.value })}
        />
      </label>
      <label>
        {main ? "Wedding date and time" : "Date and time"} (IST)
        <input
          type="datetime-local"
          value={event.time}
          onChange={(e) => patch({ ...event, time: e.target.value })}
        />
      </label>
      <label>
        Venue and address
        <textarea
          rows={2}
          value={event.venue}
          maxLength={240}
          placeholder="Add the full address for directions"
          onChange={(e) => patch({ ...event, venue: e.target.value })}
        />
      </label>
      <label>
        Event note
        <input
          value={event.note}
          maxLength={200}
          placeholder="Dress code or other details"
          onChange={(e) => patch({ ...event, note: e.target.value })}
        />
      </label>
    </>
  );
}
function Details({ data, change }: Props) {
  return (
    <>
      <h2>Make it yours</h2>
      {data.theme === "romance" && !data.cover && (
        <p>Add your portrait in Photos to complete the Modern Romance cover.</p>
      )}
      <label>
        First partner’s name
        <input
          maxLength={60}
          placeholder="Ananya"
          value={data.first}
          onChange={(e) => change({ first: e.target.value })}
        />
      </label>
      <label>
        Second partner’s name
        <input
          maxLength={60}
          placeholder="Aarav"
          value={data.second}
          onChange={(e) => change({ second: e.target.value })}
        />
      </label>
      <label>
        City
        <input
          maxLength={80}
          value={data.city}
          placeholder="Udaipur, Rajasthan"
          onChange={(e) => change({ city: e.target.value })}
        />
      </label>
      <label>
        Invitation wording
        <textarea
          maxLength={180}
          rows={3}
          value={data.greeting}
          onChange={(e) => change({ greeting: e.target.value })}
        />
      </label>
      <label>
        Our story
        <textarea
          rows={4}
          maxLength={2000}
          value={data.story}
          placeholder="How did you meet?"
          onChange={(e) => change({ story: e.target.value })}
        />
      </label>
      <label>
        Our families
        <textarea
          rows={3}
          maxLength={1000}
          value={data.family}
          placeholder="Introduce the people celebrating with you"
          onChange={(e) => change({ family: e.target.value })}
        />
      </label>
      <label>
        Closing message
        <textarea
          rows={2}
          maxLength={200}
          value={data.closing}
          onChange={(e) => change({ closing: e.target.value })}
        />
      </label>
    </>
  );
}
function Events({ data, change }: Props) {
  const { events } = data;
  return (
    <>
      <h2>Wedding ceremony</h2>
      <p>The ceremony sets the countdown. All events appear in date order.</p>
      <EventFields main event={data.ceremony} patch={(ceremony) => change({ ceremony })} />
      {events.map((event, index) => (
        <fieldset key={index} className={css.event}>
          <legend>Celebration {index + 1}</legend>
          <EventFields
            event={event}
            patch={(next) =>
              change({ events: events.map((item, i) => (i === index ? next : item)) })
            }
          />
          <button
            className={css.link}
            onClick={() => change({ events: events.filter((_, i) => i !== index) })}
          >
            <Trash2 size={15} />
            Remove event
          </button>
        </fieldset>
      ))}
      {events.length < maxEvents - 1 && (
        <button
          className={css.secondary}
          onClick={() =>
            change({ events: [...events, { name: "", time: "", venue: "", note: "" }] })
          }
        >
          <Plus size={16} /> Add an event
        </button>
      )}
    </>
  );
}
function Photos({
  data,
  change,
  setBusy,
  busy,
}: Props & { busy: boolean; setBusy: (busy: boolean) => void }) {
  const [error, setError] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>, cover: boolean) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    if (!cover && files.length + data.photos.length >= maxPhotos) {
      setError("The gallery holds up to six photos.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const photos = [];
      for (const file of files) photos.push(await readPhoto(file));
      change(cover ? { cover: photos[0] } : { photos: [...data.photos, ...photos] });
    } catch (error) {
      setError(
        error instanceof DOMException
          ? "Unable to open this photo. Try another file."
          : (error as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }
  const input = (cover: boolean) => (
    <label className={css.upload}>
      <Upload size={18} />
      {cover ? (data.cover ? "Replace photo" : "Add cover photo") : "Add gallery photos"}
      <input
        type="file"
        accept="image/jpeg,image/webp,image/png"
        multiple={!cover}
        onChange={(event) => upload(event, cover)}
      />
    </label>
  );
  const thumb = (src: string, index?: number) => (
    <div key={index} className={css.thumb}>
      <img src={src} alt={index === undefined ? "Cover" : "Photograph " + (index + 1)} />
      <button
        aria-label={index === undefined ? "Remove cover" : "Remove photograph " + (index + 1)}
        onClick={() =>
          change(
            index === undefined
              ? { cover: "" }
              : { photos: data.photos.filter((_, i) => i !== index) },
          )
        }
      >
        <X size={16} />
      </button>
    </div>
  );
  return (
    <fieldset className={css.stack} disabled={busy}>
      <h2>Cover photo</h2>
      <p>Choose a JPG, PNG or WebP up to 15 MB. Photos stay on this device until you publish.</p>
      {data.cover && thumb(data.cover)}
      {input(true)}
      <h2>
        Gallery · {data.photos.length}/{maxPhotos - 1}
      </h2>
      <div className={css.thumbs}>{data.photos.map(thumb)}</div>
      {data.photos.length < maxPhotos - 1 && input(false)}
      {busy && <p role="status">Preparing photos…</p>}
      {error && <p role="alert">{error}</p>}
    </fieldset>
  );
}

function Design({ data, change }: Props) {
  const { order } = data;
  function move(section: Section, by: number) {
    const copy = [...order];
    const i = copy.indexOf(section);
    copy.splice(i, 1);
    copy.splice(i + by, 0, section);
    change({ order: copy });
  }
  return (
    <>
      <h2>Choose a design</h2>
      <div className={css.swatches}>
        {themeList.map((theme) => (
          <button
            key={theme}
            aria-pressed={data.theme === theme}
            onClick={() => change(design(theme))}
          >
            <img src={"/weddings/" + theme + ".webp"} alt="" />
            {themes[theme].name}
          </button>
        ))}
      </div>
      <fieldset>
        <legend>Lettering colour</legend>
        <div className={css.inks}>
          {inks.map((ink, i) => (
            <button
              key={ink}
              aria-pressed={data.ink === ink}
              aria-label={["Teal", "Terracotta", "Rose", "Indigo", "Bronze", "Cocoa"][i]}
              style={{ background: ink }}
              onClick={() => change({ ink })}
            >
              {data.ink === ink && <Check size={18} />}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        Name style
        <select
          value={data.font}
          onChange={(e) => change({ font: e.target.value as Invitation["font"] })}
        >
          {Object.entries(fonts).map(([font, label]) => (
            <option key={font} value={font}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <h2>Page sections</h2>
      <p>Tick sections to include them. Empty sections stay hidden.</p>
      <div>
        {[...order, ...sections.filter((id) => !order.includes(id))].map((id) => {
          const visible = order.includes(id);
          return (
            <div key={id} className={css.sort}>
              <label>
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={() =>
                    change({ order: visible ? order.filter((key) => key !== id) : [...order, id] })
                  }
                />
                {sectionNames[id]}
              </label>
              {visible && (
                <>
                  <button
                    aria-label={"Move " + sectionNames[id] + " up"}
                    disabled={order[0] === id}
                    onClick={() => move(id, -1)}
                  >
                    <ArrowUp size={17} />
                  </button>
                  <button
                    aria-label={"Move " + sectionNames[id] + " down"}
                    disabled={order.at(-1) === id}
                    onClick={() => move(id, 1)}
                  >
                    <ArrowDown size={17} />
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function Fields({
  tab,
  ...props
}: Props & { tab: Tab; busy: boolean; setBusy: (busy: boolean) => void }) {
  if (tab === "Details") return <Details {...props} />;
  if (tab === "Photos") return <Photos {...props} />;
  if (tab === "Events") return <Events {...props} />;
  return <Design {...props} />;
}
