# NATHAN REVIEW R1 — Kita Siaga v0.1.0 (Tier 1, rule 18)

One-line: adversarial review of the 11 awam cards, the "Seseorang roboh" flow, coach, service worker and the free-tier watcher; verdict BLOCK for release, card content for CPR/AED/choking is largely sound.
Reviewed: 2026-11-14 (Nathan). Evidence opened: AHA 2025 Part 6 and 7 (PDF page = S page minus 282), AHA 2024 drowning, ERC 2025 First Aid / Adult BLS / Paediatric LS, IFRC 2025 pp. 238, 256-258, 288, 358-360.
Snapshot note: another session was editing the tree at 07:09 UTC (src/app.js adding remaja/anak tracks; build.mjs now imports cards-shared.mjs and cards-anak.mjs, which do not exist yet, so the project does not build at this moment). I reviewed cards-awam.mjs, sources.mjs, the FLOW/coach/sw code as read at about 07:05; FLOW lines are unchanged in the newer src/app.js. Re-review anything that changes after this.

## BLOCKERS (must fix before any public release)

B1. Roboh flow has no child, infant or drowning routing, and the child card has no sequence.
- Where: src/app.js FLOW (lines 52-61: `respons` -> `telp` -> `napas` -> `rjp` -> `#/coach`); card `rjp-anak-bayi` (steps = three drowning steps only, plus a technique table).
- Problem: every "tidak merespons" person is treated as an adult: coach says 5-6 cm, adult card. An infant needs about 4 cm (AHA Part 6 S438 rec 6). Opening the tile "Anak atau bayi tidak sadar" gives a table and a numbered list that begins "1. Tenggelam: raih, lempar", with no respons -> 119 -> breathing -> start order and no AED steps. Drowning applies to adults too (AHA 2024, e511: CPR with breaths "to all persons", compression-only only if unable/unwilling), but adult card 2 never mentions it and the drowning steps are hidden under a child tile.
- Fix direction: after "Tidak merespons" ask "Dewasa / Anak / Bayi / Dari air?"; route to age-specific coach depth and card; give card 3 its own ordered steps (cek respons, 119, napas maks 10 detik, tekan, AED); move drowning to its own card reachable from the adult path; keep AHA 2024 wording (breaths for trained, compression-only if not).

