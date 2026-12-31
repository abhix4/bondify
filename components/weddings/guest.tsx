"use client";

import { EventSketch as Engraving } from "./engraving";
import { EventSketch as Drawing } from "./motifs";
import { ProgrammeHeading } from "./programme";
import { copy, actions } from "@/lib/weddings/translations";
import { useId, useRef, useState, type CSSProperties } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react";
import { ArrowLeft, ArrowRight, CalendarPlus, Heart, MapPin, Maximize2, X } from "lucide-react";
import {
  calendarFile,
  formatTime,
  instant,
  sortedEvents,
  type Celebration,
  type Invitation,
  type Theme,
} from "@/lib/weddings/model";
import css from "./guest.module.css";
import album from "./album.module.css";

const spring = { type: "spring", stiffness: 310, damping: 30 } as const;

type Programme = "court" | "drawing" | "thread" | "garland" | "ticket" | "folio" | "watercolour";
type Gallery = "arches" | "prints" | "film" | "landscape" | "studio" | "garden";

// The cover determines the paper and the way photographs are mounted independently.
const treatments = {
  phulkari: ["watercolour", "arches"],
  chandni: ["watercolour", "landscape"],
  palmgrove: ["watercolour", "garden"],
  rajwada: ["court", "arches"],
  gulmohar: ["garland", "prints"],
  editorial: ["folio", "studio"],
  shubh: ["thread", "arches"],
  kerala: ["thread", "landscape"],
  kolkata: ["thread", "prints"],
  mehfil: ["court", "arches"],
  bollywood: ["ticket", "film"],
  letter: ["drawing", "prints"],
  haldi: ["garland", "garden"],
  himalayan: ["ticket", "landscape"],
  mandap: ["folio", "studio"],
  lotus: ["court", "garden"],
  storybook: ["drawing", "prints"],
  saanjh: ["folio", "landscape"],
  gulab: ["court", "arches"],
  shikara: ["ticket", "landscape"],
  filmy: ["ticket", "film"],
  noor: ["folio", "studio"],
  mayil: ["court", "arches"],
  goa: ["ticket", "landscape"],
  sangeet: ["drawing", "prints"],
  muhurtham: ["thread", "arches"],
  jaipur: ["court", "landscape"],
  baraat: ["drawing", "prints"],
  pichwai: ["court", "garden"],
  pheras: ["thread", "prints"],
  udaipur: ["court", "landscape"],
  genda: ["garland", "garden"],
  romance: ["garland", "prints"],
} as const satisfies Record<Theme, readonly [Programme, Gallery]>;

function miniature(name: string) {
  if (/meh[e]?ndi|haldi|pithi|flower|turmeric|henna|হলুদ/i.test(name)) return "henna";
  if (/sangeet|music|baraat|dance|garba|concert|qawwali|party|cocktail/i.test(name)) return "dhol";
  if (
    /supper|dinner|lunch|reception|walima|feast|brunch|breakfast|sadya|বৌভাত|kahwa|wazwan/i.test(
      name,
    )
  )
    return "feast";
  return "pavilion";
}

function Illustration({
  event,
  data,
  ordinal,
}: {
  event: Celebration;
  data: Invitation;
  ordinal: number;
}) {
  const number = String(ordinal).padStart(2, "0");
  switch (treatments[data.theme][0]) {
    case "watercolour": {
      const scene =
        data.theme === "palmgrove" && /sundowner/i.test(event.name)
          ? "sunset"
          : data.theme === "palmgrove" && /brunch/i.test(event.name)
            ? "brunch"
            : /jaggo/i.test(event.name)
              ? "dhol"
              : /boat|cruise|sail/i.test(event.name)
                ? "lake"
                : /beach|sundowner/i.test(event.name)
                  ? "sea"
                  : miniature(event.name);
      return (
        <i aria-hidden data-scene={scene}>
          <img src="/weddings/collection/moments.webp" loading="lazy" alt="" />
        </i>
      );
    }
    case "drawing":
      return (
        <i aria-hidden className={css.drawing}>
          <Drawing name={/lunch|sundowner/i.test(event.name) ? "chai" : event.name} />
        </i>
      );
    case "thread":
      return (
        <i aria-hidden className={css.thread}>
          <Engraving name={/janavasam/i.test(event.name) ? "baraat" : event.name} />
        </i>
      );
    case "garland":
      return <i aria-hidden className={css.spray} />;
    case "court":
      return (
        <i aria-hidden className={css.window}>
          <img
            loading="lazy"
            alt=""
            src={"/weddings/occasions/" + miniature(event.name) + ".svg"}
          />
        </i>
      );
    case "ticket": {
      if (data.theme === "bollywood")
        return <span aria-hidden data-chapter={"Chapter " + number} />;
      const date = instant(event.time);
      if (Number.isFinite(date.getTime())) {
        const options = { timeZone: "Asia/Kolkata" };
        const locale = (data.language || "en") + "-IN";
        return (
          <i aria-hidden className={css.stub}>
            <strong suppressHydrationWarning>
              {date.toLocaleDateString(locale, { ...options, day: "2-digit" })}
            </strong>
            <small suppressHydrationWarning>
              {date.toLocaleDateString(locale, { ...options, month: "short" })}
            </small>
          </i>
        );
      }
    }
  }
  return (
    <i aria-hidden className={css.number}>
      {number}
    </i>
  );
}

