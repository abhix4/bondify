import { useId, useState, type ChangeEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, X } from "lucide-react";
import {
  languages,
  maxMemories,
  removeGalleryPhoto,
  textLimits,
  type Language,
  type Memory,
} from "@/lib/weddings/details";
import { reorder } from "@/lib/weddings/layout";
import {
  themes,
  photoPaths,
  maxEvents,
  maxPhotos,
  type Celebration,
  type Invitation,
} from "@/lib/weddings/model";
import { readPhoto } from "@/lib/weddings/local";
import css from "./studio.module.css";
import styles from "./details.module.css";

export const tabs = ["Details", "Events", "Photos"] as const;
export type Tab = (typeof tabs)[number];
type Props = { data: Invitation; change: (patch: Partial<Invitation>) => void };
type EventProps = {
  event: Celebration;
  patch: (event: Celebration) => void;
  suggestions: string;
  main?: boolean;
};
function EventFields({ event, patch, main, suggestions }: EventProps) {
  return (
    <>
      <label>
        Event name
        <input
          list={suggestions}
          dir="auto"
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
          dir="auto"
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
          dir="auto"
          value={event.note}
          maxLength={200}
          placeholder="Dress code or other details"
          onChange={(e) => patch({ ...event, note: e.target.value })}
        />
      </label>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={styles.options}>
      <summary>{title}</summary>
      <div className={css.stack}>{children}</div>
    </details>
  );
}

