"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import {
  changeLanguage,
  languages,
  hasVenues,
  venueStyles,
  type VenueStyle,
  maxEvents,
  newEvent,
  sampleDetails,
  applyProgramme,
  eventSuggestions,
  translate,
  type Details,
  type Language,
  type Template,
  type VideoEvent,
} from "@/lib/videos/invitation";
import css from "./maker.module.css";

export type Focus = "cover" | "family" | "closing" | number;

export default function DetailsForm({
  values,
  template,
  change,
}: {
  values: Details;
  template: Template;
  change: (details: Details, focus: Focus, keepDemo?: boolean) => void;
}) {
  const nextId = useRef(1);
  const { occasion, events, language } = values;
  const sample = sampleDetails(occasion, language, template);
  const programme = occasion === "Wedding" ? template.tradition : undefined;
  const canApply =
    programme &&
    events.length === 1 &&
    events[0].id === 0 &&
    events[0].event === translate("Wedding", language);
  const settings = template.tradition
    ? { auto: "Match event", original: "Cover illustration", destination: "Companion illustration" }
    : venueStyles;
  const wedding =
    occasion === "Wedding" || occasion === "Reception" || occasion === "Save the date";
  const first = wedding ? "Bride’s name" : "First name";
  const second = wedding ? "Groom’s name" : "Partner’s name";
  function field(
    key: "first" | "second" | "message" | "greeting" | "rsvp" | "firstFamily" | "secondFamily",
    label: string,
    placeholder: string,
    focus: Focus = "cover",
  ) {
    const required = key === "first" || key === "second";
    return (
      <label>
        {label}
        <input
          type="text"
          dir="auto"
          value={values[key]}
          onChange={(e) => change({ ...values, [key]: e.target.value }, focus)}
          required={required}
          pattern={required ? ".*\\S.*" : undefined}
          maxLength={required ? 40 : key === "greeting" ? 48 : 80}
          placeholder={placeholder}
        />
      </label>
    );
  }
  function update(index: number, patch: Partial<VideoEvent>) {
    change(
      { ...values, events: events.map((item, i) => (i === index ? { ...item, ...patch } : item)) },
      index,
    );
  }
  function move(index: number, step: number) {
    const sorted = [...events];
    const [item] = sorted.splice(index, 1);
    sorted.splice(index + step, 0, item);
    change({ ...values, events: sorted }, index + step);
  }
  function add(event: string) {
    if (events.length >= maxEvents) return;
    const id = nextId.current++;
    change({ ...values, events: [...events, newEvent(id, event)] }, events.length);
    requestAnimationFrame(() => document.getElementById("video-event-" + id)?.focus());
  }
  return (
    <>
      <div className={css.row}>
        <h2>{occasion}</h2>
        <select
          aria-label="Invitation language"
          value={language}
          onChange={(e) =>
            change(changeLanguage(values, e.target.value as Language), "cover", true)
          }
        >
          {Object.entries(languages).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className={css.pair} style={{ direction: values.reverse ? "rtl" : "ltr" }}>
        {field("first", first, sample.first)}
        {field("second", second, sample.second)}
      </div>
      <div className={css.order}>
        <span>Show first</span>
        {[false, true].map((reverse) => (
          <button
            key={String(reverse)}
            type="button"
            aria-pressed={values.reverse === reverse}
            onClick={() => change({ ...values, reverse }, "cover", true)}
          >
            {reverse
              ? values.second || (wedding ? "Groom" : "Partner")
              : values.first || (wedding ? "Bride" : "First name")}
          </button>
        ))}
      </div>
      {occasion === "Anniversary" && (
        <label>
          Years together
          <input
            type="number"
            min="1"
            max="120"
            required
            placeholder={sample.milestone}
            value={values.milestone}
            onChange={(e) => change({ ...values, milestone: e.target.value }, "cover")}
          />
        </label>
      )}
      <details className={css.extra}>
        <summary>Family details</summary>
        <div>
          {field(
            "firstFamily",
            (values.first || (wedding ? "Bride" : "First partner")) + "’s family",
            "Parents or family names",
            "family",
          )}
          {field(
            "secondFamily",
            (values.second || (wedding ? "Groom" : "Second partner")) + "’s family",
            "Parents or family names",
            "family",
          )}
        </div>
      </details>
      <div className={css.row}>
        <h3>Events</h3>
        <small>
          {events.length} of {maxEvents}
        </small>
      </div>
      {programme && (
        <div className={css.programme}>
          <strong>{programme.label}</strong>
          <p>{programme.note}</p>
          {canApply && (
            <>
              <p>{programme.programme.map((entry) => entry.event).join(" · ")}</p>
              <button
                type="button"
                onClick={() => {
                  const next = applyProgramme(programme, events[0], nextId.current);
                  nextId.current += next.length - 1;
                  change(
                    { ...values, events: next },
                    next.findIndex((item) => item.id === 0),
                  );
                }}
              >
                Use these event names
              </button>
            </>
          )}
        </div>
      )}
      {events.map((item, index) => (
        <div key={item.id} className={css.event}>
          {events.length > 1 && (
            <div className={css.row}>
              <strong>Event {index + 1}</strong>
              <button
                type="button"
                aria-label={"Move event " + (index + 1) + " up"}
                disabled={!index}
                onClick={() => move(index, -1)}
              >
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                aria-label={"Move event " + (index + 1) + " down"}
                disabled={index === events.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown size={16} />
              </button>
              <button
                type="button"
                aria-label={"Remove event " + (index + 1)}
                onClick={() =>
                  change(
                    { ...values, events: events.filter((e) => e.id !== item.id) },
                    Math.max(index - 1, 0),
                  )
                }
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
          <label>
            Event name
            <input
              id={"video-event-" + item.id}
              required
              pattern=".*\S.*"
              value={item.event}
              dir="auto"
              maxLength={40}
              onChange={(e) => update(index, { event: e.target.value })}
            />
          </label>
          <div className={css.pair}>
            <label>
              Date
              <input
                type="date"
                required
                min="1000-01-01"
                max="9999-12-31"
                value={item.date}
                onChange={(e) => update(index, { date: e.target.value })}
              />
            </label>
            <label>
              Time <small>Optional</small>
              <input
                type="time"
                value={item.time}
                onChange={(e) => update(index, { time: e.target.value })}
              />
            </label>
          </div>
          <label>
            Venue <small>Optional</small>
            <textarea
              rows={2}
              value={item.venue}
              dir="auto"
              placeholder={sample.events[0].venue}
              maxLength={85}
              onChange={(e) => update(index, { venue: e.target.value })}
            />
          </label>
          {hasVenues(template) && (
            <label>
              Event setting
              <select
                value={
                  item.setting && !(item.setting in settings)
                    ? "auto"
                    : !template.story && item.setting === "destination"
                      ? "vows"
                      : (item.setting ?? "auto")
                }
                onChange={(e) => update(index, { setting: e.target.value as VenueStyle })}
              >
                {Object.entries(settings)
                  .filter(([value]) => template.story || value !== "destination")
                  .map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
              </select>
            </label>
          )}
        </div>
      ))}
      {events.length < maxEvents && (
        <div className={css.suggestions}>
          {eventSuggestions(template, values)
            .filter((name) => !events.some((e) => e.event === name))
            .map((name) => (
              <button key={name} type="button" onClick={() => add(name)}>
                <Plus size={14} />
                {name}
              </button>
            ))}
          <button type="button" onClick={() => add("")}>
            <Plus size={14} />
            Custom event
          </button>
        </div>
      )}
      <details className={css.extra}>
        <summary>Invitation text &amp; RSVP</summary>
        <div>
          {field("greeting", "Opening line", sample.greeting)}
          {field("message", "Closing message", sample.message, "closing")}
          {field("rsvp", "RSVP or contact", "RSVP to Priya by 5 February", "closing")}
        </div>
      </details>
    </>
  );
}
