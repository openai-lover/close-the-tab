# Close the Tab

## Judge walkthrough · 26 December 2026

Run Anoma SDK creates a fresh synthetic input on this device. Four public fields match, zero match after a settings change, and four match again after restoration. A separate browser test used a virtual authenticator. This is a practice exercise. No real passkey or payment is required.

[Open the interactive check](https://close-the-tab-kyuminkim.vercel.app/) · [Watch the new pitch](https://close-the-tab-kyuminkim.vercel.app/pitch.mp4) · [Verification capture](media/capture.json)

[Interactive demo](https://close-the-tab-kyuminkim.vercel.app/) · [English pitch](https://close-the-tab-kyuminkim.vercel.app/pitch.mp4) · [Sponsor integration](https://github.com/openai-lover/close-the-tab/blob/3db15f7e4172b2e055fcedf7c1d874a1dd1bd8d1/src/anoma/address.ts) · [Release checks](deployments/release.json)

**Signing in is only the first check.** Can a creator rebuild the original Anoma Pay Address before sharing? This practice app does not generate payment links, show complete addresses or move funds.

[Public link status](submission/links.json) · [SDK integration](src/anoma/address.ts) · [Redacted recording](evidence/address-match.json) · [Limits](evidence/session-boundaries.md)

1. Select **Close and reopen**. Follow one virtual passkey across new browser documents.
2. Compare two valid addresses. Only the practice setting passed to Anoma changes.
3. Watch the original setting restore all four fields. Inspect evidence, then remove the reference.
4. Select **Run Anoma SDK** to create a fresh synthetic input and compare addresses directly on this browser.


## Reproduce

Use Node 25.9.0 and npm 11. The public page replays the recorded comparisons without contacting an authenticator. Playback takes 37 seconds to the last state by design.

```sh
npm ci --ignore-scripts
npm run lint
npm test
npm run verify:case
npm run build
npm run preview
```

The verifier executes a separate deterministic synthetic PRF vector through the real SDK, checks the redacted recording for consistency and reports physical-device evidence as inconclusive. The public transcript cannot identify an authenticator or prove its private output.

## Dedicated local experiment

Use Chrome with WebAuthn PRF and OpenSSL. After building, run `npm run virtual` with Google Chrome installed. This launches a temporary browser profile using a virtual CTAP2 authenticator and a loopback verifier. Only this automated profile accepts the temporary test TLS certificate. To record a new, randomized comparison locally, run `node scripts/virtual.mjs --record` and rebuild. Do not publish recordings from personal accounts.

For a supervised hardware test, run `npm run practice` on an isolated test machine. The RP is locked to https://localhost:4543. Configure trusted local TLS for manual testing before involving a real device. Never use the production AnomaPay site, credentials or money. Register a new dedicated practice passkey, rebuild A, open a fresh session, rebuild B, then reopen with A. Remove the local comparison and delete the practice passkey in the device settings separately. Hardware behavior remains untested. A production origin would require new signed settings, new registration and independent testing.

The [official guide](https://docs.anoma.net/key-management) shows a single argument. Version 2.0.1 [implementation](https://github.com/anoma/anoma-app-sdk/blob/7358d3a0f41797b9e732872fd4b86e54166dd270/src/keys/services.ts) requires the extra setting. SDK integrity and ARM bindings 2.0.0 are pinned in package-lock.json. [Key precautions](https://docs.anoma.net/best-practices) guide the local separation. The experiment does not establish a product defect or guarantee future recovery. Passwordless authentication alone does not regenerate these public fields.

Built by KYUMIN KIM with OpenAI Codex assistance. Original code and design, system fonts. No license for redistribution of project code is granted here. Dependencies retain their respective licenses, including the Apache-2.0 Anoma SDK and ARM bindings.

## Fresh-document control

The optional [isolated lab](local-lab/README.md) repeats the original setting in a new document before testing the configuration change. The [virtual authenticator result](local-lab/observations/virtual.json) preserves field comparisons and timings. No hardware test or participant study has been conducted. The public demo does not serve this separate exercise.

## Reproducibility

[Browser measurements](evidence/browser/README.md) · [Video and captions](media/README.md) · [Review decisions](review/decisions.md) · [Submission evidence](submission/requirements.md)

The signed-out checks in the release record cover a browser demonstration and playback. They cannot establish live settlement, sponsor approval or acceptance by the event. To reproduce the web release, check out the source commit recorded there, install with npm ci, run npm run build and copy media/pitch.mp4, media/captions.en.srt and media/thumbnail.png into dist. Serve dist over HTTPS with the repository's headers when provided. Keep the prior build for rollback.

## Run a fresh comparison in the public browser

Select **Run Anoma SDK** on the first screen. The browser loads the same SDK
and ARM WebAssembly as the isolated practice app. It draws a new 32-byte
synthetic PRF result, then rebuilds A, A, B and A with this single input.
The control repeats A before the application setting changes. Every address
must pass SDK parsing, extraction and re-encoding. The comparison uses the
full address and all four underlying public fields. Only abbreviated labels,
matching-field counts and local runtime reach the report. A second run draws
fresh random bytes. No user authentication or wallet is involved. The input
array is cleared in a finally block. No application storage or outbound
credential transport is used.

This test measures SDK behavior under an intentional settings change. It
does not measure physical passkey reliability or establish an incident in
AnomaPay. The original **Close and reopen** button still plays the separate
virtual WebAuthn recording. See [browser experiment](src/anoma/practice.ts)
and the final test in [keys.test.ts](tests/keys.test.ts).

On 26 December 2026 two local Chrome checks of the production bundle returned
4, 0 and 4 matching fields. The SDK sequence took 48 ms at 1440×720 and
20 ms at 390×844, one run per viewport after loading the module. Both
viewports used desktop Chrome with external requests blocked. These samples
exclude network loading and any human or hardware authentication time.
