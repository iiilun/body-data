# V5.14 · glass, numeric air and negative space

## Changes

THIRST uses 14px frosting blur and a slightly denser white veil (alpha 0xcc). Moving open palms emit a small cached radial sprite after each accumulated travel interval, preserving gentle wipes at 30/60/120fps. Wisps expand, rise and fade over 1.15–1.8s. They are capped at 100 and reset with the session. Existing feathered wipes, droplets, five-second clear interval and slow recondensation remain. This is a visual moisture effect, not simulated air quality.

BREATHE keeps the conserved flow but seeds 2,600–5,200 smaller numeric atoms (3,840 at 1280×720). Each atom retains a fact ID. Only fresh material arriving at the left edge adopts the current central fact ID; old cohorts remain until naturally recycled. Font/language re-rasterization retains valid existing IDs. The numeric part is localized, while complete units, labels, scope, period and sources remain centrally visible. Repeated atoms are not additional observations or an additive death count. A tiny rotation cutoff replaces the previous noticeable 0.035rad snap.

SPACE bypasses RGB sampling and mosaic rendering. A mirrored binary person mask cuts ink from a full-height text field. Current shoulder translation compensates for mask age without the former layered 260–480ms text-boundary lag. Text position and scale follow a 55ms exponential response. A continuous lens scales type and surrounding spacing together; its derivative stays positive to prevent rows/words crossing. The void closes around current body centre in x and the viewport bottom in y: top moves down, bottom never moves up. It is gone at 96% of the 45s chapter, with a brief all-type image before the existing result sequence. 

## Validation

266 Node tests pass, including new vapour lifecycle/travel-rate checks, retained numeric cohorts, ordered typographic lens and bottom-anchored void closure. Actual Canvas/browser fixtures exercised production modules, 1280×720 logical pixels at 2× resolution. SPACE with moving source pose: 360 frames, mean 12.37ms draw submission, p95 13.90ms, observed rAF 65.0fps when tested alone. BREATHE: 1,200 frames, mean 7.79ms/p95 13.10ms, observed rAF 82.3fps during concurrent fixture runs; three retained fact cohorts and exactly 3,840 particles. THIRST render-only: 360 frames, mean 0.70ms/p95 1.30ms, 71 live wisps at completion. Arabic air flow also rendered without errors.

The browser previews verified beginning/middle/end SPACE states, the fully closed void, actual production SPACE without a mosaic, and THIRST wiping. These fixture rates are not a claim about webcam/inference FPS; real tracking still depends on hardware, framing and lighting. No new factual claims or source observations were added in this release.
