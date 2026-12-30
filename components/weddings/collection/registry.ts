import type { Edition } from "@/lib/weddings/collection";
import type { ComponentType } from "react";
import type { Composition } from "./types";
import Rajwada from "./rajwada";
import rajwadaStyle from "./rajwada.module.css";
import Gulmohar from "./gulmohar";
import gulmoharStyle from "./gulmohar.module.css";
import Editorial from "./editorial";
import editorialStyle from "./editorial.module.css";
import Shubh from "./shubh";
import shubhStyle from "./shubh.module.css";
import Kerala from "./kerala";
import keralaStyle from "./kerala.module.css";
import Kolkata from "./kolkata";
import kolkataStyle from "./kolkata.module.css";
import Mehfil from "./mehfil";
import mehfilStyle from "./mehfil.module.css";
import Bollywood from "./bollywood";
import bollywoodStyle from "./bollywood.module.css";
import Letter from "./letter";
import letterStyle from "./letter.module.css";
import Haldi from "./haldi";
import haldiStyle from "./haldi.module.css";
import Himalayan from "./himalayan";
import himalayanStyle from "./himalayan.module.css";
import Mandap from "./mandap";
import mandapStyle from "./mandap.module.css";
import Lotus from "./lotus";
import lotusStyle from "./lotus.module.css";
import Storybook from "./storybook";
import storybookStyle from "./storybook.module.css";
import Saanjh from "./saanjh";
import saanjhStyle from "./saanjh.module.css";
export const book: Record<Edition, { Cover: ComponentType<Composition>; page: string }> = {
  rajwada: { Cover: Rajwada, page: rajwadaStyle.page },
  gulmohar: { Cover: Gulmohar, page: gulmoharStyle.page },
  editorial: { Cover: Editorial, page: editorialStyle.page },
  shubh: { Cover: Shubh, page: shubhStyle.page },
  kerala: { Cover: Kerala, page: keralaStyle.page },
  kolkata: { Cover: Kolkata, page: kolkataStyle.page },
  mehfil: { Cover: Mehfil, page: mehfilStyle.page },
  bollywood: { Cover: Bollywood, page: bollywoodStyle.page },
  letter: { Cover: Letter, page: letterStyle.page },
  haldi: { Cover: Haldi, page: haldiStyle.page },
  himalayan: { Cover: Himalayan, page: himalayanStyle.page },
  mandap: { Cover: Mandap, page: mandapStyle.page },
  lotus: { Cover: Lotus, page: lotusStyle.page },
  storybook: { Cover: Storybook, page: storybookStyle.page },
  saanjh: { Cover: Saanjh, page: saanjhStyle.page },
};
