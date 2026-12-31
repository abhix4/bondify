"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ChevronDown, Check } from "lucide-react";
import { MotionConfig } from "motion/react";
import {
  formatTime,
  instant,
  isInteractive,
  isArrival,
  themes,
  type Invitation,
  type Section,
} from "@/lib/weddings/model";
import { collection, isEdition, isWatercolour } from "@/lib/weddings/collection";
import { attendanceNote } from "@/lib/weddings/details";
import { copy as labels } from "@/lib/weddings/translations";
import {
  Welcome,
  Guide,
  Grandparents,
  Hashtag,
  Attendance,
  Milestones,
  rsvpNoteLimit,
} from "./details";
import { EditionCover, scriptOf } from "./collection/cover";
import { book } from "./collection/registry";
import { Soundtrack } from "./collection/music";
import { FloatingMenu } from "./collection/watercolour";
import fonts from "./scripts.module.css";
import base from "./collection/base.module.css";
import { families } from "@/lib/weddings/layout";
import { layer, Extras, Heading } from "./artwork";
import { Monogram, Border, PartySize, ReplyMark, printFor } from "./correspondence";
import paper from "./correspondence.module.css";
import { Canopy } from "./engraving";
import { Arrival } from "./arrival";
import entrance from "./arrival.module.css";
import { ClassicCover } from "./classic";
import stationery from "./classic.module.css";
import suite from "./suite.module.css";
import { Opening } from "./opening";
import { Reveal } from "./reveal";
import { Album, Celebrate, Itinerary } from "./guest";
import { Flight, Fireflowers } from "./collection/skies";
import { DateActions } from "./keepsake";
import { Story } from "./story";
import styles from "./invitation.module.css";
import scenes from "./scenes.module.css";
import programme from "./programme/programme.module.css";
import replies from "./programme/reply.module.css";

function colour(data: Invitation) {
  const theme = themes[data.theme];
  return {
    "--wine": data.ink,
    "--paper": data.paper || theme.paper,
    "--names-font": '"Wedding Scripts", ' + families[data.font],
    "--heading-font": '"Wedding Scripts", ' + families[theme.heading],
    "--art": 'url("' + theme.art + '")',
    ...(isWatercolour(data.theme) && {
      "--portrait-art": 'url("' + theme.art.replace(".webp", "-mobile.webp") + '")',
    }),
  } as CSSProperties;
}

