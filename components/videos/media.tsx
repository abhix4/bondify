"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Music2, X } from "lucide-react";
import { maxPhotos } from "@/lib/videos/invitation";
import { soundtrack, type Music } from "@/lib/videos/export";

import css from "./maker.module.css";

// Keep the original compressed bytes for the image-based invitation player.
function readPhoto(file: File) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 15_000_000)
    throw new Error("Choose a JPG, PNG or WebP up to 15 MB.");
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export default function Media({
  photos,
  updatePhotos,
  reading,
  setReading,
  music,
  setMusic,
}: {
  photos: HTMLImageElement[];
  updatePhotos: (photos: HTMLImageElement[], index: number) => void;
  reading: boolean;
  setReading: (value: boolean) => void;
  music?: Music;
  setMusic: (value: Music | undefined) => void;
}) {
  const photo = useRef<HTMLInputElement>(null);
  const audio = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [custom, setCustom] = useState<{ url: string; name: string }>();
  useEffect(
    () => () => {
      if (custom) URL.revokeObjectURL(custom.url);
    },
    [custom],
  );

  async function addPhotos(files: File[]) {
    setError("");
    if (files.length + photos.length > maxPhotos) {
      setError("Choose up to " + maxPhotos + " photos in total.");
      return;
    }
    setReading(true);
    try {
      const added = await Promise.all(
        files.map(async (file) => {
          const image = new Image();
          image.src = await readPhoto(file);
          await image.decode();
          return image;
        }),
      );
      updatePhotos([...photos, ...added], photos.length);
    } catch {
      setError("Choose JPG, PNG or WebP images up to 15 MB each.");
    } finally {
      setReading(false);
    }
  }
  async function upload(file: File) {
    setError("");
    if (file.size > 20 * 1024 * 1024) {
      setError("Choose an audio file up to 20 MB.");
      return;
    }
    setReading(true);
    try {
      const audioContext = new OfflineAudioContext(1, 1, 44100);
      await audioContext.decodeAudioData(await file.arrayBuffer());
      const url = URL.createObjectURL(file);
      setCustom({ url, name: file.name });
      setMusic({ src: url, volume: music?.volume ?? 0.65 });
    } catch {
      setError("This audio could not be read. Try an MP3, WAV or M4A file.");
    } finally {
      setReading(false);
    }
  }
  return (
    <>
      <div className={css.row}>
        <h3>Photos</h3>
        <small>
          {photos.length} of {maxPhotos}
        </small>
      </div>
      <input
        type="file"
        multiple
        hidden
        ref={photo}
        accept="image/jpeg,image/webp,image/png"
        aria-label="Invitation photos"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) void addPhotos(files);
        }}
      />
      <div className={css.photos}>
        {photos.map((image, i) => (
          <div key={i}>
            <button
              type="button"
              aria-label={"Preview photo " + (i + 1)}
              onClick={() => updatePhotos(photos, i)}
            >
              <img src={image.src} alt="" />
            </button>
            <button
              type="button"
              aria-label={"Remove photo " + (i + 1)}
              disabled={reading}
              onClick={() =>
                updatePhotos(
                  photos.filter((_, index) => index !== i),
                  Math.max(0, i - 1),
                )
              }
            >
              <X size={15} />
            </button>
          </div>
        ))}
        {photos.length < maxPhotos && (
          <button type="button" disabled={reading} onClick={() => photo.current?.click()}>
            <ImagePlus size={18} />
            Add photos
          </button>
        )}
      </div>
      <div className={css.row}>
        <h3>Music</h3>
        <select
          aria-label="Background music"
          disabled={reading}
          value={music?.src ?? ""}
          onChange={(e) =>
            setMusic(
              e.target.value ? { src: e.target.value, volume: music?.volume ?? 0.65 } : undefined,
            )
          }
        >
          <option value="">No music</option>
          <option value={soundtrack}>Dawn</option>
          {custom && <option value={custom.url}>{custom.name}</option>}
        </select>
      </div>
      <input
        type="file"
        hidden
        ref={audio}
        accept="audio/*"
        aria-label="Music file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void upload(file);
        }}
      />
      <button
        className={css.upload}
        type="button"
        disabled={reading}
        onClick={() => audio.current?.click()}
      >
        <Music2 size={17} /> {custom ? "Replace music file" : "Upload your music"}
      </button>
      {music && (
        <label className={css.volume}>
          Volume
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(music.volume * 100)}
            onChange={(e) => setMusic({ ...music, volume: e.target.valueAsNumber / 100 })}
          />
          <span>{Math.round(music.volume * 100)}%</span>
        </label>
      )}
      {reading && <p role="status">Preparing media…</p>}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
