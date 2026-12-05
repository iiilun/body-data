# felt motion review

Copy `entry.html` and `arrival.html` temporarily to the root of `dist/` as `qa-entry.html` and `qa-arrival.html`, start the local server, and inspect those pages in a browser. Remove the two temporary production files before publishing. Paths intentionally resolve against the production root.

Entry exposes the capsule, frame construction, cube turn, wordmark reveal and final logo as fixed frames, plus realtime playback. Arrival exposes two fixed handoff frames and full playback using the actual ArrivalView; its visible counter reports rAF frame intervals, not camera inference speed. Check that the outgoing right-face logo and incoming English face have matching geometry, no nonuniform scaling or jump, and that all seven languages remain selectable after playback.

V6.1.0 local browser preview: 280 measured frames after warmup, p95 16.8ms, zero intervals above 33ms. This is a single preview run, not a guarantee for real camera hardware or every display.
