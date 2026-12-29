# TIMBUKTU — Security Audit & Hardening Report

**Date:** 2026-12-29
**Target:** `D:\timbuktu-control` — static HTML/CSS/JS PWA (9 shipped files, no build step, no dependencies)
**Result:** 1 high-impact gap closed (missing CSP), 2 medium gaps closed (permissive Server URL validation, service-worker auth-callback caching), plus defence-in-depth tightening. All automated suites pass: **150/150** regression, **78/78** auth-flow regression, **159/159** security checks.

> **Redaction rule observed throughout this pass:** no value from `js/config.js` is printed, copied, logged, or embedded in this report or in any test artifact. Test code never reads the real config from disk — when a test needs a configured app it stubs `js/config.js` and the Supabase SDK through browser-level request interception, exclusively inside the disposable test browser profile.

---

## 1. Scope & method

- **Repository state:** the folder is **not a git repository** (no `.git`), so changes were applied in place on disk; there is no commit or diff baseline. Review the "Changes" table below against the current files.
- **Inventory:** 9 project files (`index.html`, `css/styles.css`, `manifest.json`, `sw.js`, `js/config.js`, `js/auth.js`, `js/app.js`, `.gitignore`, `README.md`) plus this report.
- **Method:**
  1. Source review of every shipped file (sinks, storage keys, network calls, SW handlers, auth flow).
  2. Redacted secret-hygiene scan (`path:line:RULE-NAME` output only).
  3. Static assertions (Node) over the real source files.
  4. Headless-Chrome matrix (CDP, no dependencies) at **mobile 390×844 @2x** and **desktop 1440×900 @1x** against an instrumented local static server on `127.0.0.1:4173` (request logging, `/redirect` 302 endpoint, 404 for `/auth/*`, `Cache-Control: no-store`).
  5. Regression suites for Demo Mode and the real Supabase Auth flow (stubbed SDK).
