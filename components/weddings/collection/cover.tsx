import type { CSSProperties } from "react";
import {
  type Invitation,
  type InteractiveTheme,
  themes,
  isInteractive,
  formatTime,
} from "@/lib/weddings/model";
import type { Edition } from "@/lib/weddings/collection";
import { Extras, layer } from "../artwork";
import { Series } from "./series";
import { book } from "./registry";
import fonts from "../scripts.module.css";
import css from "./base.module.css";
export function scriptOf(s: string) {
  return /[\u0600-\u08ff]/.test(s) ? "arabic" : /[\u0900-\u0dff]/.test(s) ? "indic" : undefined;
}
export function EditionCover({
  data,
  theme,
  mini,
  editing,
  onAdvance,
  style,
}: {
  data: Invitation;
  theme: Edition | InteractiveTheme;
  mini: boolean;
  editing: boolean;
  onAdvance?: () => void;
  style: CSSProperties;
}) {
  const { first, second, ceremony, greeting, city, cover } = data;
  const { Cover, page } = isInteractive(theme) ? { Cover: Series, page: "" } : book[theme];
  const Name = mini ? "span" : "h1";
  const names = (
    <Name
      {...layer(data, "names")}
      data-long={Math.max(first.length, second.length) > 10}
      data-script={scriptOf(first + second)}
      data-font={data.font}
    >
      <span data-edit="first" dir="auto">
        {first || (editing ? "Ananya" : "Your name")}
      </span>{" "}
      <i>&amp;</i>{" "}
      <span data-edit="second" dir="auto">
        {second || (editing ? "Aarav" : "Partner’s name")}
      </span>
    </Name>
  );
  return (
    <div
      className={[css.frame, fonts.scripts, mini ? page : ""].join(" ")}
      data-theme={theme}
      lang={data.language || "en"}
      style={style}
    >
      <div {...layer(data, "cover")} data-mini={mini} data-theme={theme} data-editing={editing}>
        <Cover
          data={data}
          onAdvance={onAdvance}
          mini={mini}
          editing={editing}
          art={themes[theme].art}
          names={names}
          greeting={
            greeting || editing ? (
              <p {...layer(data, "greeting")} data-script={scriptOf(greeting)} dir="auto">
                <span data-edit="greeting">{greeting || "Invitation wording"}</span>
              </p>
            ) : null
          }
          date={
            ceremony.time || editing ? (
              <p suppressHydrationWarning {...layer(data, "date")} dir="auto">
                {formatTime(ceremony.time, false, data.language) || "Wedding date"}
              </p>
            ) : null
          }
          city={
            city || editing ? (
              <p {...layer(data, "city")} data-edit="city" data-script={scriptOf(city)} dir="auto">
                {city || "City"}
              </p>
            ) : null
          }
          portrait={
            cover && !data.looks?.portrait?.hidden ? (
              <img {...layer(data, "portrait")} src={cover} alt={first + " & " + second} />
            ) : null
          }
        />
        <Extras data={data} parent="cover" />
      </div>
    </div>
  );
}
