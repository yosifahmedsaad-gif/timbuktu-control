# TIMBUKTU — Project Progress Log

**Last updated:** 2026-12-30  
**Repository:** `https://github.com/yosifahmedsaad-gif/timbuktu-control`  
**Live PWA:** `https://yosifahmedsaad-gif.github.io/timbuktu-control/`

---

## Milestones completed

1. **Mobile-first Obsidian Glass PWA Shell (`D:\timbuktu-control`)**
   - Pure static HTML/CSS/JS (zero build step, zero npm dependencies), EN/AR RTL/LTR toggle, Demo Mode offline preview, Supabase Auth (Google → GitHub → Apple → Email magic link), Device Picker, Connecting view, 4-tab bottom dock (Chats, Agents, Files, Settings), and installable PWA manifest + service worker.
2. **Security Audit & Hardening**
   - Strict meta CSP + `strict-origin-when-cross-origin` referrer policy.
   - Strict Server URL validator (`https://` without credentials anywhere; `http://` loopback only).
   - Service worker auth/config bypasses (`/auth/`, `request.redirected`, `access_token=`, `code=`, `/js/config.js`).
   - CSSOM progress bar widths (`data-progress`), escaped dynamic rendering across all UI surfaces, and redacted secret-hygiene scanning.
3. **GitHub Pages Deployment**
   - Published public repo `yosifahmedsaad-gif/timbuktu-control` on `main` with HTTPS-enforced GitHub Pages.
4. **Live T3 Code Bridge (`D:\timbuktu-bridge`) + Real Mode Wiring (`js/bridge.js`, `js/app.js`)**
   - Standalone zero-dependency Node.js loopback bridge (`127.0.0.1:3774` → local T3 Code `127.0.0.1:3773`) with exact CORS allow-list, Private Network Access preflight header on verified origins, header-only Bearer auth, one-time `/oauth/token` exchange (`orchestration:read orchestration:operate`) cached in memory, Effect RPC over WebSocket (`wsTicket`), and project-scoped path-validated file APIs.
   - Real-mode Chats + live transcripts + sending + new chat, read-only Agents (providers), project-scoped Files browse/preview, live Settings status, and inline offline / `repair_required` recovery.
5. **Public Developer Readiness & $0 Guided Help Bot**
   - Updated `index.html` `connect-src` from a single device placeholder to `https://*.ts.net` (strict, no global `*` wildcard, no `127.0.0.1:3773`) so any developer can pair their own private Tailscale Serve endpoint without editing the PWA.
   - Built `js/help-bot.js`: a $0, 100% offline interactive Help Bot drawer (zero API keys, zero network requests, zero HTML-string DOM sinks — pure `document.createElement` + `textContent`) accessible from the Device Picker, Connecting screen (including direct Troubleshoot shortcut on errors), and Settings, with full EN/AR parity and one-click Copy buttons for all setup and recovery commands.
   - Bumped `sw.js` to `CACHE_VERSION = "v4"` with `./js/bridge.js` and `./js/help-bot.js` in `APP_SHELL` (9 entries).

---

## Public developer setup flow (Summary)

1. Start the local zero-dependency bridge on the machine running T3 Code:
   ```bash
   cd timbuktu-bridge && node server.mjs
   ```
2. Expose privately over HTTPS using Tailscale Serve (**never** use Tailscale Funnel):
   ```bash
   tailscale serve --bg --https=443 http://127.0.0.1:3774
   tailscale serve status
   ```
3. Mint a least-privilege one-time pairing token:
   ```bash
   t3 auth pairing create --scope orchestration:read --scope orchestration:operate --label "TIMBUKTU"
   ```
4. Open `https://yosifahmedsaad-gif.github.io/timbuktu-control/`, sign in (or toggle Demo Mode for offline preview), paste your `https://<device>.<tailnet>.ts.net` URL + pairing token into **Connection details**, and connect.

---

## Verified test counts (2026-12-30)

| Suite | Pass Count |
| --- | --- |
| Bridge integration (`D:\timbuktu-bridge\test\bridge.test.mjs`) | **6 / 6** |
| Demo Mode + Help Bot E2E (`e2e.mjs`, mobile + desktop) | **158 / 158** |
| Real Auth + Live Stub Bridge + Help Bot (`realmode.mjs`, mobile + desktop) | **92 / 92** |
| Security static + browser matrix (`security.mjs`, 38 static + 61 mobile + 61 desktop) | **160 / 160** |
| Secret hygiene (`secret-scan.mjs`) | **5 benign doc/regex hits, 0 secrets** |

**Preserved untouched:** `js/config.js`, `js/auth.js`, `css/styles.css`, `manifest.json`.
