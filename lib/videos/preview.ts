type Playback = {
  duration: number;
  from?: number;
  fps: number;
};

// Count frame slots from the original start time. Resetting a timer after
// each paint turns a 24 fps target into 20 fps on a 60 Hz display.
export function playPreview({ duration, from = 0, fps }: Playback, show: (time: number) => void) {
  const start = performance.now();
  let request = 0;
  let last = -1;
  function tick(timestamp: number) {
    const elapsed = Math.max(0, timestamp - start) / 1000;
    const time = from + elapsed;
    if (time >= duration) {
      show(duration);
      return;
    }
    const slot = Math.round(elapsed * fps);
    if (slot !== last) {
      last = slot;
      show(time);
    }
    request = requestAnimationFrame(tick);
  }
  request = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(request);
}
