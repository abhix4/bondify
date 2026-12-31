import type { Edition } from "@/lib/weddings/collection";
import type { Invitation } from "@/lib/weddings/model";
import type { ComponentType } from "react";
import type { Composition } from "./types";
import wash from "./watercolour.module.css";
import PalmGrove, { SectionArt as PalmGroveArt } from "./palmgrove";
import palmgroveStyle from "./palmgrove.module.css";
import Phulkari, { SectionArt as PhulkariArt } from "./phulkari";
import phulkariStyle from "./phulkari.module.css";
import Chandni, { SectionArt as ChandniArt } from "./chandni";
import chandniStyle from "./chandni.module.css";
import Rajwada, { SectionArt as RajwadaArt } from "./rajwada";
import rajwadaStyle from "./rajwada.module.css";
import Gulmohar, { SectionArt as GulmoharArt } from "./gulmohar";
import gulmoharStyle from "./gulmohar.module.css";
import Editorial, { SectionArt as EditorialArt } from "./editorial";
import editorialStyle from "./editorial.module.css";
import Shubh, { SectionArt as ShubhArt } from "./shubh";
import shubhStyle from "./shubh.module.css";
import Kerala, { SectionArt as KeralaArt } from "./kerala";
import keralaStyle from "./kerala.module.css";
import Kolkata, { SectionArt as KolkataArt } from "./kolkata";
import kolkataStyle from "./kolkata.module.css";
import Mehfil, { SectionArt as MehfilArt } from "./mehfil";
import mehfilStyle from "./mehfil.module.css";
import Bollywood, { SectionArt as BollywoodArt } from "./bollywood";
import bollywoodStyle from "./bollywood.module.css";
import Letter, { SectionArt as LetterArt } from "./letter";
import letterStyle from "./letter.module.css";
import Haldi, { SectionArt as HaldiArt } from "./haldi";
import haldiStyle from "./haldi.module.css";
import Himalayan, { SectionArt as HimalayanArt } from "./himalayan";
import himalayanStyle from "./himalayan.module.css";
import Mandap, { SectionArt as MandapArt } from "./mandap";
import mandapStyle from "./mandap.module.css";
import Lotus, { SectionArt as LotusArt } from "./lotus";
import lotusStyle from "./lotus.module.css";
import Storybook, { SectionArt as StorybookArt } from "./storybook";
import storybookStyle from "./storybook.module.css";
import Saanjh, { SectionArt as SaanjhArt } from "./saanjh";
import saanjhStyle from "./saanjh.module.css";
type Design = {
  Cover: ComponentType<Composition>;
  page: string;
  SectionArt: ComponentType<{ data: Invitation; part: string }>;
};

export const book: Record<Edition, Design> = {
  phulkari: {
    Cover: Phulkari,
    page: wash.page + " " + phulkariStyle.page,
    SectionArt: PhulkariArt,
  },
  chandni: { Cover: Chandni, page: wash.page + " " + chandniStyle.page, SectionArt: ChandniArt },
  palmgrove: {
    Cover: PalmGrove,
    page: wash.page + " " + palmgroveStyle.page,
    SectionArt: PalmGroveArt,
  },
  rajwada: { Cover: Rajwada, SectionArt: RajwadaArt, page: rajwadaStyle.page },
  gulmohar: { Cover: Gulmohar, SectionArt: GulmoharArt, page: gulmoharStyle.page },
  editorial: { Cover: Editorial, SectionArt: EditorialArt, page: editorialStyle.page },
  shubh: { Cover: Shubh, SectionArt: ShubhArt, page: shubhStyle.page },
  kerala: { Cover: Kerala, SectionArt: KeralaArt, page: keralaStyle.page },
  kolkata: { Cover: Kolkata, SectionArt: KolkataArt, page: kolkataStyle.page },
  mehfil: { Cover: Mehfil, SectionArt: MehfilArt, page: mehfilStyle.page },
  bollywood: { Cover: Bollywood, SectionArt: BollywoodArt, page: bollywoodStyle.page },
  letter: { Cover: Letter, SectionArt: LetterArt, page: letterStyle.page },
  haldi: { Cover: Haldi, SectionArt: HaldiArt, page: haldiStyle.page },
  himalayan: { Cover: Himalayan, SectionArt: HimalayanArt, page: himalayanStyle.page },
  mandap: { Cover: Mandap, SectionArt: MandapArt, page: mandapStyle.page },
  lotus: { Cover: Lotus, SectionArt: LotusArt, page: lotusStyle.page },
  storybook: { Cover: Storybook, SectionArt: StorybookArt, page: storybookStyle.page },
  saanjh: { Cover: Saanjh, SectionArt: SaanjhArt, page: saanjhStyle.page },
};