function Occasion({
  event,
  data,
  index,
  ordinal,
  editing,
  current,
  onOpen,
}: {
  event: Celebration;
  data: Invitation;
  index: number;
  ordinal: number;
  editing: boolean;
  current: boolean;
  onOpen: () => void;
}) {
  const [expanded, setExpanded] = useState(
    index === 0 || treatments[data.theme][0] === "watercolour",
  );
  const open = editing || expanded;
  const { name, time, venue, note } = event;
  const id = useId();
  const reduced = useReducedMotion();
  return (
    <article
      className={css.event}
      data-event={ordinal}
      data-open={open}
      data-current={current && open}
    >
      <button
        type="button"
        disabled={editing}
        aria-controls={id}
        aria-expanded={open}
        onClick={() => {
          if (!open) onOpen();
          setExpanded(!open);
        }}
      >
        <Illustration data={data} event={event} ordinal={ordinal} />
        <span>
          <b dir="auto">
            {data.theme === "bollywood" && <em className="sr-only">Chapter {ordinal}. </em>}
            {name || "Celebration"}
          </b>
          {time && <time suppressHydrationWarning>{formatTime(time, true, data.language)}</time>}
        </span>
        <i aria-hidden className={css.toggle} />
      </button>
      <motion.div
        id={id}
        className={css.details}
        inert={!open}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={reduced || editing ? { duration: 0 } : spring}
      >
        {venue && <p dir="auto">{venue}</p>}
        {note && (
          <p dir="auto" className={css.note}>
            {note}
          </p>
        )}
        <div className={css.tickets}>
          {venue && (
            <a
              target="_blank"
              rel="noreferrer"
              href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue)}
            >
              <MapPin size={15} /> {copy(data.language).directions}
            </a>
          )}
          {time && (
            <a
              download="celebration.ics"
              href="#calendar"
              onClick={(e) => {
                e.currentTarget.href =
                  "data:text/calendar;charset=utf-8," +
                  encodeURIComponent(calendarFile(event, new Date(), crypto.randomUUID()));
              }}
            >
              <CalendarPlus size={15} /> {copy(data.language).saveEvent}
            </a>
          )}
        </div>
      </motion.div>
    </article>
  );
}

