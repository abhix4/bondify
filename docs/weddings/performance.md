# Wedding invitation performance

## Results

One cold browser context per invitation, in sequence. Chrome 159.0.8154.58 ran headless on linux (11th Gen Intel(R) Core(TM) i5-1135G7 @ 2.40GHz). The production build was `avW2JEjTg5iDXhFrhmIfq`, measured 2026-12-29T19:58:07.688Z.

The run used a 390 × 844 mobile viewport at 2× device pixel ratio, touch input and full animation. Chrome emulated 5 Mbps down, 1 Mbps up, 80 ms network latency and a 2× CPU slowdown. The local production server, desktop GPU and shared host can differ considerably from an in-app browser on a phone.

- 30 of 30 samples recorded LCP under 2.5 seconds. The candidate on a closed invitation is the opening screen.
- 30 of 30 samples recorded CLS under 0.1.
- 27 of 30 samples with reported interactions stayed under 200 ms for the longest recorded input. This is a lab proxy. Establish field INP separately from visits across actual devices.
- 29 of 30 scroll samples averaged at least 55 animation callbacks per second.
- No HTTP errors, console errors, page exceptions or horizontal overflow were observed.

| Invitation | LCP ms | CLS | Slowest tap ms | Opening fps | Scroll fps | p95 frame gap ms | Initial KiB | Total KiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Rajwada | 1768 | 0.0000 | 88 | 60 | 59.1 | 16.8 | 1594 | 1596 |
| Gulmohar | 1040 | 0.0000 | 80 | — | 60 | 16.7 | 999 | 999 |
| The Wedding Editorial | 2064 | 0.0068 | 56 | — | 60 | 16.7 | 1222 | 1222 |
| Shubh Vivah | 1200 | 0.0020 | 104 | 60 | 58.2 | 16.8 | 1094 | 1094 |
| Kerala | 964 | 0.0000 | 104 | — | 60 | 16.8 | 740 | 1041 |
| Kolkata | 636 | 0.0000 | 136 | — | 59.1 | 16.8 | 1039 | 1039 |
| Mehfil | 760 | 0.0000 | 128 | — | 60 | 16.7 | 1382 | 1382 |
| The Bollywood Premiere | 1580 | 0.0000 | 64 | — | 60 | 16.7 | 1204 | 1204 |
| The Love Letter | 700 | 0.0000 | 96 | 54.9 | 59.1 | 16.8 | 1185 | 1185 |
| Haldi & Marigold | 1216 | 0.0000 | 248 | — | 60 | 16.7 | 956 | 956 |
| The Himalayan Wedding | 708 | 0.0000 | 112 | — | 60 | 16.7 | 796 | 796 |
| Modern Mandap | 576 | 0.0000 | 144 | — | 58.2 | 16.7 | 857 | 857 |
| Pichwai | 1160 | 0.0000 | 152 | — | 60 | 16.7 | 1132 | 1403 |
| Our Story | 824 | 0.0000 | 64 | — | 60 | 16.7 | 1114 | 1114 |
| Saanjh | 760 | 0.0000 | 256 | — | 59.1 | 16.7 | 827 | 827 |
| Gulab Mahal | 1700 | 0.0000 | 128 | 56.8 | 60 | 16.8 | 1676 | 1676 |
| Kashmir Letters | 1868 | 0.0000 | 96 | 59.4 | 60 | 16.7 | 1019 | 1019 |
| Filmy Shaadi | 1672 | 0.0000 | 88 | 60 | 60 | 16.7 | 1178 | 1178 |
| Noor | 640 | 0.0000 | 64 | 57.8 | 60 | 16.8 | 954 | 954 |
| Mayil | 1140 | 0.0000 | 128 | 57.9 | 59.1 | 16.8 | 1356 | 1356 |
| Goa Calling | 1972 | 0.0000 | 96 | 60 | 60 | 16.7 | 1486 | 1486 |
| Blue Sangeet | 1724 | 0.0000 | 144 | 59.4 | 60 | 16.7 | 1319 | 1319 |
| Muhurtham | 2148 | 0.0031 | 256 | 18.3 | 60 | 16.7 | 1613 | 1858 |
| Jaipur Nights | 1900 | 0.0018 | 144 | 59.6 | 59.1 | 16.8 | 2018 | 2021 |
| Shaadi Express | 944 | 0.0000 | 88 | 55.4 | 53.7 | 33.3 | 1297 | 1297 |
| Pichwai Garden | 2196 | 0.0000 | 128 | 44.9 | 60 | 16.7 | 1447 | 1447 |
| Saat Phere | 976 | 0.0009 | 112 | 50.6 | 60 | 16.8 | 1507 | 1507 |
| Royal Udaipur | 2356 | 0.0009 | 120 | 53.2 | 60 | 16.7 | 1589 | 1589 |
| Genda | 984 | 0.0000 | 152 | 29.7 | 60 | 16.7 | 1316 | 1316 |
| Modern Romance | 712 | 0.0000 | 80 | 60 | 60 | 16.7 | 963 | 963 |

