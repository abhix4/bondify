"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowUpRight, Check, Heart, MapPin } from "lucide-react";
import {
  envelopeTitle,
  formatTime,
  instant,
  sortedEvents,
  themes,
  type Invitation,
  type Section,
} from "@/lib/weddings/model";
import styles from "./invitation.module.css";

function colour(data: Invitation) {
  return { "--wine": data.ink, "--paper": themes[data.theme].paper } as CSSProperties;
}

function Ornament() {
  return (
    <span className={styles.ornament} aria-hidden="true">
      ✦
    </span>
  );
}

export function Cover({ data, mini = false }: { data: Invitation; mini?: boolean }) {
  const { first, second, cover, theme, font, ceremony, city, greeting } = data;
  const Name = mini ? "span" : "h1";
  return (
    <div className={styles.frame} style={colour(data)}>
      <div className={styles.cover} data-theme={theme} data-mini={mini}>
        <div className={styles.coverCopy}>
          {theme === "udaipur" && <Ornament />}
          {greeting && <p className={styles.letter}>{greeting}</p>}
          <Name className={styles.names} data-font={font}>
            {first || "Your name"} <i>&amp;</i> {second || "Partner’s name"}
          </Name>
          {ceremony.time && <p className={styles.date}>{formatTime(ceremony.time)}</p>}
          {city && <p className={styles.city}>{city}</p>}
        </div>
        {cover && <img className={styles.portrait} src={cover} alt={[first, second].join(" & ")} />}
        {theme === "udaipur" && (
          <img className={styles.palace} src="/weddings/udaipur.webp" alt="" />
        )}
      </div>
    </div>
  );
}

function Countdown({ time }: { time: string }) {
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
    <section className={styles.countdown} data-part="countdown">
      <h2>The countdown</h2>
      <div>
        {["Days", "Hours", "Minutes", "Seconds"].map((label, i) => (
          <span key={label}>
            <strong>{now ? String(units[i]).padStart(2, "0") : "–"}</strong>
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}

function RSVP({ slug }: { slug?: string }) {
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
          message: fields.get("message"),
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
    <section className={styles.rsvp} data-part="rsvp">
      <h2>RSVP</h2>
      {state === "sent" ? (
        <p role="status">
          <Check aria-hidden />
          Thank you, we received your reply.
        </p>
      ) : (
        <form onSubmit={submit}>
          <label>
            Your name
            <input required name="name" maxLength={100} autoComplete="name" />
          </label>
          <label hidden>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <fieldset>
            <legend>Will you be joining us?</legend>
            <label>
              <input type="radio" name="attendance" checked={yes} onChange={() => setYes(true)} />{" "}
              Yes, gladly
            </label>
            <label>
              <input type="radio" name="attendance" checked={!yes} onChange={() => setYes(false)} />{" "}
              Can’t make it
            </label>
          </fieldset>
          {yes && (
            <label>
              Guests, including you
              <input type="number" name="guests" min="1" max="20" defaultValue="1" required />
            </label>
          )}
          <label>
            A note for the couple (optional)
            <textarea rows={3} name="message" maxLength={500} />
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={!slug || state === "sending"}>
            {state === "sending" ? "Sending…" : "Send RSVP"}
          </button>
          {!slug && <small>Replies are disabled in preview.</small>}
        </form>
      )}
    </section>
  );
}

export default function InvitationPage({
  data,
  slug,
  open = true,
}: {
  data: Invitation;
  slug?: string;
  open?: boolean;
}) {
  const [closed, setClosed] = useState(!open);
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(
      () => {
        setClosed(false);
        requestAnimationFrame(() => target.current?.focus({ preventScroll: true }));
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380,
    );
    return () => window.clearTimeout(timer);
  }, [opening]);
  const target = useRef<HTMLDivElement>(null);
  function section(id: Section) {
    switch (id) {
      case "countdown":
        return data.ceremony.time && <Countdown key={id} time={data.ceremony.time} />;
      case "events":
        return (
          <section key={id} data-part={id}>
            <Ornament />
            <h2>The celebrations</h2>
            {sortedEvents(data).map(({ name, venue, time, note }, index) => (
              <article key={index}>
                <h3>{name}</h3>
                {time && <strong>{formatTime(time, true)}</strong>}
                {venue && (
                  <>
                    <p>{venue}</p>
                    <a
                      href={
                        "https://www.google.com/maps/search/?api=1&query=" +
                        encodeURIComponent(venue)
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={15} aria-hidden /> Directions{" "}
                      <ArrowUpRight size={14} aria-hidden />
                    </a>
                  </>
                )}
                {note && (
                  <p>
                    <em>{note}</em>
                  </p>
                )}
              </article>
            ))}
          </section>
        );
      case "story":
      case "family":
        return (
          data[id].trim() && (
            <section key={id} data-part={id}>
              <Ornament />
              <h2>{id === "story" ? "Our story" : "Our families"}</h2>
              <p>{data[id]}</p>
            </section>
          )
        );
      case "gallery":
        return (
          data.photos.length > 0 && (
            <section key={id} data-part={id}>
              <Ornament />
              <h2>Our moments</h2>
              <div className={styles.photos}>
                {data.photos.map((src, i) => (
                  <img
                    src={src}
                    alt={"Wedding gallery photograph " + (i + 1)}
                    key={i}
                    loading="lazy"
                  />
                ))}
              </div>
            </section>
          )
        );
      case "rsvp":
        return <RSVP key={id} slug={slug} />;
    }
  }
  return (
    <div className={styles.invitation} style={colour(data)} data-theme={data.theme}>
      {closed && (
        <div className={styles.opening}>
          <button
            aria-label="Open invitation"
            data-opening={opening}
            onClick={() => setOpening(true)}
          >
            <span className={styles.envelope}>
              <span>{envelopeTitle(data)}</span>
              <img src="/invitation/envelope.svg" alt="" />
              <img src="/invitation/lotus-seal.svg" alt="" />
            </span>
            Open invitation
          </button>
        </div>
      )}
      {!closed && (
        <div className={!open ? styles.reveal : ""} ref={target} tabIndex={-1}>
          <Cover data={data} />
          {data.order.map(section)}
          <footer>
            <Heart size={22} strokeWidth={1.4} aria-hidden />
            {data.closing && <p>{data.closing}</p>}
          </footer>
        </div>
      )}
    </div>
  );
}
