# Close the Tab

A successful sign-in can still produce the wrong receiving address. Close the Tab checks an AnomaPay address before you share a payment link.

[Try the app](https://close-the-tab-kyuminkim.vercel.app/) · [Watch the English demo](https://close-the-tab-kyuminkim.vercel.app/pitch.mp4) · [Read the captions](media/captions.en.srt) · [Check the files](deployments/walkthrough.json)

## Interactive edition

Open the envelope. Choose Try Anoma SDK, change one setting, then restore it.

The browser derives addresses with the Anoma SDK using fresh practice inputs. A separate virtual authenticator test completed eight sign-ins and rejected eight replay attempts. This is a practice flow. No physical authenticator, user study or real payment was involved.

[Film and reproduction](media/README.md) · [Browser capture](media/capture.json) · [Media checks](media/qc.json) · [Submission links](submission/links.json)

## Technical record

The notes below preserve earlier experiments and their limitations. Some controls had different names in those builds. Use the interactive edition above for the current walkthrough.

## Optional device trial

[Try on this device](https://close-the-tab-kyuminkim.vercel.app/device.html). Use the live HTTPS origin in one tab. Create a new practice passkey only if you want to test this device. Use it five times, approving each prompt yourself. Each observation runs in a fresh document with a new challenge. Checks cover the reference, repeat, setting change, restoration and missing reference. Cancellation, missing PRF output and an invalid session stay unverified. Always clear the trial and remove only the newly created practice passkey in the device's passkey manager. Passkeys may sync.

The page uses SimpleWebAuthn locally for the origin, RP, challenge, signature and user verification checks. It requests no existing account or seed. No passkey response or PRF output is sent to a server. This is a single-browser comparison, not remote attestation. A local user can change their own session state. The hosting provider still serves static files. The tab retains a public credential reference, a public comparison address until restoration, a counter and redacted decisions. The trial expires after 30 minutes. Expiration does not delete the passkey.

Run `node scripts/device-test.mjs` after building to exercise an intercepted copy with a Chrome virtual authenticator. Add `--live` to check the deployed HTTPS version in a fresh Chrome profile with the same virtual controls. Never count this as a physical device test or a participant.


## Earlier browser test

Run Anoma SDK derives addresses from two fresh practice inputs. Change the setting or swap keys and all four receiving fields change. Restore both to match. In a separate browser test, two virtual credentials completed eight sign-ins. Eight replay attempts failed. No physical device, real payment or user study was involved.

## Trial notes · 26 December 2026

**Run Anoma SDK** creates two synthetic inputs in the browser. A different setting or a different key can produce a valid address with zero matching fields. Restore both to match all four. A separate local Chrome run checked eight virtual sign-ins and blocked all eight replays. The public replay requests no passkey or payment. A separate, opt-in device page supports a new practice credential.


[Interactive demo](https://close-the-tab-kyuminkim.vercel.app/) · [English pitch](https://close-the-tab-kyuminkim.vercel.app/pitch.mp4) · [Sponsor integration](https://github.com/openai-lover/close-the-tab/blob/3db15f7e4172b2e055fcedf7c1d874a1dd1bd8d1/src/anoma/address.ts) · [Release checks](deployments/release.json)

**Signing in is only the first check.** Can a creator rebuild the original Anoma Pay Address before sharing? This practice app does not generate payment links, show complete addresses or move funds.

[Public link status](submission/links.json) · [SDK integration](src/anoma/address.ts) · [Redacted recording](evidence/address-match.json) · [Limits](evidence/session-boundaries.md)

1. Select **Close and reopen**. Follow one virtual passkey across new browser documents.
2. Compare two valid addresses. Only the practice setting passed to Anoma changes.
3. Watch the original setting restore all four fields. Inspect evidence, then remove the reference.
4. Select **Run Anoma SDK** to compare synthetic inputs in your browser. Select **Swap key**, **Restore**, then **No reference**.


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

The historical release record describes an earlier build. For current file hashes use the [walkthrough manifest](deployments/walkthrough.json).

## Two separate tests

### Compare two inputs here

Select **Run Anoma SDK**. The [browser exercise](src/anoma/practice.ts) generates two random 32-byte stand-ins for passkey PRF outputs. It runs the Anoma SDK and ARM WebAssembly five times. Each address must pass canonical decoding and re-encoding. The decision uses the complete address and all four public fields. Only shortened labels, comparison results and elapsed time reach the dialog. The input arrays are cleared after the test.

| Action | Key and setting | Fields matching the first address | Preview |
| --- | --- | ---: | --- |
| Original | First, A repeated | 4 | Available |
| Change setting | First, B | 0 | Held |
| Swap key | Second, A | 0 | Held |
| Restore | First, A | 4 | Available |
| No reference | Original comparison removed | Unknown | Held |

These are local checks. The interface never shares a link. The setting change is intentional. This does not document an AnomaPay incident or prove account recovery. The earlier four-call SDK experiment used a single synthetic input and recorded 48 ms at 1440×720 and 20 ms at 390×844. Those times do not measure the new five-call exercise.

### Reproduce the two-credential WebAuthn check

After installing dependencies and building, run `node scripts/switch.mjs` with Chrome and OpenSSL installed. The [runner](scripts/switch.mjs) creates a temporary profile and enables a virtual CTAP2.1 authenticator before opening a loopback test server. The test page blocks external requests. No physical authenticator is selected. No account, payment or real-world recipient is used.

The [recording](evidence/public/credential-switch.json) from 26 December uses two virtual credentials. After creating a baseline, it performs seven comparisons in new documents. Keeping setting A and switching to the second credential twice produces zero matching fields both times. Switching back to the first restores all four. Removing the reference leaves the verdict unknown.

The browser sent eight assertions to the local verifier with client extension results removed. After each successful verification the runner repeated that same request. All eight repetitions received a rejection. This checks the local verifier’s one-use challenge policy. The original and repeated assertions remain inside the isolated test. The optional `--record` replaces the aggregate file only after the counters pass. The [public checker](src/decision/switch.ts) validates that summary for consistency. It cannot independently attest to a passkey.

For a supervised physical-device test, use the separate [local lab](local-lab/README.md) with dedicated trusted TLS and informed consent. The root test server uses a temporary automation certificate. Do not bypass a warning to try a physical key. No physical-device trial or participant study has been performed.