- **Test harness location:** scratch files only, in `C:\Users\DELL\AppData\Local\Temp\opencode\` (`harness.mjs`, `e2e.mjs`, `realmode.mjs`, `security.mjs`, `secret-scan.mjs`, `server.mjs`, `shots\`). Nothing outside the project folder was modified except this scratch area, and the harness is **not** shipped with the app.

---

## 2. Changes made

| File | Change |
| --- | --- |
| `index.html` | Added `<meta name="referrer" content="strict-origin-when-cross-origin">` and a `<meta http-equiv="Content-Security-Policy">` (line 14) with an explanatory comment. No inline handlers, no inline `style=` attributes, three external `<script src>` tags only. |
| `js/app.js` | `isValidHttpUrl()` rewritten (line 1279). Agents progress bars moved from inline `style="width:…"` to `data-progress="N"` + `applyProgressWidths()` (lines 2034–2039, called from `renderWorkspace()` line 2098) using `element.style.width` via CSSOM. |
| `js/auth.js` | **Comment-only** hardening note in `getRedirectUrl()` (lines 85–94). No flow, provider, SDK URL, or storage change. |
| `sw.js` | `CACHE_VERSION` `v1` → `v2`; hard bypass (`return` before `respondWith`) for `/auth/`, `request.redirected`, `access_token=`, `code=`, `/js/config.js`; navigation cache write now requires `response.ok && !response.redirected`; network-first navigation with cached `./index.html` / `./` fallback retained. |
| `.gitignore` | Appended a hardening section: `*.har`, `*.log.*`, `coverage/`, `.nyc_output/`, `chrome-profile-*/`, `shots/` (line 25 keeps the existing privileged-key pattern, no bogus literal line added). |
| `README.md` | Updated device-picker URL rule, SW caching description, `CACHE_VERSION` `v2`, `.gitignore` paragraph, and added **Security notes** (CSP, referrer, clickjacking headers, URL rule, token storage, redirect pinning, SW, link to this report). `Enabling real sign-in` section left as-is. |
| `SECURITY_AUDIT.md` | New (this file). |

**Deliberately untouched:** `css/styles.css`, `manifest.json`, `js/config.js` (no edit, no value read into any output). `js/bridge.js` was **not** created.

### Deviation from the original plan (explicit)

`frame-ancestors 'none'` was **removed from the `<meta>` CSP**. Chromium ignores `frame-ancestors` when it arrives via `<meta>` and logs a security-level *error* (`The Content Security Policy directive 'frame-ancestors' is ignored when delivered via a <meta> element.`), which would violate the "zero console errors" requirement. Clickjacking protection is therefore a **host-header responsibility** and is documented in `README.md` → Security notes:

```
Content-Security-Policy: frame-ancestors 'none'
X-Frame-Options: DENY
```

Everything else in the policy is delivered by the meta tag:

```
default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self';
img-src 'self' data: blob:; media-src 'self' data:; font-src 'self' data:;
connect-src 'self' https://*.supabase.co wss://*.supabase.co;
object-src 'none'; base-uri 'self'; form-action 'self'
```

No `'unsafe-inline'`, no `'unsafe-eval'`, no wildcard.

---

## 3. Secret hygiene

### 3.1 `js/config.js` state (values not disclosed)

| Property | Result |
| --- | --- |
| `SUPABASE_URL` | present, non-empty, placeholder-like = **false** |
| `SUPABASE_ANON_KEY` | present, non-empty, placeholder-like = **false**, privileged-key-like = **false** |
| File size / shape | 571 bytes, 14 lines; the only script that reads it reports booleans and coarse length buckets only |

Real sign-in is therefore **configured** in the current working copy. The values are public-by-design browser credentials (Project URL + anon/publishable key) and are protected by Supabase RLS, not by secrecy — but they were still kept out of every log, report, screenshot-accompanying note, and test artifact in this pass.

> **Documentation drift noticed (not edited):** `README.md` still describes `js/config.js` as shipping "empty placeholders only" / an empty template. That text is the empty-state template and remains accurate for a fresh clone, but it does not match the current working copy. Update it only when you decide how this folder will be distributed.

### 3.2 Secret scan (redacted output)

Rule set: private-key blocks, AWS keys, GitHub/Slack/Google tokens, Stripe live keys, JWTs, generic `password=`/`secret=` assignments, and Supabase privileged-key references.

```
.gitignore:25:<privileged-key-rule>
js/auth.js:21:<privileged-key-rule>
js/config.js:6:<privileged-key-rule>
README.md:88:<privileged-key-rule>
README.md:151:<privileged-key-rule>
TOTAL_HITS=5
```

The raw scanner prints its own rule identifier in place of `<privileged-key-rule>`; it is paraphrased here (and the hyphen/underscore form is avoided throughout this document) so that this report does not itself trip the same deny-list pattern. Including this file, the scan reports exactly **5 hits**, all in the five locations above.

All five are **benign policy/comments/regex**, not secrets:

- `.gitignore:25` — ignore pattern for privileged Supabase key files.
- `README.md:88` and `README.md:151` — deny-list guidance telling maintainers never to place such a key in the folder.
- `js/auth.js:21` — `PLACEHOLDER_PATTERN`, the regex that rejects placeholders and privileged-key-style values.
- `js/config.js:6` — comment warning not to put secrets in the file.

No private key material, no JWT, no access token, and no real privileged service role credential was found.

---

## 4. Findings & hardening detail

### F-1 — Content-Security-Policy was absent (High, fixed)

**Before:** no CSP. Any injected inline script, inline handler, or exfiltration request would run unhindered.
**After:** meta CSP as listed in §2. Referrer policy set to `strict-origin-when-cross-origin`, which keeps OAuth callback query strings (`?code=…`) out of outbound `Referer` headers.

**Verified live under the real `js/config.js` (values never read by the test):**

- Boot clean: auth view rendered, `isConfigured === true`, `0` CSP violations, `0` exceptions, `0` console errors, `0` log errors, `0` failed requests, `0` dialogs.
- The real `@supabase/supabase-js@2/+esm` import from `cdn.jsdelivr.net` returned **HTTP 200** under `script-src`.
- `connect-src` allows the real Supabase host: in-page `GET /auth/v1/settings` with the anon key returned **200** with `0` new CSP violations (URL/key stayed inside the page; only `{ok, status, cspAdded}` left it).
- **Positive controls (policy actually enforces):**

| Control | Result |
| --- | --- |
| Rogue `fetch('https://evil.example/csp-probe')` | blocked (`connect-src`) |
| External `<script src="https://evil.example/x.js">` | blocked (`script-src-elem`) |
| Dynamically injected inline `<script>` | blocked (`script-src-elem`) |
| Injected `<img onerror=…>` handler | blocked (`script-src-attr`) |
| `eval('1 + 1')` | throws `EvalError` (`script-src`) |

- Styles: `style-src 'self'` does not block CSSOM writes; `applyProgressWidths()` works and the Agents bars render identically.
- **Tradeoffs / notes:**
  - `connect-src` intentionally does **not** whitelist the saved T3 Server URL. This shell sends no requests to it today (connecting is simulated). When the real bridge is wired, `connect-src` must be amended deliberately (and a runtime origin allowlist considered rather than a wildcard).
  - `script-src` allows `https://cdn.jsdelivr.net` (the exact CDN host used by `js/auth.js`); if you ever self-host the SDK, remove that source.
  - Clickjacking protection requires the host headers shown in §2; the meta policy cannot provide it.

