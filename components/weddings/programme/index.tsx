import type { CSSProperties } from "react";
import { instant, type Invitation, type Celebration, type Theme } from "@/lib/weddings/model";
import { isEdition, type Edition } from "@/lib/weddings/collection";
import { Heading } from "../artwork";
import { EventSketch, Lotus } from "../motifs";
import { Bells, Dial, Flame, Garland, Firework, Road } from "./ornaments";
import css from "./programme.module.css";

type Kind = Exclude<Theme, Edition>;

function clock(event: Celebration, language: Invitation["language"]) {
  const date = instant(event.time);
  if (!Number.isFinite(date.getTime())) return null;
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat((language || "en") + "-IN", {
      ...options,
      timeZone: "Asia/Kolkata",
    }).format(date);
  return (
    <time dateTime={event.time + ":00+05:30"} suppressHydrationWarning>
      <span>{format({ weekday: "short", day: "numeric", month: "short" })}</span>
      <span>{format({ hour: "numeric", minute: "2-digit" })}</span>
    </time>
  );
}

// This print follows the event the guest just opened. The accordion itself
// remains the accessible source of the name, local time and directions.
function Scene({
  theme,
  data,
  event,
  number,
  total,
}: {
  theme: Kind;
  data: Invitation;
  event: Celebration;
  number: number;
  total: number;
}) {
  const order = String(number).padStart(2, "0");
  const when = clock(event, data.language);
  const label = (
    <span className={css.caption} key={number}>
      <bdi>{event.name}</bdi>
      {when}
    </span>
  );
  switch (theme) {
    case "jaipur":
      return (
        <div className={css.skyline}>
          <Firework key={number} />
          {when}
        </div>
      );
    case "gulab":
      return <div className={css.rose}>{label}</div>;
    case "mayil":
      return (
        <div className={css.peacock}>
          <Dial time={event.time} />
          {when}
        </div>
      );
    case "muhurtham":
      return (
        <div className={css.chimes}>
          <Bells key={number} />
          {when}
        </div>
      );
    case "udaipur":
      return (
        <div className={css.island} data-evening={event.time.slice(11, 13) >= "17"}>
          <i />
          {when}
        </div>
      );
    case "filmy":
      return (
        <div className={css.marquee}>
          <div>
            <i>★ ★ ★</i>
            {label}
          </div>
        </div>
      );
    case "goa":
      return (
        <div className={css.luggage}>
          <i />
          <div>
            <strong>{order}</strong>
            {when}
          </div>
        </div>
      );
    case "sangeet":
      return (
        <div className={css.turntable}>
          <div className={css.record} key={number}>
            <span>
              <EventSketch name={event.name} />
            </span>
          </div>
          <i style={{ "--angle": ((number - 1) / total) * 18 + "deg" } as CSSProperties} />
          {when}
        </div>
      );
    case "baraat":
      return (
        <div className={css.ride}>
          <Road number={number} total={total} />
          {when}
        </div>
      );
    case "shikara":
      return (
        <div className={css.lake}>
          <div>{when}</div>
          <i />
          <i />
          <i />
        </div>
      );
    case "noor":
      return (
        <div className={css.negative}>
          <div key={number} style={{ "--crop": ((number * 31) % 100) + "%" } as CSSProperties}>
            <strong>{order}</strong>
            <span> / {String(total).padStart(2, "0")}</span>
          </div>
          {when}
        </div>
      );
    case "romance":
      return (
        <div className={css.posy}>
          <div />
          {label}
        </div>
      );
    case "pichwai":
      return (
        <div className={css.pond}>
          <Lotus />
          {when}
        </div>
      );
    case "pheras":
      return (
        <div className={css.ritual}>
          <Flame key={number} />
          {when}
        </div>
      );
    case "genda":
      return (
        <div className={css.festoons}>
          <Garland key={number} />
          {when}
        </div>
      );
  }
}

export function ProgrammeHeading({
  data,
  event,
  number,
  total,
}: {
  data: Invitation;
  event?: Celebration;
  number: number;
  total: number;
}) {
  const heading = <Heading data={data} id="events" />;
  if (isEdition(data.theme) || !event) return heading;
  const album = data.order.includes("gallery") && !data.looks?.gallery?.hidden && data.photos;
  const picture =
    (data.theme === "noor" || data.theme === "romance") &&
    ((album && album.length > 0 && album[(number - 1) % album.length]) ||
      (!data.looks?.portrait?.hidden && data.cover));
  return (
    <header
      className={css.playbill}
      style={
        picture ? ({ "--programme-photo": 'url("' + picture + '")' } as CSSProperties) : undefined
      }
    >
      {heading}
      <div aria-hidden className={css.scene}>
        <Scene theme={data.theme} data={data} event={event} number={number} total={total} />
      </div>
    </header>
  );
}
