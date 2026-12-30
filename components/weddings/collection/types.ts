import type { ReactNode } from "react";
import type { Invitation } from "@/lib/weddings/model";
export type Composition = {
  data: Invitation;
  mini: boolean;
  editing: boolean;
  names: ReactNode;
  greeting: ReactNode;
  date: ReactNode;
  city: ReactNode;
  portrait: ReactNode;
  art: string;
};
