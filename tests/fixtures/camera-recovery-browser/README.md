# Browser stream / model restart check

Temporarily copy camera-cycle.html and the existing vision-browser/hands.jpg into dist/qa. Open /qa/camera-cycle.html. It creates a real browser MediaStream from a canvas showing the official photograph, passes it through the production camera playback helper and production CPU-first VisionBoot/worker, then tests three complete stop/start cycles. The third cycle drops a worker frame intentionally; the six-second watchdog must terminate the old worker, boot fresh and deliver four valid 33-point pose frames. A final PASS requires three successful stream cycles and four worker boots. The video is deliberately stopped after each cycle.

Observed local result: ready in 647/363/312ms, injected stall recovered at 6586ms from the third cycle’s start. Inputs are an official still photo, not a physical webcam; this validates actual browser video, real models and fault recovery without recording the user. Remove temporary dist/qa files before deploying.
