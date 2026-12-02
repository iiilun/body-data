# BREATHE browser render check

Temporarily copy `flow.html` to `dist/qa/flow.html`, serve the site, and visit `/qa/flow.html`. This renders 600 frames through the production renderer with two deterministic hand sweeps, one-hand loss, field decay, text atlases and real Canvas draws. The page reports finite particle positions, mean/p95 draw cost and observed animation cadence. `?lang=ar` checks the Arabic atlas. This is a browser rendering check using simulated positions, not a claim about webcam throughput or the exhibition Mac. Remove the temporary production directory before release.


V5.14 numeric flow check: copy `flow.html` to `dist/qa/air.html`. It draws 1,200 real frames at production pixel ratio (up to 2×), beginning the reference clock at 10s. The report lists retained fact cohorts; after the 11s switch it must include old and new facts without changing the fixed particle total. `?lang=ar` checks localized numeral glyphs. The background is numerals only; the complete observation stays at the centre. Remove the temporary copy before committing.
