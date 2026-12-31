import {
  AudioBufferSource,
  BufferTarget,
  Mp4OutputFormat,
  Output,
  VideoSample,
  VideoSampleSource,
  WebMOutputFormat,
  canEncodeAudio,
  canEncodeVideo,
} from "mediabunny";
import type { Music } from "./export";
import type { Scene } from "./render";
import { timeline } from "./invitation";
import { embeddedFilm } from "./image-film";

async function soundtrack(music: Music, duration: number, signal: AbortSignal) {
  const ctx = new OfflineAudioContext(2, 48000 * duration, 48000);
  const data = await fetch(music.src, { signal });
  if (!data.ok) throw new Error("Music unavailable.");
  const track = ctx.createBufferSource();
  track.buffer = await ctx.decodeAudioData(await data.arrayBuffer());
  track.loop = true;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(music.volume, 0);
  gain.gain.setValueAtTime(music.volume, duration - 1);
  gain.gain.linearRampToValueAtTime(0, duration);
  track.connect(gain).connect(ctx.destination);
  track.start();
  return ctx.startRendering();
}

export async function exportImages(
  scene: Scene,
  music: Music | undefined,
  signal: AbortSignal,
  progress: (n: number) => void,
) {
  if (typeof VideoFrame === "undefined" || typeof VideoEncoder === "undefined")
    throw new Error("Image export requires a current browser with WebCodecs.");
  const frame = await embeddedFilm(scene, signal);
  const { duration } = timeline(scene.details, scene.photos?.length ?? 0, scene.template);
  const fps = 24;
  const mp4 =
    (await canEncodeVideo("avc", { width: 720, height: 1280 })) &&
    (!music || (await canEncodeAudio("aac")));
  const target = new BufferTarget();
  const output = new Output({
    format: mp4 ? new Mp4OutputFormat() : new WebMOutputFormat(),
    target,
  });
  const video = new VideoSampleSource({ codec: mp4 ? "avc" : "vp9", bitrate: 3500000 });
  output.addVideoTrack(video, { frameRate: fps });
  const audio = music && new AudioBufferSource({ codec: mp4 ? "aac" : "opus", bitrate: 128000 });
  if (audio) output.addAudioTrack(audio);
  await output.start();
  try {
    if (audio && music) {
      await audio.add(await soundtrack(music, duration, signal));
      audio.close();
    }
    const image = new Image();
    let previous = "";
    for (let i = 0; i < fps * duration; i++) {
      signal.throwIfAborted();
      const markup = frame(i / fps);
      // Leave the decoded image in place for held poses.
      if (previous !== markup) {
        const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
        try {
          image.src = url;
          await image.decode();
          previous = markup;
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      const sample = new VideoSample(
        new VideoFrame(image, {
          timestamp: Math.round((i * 1e6) / fps),
          duration: Math.round(1e6 / fps),
        }),
      );
      try {
        await video.add(sample);
      } finally {
        sample.close();
      }
      if (i % 6 === 0) progress(Math.floor((100 * i) / (fps * duration)));
    }
    await output.finalize();
    return new Blob([target.buffer!], { type: mp4 ? "video/mp4" : "video/webm" });
  } catch (error) {
    await output.cancel();
    throw error;
  }
}