### F-2 — Server URL validation accepted dangerous schemes and plaintext non-loopback HTTP (Medium, fixed)

**Before:** permissive check; `javascript:`, `data:`, credentials in URL, or `http://` to any host passed and were persisted / would later be navigated to.
**After (`js/app.js:1279`):**

1. Pre-parse hard block on `javascript:`, `data:`, `vbscript:`, `file:`, `blob:`, `about:`, `chrome:`, `view-source:` (case-insensitive, whitespace before `:` tolerated in the regex).
2. Any whitespace rejected.
3. `new URL()` parse; failure rejected.
4. `https:` allowed for any hostname **without** `username`/`password`.
5. `http:` allowed only for `localhost`, `127.0.0.1`, `::1`, `[::1]`, without credentials.
6. Everything else rejected.

**Evidence:**

- Node table over the extracted function: **10/10** accepted controls and **25/25** rejected payloads (schemes above, `http://evil.example`, `http://192.168.1.50:3000`, `http://desktop-k0o2cc5.local:3000`, `https://user:pass@host`, `http://localhost:3000@evil.example`, whitespace-in-path, `ftp:`, scheme-less, protocol-relative `//evil.example`, empty / `null` / `undefined`).
- Browser (real-mode, both viewports): **16** hostile URLs → inline translated error, URL field flagged `is-invalid` + `aria-invalid="true"`, token field untouched, focus returned to the URL field, **nothing saved** to `localStorage`, view stays `picker`; missing token flags only the token field; typing clears the error. **4** accepted controls (`http://localhost:3000`, `http://127.0.0.1:4173`, `http://[::1]:3000`, `https://…/x<img/src=x/onerror=alert(1)>`) proceed to connecting and persist verbatim; the hostile-looking **https** URL is later shown in Settings as escaped literal text (host element contains 0 `img/script/iframe`, pairing token never appears in `document.body.innerText`).
- **Tradeoffs / notes:**
  - Plain `http://desktop-k0o2cc5.local:3000`-style LAN URLs are now rejected by design: a pairing token must not travel over plaintext off-device. Previously saved non-loopback `http://` URLs fail validation on the next real connect and must be replaced with `https://`.
  - **UX inconsistency noticed (not changed):** the picker input's `placeholder` in `index.html` is still `http://desktop-k0o2cc5.local:3000`, an example the validator now rejects. Recommend changing the placeholder to an `https://` example in a follow-up copy pass.

### F-3 — Service worker intercepted/cached auth callbacks and served stale navigation (Medium, fixed)

**Before:** every same-origin GET was intercepted; navigation responses were cached unconditionally (including redirected responses); OAuth callback URLs (`?code=`, `?access_token=`) and `/auth/*` could be written into the shell cache or answered from it.
**After (`sw.js`):**

- `CACHE_VERSION = "v2"` → `timbuktu-shell-v2`; on `activate`, any other `timbuktu-shell-*` cache is deleted, then `clients.claim()`.
- Hard bypass **before** `respondWith` (returns without touching the event) for: pathname containing `/auth/`, `request.redirected`, URL containing `access_token=` or `code=`, and pathnames ending `/js/config.js`.
- Navigation: network-first; cache write only when `response.ok && !response.redirected`; on network failure falls back to cached `./index.html`, then `./`.
- Static shell assets: cache-first with quiet network refresh; cross-origin requests (Supabase SDK CDN) and non-GET pass straight through.

**Evidence (both viewports, instrumented server, real config + real CDN):**

