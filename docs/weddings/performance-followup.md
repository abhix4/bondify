# Wedding invitation performance

A separate cold run for samples outside the targets in the [full collection report](performance.md). The first measurements remain in that report. Times are from the same build. The raw timing entries split delay before and during the handler from the estimate of time until paint.

## Results

One cold browser context per invitation, in sequence. Chrome 159.0.8154.58 ran headless on linux (11th Gen Intel(R) Core(TM) i5-1135G7 @ 2.40GHz). The production build was `avW2JEjTg5iDXhFrhmIfq`, measured 2026-12-29T20:02:43.067Z.

The run used a 390 × 844 mobile viewport at 2× device pixel ratio, touch input and full animation. Chrome emulated 5 Mbps down, 1 Mbps up, 80 ms network latency and a 2× CPU slowdown. The local production server, desktop GPU and shared host can differ considerably from an in-app browser on a phone.

- 4 of 4 samples recorded LCP under 2.5 seconds. The candidate on a closed invitation is the opening screen.
- 4 of 4 samples recorded CLS under 0.1.
- 1 of 4 samples with reported interactions stayed under 200 ms for the longest recorded input. This is a lab proxy. Establish field INP separately from visits across actual devices.
- 4 of 4 scroll samples averaged at least 55 animation callbacks per second.
- No HTTP errors, console errors, page exceptions or horizontal overflow were observed.

| Invitation | LCP ms | CLS | Slowest tap ms | Opening fps | Scroll fps | p95 frame gap ms | Initial KiB | Total KiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Haldi & Marigold | 1244 | 0.0000 | 416 | — | 60 | 16.7 | 956 | 956 |
| Saanjh | 824 | 0.0000 | 208 | — | 59.1 | 16.8 | 827 | 827 |
| Muhurtham | 2200 | 0.0000 | 240 | 15.7 | 58.2 | 16.8 | 1613 | 1858 |
| Shaadi Express | 1496 | 0.0000 | 88 | 54.7 | 60 | 16.8 | 1297 | 1297 |

## What to investigate

- Muhurtham requested the largest initial payload, 1613 KiB. Its early images included `mandap.webp` (242 KiB), `temple-sketch.webp` (3 KiB), `doors.webp` (70 KiB), `temple-mobile.webp` (211 KiB), `fronds.webp` (73 KiB), `jasmine.svg` (1 KiB), `padma.svg` (1 KiB), `kalash.webp` (284 KiB), `kasavu.webp` (45 KiB), `rice.webp` (83 KiB). Consider smaller sources for narrow screens and lower priority for art hidden by opening panels.
- JavaScript transferred 320 KiB across routes, with 101 KiB of styles. Check the shared invitation bundle before assigning a slow paint to an individual design. Server-render the selected cover and defer gallery and response features where practical.
- The latest reported LCP was Muhurtham at 2200 ms. Chrome identified `/weddings/arrival/temple-mobile.webp`.
- The largest CLS was 0.0000 on Haldi & Marigold. Preserve reserved artwork dimensions when changing assets.
- The Haldi & Marigold session included an interaction above budget. Recorded durations were 416, 112, 32 ms. The longest main-thread task in that visit was 170 ms. Capture a trace on the first tap to separate input delay from paint cost before attributing the delay to any one task.
- The Saanjh session included an interaction above budget. Recorded durations were 208, 104, 48 ms. The longest main-thread task in that visit was 125 ms. Capture a trace on the first tap to separate input delay from paint cost before attributing the delay to any one task.
- The Muhurtham session included an interaction above budget. Recorded durations were 240, 240, 224, 88 ms. The longest main-thread task in that visit was 173 ms. Capture a trace on the first tap to separate input delay from paint cost before attributing the delay to any one task.
- Frame callbacks averaged 58.2–60 fps under emulation. Profile paint and script time on a physical phone before changing animation quality. Shared-host contention can also delay callbacks.

## Method and reproduction

The harness visits each preview with `?view=invitation` to remove the design toolbar. It waits for load, fonts and a 570 ms settle period, taps the opener where present, scrolls one viewport over 1.1 seconds, then taps the schedule, an event and RSVP. It sends no guest data.

LCP is the last Largest Contentful Paint candidate. CLS uses the highest five-second session window, splitting at gaps of one second and excluding shifts marked as recent input. Event Timing groups entries by interaction ID and reports the slowest duration over the visit. The observer threshold is 16 ms. A dash means no qualifying entry. Frame rates measure requestAnimationFrame cadence during the opening and a scripted scroll and cannot prove how many frames the compositor displayed. Initial transfer counts requests started before interaction. Total covers completed resources through the last interaction, with approximate transfer sizes from Navigation and Resource Timing. See [raw measurements](performance-followup.json) for shifts, images, request counts, task durations, error details and interaction IDs.

Run from the repository root using Node, Playwright and Chrome stable. Start the production server in another terminal after building.

```sh
npm run build
npm run start -- -p 3144
```

```sh
NODE_PATH=/path/to/node_modules node docs/weddings/performance.cjs --outliers
```

Replace the module path with the directory containing Playwright. Set `WEDDING_ORIGIN` to use a different local port. Rerunning overwrites both reports. Pass `--summary` to rebuild only this page from the saved JSON.
