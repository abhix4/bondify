"use client";
import { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

import { actions } from "@/lib/weddings/translations";
import type { Language } from "@/lib/weddings/details";
export function Soundtrack({ language = "en" }: { language?: Language }) {
  const words = actions[language];
  const track = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <audio
        ref={track}
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        src="/weddings/collection/dawn.mp3"
      />
      <button
        type="button"
        style={{ minWidth: 44, display: "grid", placeItems: "center" }}
        aria-label={playing ? words.pause : words.play}
        aria-pressed={playing}
        title={playing ? words.pause : words.play}
        onClick={async () => {
          const el = track.current;
          if (!el) return;
          if (!el.paused) {
            el.pause();
            return;
          }
          setFailed(false);
          el.volume = 0.62;
          try {
            await el.play();
          } catch {
            setFailed(true);
          }
        }}
      >
        {playing ? <Volume2 size={19} /> : <VolumeX size={19} />}
      </button>
      {failed && <small role="status">Audio unavailable</small>}
    </>
  );
}
