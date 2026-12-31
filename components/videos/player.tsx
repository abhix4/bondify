"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { posterTime, timeline, height, width } from "@/lib/videos/invitation";
import { drawFrame, type Scene } from "@/lib/videos/render";
import type { Music } from "@/lib/videos/export";
import ImageStage from "./image-stage";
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
  const { duration } = timeline(scene.details, scene.photos?.length ?? 0, scene.template);
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(cue);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const offset = useRef(0);

  useEffect(() => {
    setPlaying(autoPlay);
    setTime(cue);
    offset.current = cue;
  }, [scene, cue, autoPlay]);
  useEffect(() => {
    if (busy) setPlaying(false);
  }, [busy]);
  useEffect(() => {
    if (scene.template.tradition) return;
    drawFrame(
      canvas.current!.getContext("2d")!,
      scene,
      time === 0 && !playing && !autoPlay ? posterTime(scene.template) : time,
    );
  }, [scene, time, ready, playing, autoPlay]);
  useEffect(() => {
    if (!playing) return;
    const track = audio.current!;
    if (music) {
      track.currentTime = offset.current % (track.duration || Infinity);
      track.volume = music.volume;
      track.play().catch((error) => {
        if (error.name !== "AbortError") setFailed(true);
      });
    }
    const start = performance.now() - offset.current * 1000;
    let frame = 0;
    let last = -1;
    function tick() {
      const now = Math.min(duration, (performance.now() - start) / 1000);
      if (now >= duration || Math.floor(now * 30) !== Math.floor(last * 30)) {
        offset.current = now;
        setTime(now);
        if (music && now > duration - 1) track.volume = music.volume * (duration - now);
        last = now;
      }
      if (now < duration) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    }
    tick();
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      track.pause();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [playing, music, duration]);

  const replay = time === duration;
  function toggle() {
    offset.current = replay ? 0 : time;
    setFailed(false);
    setPlaying(!playing);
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
            <ImageStage
              scene={scene}
              time={time === 0 && !playing && !autoPlay ? posterTime(scene.template) : time}
            />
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
            setPlaying(false);
            setTime(event.target.valueAsNumber);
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