function Memories({ data, change }: Props) {
  const entries = data.milestones ?? [];
  function patch(index: number, value: Partial<Memory>) {
    change({ milestones: entries.map((item, i) => (i === index ? { ...item, ...value } : item)) });
  }
  return (
    <Group title="Relationship milestones">
      <p>Put your memories in the order you want to tell them. A caption makes a memory visible.</p>
      {(!data.order.includes("story") || data.looks?.storyText?.hidden) && (
        <p>Show Our story and Story text in Layers to include these memories.</p>
      )}
      {entries.map(({ when, text, photo }, index) => (
        <fieldset key={index} className={css.event}>
          <legend>Memory {index + 1}</legend>
          <label>
            When
            <input
              dir="auto"
              maxLength={60}
              placeholder="Summer 2023"
              value={when}
              onChange={(e) => patch(index, { when: e.target.value })}
            />
          </label>
          <label>
            Caption
            <textarea
              dir="auto"
              maxLength={400}
              rows={3}
              value={text}
              onChange={(e) => patch(index, { text: e.target.value })}
            />
          </label>
          {data.photos.length > 0 && (
            <label>
              Gallery photo
              <select
                value={photo ?? ""}
                onChange={(e) =>
                  patch(index, {
                    photo: e.target.value === "" ? undefined : Number(e.target.value),
                  })
                }
              >
                <option value="">Text only</option>
                {data.photos.map((_, i) => (
                  <option value={i} key={i}>
                    Photo {i + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
          {photo !== undefined && data.photos[photo] && (
            <div className={css.thumb}>
              <img alt={"Selected gallery photo " + (photo + 1)} src={data.photos[photo]} />
            </div>
          )}
          <div className={styles.controls}>
            <button
              type="button"
              aria-label={"Remove memory " + (index + 1)}
              onClick={() => change({ milestones: entries.filter((_, i) => i !== index) })}
            >
              <Trash2 size={16} />
            </button>
            <button
              type="button"
              aria-label={"Move memory " + (index + 1) + " earlier"}
              disabled={index === 0}
              onClick={() => change({ milestones: reorder(entries, index, index - 1) })}
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              aria-label={"Move memory " + (index + 1) + " later"}
              disabled={index === entries.length - 1}
              onClick={() => change({ milestones: reorder(entries, index, index + 1) })}
            >
              <ArrowDown size={16} />
            </button>
          </div>
        </fieldset>
      ))}
      {entries.length < maxMemories && (
        <button
          type="button"
          className={`app-button is-secondary ${css.secondary}`}
          onClick={() => change({ milestones: [...entries, { when: "", text: "" }] })}
        >
          <Plus size={16} /> Add a memory
        </button>
      )}
      {!data.photos.length ? (
        <p>Add gallery photos in Photos to illustrate your memories.</p>
      ) : (
        !data.order.includes("gallery") && (
          <p>Show Gallery in Layers for guests to see memory photos.</p>
        )
      )}
    </Group>
  );
}

function Details({ data, change }: Props) {
  function field(key: keyof typeof textLimits, label: string, hint?: string, rows = 3) {
    const attrs = {
      dir: "auto",
      maxLength: textLimits[key],
      value: data[key] ?? "",
      placeholder: hint,
      onChange: (e: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) =>
        change({ [key]: e.target.value }),
    };
    return (
      <label>
        {label}
        {rows > 1 ? <textarea rows={rows} {...attrs} /> : <input {...attrs} />}
      </label>
    );
  }
  return (
    <>
      <h2>Make it yours</h2>
      {(data.theme === "romance" || data.theme === "noor") && !data.cover && (
        <p>Add your portrait in Photos to complete the {themes[data.theme].name} cover.</p>
      )}
      <label>
        First partner’s name
        <input
          dir="auto"
          maxLength={60}
          placeholder="Ananya"
          data-preview-layer="names"
          value={data.first}
          onChange={(e) => change({ first: e.target.value })}
        />
      </label>
      <label>
        Second partner’s name
        <input
          dir="auto"
          maxLength={60}
          placeholder="Aarav"
          data-preview-layer="names"
          value={data.second}
          onChange={(e) => change({ second: e.target.value })}
        />
      </label>
      <label>
        City
        <input
          dir="auto"
          maxLength={80}
          data-preview-layer="city"
          value={data.city}
          placeholder="Udaipur, Rajasthan"
          onChange={(e) => change({ city: e.target.value })}
        />
      </label>
      <label>
        Invitation language
        <select
          value={data.language ?? "en"}
          onChange={(e) => change({ language: e.target.value as Language })}
        >
          {Object.entries(languages).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <p>
        Write in any language. Choose Urdu for a right-to-left layout. Your wording stays as
        entered.
      </p>
      {data.theme === "shubh" && (
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={data.shubhHeading !== false}
            onChange={(e) => change({ shubhHeading: e.target.checked })}
          />
          Show <span lang="hi">शुभ विवाह</span>
        </label>
      )}
      <label>
        Invitation wording
        <textarea
          dir="auto"
          maxLength={180}
          rows={3}
          data-preview-layer="greeting"
          value={data.greeting}
          onChange={(e) => change({ greeting: e.target.value })}
        />
      </label>
      <Group title="Personal message & introductions">
        {field("message", "A note to your guests", "Write a personal invitation", 4)}
        {(["first", "second"] as const).map((person) => {
          const key = `${person}IntroPhoto` as const;
          const title = person === "first" ? "First partner’s" : "Second partner’s";
          return (
            <div key={person}>
              {field(`${person}Intro`, title + " introduction")}
              {data.photos.length > 0 && data.order.includes("gallery") && (
                <label>
                  {title} portrait
                  <select
                    value={data[key] ?? ""}
                    onChange={(e) =>
                      change({ [key]: e.target.value === "" ? undefined : Number(e.target.value) })
                    }
                  >
                    <option value="">No portrait</option>
                    {data.photos.map((_, i) => (
                      <option key={i} value={i}>
                        Gallery photo {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          );
        })}
        {!data.photos.length ? (
          <p>Add gallery photos in Photos to choose a portrait for each introduction.</p>
        ) : (
          !data.order.includes("gallery") && (
            <p>Show Gallery in Layers to use portraits in the introductions.</p>
          )
        )}
      </Group>
      <label>
        Our story
        <textarea
          dir="auto"
          rows={4}
          maxLength={2000}
          data-preview-layer="story"
          value={data.story}
          placeholder="How did you meet?"
          onChange={(e) => change({ story: e.target.value })}
        />
      </label>
      <Memories data={data} change={change} />
      <label>
        Our families
        <textarea
          dir="auto"
          rows={3}
          maxLength={1000}
          data-preview-layer="family"
          value={data.family}
          placeholder="Introduce the people celebrating with you"
          onChange={(e) => change({ family: e.target.value })}
        />
      </label>
      <Group title="Grandparents & elders">
        {field("grandparents", "Names and blessings", "Include a message from your elders")}
        {(!data.order.includes("family") || data.looks?.familyText?.hidden) && (
          <p>Show Our families and Family text in Layers to include these names.</p>
        )}
      </Group>
      <Group title="Travel, accommodation & contacts">
        <p>
          Everyone with your published link can read these details. Leave any field blank to omit
          it.
        </p>
        {field("travel", "Travel information", "Airports, trains or pickup arrangements", 4)}
        {field("stay", "Accommodation", "Where to stay and how to reserve a room", 4)}
        {field("contact", "Contacts", "Names, phone numbers or email addresses")}
      </Group>
      <Group title="RSVP settings">
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={data.order.includes("rsvp")}
            onChange={(e) =>
              change({
                order: e.target.checked
                  ? [...data.order, "rsvp"]
                  : data.order.filter((item) => item !== "rsvp"),
              })
            }
          />
          Collect RSVPs
        </label>
        {data.order.includes("rsvp") && (
          <>
            <label>
              Maximum people per reply
              <select
                value={data.rsvpLimit ?? 20}
                onChange={(e) => change({ rsvpLimit: Number(e.target.value) })}
              >
                {Array.from({ length: 20 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={!!data.rsvpEvents}
                onChange={(e) => change({ rsvpEvents: e.target.checked })}
              />
              Ask which events guests will attend
            </label>
            {data.rsvpEvents && !data.order.includes("events") && (
              <p>Show Celebrations in Layers for guests to choose events.</p>
            )}
            {field(
              "rsvpQuestion",
              "Optional question for guests",
              "Any dietary or travel preferences?",
              2,
            )}
          </>
        )}
      </Group>
      {field("hashtag", "Wedding hashtag", "#OurWedding", 1)}
      <label>
        Closing message
        <textarea
          dir="auto"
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
  const suggestions = useId();
  return (
    <>
      <h2>Wedding ceremony</h2>
      <p>
        The ceremony sets the countdown. Pick a name or type your own. Events appear in date order.
      </p>
      <datalist id={suggestions}>
        {[
          "Anand Karaj",
          "Baraat",
          "Civil ceremony",
          "Engagement",
          "Garba",
          "Gaye Holud",
          "Haldi",
          "Hast Melap",
          "Mehendi",
          "Muhurtham",
          "Nikah",
          "Pheras",
          "Reception",
          "Registry signing",
          "Roka",
          "Sangeet",
          "Saptapadi",
          "Walima",
          "Wedding ceremony",
          "Wedding Mass",
        ].map((name) => (
          <option value={name} key={name} />
        ))}
      </datalist>
      <EventFields
        main
        event={data.ceremony}
        suggestions={suggestions}
        patch={(ceremony) => change({ ceremony })}
      />
      {events.map((event, index) => (
        <fieldset key={index} className={css.event}>
          <legend>Celebration {index + 1}</legend>
          <EventFields
            event={event}
            suggestions={suggestions}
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
          className={`app-button is-secondary ${css.secondary}`}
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
    if (photoPaths(data).length + files.length - (cover && data.cover ? 1 : 0) > maxPhotos) {
      setError("Use up to seven photos across the invitation.");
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
    <label className={`app-button is-secondary ${css.upload}`}>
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
          change(index === undefined ? { cover: "" } : removeGalleryPhoto(data, index))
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

export default function Fields({
  tab,
  ...props
}: Props & { tab: Tab; busy: boolean; setBusy: (busy: boolean) => void }) {
  if (tab === "Details") return <Details {...props} />;
  if (tab === "Photos") return <Photos {...props} />;
  return <Events {...props} />;
}
