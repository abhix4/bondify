import { themeList, type Theme } from "./model";
const priority: Theme[] = [
  "rajwada",
  "editorial",
  "haldi",
  "sangeet",
  "mehfil",
  "goa",
  "muhurtham",
  "gulmohar",
  "letter",
  "mayil",
  "saanjh",
  "mandap",
  "kolkata",
  "filmy",
  "shikara",
  "kerala",
  "jaipur",
  "noor",
];
export const designs = [...priority, ...themeList.filter((k) => !priority.includes(k))];
