# Glass camera-pipeline check

Temporarily copy `glass.html` to `dist/qa/glass.html` and `../vision-browser/hands.jpg` to `dist/qa/pose.jpg`. Start the server and visit `/qa/glass.html`. This uses Google's public MediaPipe photograph, the actual worker models, BodyTracker, the person mask and the production glass renderer. It requires33 pose points, two hands with21 outline points each, a nonempty mask and nonzero wiping coverage. Three inference frames distinguish first-frame initialization from warm processing.60 graphics frames report CPU submission timing. This is not webcam FPS or M4 hardware validation.

Remove the temporary `dist/qa` files before deployment.


V5.14 render-only fog check: temporarily copy `mist.html` to `dist/qa/mist.html`. It runs 360 frames of gentle moving-palm wiping against production Condensation/GlassSurface at up to 2× pixel ratio, without requiring a camera or vision worker. A nonzero, bounded vapour count confirms the moving sweep emits while the cached sprites rise/expand/fade. This fixture measures Canvas submission only; use the existing camera-pipeline fixture and a physical camera for vision performance. Remove temporary QA files afterwards.