## What to investigate

- Jaipur Nights requested the largest initial payload, 2018 KiB. Its early images included `night.webp` (189 KiB), `palace-sketch.webp` (3 KiB), `doors.webp` (70 KiB), `palace-mobile.webp` (192 KiB), `fanoos.svg` (1 KiB), `fibre.svg` (1 KiB), `pavilion.webp` (107 KiB), `pink.webp` (240 KiB), `portal.webp` (310 KiB), `arches.webp` (269 KiB), `henna.svg` (1 KiB). Consider smaller sources for narrow screens and lower priority for art hidden by opening panels.
- JavaScript transferred 320 KiB across routes, with 101 KiB of styles. Check the shared invitation bundle before assigning a slow paint to an individual design. Server-render the selected cover and defer gallery and response features where practical.
- The latest reported LCP was Royal Udaipur at 2356 ms. Chrome identified `/weddings/udaipur.webp`.
- The largest CLS was 0.0068 on The Wedding Editorial. Examine the element labels and timestamps under `shifts` to isolate font swaps and late image sizing.
- The Haldi & Marigold session included an interaction above budget. Recorded durations were 248, 72, 32 ms. The longest main-thread task in that visit was 118 ms. Capture a trace on the first tap to separate input delay from paint cost before attributing the delay to any one task.
- The Saanjh session included an interaction above budget. Recorded durations were 256, 88, 48 ms. The longest main-thread task in that visit was 168 ms. Capture a trace on the first tap to separate input delay from paint cost before attributing the delay to any one task.
- The Muhurtham session included an interaction above budget. Recorded durations were 144, 192, 256, 88 ms. The longest main-thread task in that visit was 185 ms. Capture a trace on the first tap to separate input delay from paint cost before attributing the delay to any one task.
- Frame callbacks averaged 53.7–60 fps under emulation. Profile paint and script time on a physical phone before changing animation quality. Shared-host contention can also delay callbacks.

## Method and reproduction

The harness visits each preview with `?view=invitation` to remove the design toolbar. It waits for load, fonts and a 570 ms settle period, taps the opener where present, scrolls one viewport over 1.1 seconds, then taps the schedule, an event and RSVP. It sends no guest data.

LCP is the last Largest Contentful Paint candidate. CLS uses the highest five-second session window, splitting at gaps of one second and excluding shifts marked as recent input. Event Timing groups entries by interaction ID and reports the slowest duration over the visit. The observer threshold is 16 ms. A dash means no qualifying entry. Frame rates measure requestAnimationFrame cadence during the opening and a scripted scroll and cannot prove how many frames the compositor displayed. Initial transfer counts requests started before interaction. Total covers completed resources through the last interaction, with approximate transfer sizes from Navigation and Resource Timing. See [raw measurements](performance.json) for shifts, images, request counts, task durations, error details and interaction IDs.

Run from the repository root using Node, Playwright and Chrome stable. Start the production server in another terminal after building.

```sh
npm run build
npm run start -- -p 3144
```

```sh
NODE_PATH=/path/to/node_modules node docs/weddings/performance.cjs
```

Replace the module path with the directory containing Playwright. Set `WEDDING_ORIGIN` to use a different local port. Rerunning overwrites both reports. Pass `--summary` to rebuild only this page from the saved JSON.