B2. Dead ends in the flow: someone can get stuck, and Dave's "alone without phone" rule is not in the app.
- Where: FLOW `telp` has only a "yes" button (no "tidak ada telepon / tidak ada sinyal"); `a3` ("belum aman") has only "sudah aman" and a link; `telp` also blocks the breathing check until "119 sudah dihubungi" is pressed.
- Problem: no phone, no signal, or nobody around = nowhere to go. AHA S456 and ERC BLS both say assess breathing while the call connects, and ERC adult BLS (lone rescuer, no phone) says shout for help and start CPR if people are near.
- Fix direction: add branch "Tidak ada telepon": people around -> ask them to find help and AED, you start CPR (go to `napas`); very isolated -> find AED, then CPR (Dave's rule, labelled as such, see W4). Let "Cek napas" be reachable without pressing "sudah" on the call. On `a3` "belum aman": say what to do (call 119 from a safe distance, do not enter). Add a graph test in build.mjs that every FLOW state has a way forward or a labelled terminal.

B3. Recovery-position branch has no trauma or agonal safeguard in the flow.
- Where: FLOW `pulih` (src/app.js line 59). The safeguard exists only in the card intro of `posisi-pemulihan`.
- Problem: a fall or road-accident victim who is breathing gets "Miringkan korban". ERC FA 2025 (recovery position text, lines about "agonal breathing or trauma, do NOT move") says do not use it with agonal breathing or trauma.
- Fix direction: insert a question "Ada kecelakaan, jatuh, atau curiga cedera leher?" before `pulih`; if yes: do not move, keep airway, call 119, re-check breathing. Repeat the caveat in the card steps, not only the intro.

B4. Emergency screens depend on a network-first fetch with no timeout.
- Where: src/sw.js line 81-84 (content.json/version.json are network-first), src/app.js `boot()` line 264 (`await fetch('content.json')`), `route()` returns if `!DB`.
- Problem: on weak "lie-fi" signal the fetch hangs, the page stays blank, and Darurat, roboh, coach and 119 script all wait for content.json although FLOW and the coach are already in app.js. Only the static header link `tel:119` in index.html survives. This breaks the offline-first promise exactly when it matters.
- Fix direction: cache-first (or stale-while-revalidate) for content.json; or a fetch timeout of 1-2 s then cache; render a minimal static fallback (119 button plus roboh flow) before content loads. Test with throttled/offline in a real browser, not jsdom.

B5. The QR deep link /k/<kartu> is broken.
- Where: src/index.html uses relative `href="style.css"` and `src="app.js"` with no `<base>`; src/app.js boot() line 262.
- Evidence: I ran serve.mjs and requested `/k/app.js`: `200 text/html`, and `/k/tersedak` HTML still references `app.js`/`style.css` relatively. A module script served as text/html does not run. Cloudflare's `single-page-application` fallback behaves the same; offline the service worker falls back to index.html for `/k/app.js`, also HTML. The jsdom route tests only used hash routes.
- Fix direction: absolute paths (`/app.js`, `/style.css`, `/manifest.webmanifest`) or `<base href="/">`; add a test that loads `/k/<id>` through serve.mjs and the SW. Matters before any rambu/QR print.

B6. A safety correction cannot be pushed reliably; wrong-version cache risk.
- Where: src/app.js `maybeBanner` and boot() lines 236-242, 268-271; src/sw.js (cache-first for app.js/index.html, `skipWaiting` only on message).
- Problem: `DB.version` comes from a network-fresh content.json, `version.json` is also network-fresh, so `v.version !== DB.version` is almost never true: the "Versi baru tersedia" banner is effectively dead. FLOW, coach and all UI logic live in app.js, which stays on the old cached copy until every tab closes and the waiting SW activates, while a new content.json is fed to the old app (`format:1` is never checked). Mixed versions and stale medical logic can persist. The banner button also reloads immediately without waiting for `controllerchange`.
- Fix direction: inject an APP_VERSION constant at build; compare it with content.json `minApp`; when mismatched and not on roboh/coach/119, prompt and reload after `controllerchange`. Test: deploy v1, visit, deploy v2, revisit, confirm which app.js runs.

B7. Coach is unproven in the main scenario (compressing while on the phone with 119).
- Where: src/app.js `coachScreen()` lines 83-135; `tel:119` button on the coach screen (line 132) and `telp` step in flow.
- Problem: tapping `tel:` backgrounds the PWA; browsers throttle `setTimeout`, suspend AudioContext and release the wake lock, so the metronome can die exactly when the rescuer is on speaker with the dispatcher. WORKLOG "uji di perangkat nyata" is still unticked. Also any hashchange calls `stopCoach()`.
- Fix direction: test on a real Android and iPhone: start coach, place a call, return. Add `visibilitychange` handling (resync, show "Pemandu terhenti, tekan Lanjut"); instruct "Telepon dulu, pengeras suara, lalu buka pemandu" or keep the call out of the coach screen; do not release as "tested" until done.

B8. Sign-off and review order contradict the record; the release gate trusts a typed field.
- Where: content-src/cards-awam.mjs (all 11 cards `status:'terbit'`, `signoff: dr. David Ong 2026-11-14`); dist/content.json built 07:04 with `release:true`; WORKLOG last lines ("8 kartu belum signoff") and entities/tools/kitasiaga.md ("All 11 awam cards DRAF").
- Problem: rule 18 requires Nathan review before Dave's sign-off; this review comes after the sign-off text exists, and the vault notes disagree about what Dave signed. build.mjs lines 40-42 only checks that `signoff` is present, so any agent can write it. dist currently holds an unreviewed release build: do not deploy it.
- Fix direction: ask Dave which cards he actually signed; reset cards changed by this review to `ditinjau`; add a required `nathan: {round, date}` field for `--release`; update WORKLOG and the entity note so they match.

B9. Legal-duty wording asserted as fact; needs hospital legal check.
- Where: card `aman-panggil-119`, field `legal` ("Hukum Indonesia mewajibkan kita menolong orang dalam bahaya maut, selama tidak membahayakan diri sendiri.").
- Problem: no citation in the card (the `mk-114-2023` source exists in sources.mjs but no card cites it, and I did not verify what it says); I cannot confirm that sentence as law and neither should the app. WORKLOG item "diperiksa bagian hukum RS" is unticked yet the card is `terbit`. The text could also read as a compulsion to perform CPR. Rule 11: not a legal advisor.
- Fix direction: hold the sentence out of release until RS Panti Rapih legal clears exact wording and citation; interim neutral wording without "mewajibkan" and without promising liability protection; add a `legalReview` gate in build.mjs.

## WEAKNESSES (should fix)

W1. Hierarchy not followed. ERC FA 2025 covers chest pain (150-500 mg aspirin), stroke recognition, bleeding/tourniquet and thermal burn cooling, yet `nyeri-dada`, `perdarahan`, `luka-bakar` cite IFRC and `stroke` cites only the handbook. Fix: cite ERC FA page first (AHA > ERC > IFRC), IFRC as supplement.

W2. Cards resting only on the handbook (rule 10): `kejang` (">5 menit", hamil/air/first seizure triggers), `stroke` ("satu tanda cukup", catat jam, jangan tusuk jari), `kotak-p3k` (whole list), plus detail claims in other cards: `luka-bakar` (lepas cincin/jam, plastik pembungkus, >telapak tangan rule, api di pakaian), `perdarahan` (balutan donat; "tidak di atas sendi"), `posisi-pemulihan` steps. IFRC has Seizure, Stroke, Shock and first-aid-kit topics; the tourniquet "5-7 cm di atas" is citable in ERC FA 2025 (text near line 1457 of my extract). Fix: add page-level cites or mark the claim as internal.

W3. Chest-pain card deviates from its cited source. `nyeri-dada` says aspirin only if 119/doctor directs; IFRC pp. 358-360 and ERC FA say consider/encourage chewable aspirin 150-500 mg, and IFRC says ask a bystander to bring an AED. The conservative choice may be reasonable for lay Indonesia, but then it must be written as a deliberate deviation with Dave's name, not cited to a page that says otherwise. Also add the AED line.

W4. "Sendirian tanpa telepon" (cards 2 and 3) is internal, not AHA/ERC. AHA S456 only says local circumstances decide delay when no phone; ERC Adult BLS says shout for help and start CPR if people are near, else leave quickly to call; ERC PLS (children, lone rescuer, no phone) says CPR 1 minute before going. Dave's rule stays (settled), but add an internal-decision source entry and show it as such; record the ERC PLS difference for the sign-off note.

W5. Card 3 details: infant landmark "tepat di bawah garis puting" is not in AHA 2025 or ERC (ERC: lower half of sternum): replace. "Teknik dua jari tidak lagi dipakai": cite S440 rec 1 (either 1-hand heel or 2 thumb-encircling). Drowning steps "Hangatkan dan bawa", "raih, lempar" are outside the cited e511 location: cite the AHA 2024 flotation/removal pages and say where "semua korban harus diperiksa" comes from. Adult pads for children: cite ERC PLS text that adult pads may be used anteroposterior when paediatric pads are unavailable, with exact page. No breathing technique for infant (neutral head) although breaths are stressed.

W6. Coach: the label "napas 2x bila terlatih" at count 30 but the beat never pauses, so a trained rescuer loses the rhythm; the "Ganti penolong" alert fires for a lone rescuer too (AHA S462 applies with 2 or more rescuers); "Jeda" does not stop the swap clock; no hand placement or "alas keras" on the coach screen; AED only as a line of text.

W7. Unverified or imprecise page cites: "lihat napas paling lama 10 detik" for lay rescuers is not in the AHA lay text I read (it is in Figure 2 image, not checked, and ERC page not found); S471 ("RJP sampai AED terpasang") not opened by me. Card `perdarahan` cites IFRC p256 but the shock/tourniquet-keep-in-place content is on p257. AHA S470 allows adjusting a bra instead of removing it (2b); card 2 says "buka baju dada" only.

W8. Unsourced facts in code: app.js line 145 "Gratis, 24 jam, dari ponsel maupun telepon rumah" and the number list 112/113/110 in `siapkan()`; source `kemenkes-119` has no URL or access date. 119/PSC availability varies by region; verify with Dinkes DIY and keep 112 visible.

W9. Build gates are thin. build.mjs line 44 scans only `steps[].t + d` for pulse-check wording (not intro, extra, aed, bayi, table, app.js); citation check only tests bounds of `[n]`; no check that AHA locs carry an S-page; no flow-graph test (would have caught B2); the TBD gate is good but cards can still carry non-TBD wrong pages.

W10. Flow `sadar` is a dead end with vague "bila berat"; add concrete triggers and "jika berhenti merespons mulai dari awal".

### Watcher (worker/usage-watch.mjs, worker/index.js, wrangler.jsonc)
W11. Silent failure with no KV: wrangler.jsonc has no `kv_namespaces` (setup is only a comment). Without `env.WATCH`, dedupe is off (an alert every 2 hours per metric, spam) and the blind alert (`if (problems.length && env.WATCH)`, usage-watch.mjs line 280) never fires. Fix: fail closed, send and log without KV; /api/health should report which bindings/secrets are configured.

W12. Alert marked sent before delivery. `runWatch` writes the KV key (line 275) before `notify`, and `notify` never checks `r.ok` or catches a throw; a Telegram/ntfy error or missing channel burns the key for the day. Fix: write the key after confirmed 2xx; treat "alerts but sent empty" as a problem.

W13. No dead-man switch. `scheduled()` uses `ctx.waitUntil(runWatch(env))` with no catch; if the cron stops, the token expires, or the GraphQL schema differs, nobody hears. Fix: try/catch with notify, weekly "pengawas hidup" ping.

W14. Probable permission gap and unrun queries. The D1 REST call for `file_size` likely needs D1 read permission, but setup says only "Account Analytics: Read". GraphQL field names were never run on a real account (WORKLOG admits it). Run GET /api/usage once and confirm `problems` is empty before launch.

W15. Cost and abuse. LIMITS.paid has only dbBytes, so after upgrading there is no spend or runaway alert. Unauthenticated hammering of /api/* (run_worker_first) burns the 100,000 daily Worker requests (assets stay free): add a Cloudflare rate-limit rule or early 404. /api/usage: Bearer check is fine, but `timingSafe` returns early on length mismatch (trivial) and there is no throttle: use a random token of at least 32 characters, never in a query string. `alertLimitHit` try/catch wraps a constant and cannot throw (D1 not wired; revisit in Fase 3).

## WHAT IS SOLID (pass)
- Card 2 (`rjp-aed-dewasa`) matches the cited AHA pages I opened: S452 lay algorithm, S455 agonal breathing counts as arrest, S456 call first plus compression-only if untrained or unwilling, S462 switch about every 2 min, S463 at least 5 cm and avoid more than 6 cm, 100-120/min, S470 anterolateral or anteroposterior pads. No pulse check for lay: correct.
- Card 3 numbers match Part 6 S438 (100-120/min, one third depth about 4 cm infant and 5 cm child, 30:2 single and 15:2 two rescuers, compression-only if unable or unwilling); drowning wording now matches AHA 2024 e511 (no "5 breaths").
- Card 4 (`tersedak`) matches S472, S473 and S431: 5 back blows plus 5 abdominal thrusts, infant 5 plus 5 chest thrusts, chest thrusts for pregnancy or when arms cannot encircle, no blind sweep, unresponsive means CPR.
- IFRC pp. 238, 256, 288, 358 are real pages on the right topics; `posisi-pemulihan` agonal/trauma caveat is faithful to ERC FA.
- Architecture: static header `tel:119` independent of JS; update banner suppressed on emergency routes; static assets bypass the Worker, so public traffic does not eat the free request quota; localStorage only, no accounts; `/api/usage` runs with alerts and secrets stripped; 70/90/100 thresholds with per-day dedupe and the "blind watcher" idea are the right design; build refuses TBD cites and unsigned cards in `--release`.
- Coach rhythm 110/min is inside 100-120 and drift-corrected; 3A language and "tunjuk orang tertentu" are good lay wording.

## VERDICT
BLOCK for release (B1-B9). Cards 2 and 4 pass with minor fixes; deploy nothing from the current dist until B1-B9 are cleared and Nathan re-reviews.
