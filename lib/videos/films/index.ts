import { shaadiPop, scooterPost } from "./pop-up";
import { ceremonies } from "./ceremonies";
import { cards } from "./cards";
import { illustratedFilms } from "./illustrated";
import { courts } from "./courts";
import { travel } from "./travel";
import { water } from "./water";
import { festivals } from "./festivals";
import type { Film } from "./stage";

// A story ID selects a complete film. The shared stage supplies assets and editable fields.
export const films: Readonly<Record<string, Film>> = {
  "shaadi-pop": shaadiPop,
  "scooter-post": scooterPost,
  ...illustratedFilms,
  ...courts,
  ...water,
  ...travel,
  ...festivals,
  ...cards,
  ...ceremonies,
};
