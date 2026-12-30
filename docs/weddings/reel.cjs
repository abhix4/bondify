// Side-by-side comparisons from the local, silent Chrome walkthroughs.
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const folder = path.join(__dirname, "motion");
function compare(output, trios, seconds = 6) {
  const inputs = trios
    .flat()
    .flatMap((key) => ["-threads", "1", "-t", String(seconds), "-i", key + ".mp4"]);
  const cuts = trios.map((_, index) => {
    const a = index * 3;
    return (
      "[" +
      a +
      ":v][" +
      (a + 1) +
      ":v][" +
      (a + 2) +
      ":v]hstack=inputs=3:shortest=1,setpts=PTS-STARTPTS[clip" +
      index +
      "]"
    );
  });
  const reel =
    trios.map((_, index) => "[clip" + index + "]").join("") +
    "concat=n=" +
    trios.length +
    ":v=1:a=0[out]";
  const proc = spawnSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      ...inputs,
      "-filter_complex",
      [...cuts, reel].join(";"),
      "-map",
      "[out]",
      "-an",
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-threads",
      "2",
      "-crf",
      "21",
      "-preset",
      "veryfast",
      "-movflags",
      "+faststart",
      output + ".mp4",
    ],
    { cwd: folder, stdio: "inherit" },
  );
  if (proc.status !== 0) throw proc.error || new Error(output + " failed");
}
const gates = ["muhurtham", "rajwada", "jaipur"];
compare("gateways", [gates]);
compare("collection", [
  gates,
  ["sangeet", "letter", "shubh"],
  ["mehfil", "haldi", "editorial"],
  ["mandap", "bollywood", "himalayan"],
]);
// All 18 interactive openers, in six groups. Each shot runs at normal speed.
compare("openings", [
  gates,
  ["letter", "sangeet", "shubh"],
  ["mayil", "gulab", "pichwai"],
  ["filmy", "baraat", "goa"],
  ["noor", "romance", "shikara"],
  ["udaipur", "pheras", "genda"],
]);

// Leave enough time for the two cards to turn over and show the venue.
compare(
  "interactions",
  [
    ["editorial", "saanjh", "storybook"],
    ["letter", "noor", "bollywood"],
  ],
  10,
);