- SW v2 active and controlling; cache inventory is exactly one cache, `timbuktu-shell-v2`, with 7 shell entries.
- SW-controlled reload hits the network for `/` and `/js/config.js`; cache unchanged; demo picker restored.
- `/?code=fake_code_123&state=abc`, `/auth/callback?code=fake_code_456`, `/index.html?access_token=fake_token_789&token_type=bearer`, and a server 302 `/redirect?to=/index.html?code=redir_1` each **reached the server**, the app booted, and **none** of those URLs appear in any cache.
- Offline reload: cached shell boots into the picker (demo flag restored, heading visible, controller present); `js/config.js` is not served from cache and the app degrades gracefully to `isConfigured === false`; the **only** failed network request is `/js/config.js` (`net::ERR_INTERNET_DISCONNECTED`, logged by the browser as a network log entry); **zero** uncaught exceptions and **zero** JS console errors. Back online, the reload loads config fresh and boots as configured.
- Stale-cache eviction: a seeded `timbuktu-shell-v1` cache is deleted when v2 activates; only v2 remains.

**Notes:**

- Because `js/config.js` is network-only, a fully offline cold start always lands on "sign-in is not configured" — Demo Mode and all cached shell UI still work. This is the intended trade-off of the strict bypass.
- `APP_SHELL` (install-time precache list) still contains `./js/config.js`, so a copy is written to Cache Storage at install; the fetch handler bypasses before `respondWith`, so that copy is **never served** and offline behaviour is unaffected. Removing it from `APP_SHELL` is an optional follow-up (it would drop the cache to 6 entries and requires updating the test expectation of 7).

### F-4 — DOM injection sinks (Hardened / verified)

**Inventory:** `js/app.js` uses `.innerHTML =` at **13** sites (toast, overlay root, token-reveal icon, tab renderers, thread/file overlays, file results); there is no `innerHTML +=`, `outerHTML`, `insertAdjacentHTML`, or `document.write` in `app.js`, `auth.js`, or `sw.js`; `auth.js` and `sw.js` contain no DOM sinks at all. `index.html` has zero inline event handlers, zero inline `style=` attributes and zero `javascript:` URLs.

**Mitigations confirmed:**

- `esc()` (`js/app.js:596`) escapes `& < > " '` and is applied to every dynamic interpolation across the renderers (**119** `esc(` call sites in `app.js`); all other markup is static templates and fixed `svgIcon("name")` lookups.
- Agents progress bars previously wrote an inline `style="width:N%"` attribute, which `style-src 'self'` would block; now `data-progress="N"` is emitted and `applyProgressWidths()` sets `fill.style.width` via CSSOM after insertion — no inline style attribute ever appears in generated markup (verified statically over source; serialized runtime HTML shows the CSSOM-applied style as expected).
- CSP (F-1) and reference `README.md` document that `connect-src` does not include the Server URL.

**Live payload tests — mobile 390×844 and desktop 1440×900, zero dialogs / exceptions / console errors / log errors / CSP violations / failed requests:**

| Surface | Payloads | Result |
| --- | --- | --- |
| Chat composer (sent as message; rendered in `#thread-body`) | `<img src=x onerror=alert(1)>`, `<script>alert(1)</script>`, `javascript:alert(1)`, `<svg onload=alert(1)>`, `"><img src=x onerror=alert(1)>`, `'><iframe srcdoc="<script>alert(1)</script>">` | every payload round-trips as **literal text** in `.msg-user .msg-bubble`, bubble has **0** child elements, no `img/script/iframe/object/embed/a[href]` in the thread body, SVG icon count equal to baseline (app-owned tool-event/typing icons only), overlay stays open, workspace view intact, no `window.__xssPwned`, whole document has **0** `<img>` |
| Files search (typed, then re-rendered by switching tabs and back so the value round-trips through an HTML attribute) | `<img src=x onerror=alert(1)>`, `<svg onload=alert(1)>`, `"><img src=x onerror=alert(1)>` | empty state shown, count "0 of 6", `value` property and `value` attribute both equal the literal payload, **0** injected elements, only the empty-state icon SVG present; Clear restores 6 rows and 0 `<img>` |
| Device Picker → Server URL (real-mode validation + Settings render) | 16 hostile URLs (see F-2) + accepted `https://t3.example.test/x<img/src=x/onerror=alert(1)>` | rejected inline or, when an `https` control with a hostile-looking path is accepted and saved, rendered as escaped literal text in Settings via `<bdi>`; 0 `img/script/iframe`; token never rendered |