function Cover({
  data,
  editing = false,
  onAdvance,
}: {
  data: Invitation;
  onAdvance?: () => void;
  editing?: boolean;
}) {
  const { first, second, cover, theme, font, ceremony, city, greeting } = data;
  if (isEdition(theme) || isInteractive(theme))
    return (
      <EditionCover
        data={data}
        theme={theme}
        editing={editing}
        mini={false}
        onAdvance={onAdvance}
        style={colour(data)}
      />
    );
  const { art, opening } = themes[theme];
  if (theme !== "muhurtham" && theme !== "jaipur")
    return <ClassicCover data={data} editing={editing} style={colour(data)} />;
  return (
    <div className={styles.frame + " " + fonts.scripts} style={colour(data)}>
      <div
        {...layer(data, "cover")}
        className={styles.cover + " " + entrance.interior}
        data-theme={theme}
        data-mini="false"
        data-design={opening}
      >
        <Canopy night={theme === "jaipur"} />
        <div className={styles.coverCopy + " " + entrance.inscription}>
          {(greeting || editing) && (
            <p {...layer(data, "greeting")} className={styles.letter}>
              <span data-edit="greeting">{greeting || "Invitation wording"}</span>
            </p>
          )}
          <h1
            {...layer(data, "names")}
            className={styles.names}
            data-font={font}
            data-script={scriptOf(first + second)}
            data-long={[first, second].some((name) => name.length > 11)}
          >
            <span dir="auto" data-edit="first">
              {first || (editing ? "Ananya" : "Your name")}
            </span>{" "}
            <i>&amp;</i>{" "}
            <span dir="auto" data-edit="second">
              {second || (editing ? "Aarav" : "Partner’s name")}
            </span>
          </h1>
          {(ceremony.time || editing) && (
            <p {...layer(data, "date")} className={styles.date}>
              {formatTime(ceremony.time, false, data.language) || "Wedding date"}
            </p>
          )}
          {(city || editing) && (
            <p {...layer(data, "city")} data-edit="city" className={styles.city}>
              {city || "City"}
            </p>
          )}
        </div>

        {cover && (
          <img
            {...layer(data, "portrait")}
            className={styles.portrait}
            src={cover}
            alt={[first, second].join(" & ")}
          />
        )}
        <Extras data={data} parent="cover" />

        <div className={entrance.venue}>
          <img data-arrival-view="" src={art} alt="" fetchPriority="high" />
          {theme === "muhurtham" ? (
            <>
              <Flight garden />
              <div className={entrance.fronds} />
            </>
          ) : (
            <Fireflowers />
          )}
          {onAdvance && (
            <button
              type="button"
              className={entrance.cue}
              aria-label={labels(data.language).advance}
              onClick={onAdvance}
            >
              <ChevronDown size={22} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionArt({
  data,
  part,
}: {
  data: Invitation;
  part: Section | "footer" | "guide" | "welcome";
}) {
  const Art = isEdition(data.theme) && book[data.theme].SectionArt;
  return Art ? <Art data={data} part={part} /> : null;
}

function Countdown({ data, editing }: { data: Invitation; editing: boolean }) {
  const time = data.ceremony.time;
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = Math.floor((instant(time).getTime() - (now || 0)) / 1000);
  if (!Number.isFinite(left) || left <= 0) return null;
  const units = [
    Math.floor(left / 86400),
    Math.floor(left / 3600) % 24,
    Math.floor(left / 60) % 60,
    left % 60,
  ];
  return (
    <section {...layer(data, "countdown")} className={styles.countdown} data-part="countdown">
      <Border data={data} />
      <Heading data={data} id="countdown" />
      <Extras data={data} parent="countdown" />
      <SectionArt data={data} part="countdown" />
      <div data-clock="">
        {labels(data.language).units.map((label, i) => (
          <span key={label}>
            <strong key={units[i]}>{now ? String(units[i]).padStart(2, "0") : "–"}</strong>
            {label}
          </span>
        ))}
      </div>
      <DateActions data={data} editing={editing} />
    </section>
  );
}

function RSVP({ slug, data }: { slug?: string; data: Invitation }) {
  const t = labels(data.language);
  const [yes, setYes] = useState(true);
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [error, setError] = useState("");
  const requestId = useRef("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!slug || state !== "ready") return;
    setState("sending");
    setError("");
    const fields = new FormData(event.currentTarget);
    try {
      requestId.current ||= crypto.randomUUID();
      const response = await fetch("/api/weddings/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          requestId: requestId.current,
          name: fields.get("name"),
          attending: yes,
          guests: yes ? Number(fields.get("guests")) : 0,
          message: attendanceNote(fields),
          website: fields.get("website"),
        }),
      });
      if (!response.ok) {
        setError((await response.json()).error);
        setState("ready");
        return;
      }
      setState("sent");
    } catch {
      setState("ready");
      setError("We couldn’t confirm your response. Please try again.");
    }
  }
  return (
    <section {...layer(data, "rsvp")} className={styles.rsvp} data-part="rsvp">
      <div className={paper.reply} data-reply="">
        <Heading data={data} id="rsvp" />
        <ReplyMark data={data} />
      </div>
      <Extras data={data} parent="rsvp" />
      <SectionArt data={data} part="rsvp" />
      {state === "sent" ? (
        <p role="status">
          <Check aria-hidden />
          {t.sent}
        </p>
      ) : (
        <form onSubmit={submit} data-response={state}>
          <label>
            {t.name}
            <input dir="auto" required name="name" maxLength={100} autoComplete="name" />
          </label>
          <label hidden>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <fieldset>
            <legend>{t.attending}</legend>
            <label>
              <input type="radio" name="attendance" checked={yes} onChange={() => setYes(true)} />{" "}
              {t.yes}
            </label>
            <label>
              <input type="radio" name="attendance" checked={!yes} onChange={() => setYes(false)} />{" "}
              {t.no}
            </label>
          </fieldset>
          {yes && <PartySize data={data} />}
          {yes && <Attendance data={data} />}
          <label>
            {data.rsvpQuestion?.trim() || t.note}
            <textarea rows={3} dir="auto" name="message" maxLength={rsvpNoteLimit(data)} />
          </label>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={!slug || state === "sending"}>
            {state === "sending" ? t.sending : t.send}
          </button>
          {!slug && <small>{t.preview}</small>}
        </form>
      )}
    </section>
  );
}

export default function InvitationPage({
  data,
  slug,
  open = true,
  editing = false,
  proof,
}: {
  data: Invitation;
  proof?: "play" | "still";
  slug?: string;
  open?: boolean;
  editing?: boolean;
}) {
  const edition = isEdition(data.theme) ? data.theme : null;
  const watercolour = isWatercolour(data.theme);
  const hasOpening = !edition || collection[edition].gesture !== "scroll";
  const t = labels(data.language);
  const [closed, setClosed] = useState(!open && hasOpening && data.envelope !== false);
  const kind = themes[data.theme].opening;
  const arrival = isArrival(data.theme);
  const classic = !edition && !arrival && !isInteractive(data.theme);
  const RevealOpening = arrival ? Arrival : classic ? Opening : Reveal;
  const locked = closed;
  const live = !closed && !editing && proof !== "still";
  const target = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (proof !== "play" || !closed) return;
    const timer = window.setTimeout(
      () =>
        target.current?.parentElement
          ?.querySelector<HTMLButtonElement>("[data-kind] button")
          ?.click(),
      900,
    );
    return () => clearTimeout(timer);
  }, [proof, closed]);
  useEffect(() => {
    const page = target.current;
    if (proof || !page || !live) return;
    // Use the sticky nav as the viewport origin in both the preview dialog and the published page.
    const nav = page.querySelector("nav");
    const cover = page.querySelector<HTMLElement>('[data-layer="cover"]');
    const readers = Array.from(
      page.querySelectorAll<HTMLElement>(
        data.theme === "saanjh"
          ? 'nav, [data-part="story"], [data-part="rsvp"], footer'
          : data.theme === "haldi"
            ? "nav, footer"
            : "nav",
      ),
    );
    const parts = Array.from(page.querySelectorAll<HTMLElement>("section[data-part]"));
    const buttons = Array.from(nav?.querySelectorAll<HTMLButtonElement>("[data-jump]") ?? []);
    let frame = 0;
    function measure() {
      frame = 0;
      if (!page || !cover) return;
      const top = nav?.getBoundingClientRect().bottom || 0;
      const bounds = cover.getBoundingClientRect();
      // The floating menu overlaps these covers. Start parallax only as the art leaves the screen.
      const travelled = Math.max(0, (watercolour ? 0 : top) - bounds.top);
      const distance = page.getBoundingClientRect().bottom - bounds.top - window.innerHeight + top;
      const active = parts.filter((item) => item.getBoundingClientRect().top <= top + 94).pop()
        ?.dataset.part;
      // Finish all layout reads before invalidating styles. Keep changing properties
      // local to the cover and progress indicators, away from the entire page tree.
      const travel = String(Math.min(1, travelled / Math.max(1, bounds.height)));
      if (cover.style.getPropertyValue("--travel") !== travel)
        cover.style.setProperty("--travel", travel);
      const progress = String(Math.min(1, travelled / Math.max(1, distance)));
      for (const reader of readers) reader.style.setProperty("--read", progress);
      for (const button of buttons) {
        const current = String(button.dataset.jump === active);
        if (button.getAttribute("aria-current") !== current)
          button.setAttribute("aria-current", current);
      }
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
      cover?.style.removeProperty("--travel");
      for (const reader of readers) reader.style.removeProperty("--read");
    };
  }, [proof, live, data.theme, data.order, watercolour]);
  useEffect(() => {
    const page = target.current;
    if (proof || !live || !page || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target: element, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        element.setAttribute("data-seen", "true");
        observer.unobserve(element);
      }
    });
    page
      .querySelectorAll("section, footer, [data-milestones] li, [data-intro], [data-event]")
      .forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      page.querySelectorAll("[data-seen]").forEach((item) => item.removeAttribute("data-seen"));
    };
  }, [proof, live, data.theme, data.order]);

  function jump(id?: Section | "guide") {
    const section = target.current?.querySelector<HTMLElement>(
      id ? '[data-part="' + id + '"]' : "section[data-part],footer",
    );
    if (!section) return;
    const bar = target.current?.querySelector("nav")?.getBoundingClientRect().bottom;
    if (bar) section.style.scrollMarginTop = watercolour ? "var(--preview-bar, 0px)" : bar + "px";
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const links: (Section | "guide")[] = data.order.filter(
    (id) =>
      id === "events" ||
      id === "rsvp" ||
      (watercolour &&
        id === "family" &&
        (data.family.trim() || data.grandparents?.trim() || editing)) ||
      (id === "gallery" && data.photos.length) ||
      (id === "story" &&
        (data.story.trim() || data.milestones?.some((m) => m.text.trim()) || editing)),
  );
  const guide = data.stay?.trim() || data.travel?.trim() || data.contact?.trim();
  if (guide)
    links.splice(links.includes("rsvp") ? links.indexOf("rsvp") : links.length, 0, "guide");
  const guestGuide = (
    <Guide data={data}>
      <SectionArt data={data} part="guide" />
    </Guide>
  );
  function section(id: Section) {
    switch (id) {
      case "countdown":
        return data.ceremony.time && <Countdown key={id} data={data} editing={editing} />;
      case "events":
        return (
          <section key={id} {...layer(data, id)} data-part={id}>
            <Extras data={data} parent={id} />
            <SectionArt data={data} part={id} />
            <Itinerary data={data} editing={editing} />
          </section>
        );
      case "story":
      case "family": {
        const copy = (
          <p
            {...layer(data, id === "story" ? "storyText" : "familyText")}
            data-edit={id}
            dir="auto"
          >
            {data[id] ||
              (editing ? (id === "story" ? "Tell your story…" : "Introduce your families…") : "")}
          </p>
        );
        return (
          (data[id].trim() ||
            (id === "story"
              ? data.milestones?.some((m) => m.text.trim())
              : data.grandparents?.trim()) ||
            editing ||
            data.extras?.some((item) => item.parent === id && !item.look.hidden)) && (
            <section key={id} {...layer(data, id)} data-part={id}>
              <Extras data={data} parent={id} />
              <SectionArt data={data} part={id} />
              {id === "family" && <Border data={data} />}
              <Heading data={data} id={id} />
              {id === "story" ? (
                <Story data={data} editing={editing}>
                  {copy}
                </Story>
              ) : (
                (data[id].trim() || editing) && copy
              )}
              {id === "story" ? <Milestones data={data} /> : <Grandparents data={data} />}
            </section>
          )
        );
      }
      case "gallery":
        return (
          data.photos.length > 0 && (
            <section key={id} {...layer(data, id)} data-part={id}>
              <Extras data={data} parent={id} />
              <SectionArt data={data} part={id} />
              <Heading data={data} id={id} />
              <Album data={data} editing={editing} />
            </section>
          )
        );
      case "rsvp":
        return <RSVP key={id} data={data} slug={slug} />;
    }
  }
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={[
          styles.invitation,
          fonts.scripts,
          scenes.scene,
          suite.suite,
          paper.page,
          classic ? stationery.page : "",
          arrival ? entrance.journey : "",
          edition ? base.edition + " " + book[edition].page : programme.page + " " + replies.print,
        ].join(" ")}
        lang={data.language || "en"}
        dir={data.language === "ur" ? "rtl" : "ltr"}
        data-print={printFor[data.theme]}
        data-locked={locked}
        data-live={live}
        style={colour(data)}
        data-theme={data.theme}
        data-design={kind}
      >
        {locked && (
          <RevealOpening
            data={data}
            onFinish={() => {
              setClosed(false);
              if (!proof)
                requestAnimationFrame(() => target.current?.focus({ preventScroll: true }));
            }}
          />
        )}
        <div ref={target} tabIndex={-1} inert={locked} aria-hidden={locked}>
          {!proof &&
            (links.length > 0 || data.music) &&
            (watercolour ? (
              <FloatingMenu data={data} editing={editing} links={links} jump={jump} />
            ) : (
              <nav
                aria-label="Wedding details"
                className={styles.navigation + " " + suite.nav}
                inert={editing}
              >
                <Monogram small data={data} />
                {links.map((id) => (
                  <button key={id} data-jump={id} onClick={() => jump(id)}>
                    {t.nav[id]}
                  </button>
                ))}
                {data.music && <Soundtrack language={data.language} />}
              </nav>
            ))}
          <Cover
            data={data}
            editing={editing}
            onAdvance={
              !proof && (arrival || watercolour || isInteractive(data.theme)) && !editing
                ? () => jump()
                : undefined
            }
          />
          {!proof && (
            <>
              <Welcome data={data}>
                <SectionArt data={data} part="welcome" />
              </Welcome>
              {data.order.map((id) =>
                id === "rsvp" ? (
                  <Fragment key={id}>
                    {guestGuide}
                    {section(id)}
                  </Fragment>
                ) : (
                  section(id)
                ),
              )}
              {!data.order.includes("rsvp") && guestGuide}
              <footer {...layer(data, "footer")}>
                <Extras data={data} parent="footer" />
                <SectionArt data={data} part="footer" />
                <Monogram data={data} />
                {(data.closing || editing) && (
                  <p {...layer(data, "closing")} data-edit="closing" dir="auto">
                    {data.closing || "Closing message"}
                  </p>
                )}
                <Hashtag data={data} />
                {!editing && (
                  <Celebrate
                    language={data.language}
                    replay={
                      !hasOpening || data.envelope === false
                        ? undefined
                        : () => {
                            target.current?.scrollIntoView({ block: "start", behavior: "instant" });
                            setClosed(true);
                          }
                    }
                  />
                )}
              </footer>
            </>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
