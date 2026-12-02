# Heat browser verification

Temporarily copy `heat.html` into `dist/qa/heat.html`, start the local server, and open `/qa/heat.html`. The page uses the production dense typography and heat modules, compares shadowed pixels with the unfiltered source, checks repeatable re-exposure, and displays45-frame submission timings. It does not use a webcam or measure camera FPS. Remove the temporary production copy before deployment.


V5.14.1: copy `shadow.html` to `dist/qa/shadow.html` for a 120-frame 1280×720 check with 26 rounded hand/arm blockers. The distance field projects upward rays against capsules with a smooth penumbra; it has no height threshold or broad hand rectangle. Browser result: median 7.8ms, p95 8.6ms Canvas submission. Legacy clean/shadow/re-exposure pixel check still passes (shadow error 0). These fixtures do not measure camera inference performance.