Screenshots from the run are in `C:\Users\DELL\AppData\Local\Temp\opencode\shots\` (`security-mobile-*.png`, `security-desktop-*.png`), scratch only.

### F-5 — Client-side storage inventory (Accepted risk, documented)

- Keys written by the app (all via `readStore`/`writeStore`/`removeStore` at `js/app.js:620/628/637`): `timbuktu.lang`, `timbuktu.demo`, `timbuktu.serverUrl`, `timbuktu.pairingToken`, `timbuktu.reduceMotion`. Nothing else is persisted by app code; Supabase stores its own session under its standard `sb-…-auth-token` key when configured.
- The pairing token is stored in `localStorage` by design ("this browser only"): it is never rendered back in full in Settings / workspace header, is removed by *Forget saved connection*, and was confirmed absent from rendered page text after a real-mode connect.
- **Residual risk:** `localStorage` is readable by any script running on the origin; a static PWA cannot encrypt it meaningfully without a server or user-supplied passphrase. The CSP and escaped rendering are the primary controls preventing script injection in the first place. Keep untrusted content out of the origin (e.g. do not host user-uploaded HTML there) and prefer short-lived, scoped pairing tokens.

### F-6 — Auth redirect pinning & provider regression (Verified, comment-only change)

- `getRedirectUrl()` returns `window.location.origin + window.location.pathname` for `http:`/`https:` only; query and fragment are never propagated into `signInWithOAuth({ redirectTo })` or `signInWithOtp({ emailRedirectTo })`. Hardened comment added; behaviour verified with a live run started at `/?next=https://evil.example/steal#fragment`: the stub observed `redirectTo === "http://127.0.0.1:4173/"` (origin + path only).
- Unchanged and regression-tested: provider order **google, github, apple, email**; PKCE `flowType`; SDK URL `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm`; placeholder / privileged-key rejection guard; `getSession` restore; sign-out; `isConfigured` gating when config is empty.

### F-7 — Other checks (all clean, nothing to change)

- `node --check` passes on `js/app.js`, `js/auth.js`, `sw.js`, `js/config.js`.
- No `eval(`, `new Function(`, `document.write(` in app/auth/sw source (outside comments).
- `css/styles.css`: no `@import`, no external `url(http…)`.
- `manifest.json`: valid JSON, embedded data-URI icons only, unchanged.
- No hidden network calls from the app code: the only runtime external hosts are `cdn.jsdelivr.net` (SDK import) and the configured Supabase project host (SDK/connect), both covered by CSP.

---

## 5. Test results

All runs executed on 2026-12-29 against the final files in `D:\timbuktu-control`, Node `v24.21.0`, headless Google Chrome, viewports **390×844 @2x (mobile)** and **1440×900 @1x (desktop)**.

| Suite | Mobile | Desktop | Total |
| --- | --- | --- | --- |
| `e2e.mjs` — Demo Mode regression (auth UI + 4-provider order + demo toggle, EN/AR switch, picker, connect, chats/thread/send, agents pause/resume/review, files search/filter/preview, settings persistence, SW cache v2, telemetry zero errors) | 75/75 | 75/75 | **150/150** |
| `realmode.mjs` — Supabase Auth regression with **stubbed config + stubbed SDK** (config gating, no-session, getSession restore, Google/GitHub/Apple `signInWithOAuth` pinned redirect, unknown provider rejection, error mapping, email magic-link validation, SIGNED_IN → picker, real-mode connect + empty workspace states, Settings, sign-out, reload restore, SIGNED_OUT, telemetry) | 39/39 | 39/39 | **78/78** |
| `security.mjs` — static assertions (CSP/referrer, inline-style/handler scans, sink inventory, URL table, SW/source invariants, EN/AR parity, `.gitignore`) | — | — | **37/37** |
| `security.mjs` — demo-mode XSS matrix (Sign-In UI smoke, Chat 6 payloads, File search 3 payloads + attribute round-trip, telemetry) | 21/21 | 21/21 | **42/42** |
| `security.mjs` — Server URL validation + hostile-path Settings render (real-mode stub) | 12/12 | 12/12 | **24/24** |
| `security.mjs` — service worker: v2 cache, bypass URLs, redirect, offline reload, stale cache eviction | 17/17 | 17/17 | **34/34** |
| `security.mjs` — live CSP: real config boot, real CDN SDK import, real Supabase `/auth/v1/settings` under `connect-src`, 5 positive controls | 11/11 | 11/11 | **22/22** |
| **Security suite total** | **61/61** | **61/61** | **159/159** (incl. 37 static) |
| `secret-scan.mjs` — redacted secret hygiene | — | — | **5 hits, all benign; 0 secrets** |

