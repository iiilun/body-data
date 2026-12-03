# V5.19 · soft negative-space silhouette

SPACE retains its text-only construction. The camera mask defines obstacles and distance measurements; there is no painted silhouette, erasing, stencil or composited person layer.

The previous 55 ms follow allowed free-interval changes to move words abruptly, and smoothed positions could remain visibly inside the current silhouette. Positions and sizes now follow critically damped motion with bounded speed and no overshoot. A 18–38 px edge feather measures distance from the actual drawn ink rectangle, including vertical distance. Contacting text is invisible, and returning text eases back over 180 ms. This lets positional motion be gentler without exposing type travelling through the body. The lens focus follows over 110 ms, so a newly received pose cannot jerk the whole field.

Compression begins earlier using a smooth pressure curve. Type growth also starts earlier and reaches 6.5× at the focal centre by the end. A separable continuous expansion allocates both row and column spacing monotonically, rather than growing letters while reducing their surrounding spacing. The smallest local expansion determines text scale; the field remains dense while keeping the pressure legible. The void still shrinks toward its own centre horizontally and toward the floor vertically, closing at 96%.

Validation: 306 Node tests passed, including contact transparency, continuous edge fading, bounded motion, no overshoot, comparable 30/60/120 Hz results, earlier growth, floor anchoring and text-only rendering. Browser fixture: 8,030 English text atoms, 360 moving frames at 35% pressure, mean 2.79 ms / p95 3.00 ms; complete 0→100% compression ramp mean 3.09 ms / p95 3.80 ms, silhouette closed. Chinese 72% pressure inspected visually. Full application demo passed alignment into active SPACE with no console errors. These are synthetic moving-mask tests, not a claim of testing every live camera/lighting condition.

Only the app → renderer → SPACE module URLs are updated for this release. Camera startup modules and model URLs retain the verified V5.18.1 paths.
