# Phone controller integration fixture

Temporarily copy `phone-test.html` and `ice-check.html` to `dist/qa/`, and `controller-sim.html` to the root of `dist/`. The simulated controller runs the production controller, BlowMeter, PeerJS and DataConnection code, with Web Audio and microphone capture replaced by a deterministic broad-noise source. It never records a microphone.

Open `/qa/phone-test.html`. CONNECT TEST PHONE opens the current QR link in the adjacent visible frame. Tap the Chinese microphone-connect button, wait for calibration and the host countdown, then use BLOW and STOP. Verify the real data channel opens, the host enters active mode, intensity reaches the flow, disconnection pauses it, and reconnection does not leak an older session. Both frames remain visible so document visibility does not intentionally stop the controller.

`ice-check.html` reports candidate types and ICE errors, without printing local/public IP addresses. It does make network requests to the configured ICE services and should only be used when browser access permits this diagnostic.

Remove all temporary production copies before publishing.

V6.2.0 verification limit: cloud signaling produced a pairing ID and QR; three actual browser integration attempts reached the authenticated offer but the data channel timed out. No cross-cellular success was observed. Further browser diagnostics were blocked by the automatic approval review usage limit. Unit tests with fake transport, microphone cancellation, calibration and flow injection pass; those do not substitute for a working real WebRTC connection or a physical iPhone/Android test.


V6.3.0: `/qa/phone-test.html?scene=hold` runs the production motion controller with synthetic screen-up beta/gamma events. Tap 開啟動作感測, then TILT RIGHT / TILT LEFT / LEVEL. HOLD and BREATHE both successfully reached the active scene using a real PeerJS data channel in visible browser frames. HOLD showed bidirectional platform snapshots on the controller and physically consistent tilt/sliding on the host. BREATHE broad-noise packets visibly lifted globe numerals and accelerated rotation. This proves browser transport and app integration with sensor substitutes, not physical sensor permissions, microphone response, TURN-only routing or cellular connectivity. The earlier V6.2 failures are historical, not the current browser result.
