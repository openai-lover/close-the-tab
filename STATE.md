# SUBMITTED · Close the Tab

## Interactive walkthrough

Open the envelope. Choose Try Anoma SDK, change one setting, then restore it.

The browser derives addresses with the Anoma SDK using fresh practice inputs. A separate virtual authenticator test completed eight sign-ins and rejected eight replay attempts. This is a practice flow. No physical authenticator, user study or real payment was involved.

[Project](https://www.hackquest.io/ko/projects/Close-the-Tab) · [Website](https://close-the-tab-kyuminkim.vercel.app/) · [English video](https://close-the-tab-kyuminkim.vercel.app/pitch.mp4) · [X introduction](https://x.com/AlphaGgang/status/2137177561839055200) · [Submission records](submission/links.json)

## Earlier checks

These records describe prior checks and controls. See the [current guide](submission/judge.en.md) for this edition.

## Trial notes · 26 December 2026

Run Anoma SDK derives addresses from two fresh practice inputs. Change the setting or swap keys and all four receiving fields change. Restore both to match. In a separate browser test, two virtual credentials completed eight sign-ins. Eight replay attempts failed. No physical device, real payment or user study was involved.


## Previous submission record

2026-12-25 UTC · AnomaPay · KYUMIN KIM

[Website](https://close-the-tab-kyuminkim.vercel.app/) · [Pitch](https://close-the-tab-kyuminkim.vercel.app/pitch.mp4) · X introduction listed above · [Event](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon)

The [HackQuest project](https://www.hackquest.io/ko/projects/Close-the-Tab) received a submission success message for AnomaPay. The BNB Privacy Hackathon dashboard listed this entry. The saved four URLs and both track selections matched on reopening. Judging eligibility and prize results are separate.

The Anoma SDK ran with a browser virtual authenticator. No hardware credential or real receiving address is claimed.

See [form fields](submission/form.en.md), [actual links](submission/links.json), [event requirements](submission/requirements.md) and [published app checks](deployments/release.json). No public chain write or real payment. The announced deadline is 2027-01-15 23:59 UTC.

## Earlier development notes


# Close the Tab

BUILDING · 2026-12-25T10:21:02.409Z UTC. About 21 days to the stated deadline of 2027-01-15 23:59 UTC.

First check — Anoma SDK and WebAuthn PRF on a dedicated loopback origin. Local development and free, read-only tests only. No authorization for live credentials, mainnet, external publications or payments inferred. No remote linked, no confirmed deployment or submission.

Next run npm install then npm test.

## Local verification

2026-12-25 10:26 UTC · BLOCKED for full hardware claims. The local SDK test, virtual ceremony, replay and negative controls run. Eleven tests passed. The hardware authenticator, production RP and first-time-user study remain unverified. Public deployment and submission must be reconciled separately.

Continue with npm run verify:case. To repeat with a fresh virtual credential use npm run build followed by npm run virtual. The public replay must stay separate from device authentication.
