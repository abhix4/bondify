"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Smartphone,
  Monitor,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { type Invitation, themes } from "@/lib/weddings/model";
import { designs } from "@/lib/weddings/designs";
import { isWatercolour } from "@/lib/weddings/collection";
import { createLink, withDetails } from "@/lib/weddings/try-on";
import { usePersonal, Personalise } from "./personalise";
import InvitationPage from "./invitation";
import css from "./studio.module.css";
import fit from "./fitting.module.css";

export function PhoneInvitation({ data }: { data: Invitation }) {
  const { details } = usePersonal();
  const sample = useMemo(() => withDetails(data, details), [data, details]);
  return (
    <main>
      <InvitationPage data={sample} open={false} />
    </main>
  );
}
export default function PreviewFrame({
  data,
  compact = false,
}: {
  data: Invitation;
  compact?: boolean;
}) {
  const [phone, setPhone] = useState(compact);
  const [take, setTake] = useState(0);
  const key = data.theme;
  const fitting = usePersonal();
  const sample = useMemo(() => withDetails(data, fitting.details), [data, fitting.details]);
  const router = useRouter();
  const index = designs.indexOf(key);
  const route = (step: number) =>
    "/weddings/preview/" +
    designs[(index + step + designs.length) % designs.length] +
    (phone ? "?view=phone" : "");
  const prev = route(-1),
    next = route(1);
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.defaultPrevented ||
        event.repeat ||
        document.querySelector("dialog[open], [role=dialog], [aria-modal=true]")
      )
        return;
      if (
        (event.target as HTMLElement)?.closest(
          "input,select,textarea,[contenteditable],[role=slider],section,footer",
        )
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        router.push(event.key === "ArrowLeft" ? prev : next);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [prev, next, router]);
  function replay() {
    setTake((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  return (
    <main>
      <header className={css.previewBar + " " + fit.bar} data-watercolour={isWatercolour(key)}>
        <Link href="/weddings" aria-label="Designs">
          <ArrowLeft size={17} /> <span>Designs</span>
        </Link>
        <div className={`ui-tools ${fit.switcher}`}>
          <Link href={prev} aria-label="Previous design" prefetch={false}>
            <ChevronLeft size={18} />
          </Link>
          <span>{themes[key].name}</span>
          <Link href={next} aria-label="Next design" prefetch={false}>
            <ChevronRight size={18} />
          </Link>
        </div>
        <div className={`ui-tools ${css.devices}`} role="group" aria-label="Preview size">
          <button
            aria-label="Desktop preview"
            aria-pressed={!phone}
            onClick={() => {
              setPhone(false);
              replay();
            }}
          >
            <Monitor size={19} />
          </button>
          <button
            aria-label="Mobile preview"
            aria-pressed={phone}
            onClick={() => {
              setPhone(true);
              replay();
            }}
          >
            <Smartphone size={18} />
          </button>
        </div>
        <button
          className={fit.replay}
          onClick={replay}
          aria-label="Replay invitation"
          title="Replay invitation"
        >
          <RotateCcw size={17} />
        </button>
        <Personalise
          {...fitting}
          compact
          change={(value) => {
            fitting.change(value);
            replay();
          }}
        />
        <Link className={`app-button ${css.action}`} href={createLink(key, fitting.details)}>
          Use design <ArrowRight size={16} />
        </Link>
      </header>
      {phone ? (
        <div className={css.phone}>
          <iframe
            key={take}
            title={"Mobile preview · " + themes[key].name}
            src={
              "/weddings/preview/" + key + "?view=" + (fitting.details ? "personal" : "invitation")
            }
          />
        </div>
      ) : (
        <InvitationPage key={key + take} data={sample} open={false} />
      )}
    </main>
  );
}
