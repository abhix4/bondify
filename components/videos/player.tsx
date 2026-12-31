"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { posterTime, timeline, height, width } from "@/lib/videos/invitation";
import { drawFrame, type Scene } from "@/lib/videos/render";
import type { Music } from "@/lib/videos/export";
import { playPreview } from "@/lib/videos/preview";
import ImageStage, { type ShowFrame } from "./image-stage";
import css from "./maker.module.css";

function clock(time: number) {
  return Math.floor(time / 60) + ":" + String(Math.floor(time % 60)).padStart(2, "0");
}

export default function Player({
  scene,
  cue = 0,
  music,
  busy = false,
  demo = false,
  ready = true,
  autoPlay = false,
}: {
  scene: Scene;
  cue?: number;
  music?: Music;
  autoPlay?: boolean;
  busy?: boolean;
  demo?: boolean;
  ready?: boolean;
}) {
  const { duration } = useMemo(
    () => timeline(scene.details, scene.photos?.length ?? 0, scene.template),
    [scene],
  );
  const film = useRef<ShowFrame>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(cue);
  const [playing, setPlaying] = useState(autoPlay);
  const [failed, setFailed] = useState(false);
  const offset = useRef(cue);
  const draw = useCallback(
    (time: number) => {
      if (film.current) film.current(time);
      else if (canvas.current) drawFrame(canvas.current.getContext("2d")!, scene, time);
    },
    [scene],
  );

  useLayoutEffect(() => {
    setPlaying(autoPlay);
    setTime(cue);
    offset.current = cue;
  }, [scene, cue, autoPlay]);
  const pause = useCallback(() => {
    setPlaying(false);
    setTime(offset.current);
  }, []);
  useEffect(() => {
    if (busy && playing) pause();
  }, [busy, playing, pause]);

  useLayoutEffect(() => {
    if (!playing) draw(time === 0 && !autoPlay ? posterTime(scene.template) : time);
  }, [draw, time, scene, ready, playing, autoPlay]);

  useEffect(() => {
    if (!playing || busy) return;
    const element = canvas.current;
    if (element) {
      // Limit legacy previews to the displayed pixel size. Downloads still use 720 × 1280.
      const units = Math.min(
        width / 9,
        Math.ceil((element.clientWidth * window.devicePixelRatio) / 9),
      );
      if (units > 0 && element.width !== units * 9) {
        element.width = units * 9;
        element.height = units * 16;
      }
    }
    const track = audio.current!;
    if (music) {
      track.currentTime = offset.current % (track.duration || Infinity);
      track.volume = music.volume;
      track.play().catch((error) => {
        if (error.name !== "AbortError") setFailed(true);
      });
    }
    // Rendering runs on the display clock. React only refreshes the scrubber
    // a few times per second and receives the exact playhead when paused.
    let lastControl = -1;
    const stop = playPreview(
      { duration, from: offset.current, fps: scene.template.tradition ? 60 : 30 },
      (now) => {
        offset.current = now;
        draw(now);
        if (now - lastControl >= 0.2 || now === duration) {
          setTime(now);
          lastControl = now;
        }
        if (music && now > duration - 1) track.volume = music.volume * (duration - now);
        if (now === duration) setPlaying(false);
      },
    );
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      track.pause();
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [playing, busy, music, duration, draw, scene, pause]);

  const replay = time === duration;
  function toggle() {
    if (playing) return pause();
    offset.current = replay ? 0 : time;
    setFailed(false);
    setPlaying(true);
  }
  function restart() {
    offset.current = 0;
    setPlaying(false);
    setTime(0);
  }
  return (
    <>
      <audio ref={audio} loop preload="metadata" src={music?.src} />
      <button
        type="button"
        className={css.screen}
        onClick={toggle}
        aria-label={playing ? "Pause preview" : "Play preview"}
      >
        {scene.template.tradition ? (
          <div data-film="" style={{ aspectRatio: "9/16" }}>
            <ImageStage scene={scene} ref={film} />
          </div>
        ) : (
          <canvas width={width} height={height} ref={canvas} />
        )}
        {demo && <span>Sample</span>}
      </button>
      <div className={css.controls}>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause" : replay ? "Replay" : "Play"}
        >
          {playing ? (
            <Pause size={17} fill="currentColor" />
          ) : replay ? (
            <RotateCcw size={18} />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>
        <input
          type="range"
          aria-label="Preview position"
          aria-valuetext={clock(time)}
          min="0"
          max={duration}
          step="0.05"
          value={time}
          onChange={(event) => {
            offset.current = event.target.valueAsNumber;
            pause();
          }}
        />
        <span>
          {clock(time)} / {clock(duration)}
        </span>
        <button
          type="button"
          className={css.restart}
          onClick={restart}
          aria-label="Back to start"
          title="Back to start"
        >
          <RotateCcw size={18} />
        </button>
      </div>
      {music && failed && <p role="alert">Music couldn’t play. Try again or turn it off.</p>}
    </>
  );
}
