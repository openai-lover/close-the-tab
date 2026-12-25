# Close the Tab • supervised localhost lab

This optional research build extends the practice sources of Close the Tab commit `3db15f7e`. It is independent of the public replay. No production account, seed, wallet, funded address or existing passkey belongs here. Neither the hardware procedure nor the user study has been carried out.

## Repeat the virtual experiment

Use Node 25.9.0, npm 11, Chrome and OpenSSL from this directory.

```sh
npm ci --ignore-scripts
npm run build
npm run virtual
```

Only the temporary test profile accepts the ephemeral localhost certificate. Before navigating, the runner installs a virtual CTAP2.1 authenticator via Chrome DevTools Protocol. All nonlocal page requests are blocked. The runner exits if virtual setup fails. Its second virtual authenticator lacks PRF. Neither touches the operator’s credentials. The test overwrites [a redacted result](observations/virtual.json).

The browser executes the installed Anoma SDK 2.0.1 and ARM WASM. [The guide](https://docs.anoma.net/key-management) shows one argument. The pinned package accepts a passkey credential and a setting string. The signed manifest fixes two settings and a single authenticator PRF input. Verification checks the RP, fresh challenge, origin, credential and user verification flag. In each new document the app rebuilds the address before it reads the reference. It checks canonical encoding, the SDK address helper and all bytes of the four public fields. No complete address, PRF, authenticator response or private key appears in the result file.

Measured on 2026-12-25 at 10:47 UTC with Chrome 159 on macOS arm64. A, repeated A, B, restored A and reference-free A took 57, 53, 53, 53 and 50 ms respectively, including local verification. B was valid and differed across four fields. Both A comparisons matched all four. The last A remained unverified. A corrupted reference, wrong application revision and missing PRF did not produce a successful comparison. All 18 local POSTs omitted client extension results. The browser recorded zero outside page requests and zero unexpected local or session storage names. These checks do not audit all browser storage or operating system behavior.

## Optional isolated test, only with explicit operator consent

The manual server is off by default. Its local gate refuses an invocation without the flag or without separate test TLS. It never opens a browser or initiates authentication. Use an isolated test machine and a disposable profile with no personal credentials or sync. Avoid other localhost services during testing.

An authorized operator can supply an already trusted lab-only TLS leaf certificate in `.tls/localhost.crt`, SAN DNS localhost only, and matching restricted private key in `.tls/localhost.key`, mode 0600. Keep these files local. The script checks leaf SAN, dates, file mode and successful TLS loading. Trust validation belongs to the browser. Stop if any certificate warning appears. Do not override trust, upload secrets or use a production certificate.

```sh
npm run practice -- --enable-local-practice
```

1. Open https://localhost:4543/practice.html manually. The initial browser capability read does not ask for a credential. A positive capability response cannot confirm hardware support.
2. Only a consenting operator on a dedicated test device may expand the optional section, check the single-action box, and create a fresh disposable passkey. Each authentication requires another explicit acknowledgment. Stop on cancellation, unexpected prompts, an unknown result or a personal-account chooser.
3. Run A, then A, B and A. Use the fresh-session button between rebuilds. Remove the comparison address and run A again. Mark the last case inconclusive. Record only coarse environment, PRF availability, comparison and outcome in a separate private copy of [the empty form](observations/hardware-template.csv). No identifiers, screenshots or keys.
4. Clear local records. Delete the lab passkey separately through the test device’s settings. Stop the server with Ctrl+C. It also stops accepting requests after 15 minutes. Discard the profile and secure or retire the lab TLS materials.

The loopback verifier listens on 127.0.0.1 and checks the localhost host header and POST origin. It receives standard authentication data transiently and keeps public verification material only in memory. The browser stores the local credential identifier, revision and comparison address. Deleting one store does not delete the others. No public deployment of this harness is intended.

## Evidence threshold

The [HackQuest partner brief](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon) reviewed on December 25 welcomes education, onboarding and LLM-assisted projects. Its provisional criteria cover AnomaPay use, real user benefit, ease and quality. The public brief gives no required hardware minimum or five-user sample. Live form eligibility and four public links still require independent confirmation.

The project’s stricter round-16 criteria remain incomplete. There are zero physical-device observations and zero of five first-time participants. Record browser, OS family and authenticator family, a successful same-setting A/A comparison, A/B/A recovery, cancellation and stale-session controls separately. Require consent for any human study. Counterbalance plain format checks and full checks with normal and changed settings. Before showing the block, ask whether the participant would share. Record reasons, time, independent recovery, and payment misunderstandings. Any attempted real transfer is a stop condition. Never imply recovery after device loss, a payment, a production incident or proven human benefit.
