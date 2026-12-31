import { silentMovie } from "./silent";
import { timeline, height, width } from "./invitation";
import { drawFrame, prepareVenues, type Scene } from "./render";

export const soundtrack = "/weddings/collection/dawn.mp3";

export function recordingType(music: boolean) {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return;
  const types = music
    ? [
        "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
        "video/mp4;codecs=avc1.42E01F,opus",
        "video/mp4",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ]
    : ["video/mp4;codecs=avc1.42E01F", "video/mp4", "video/webm;codecs=vp8", "video/webm"];
  return types.find((type) => MediaRecorder.isTypeSupported(type));
}

export type Music = { src: string; volume: number };

// The stream contains just the canvas and an optional bundled or local audio track.
export async function recordInvitation(
  scene: Scene,
  music: Music | undefined,
  signal: AbortSignal,
  progress: (percent: number) => void,
) {
  if (scene.template.tradition) {
    const { exportImages } = await import("./image-export");
    return exportImages(scene, music, signal, progress);
  }
  const timing = timeline(scene.details, scene.photos?.length ?? 0, scene.template);
  const { duration } = timing;
  const mimeType = recordingType(!!music);
  if (!mimeType)
    throw new Error("Video export is unavailable here. Try a current version of Chrome or Safari.");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d", { alpha: false });
  if (!pen) throw new Error("This device couldn’t prepare the video.");
  const paint = (time: number) => drawFrame(pen, scene, time);
  prepareVenues(timing);
  if (!music && mimeType.startsWith("video/mp4")) {
    const movie = await silentMovie(canvas, paint, duration, signal, progress).catch(() => {
      // A browser may advertise AVC but have no available encoder.
      signal.throwIfAborted();
      progress(0);
    });
    if (movie) return movie;
  }
  // Pace the draws below. A second clock on the capture stream can skip freshly drawn frames.
  const stream = canvas.captureStream();
  let audio: AudioContext | undefined;
  let frame = 0;
  try {
    let track: AudioBufferSourceNode | undefined;
    if (music) {
      audio = new AudioContext();
      await audio.resume();
      const response = await fetch(music.src, { signal });
      if (!response.ok) throw new Error("Music is unavailable. Try again or turn off music.");
      const buffer = await audio.decodeAudioData(await response.arrayBuffer());
      track = audio.createBufferSource();
      track.buffer = buffer;
      track.loop = true;
      const volume = audio.createGain();
      const output = audio.createMediaStreamDestination();
      track.connect(volume).connect(output);
      stream.addTrack(output.stream.getAudioTracks()[0]);
      volume.gain.value = music.volume;
      volume.gain.setValueAtTime(music.volume, audio.currentTime + duration - 1);
      volume.gain.linearRampToValueAtTime(0, audio.currentTime + duration);
    }

    signal.throwIfAborted();

    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 });
    const parts: Blob[] = [];
    return await new Promise<Blob>((resolve, reject) => {
      const cancel = () => {
        if (recorder.state !== "inactive") recorder.stop();
        reject(new Error("Keep this tab open while creating your video. Please try again."));
      };
      const visibility = () => {
        // A background tab may suspend canvas frames while audio continues.
        if (document.hidden && recorder.state === "recording") cancel();
      };
      recorder.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      recorder.onerror = () =>
        reject(new Error("Recording stopped unexpectedly. Please try again."));
      recorder.onstop = () => {
        signal.removeEventListener("abort", cancel);
        document.removeEventListener("visibilitychange", visibility);
        if (parts.length) resolve(new Blob(parts, { type: mimeType.split(";")[0] }));
        else reject(new Error("No video was recorded. Please try again."));
      };
      recorder.start();
      signal.addEventListener("abort", cancel, { once: true });
      document.addEventListener("visibilitychange", visibility);
      track?.start();
      const start = performance.now();
      let last = -1;
      const tick = () => {
        const elapsed = (performance.now() - start) / 1000;
        if (recorder.state !== "recording") return;
        if (elapsed >= duration) {
          recorder.stop();
          return;
        }
        if (Math.floor(elapsed * 30) !== Math.floor(last * 30)) {
          paint(elapsed);
          const percent = Math.floor((100 * elapsed) / duration);
          if (percent !== Math.floor((100 * last) / duration)) progress(percent);
          last = elapsed;
        }
        frame = requestAnimationFrame(tick);
      };
      tick();
    });
  } finally {
    cancelAnimationFrame(frame);
    stream.getTracks().forEach((track) => track.stop());
    if (audio) void audio.close();
  }
}