export function Itinerary({ data, editing }: { data: Invitation; editing: boolean }) {
  const [day, setDay] = useState("");
  const [focus, setFocus] = useState(0);
  const events = sortedEvents(data);
  const reduced = useReducedMotion();
  const days = [...new Set(events.map((item) => item.time.slice(0, 10)).filter(Boolean))];
  const selected = !editing && days.includes(day) ? day : "";
  const visible = events.filter((item) => item.time.startsWith(selected));
  const featured = visible[focus] ?? visible[0];
  const group = useId();
  return (
    <>
      <ProgrammeHeading
        data={data}
        event={featured}
        number={events.indexOf(featured) + 1}
        total={events.length}
      />
      <div className={css.itinerary} data-programme={treatments[data.theme][0]}>
        {days.length > 1 && (
          <div className={css.days} role="group" aria-label={copy(data.language).nav.events}>
            {["", ...days].map((date) => (
              <button
                type="button"
                key={date}
                disabled={editing}
                aria-pressed={selected === date}
                onClick={() => {
                  if (date === selected) return;
                  setDay(date);
                  setFocus(0);
                }}
              >
                {selected === date && (
                  <motion.span layoutId={group} transition={reduced ? { duration: 0 } : spring} />
                )}
                {date ? (
                  <bdi suppressHydrationWarning>
                    {formatTime(date + "T12:00", false, data.language).replace(
                      /[, ]*\p{Number}{4}.*$/u,
                      "",
                    )}
                  </bdi>
                ) : (
                  copy(data.language).allDays
                )}
              </button>
            ))}
          </div>
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected}
            className={css.list}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduced ? 0 : 0.16 }}
          >
            {visible.map((event, index) => (
              <Occasion
                ordinal={events.indexOf(event) + 1}
                current={event === featured}
                onOpen={() => setFocus(index)}
                data={data}
                key={index}
                event={event}
                index={index}
                editing={editing}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

export function Album({ data, editing }: { data: Invitation; editing: boolean }) {
  const { photos, theme } = data;
  const words = actions[data.language || "en"];
  const title = copy(data.language).headings.gallery;
  const forward = data.language === "ur" ? -1 : 1;
  const finish = treatments[theme][1];
  const layout = data.looks?.gallery;
  const folio = theme === "editorial" && layout?.columns == null;
  const grid =
    layout?.columns ??
    (theme === "editorial" || theme === "bollywood" ? Math.min(photos.length, 3) : undefined);
  const triptych = photos.length === 3 && ["arches", "prints", "garden"].includes(finish);
  const [position, setPosition] = useState(0);
  const [direction, setDirection] = useState(1);
  const modal = useRef<HTMLDialogElement>(null);
  const dragging = useRef(false);
  const index = position % photos.length;
  const reduced = useReducedMotion();
  const multiple = photos.length > 1;
  const distance = useMotionValue(0);
  const tilt = useTransform(distance, [-110, 0, 110], [-9, 0, 9]);
  const memory =
    data.order.includes("story") && !data.looks?.storyText?.hidden
      ? data.milestones?.find((item) => item.photo === index && item.text.trim())
      : undefined;
  const label = memory?.text || words.photo + " " + (index + 1);

  function move(delta: number) {
    if (!delta) return;
    setDirection(Math.sign(delta) * forward);
    setPosition((index + photos.length + delta) % photos.length);
  }
  function show(i: number) {
    if (editing || dragging.current) return;
    setPosition(i);
    modal.current?.showModal();
  }
  const dragProps = {
    drag: multiple && !editing ? ("x" as const) : (false as const),
    dragConstraints: { left: 0, right: 0 },
    dragElastic: reduced ? 0 : 0.5,
    dragMomentum: false,
    onDragStart: () => {
      dragging.current = true;
    },
    onDragEnd: (_: unknown, info: PanInfo) => {
      if (Math.abs(info.offset.x) > 45 || Math.abs(info.velocity.x) > 320)
        move(info.offset.x < 0 ? forward : -forward);
      requestAnimationFrame(() => {
        dragging.current = false;
      });
    },
  };
  const controls = multiple && (
    <div className={album.controls}>
      <motion.button
        type="button"
        whileTap={reduced ? {} : { scale: 0.88 }}
        onClick={() => move(-1)}
        aria-label={words.previous}
        data-photo-action="previous"
      >
        <ArrowLeft size={22} strokeWidth={1.4} />
      </motion.button>
      <span aria-live="polite" aria-atomic="true" dir="ltr">
        {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
      </span>
      <motion.button
        type="button"
        whileTap={reduced ? {} : { scale: 0.88 }}
        onClick={() => move(1)}
        aria-label={words.next}
        data-photo-action="next"
      >
        <ArrowRight size={22} strokeWidth={1.4} />
      </motion.button>
    </div>
  );

  // Keep the focusable button mounted while only its photograph changes.
  const turn = finish === "prints" ? 7 : 0;
  return (
    <div
      className={css.album + " " + album.page}
      data-album={theme}
      data-finish={finish}
      data-custom={layout?.columns != null}
      data-count={photos.length}
      style={
        {
          "--corner": layout?.radius == null ? undefined : layout.radius + "%",
          "--columns": grid,
        } as CSSProperties
      }
      inert={editing}
      onKeyDown={(event) => {
        if (!multiple || (grid && !modal.current?.open)) return;
        const delta =
          event.key === "ArrowLeft" ? -forward : event.key === "ArrowRight" ? forward : 0;
        if (!delta) return;
        event.preventDefault();
        move(delta);
      }}
    >
      {grid ? (
        <div className={folio ? album.folio : css.grid + " " + album.sheet} data-columns={grid}>
          {photos.map((src, i) => (
            <button
              type="button"
              key={i}
              onClick={() => show(i)}
              data-enlarge={i + 1}
              aria-haspopup="dialog"
              aria-label={words.enlarge + " " + String(i + 1).padStart(2, "0")}
            >
              <img src={src} alt="" loading="lazy" />
              <small aria-hidden>{String(i + 1).padStart(2, "0")}</small>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className={album.spread} data-triptych={triptych}>
            <motion.button
              type="button"
              className={css.mount + " " + album.lead}
              {...dragProps}
              style={finish === "prints" ? { x: distance, rotate: tilt } : undefined}
              onClick={() => show(index)}
              data-enlarge={index + 1}
              aria-haspopup="dialog"
              aria-label={words.enlarge + " " + (index + 1)}
            >
              <span className={css.frame}>
                <AnimatePresence initial={false} custom={direction}>
                  <motion.img
                    key={index}
                    src={photos[index]}
                    draggable={false}
                    alt={label}
                    loading="lazy"
                    variants={{
                      leave: (dir: number) => ({
                        x: -dir * 45,
                        rotate: -dir * turn,
                        opacity: 0,
                      }),
                    }}
                    initial={
                      reduced
                        ? false
                        : { x: direction * 54, scale: 1.08, rotate: direction * turn, opacity: 0 }
                    }
                    animate={{ x: 0, scale: 1, rotate: 0, opacity: 1 }}
                    exit="leave"
                    transition={
                      reduced ? { duration: 0 } : { type: "spring", stiffness: 164, damping: 25 }
                    }
                  />
                </AnimatePresence>
              </span>
              <span className={css.expand + " " + album.expand}>
                <Maximize2 size={17} strokeWidth={1.7} />
              </span>
            </motion.button>
            {multiple && (
              <div className={album.companions} role="group" aria-label={title}>
                {/* The other prints move through fixed slots so focus survives a page turn. */}
                {photos.slice(1).map((_, slot) => {
                  const i = (index + slot + 1) % photos.length;
                  return (
                    <button
                      type="button"
                      key={slot}
                      aria-label={words.photo + " " + (i + 1)}
                      onClick={() => move(slot + 1)}
                    >
                      <img key={i} alt="" draggable={false} loading="lazy" src={photos[i]} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {controls}
        </>
      )}
      <dialog
        className={css.viewer + " " + album.viewer}
        ref={modal}
        aria-label={title}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <button type="button" aria-label={words.close} onClick={() => modal.current?.close()}>
          <X strokeWidth={1.5} />
        </button>
        <motion.img
          key={index}
          {...dragProps}
          loading="lazy"
          draggable={false}
          src={photos[index]}
          alt={label}
          initial={{ opacity: 0.45, x: direction * 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={reduced ? { duration: 0 } : spring}
        />
        {memory && (
          <p key={"caption-" + index} dir="auto">
            {memory.when && <span dir="auto">{memory.when}</span>}
            {memory.text}
          </p>
        )}
        {controls}
      </dialog>
    </div>
  );
}

export function Celebrate({
  replay,
  language,
}: {
  replay?: () => void;
  language: Invitation["language"];
}) {
  const words = actions[language || "en"];
  const [burst, setBurst] = useState(0);
  const reduced = useReducedMotion();
  return (
    <div className={css.celebrate}>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.89 }}
        onClick={() => setBurst((n) => n + 1)}
      >
        <Heart size={17} fill={burst ? "currentColor" : "none"} />{" "}
        {burst ? words.again : words.celebrate}
      </motion.button>
      {burst > 0 && !reduced && (
        <span key={burst} className={css.burst} aria-hidden>
          {Array.from({ length: 26 }, (_, i) => {
            const angle = i * 2.4;
            return (
              <i
                key={i}
                style={
                  {
                    "--x": Math.cos(angle) * Math.min(220, 96 + 13 * i) + "px",
                    "--y": -95 - Math.abs(Math.sin(angle)) * 145 + "px",
                    animationDelay: (i % 6) * 0.04 + "s",
                  } as CSSProperties
                }
              />
            );
          })}
        </span>
      )}
      {replay && (
        <button type="button" className={css.replay} onClick={replay}>
          {copy(language).replay}
        </button>
      )}
    </div>
  );
}
