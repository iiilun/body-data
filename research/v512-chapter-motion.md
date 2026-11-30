# V5.12.0 · Chapter openings and endings

Implemented 2026-11-30 for all six scenes and seven interface languages. This replaces the previous two-column six-second briefing and seven-second result card.

The selected cube still unfolds as one connected net. Its inside panel contains a viewport-resolution snapshot of the actual chapter opening. The narrative clock begins after that panel fills the screen. Each scene explains its reason in one or two short sentences, typed by grapheme; a complete-text reading pause precedes a single sourced statistic. The number is redrawn at the current size every frame, scales from 0.035 to 1.28 in 0.42 seconds, settles to 1 over 0.48 seconds and retains a four-second impact window. Both short and long values use nearly the whole viewport. The existing six-second gesture guide and three-second camera/hand alignment follow automatically.

Each ending contains exactly two source observations. A centered explanation is readable for 2.5 seconds before its repeated numeric value pours from above for 5.2 seconds. The explanation is a Matter collider supported until a real collision releases it. The flat pile holds for 1.5 seconds, then its floor and walls open and all material exits below over 1.8 seconds. The second explanation starts after the first exit; the total sequence lasts 22 seconds and returns to the cube menu. Number populations are bounded at 180, update at fixed 120 Hz and use a consistent font size per observation. Long values fill their lanes instead of leaving a wide central gutter. Leaving a chapter disposes its engine, events and bodies.

Numeric material uses full localized raw magnitudes: a displayed 2.1B becomes 2,100,000,000, rather than an unqualified 2.1. Units remain in the explanation; scope, year, estimate flags and original source are retained. Sources fade behind the arriving pile rather than overlaying it. Explanations balance their lines, avoid orphaned units and isolate scientific tokens inside Arabic text. No new external observations or data values were added.

| Scene | Opening | Ending observations |
|---|---|---|
| SHELTER | Global warming | Workers exposed to excessive heat; heat-attributable occupational injuries |
| HOLD | Women’s / men’s unpaid care time | Women outside the labour force due to care; care-time ratio |
| SPACE | Upper estimate of people without adequate housing | Same estimate; people living in slums |
| THIRST | People without safely managed drinking water | Same access gap; people using surface water |
| OFFLINE | People not using the Internet | Same global estimate; Internet use in low-income economies |
| BREATHE | Population living above WHO air-quality guidance | Same 2019 estimate; WHO 2021 annual PM2.5 guideline |

The chosen IDs and original years/definitions are in `dist/src/chapter-copy.js` and `dist/assets/global-facts.json`. The BREATHE guideline remains guidance rather than a measured concentration or a prevalence figure. Housing categories are not added, and lack of safely managed drinking-water service is not labelled confirmed contamination.

`prefers-reduced-motion` presents complete prose and the same two facts without the fast zoom or physical avalanche. Reading clocks pause while DATA is open or a utility gesture consumes attention. The thin progress line is drawn in the chapter canvas with contrasting light/dark themes, without an information strip.

Validation: 213 automated tests passed, covering all scene/language selections, numeric magnitudes, grapheme typing, impact/ending order, pause/restart behavior, planar collision, fill, complete drain, frame-rate consistency and disposal. Local browser checks verified the white and black layouts, CJK and Arabic, real caption collisions for both facts, complete clearing and automatic menu return. The final Arabic BREATHE ending check observed 2,642 browser animation frames at approximately 120 Hz, mean draw 0.41 ms and p95 0.90 ms. This measures the chapter renderer in the current test browser, not webcam or exhibition hardware throughput. The cube unfolding through story, guide and alignment into activity also completed. Reproducible rendering checks live in `tests/fixtures/chapter-browser`; temporary served test pages are removed before publication.
