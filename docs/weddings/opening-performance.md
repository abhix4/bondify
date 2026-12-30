# Wedding invitation performance

## Results

One cold browser context per invitation, in sequence. Chrome 159.0.8154.58 ran headless on linux (11th Gen Intel(R) Core(TM) i5-1135G7 @ 2.40GHz). The production build was `hdzQyxjd8aOIdG24fb9td`, measured 2026-12-29T18:08:23.951Z.

The run used a 390 × 844 mobile viewport at 2× device pixel ratio, touch input and full animation. Chrome emulated 5 Mbps down, 1 Mbps up, 80 ms network latency and a 2× CPU slowdown. The local production server, desktop GPU and shared host can differ considerably from an in-app browser on a phone.

- 5 of 5 samples recorded LCP under 2.5 seconds. The candidate on a closed invitation is the opening screen.
- 5 of 5 samples recorded CLS under 0.1.
- 5 of 5 samples with reported interactions stayed under 200 ms for the longest recorded input. This is a lab proxy. Establish field INP separately from visits across actual devices.
- 5 of 5 scroll samples averaged at least 55 animation callbacks per second.
- No HTTP errors, console errors, page exceptions or horizontal overflow were observed.

| Invitation | LCP ms | CLS | Slowest tap ms | Opening fps | Scroll fps | p95 frame gap ms | Initial KiB | Total KiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Muhurtham | 2284 | 0.0000 | 64 | 60 | 60 | 16.7 | 1567 | 1615 |
| Rajwada | 1656 | 0.0001 | 48 | 60 | 60 | 16.7 | 907 | 1131 |
| Jaipur Nights | 1864 | 0.0001 | 56 | 60 | 60 | 16.7 | 1090 | 1314 |
| The Love Letter | 596 | 0.0016 | 80 | 59.5 | 60 | 16.7 | 839 | 839 |
| Shubh Vivah | 980 | 0.0054 | 56 | 60 | 60 | 16.7 | 988 | 988 |

## What to investigate

- Muhurtham requested the largest initial payload, 1567 KiB. Its early images included `mandap.webp` (242 KiB), `temple-sketch.webp` (3 KiB), `doors.webp` (70 KiB), `temple-mobile.webp` (211 KiB), `fronds.webp` (73 KiB), `kalash.webp` (284 KiB), `meera.webp` (105 KiB), `arjun.webp` (82 KiB). Consider smaller sources for narrow screens and lower priority for art hidden by opening panels.
- JavaScript transferred 285 KiB across routes, with 57 KiB of styles. Check the shared invitation bundle before assigning a slow paint to an individual design. Server-render the selected cover and defer gallery and response features where practical.
- The latest reported LCP was Muhurtham at 2284 ms. Chrome identified `/weddings/arrival/temple-mobile.webp`.
- The largest CLS was 0.0054 on Shubh Vivah. Examine the element labels and timestamps under `shifts` to isolate font swaps and late image sizing.
- Frame callbacks averaged 60 fps under emulation. Profile paint and script time on a physical phone before changing animation quality. Shared-host contention can also delay callbacks.

## Method and reproduction

The harness visits each preview with `?view=invitation` to remove the design toolbar. It waits for load, fonts and a 570 ms settle period, taps the opener where present, scrolls one viewport over 1.1 seconds, then taps the schedule, an event and RSVP. It sends no guest data.

LCP is the last Largest Contentful Paint candidate. CLS uses the highest five-second session window, splitting at gaps of one second and excluding shifts marked as recent input. Event Timing groups entries by interaction ID and reports the slowest duration over the visit. The observer threshold is 16 ms. A dash means no qualifying entry. Frame rates measure requestAnimationFrame cadence during the opening and a scripted scroll and cannot prove how many frames the compositor displayed. Initial transfer counts requests started before interaction. Total covers completed resources through the last interaction, with approximate transfer sizes from Navigation and Resource Timing. See [raw measurements](opening-performance.json) for shifts, images, request counts, task durations, error details and interaction IDs.

Run from the repository root using Node, Playwright and Chrome stable. Start the production server in another terminal after building.

```sh
npm run build
npm run start -- -p 3144
```

```sh
NODE_PATH=/path/to/node_modules node docs/weddings/performance.cjs --openings
```

Replace the module path with the directory containing Playwright. Set `WEDDING_ORIGIN` to use a different local port. Rerunning overwrites both reports. Pass `--summary` to rebuild only this page from the saved JSON.
