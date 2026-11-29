# BREATHE browser render check

Temporarily copy `flow.html` to `dist/qa/flow.html`, serve the site, and visit `/qa/flow.html`. This renders 600 frames through the production renderer with two deterministic hand sweeps, one-hand loss, field decay, text atlases and real Canvas draws. The page reports finite particle positions, mean/p95 draw cost and observed animation cadence. `?lang=ar` checks the Arabic atlas. This is a browser rendering check using simulated positions, not a claim about webcam throughput or the exhibition Mac. Remove the temporary production directory before release.