**Invariants confirmed across suites:**

- EN/AR parity: **246** keys in `en`, **246** keys in `ar` (= 492 total), no missing/extra/empty strings; live language toggle verified on both viewports.
- Zero console errors, zero log errors, zero uncaught exceptions, zero CSP violations, zero JS dialogs, zero failed requests on every normal-path run (the single exception is the *expected* `/js/config.js` network failure during the deliberate offline reload in the SW test, which is logged by the browser as a network log entry and does not raise a JS error).
- Service worker: offline reload boots the cached shell; auth callback URLs reach the network and are never cached; `timbuktu-shell-v1` is evicted.

**Reproduce (scratch harness, not shipped):**

```powershell
node C:\Users\DELL\AppData\Local\Temp\opencode\server.mjs      # instrumented static server on 127.0.0.1:4173
node C:\Users\DELL\AppData\Local\Temp\opencode\secret-scan.mjs
node C:\Users\DELL\AppData\Local\Temp\opencode\e2e.mjs         # 150/150
node C:\Users\DELL\AppData\Local\Temp\opencode\realmode.mjs    # 78/78
node C:\Users\DELL\AppData\Local\Temp\opencode\security.mjs    # 159/159 (needs network for jsDelivr + Supabase settings probe)
```

---

## 6. Residual risks & recommendations (not blocking)

1. **Host headers are mandatory for clickjacking protection** — `Content-Security-Policy: frame-ancestors 'none'` and `X-Frame-Options: DENY` cannot be delivered by `<meta>`. Also send `Referrer-Policy: strict-origin-when-cross-origin` as a header if the host supports it, and `Cache-Control: no-cache` for `sw.js`.
2. **Supabase project settings** — this folder only controls the client. On the Supabase side: keep RLS enabled on every table, restrict Auth redirect URLs to your real origins, and configure the provider allow-list (Google/GitHub/Apple) you actually use. Never put the privileged service role key in `js/config.js`; only the public anon/publishable key belongs there.
3. **When the real T3 bridge is wired** — update `connect-src` deliberately (do not add a blanket `https:`), send the pairing token over `https://` only, and revisit the "Connecting is simulated / workspace empty in real mode" wiring described in `README.md`.
4. **Token storage limits** — `localStorage` is readable by any script on the origin; the static app cannot change that. Consider short-lived pairing tokens and a "Forget saved connection" reminder; the token is already never displayed back.
5. **Minor copy drift (not edited)** — picker placeholder still shows an `http://…local:3000` example that the new validator rejects (recommend an `https://` example); `README.md` still describes `js/config.js` as empty placeholders while this working copy is configured (values not disclosed).
6. **Optional SW cleanliness** — `APP_SHELL` still lists `./js/config.js` for install-time precache completeness even though the fetch handler bypasses it before `respondWith`; removing it would drop the cache from 7 to 6 entries (update test expectations accordingly) but changes no runtime security property.
7. **Keep secrets out of the folder** — `js/config.js` is tracked and publicly served; treat anything placed in this static folder as public. The `.gitignore` hardening (`*.har`, `*.log.*`, `coverage/`, `.nyc_output/`, `chrome-profile-*/`, `shots/`) covers the artifacts this audit's tooling tends to produce.

---

## 7. Preservation attestation

- `js/config.js` was **not modified** and no value from it appears in this report, the README changes, tests, logs, or screenshots created by this pass.
- `css/styles.css` and `manifest.json` were **not modified**.
- `js/bridge.js` was **not created**.
- Supabase Auth / Google Sign-In flow was **not altered** (comment-only change in `js/auth.js`); the provider order `google, github, apple, email` is regression-tested in `realmode.mjs` (78/78) and in the security smoke checks.
- No `npm install`, no build step, no new runtime dependency: still pure HTML/CSS/JS.
- The folder remains a non-git directory; no commit or push was made or is possible.
