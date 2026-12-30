# TIMBUKTU — Remote Console for T3 Code

A lightweight, mobile-first static PWA that acts as a private remote control for a local T3 Code server on **`DESKTOP-K0O2CC5`**. Dark obsidian glassmorphism with sapphire `#0044FF`, ruby `#D6002A`, and silver `#D1D5DB`. Full Arabic / English UI with RTL / LTR switching.

No framework, no build step, no npm install, no backend. Just static files.

---

## What is in the box

| File | Purpose |
| --- | --- |
| `index.html` | Markup, inline SVG icon sprite, all three screens (Auth, Device Picker, Connecting, Workspace) |
| `css/styles.css` | Complete dark glassmorphism styling, responsive mobile-first layout, RTL support, reduced-motion support |
| `js/config.js` | Public client configuration — **empty placeholders only** |
| `js/auth.js` | Supabase Auth adapter (Google, GitHub, Apple, Email magic link), loaded on demand |
| `js/bridge.js` | Browser client for the local TIMBUKTU Bridge (header-only Bearer pairing token, zero hardcoded secrets) |
| `js/help-bot.js` | Built-in $0 local Guided Help Bot drawer (zero API keys, zero network calls, zero HTML-string sinks, EN/AR quick-replies + one-click Copy) |
| `js/app.js` | All app logic: i18n, auth flow, device picker, connecting flow, 4-tab workspace (Demo + live bridge), overlays, PWA hooks |
| `manifest.json` | PWA manifest (standalone, embedded SVG icons) |
| `sw.js` | Service worker caching the app shell for offline use |
| `.gitignore` | Keeps env files, secrets, keys, and local noise out of git |
| `README.md` | This file |

Features:

- **Auth screen** with provider order **Google → GitHub → Apple → Email** and a **Demo Mode** toggle for offline preview.
- **Device Picker** for `DESKTOP-K0O2CC5` with a Server URL and Pairing Token (saved only in `localStorage`), token reveal, and inline validation.
- **Animated connecting screen** with progress steps and cancel.
- **4-tab bottom dock** — Chats, Agents, Files, Settings — with an animated glider that mirrors correctly in RTL.
- **Chats**: thread list, thread overlay, message thread with tool-call chips, composer, new chat, sending with auto-reply in Demo Mode.
- **Agents**: live stats, agent cards with progress, pause/resume, review in chat, jump to produced file.
- **Files**: search, type filters (all / code / docs / config), file preview with line numbers, copy path, ask in related chat.
- **Settings**: account card, connection summary (token never shown back), language switcher, Demo Mode switch, reduce-motion switch, install button when available, forget connection, sign out / exit demo.
- **PWA**: installable manifest, offline shell cache, install prompt wiring, safe-area padding, theme color.

---

## Run locally

Any static file server works. From this folder:

```bash
python -m http.server 4173
# open http://localhost:4173
```

or

```bash
npx serve .
```

Opening `index.html` straight from disk also renders the UI, but auth redirects and the service worker need `http(s)://`.

---

## Demo Mode (offline preview)

Toggle **Demo Mode** on the Auth screen — or later in **Settings → Preferences → Demo Mode**.

- Skips authentication and connection validation, and loads rich local sample data (chats, agents, files, settings).
- If you filled in a valid Server URL and Pairing Token in the picker first, Demo Mode still saves that pair to `localStorage` so you can switch to the real flow later. Invalid or partial fields are ignored, not overwritten.
- Everything in Demo Mode is in-memory sample data. New chats, sent messages, and paused/resumed agents live only until reload.
- Turning Demo Mode off returns you to the Auth screen and tries to restore any saved Supabase session. If there is one, you go to the Device Picker; otherwise you stay on Auth.

---

## Enabling real sign-in (Supabase)

Out of the box `js/config.js` contains:

```js
window.TIMBUKTU_CONFIG = Object.freeze({
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: ""
});
```

With both empty, no Supabase code or network request is made — the UI shows a friendly "sign-in is not configured yet" notice, and Demo Mode works fully offline.

To enable real auth:

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy the **Project URL** and the **anon / publishable** key into `js/config.js`.
3. In **Authentication → Providers**, enable the providers you want: Google, GitHub, Apple, and Email.
4. In **Authentication → URL Configuration**, add your site URL and redirect URLs, for example `http://localhost:4173/` for local testing and `https://your-domain.example/` for production. The app redirects back to `location.origin + location.pathname`.
5. Save and reload. The first click on a provider dynamically imports `@supabase/supabase-js@2` from jsDelivr; Email sends a passwordless magic link.

> **Security:** `js/config.js` is served to every visitor. Only ever put the **public anon / publishable key** there. Never put a `service_role` key, pairing token, password, or any other secret in this folder — there is no server here to hide it. The adapter rejects obvious placeholders and `service_role`-style values, but that is a guard rail, not a substitute for care. If you use RLS, keep it enabled on every table.

---

## Real mode — public setup for any developer (Tailscale Serve)

TIMBUKTU is ready for **any developer** to pair with their own local T3 Code server — no per-device CSP edits required. Demo Mode stays 100% offline with local sample data. In **Real Mode** (after signing in with Supabase), `js/bridge.js` connects to your own lightweight local Node.js bridge (`timbuktu-bridge`, zero npm dependencies, bound strictly to `127.0.0.1:3774`), which exchanges your one-time T3 Code pairing token in memory and proxies normalized Chats, Agents (providers), and project-scoped Files over your private Tailscale Serve URL (`https://<your-device>.<your-tailnet>.ts.net`).

1. **Start the local bridge on the machine running T3 Code:**
   ```bash
   cd timbuktu-bridge && node server.mjs
   ```
   *(Windows PowerShell: `cd timbuktu-bridge; node server.mjs`)*
2. **Expose privately over HTTPS with Tailscale Serve** (private tailnet only — **never** enable Tailscale Funnel):
   ```bash
   tailscale serve --bg --https=443 http://127.0.0.1:3774
   tailscale serve status
   ```
   Copy your personal `https://<your-device>.<your-tailnet>.ts.net` URL — TIMBUKTU's CSP already allows `https://*.ts.net` safely without a global wildcard.
3. **Create a least-privilege pairing token** on your T3 Code host:
   ```bash
   t3 auth pairing create --scope orchestration:read --scope orchestration:operate --label "TIMBUKTU"
   ```
4. **Connect:** sign in to TIMBUKTU, expand **Connection details**, enter your Tailscale HTTPS URL and pairing token, and tap **Connect to desktop**. Need commands on the go? Tap **Setup guide & Help** on the Device Picker, Connecting screen, or **Settings** to open the built-in **$0 Guided Help Bot** (works offline with EN/AR quick-replies and one-click Copy buttons). If your machine is offline or the pairing token expires (or the bridge restarts), TIMBUKTU stays on the connecting screen with **Retry**, **Edit connection**, and **Troubleshoot** actions.

---

## Device Picker & stored connection

- Target device: **`DESKTOP-K0O2CC5`**.
- Server URL must be an `https://` URL without spaces or embedded credentials. Plain `http://` is accepted only for loopback hosts (`localhost`, `127.0.0.1`, `[::1]`); dangerous schemes (`javascript:`, `data:`, `vbscript:`, `file:`, …) are always rejected. Pairing Token is required for non-demo connect. Errors are inline and translated; they clear as you type.
- Both values are stored **only in this browser's `localStorage`** — never sent anywhere, never logged, never rendered back in full (Settings shows the URL and simply "Saved locally" for the token).
- **Settings → Data & access → Forget saved connection** removes both values.

### `localStorage` keys

| Key | Meaning |
| --- | --- |
| `timbuktu.lang` | `en` or `ar` |
| `timbuktu.demo` | `1` when Demo Mode is active |
| `timbuktu.serverUrl` | Saved Server URL |
| `timbuktu.pairingToken` | Saved Pairing Token |
| `timbuktu.reduceMotion` | `1` when animations should be reduced |

Nothing else is persisted by the app. Supabase, when configured, stores its own session under its standard `sb-…-auth-token` key.

---

## Deploying as a static PWA

Host the folder on any static host over **HTTPS** (GitHub Pages, Cloudflare Pages, Netlify, Vercel, nginx, …) — service workers and install prompts require a secure context (`localhost` is exempt).

- No rewrites are needed; all paths are relative.
- Recommended headers for `sw.js`: `Cache-Control: no-cache` so shell updates are picked up.
- After changing any file listed in `APP_SHELL`, bump `CACHE_VERSION` in `sw.js` (currently `v4`) so returning visitors get the new shell.
- The service worker caches same-origin static files and passes cross-origin requests (such as the optional Supabase SDK) straight through to the network. Navigation (`/` and `/index.html`) is network-first with an offline fallback to the cached shell. Auth surfaces (`/auth/`), redirected requests, OAuth/OIDC callback URLs (`access_token=`, `code=`) and `js/config.js` are never intercepted or cached — they always go straight to the network.

### Install on your phone

- **Android / Chrome / Edge:** open the site, then menu → *Install app* / *Add to Home screen* (or use the Install button in Settings when the browser offers it).
- **iOS / Safari:** Share → *Add to Home Screen*. The manifest sets `display: standalone` and `theme-color`, and the page includes the Apple web-app metas. Icons are embedded as SVG data URIs in the manifest (and as a favicon in the page) so there are no extra image files to deploy.

---

## Accessibility & internationalization

- Arabic (`العربية`) switches `html[lang="ar"]` and `html[dir="rtl"]`; all static copy uses `data-i18n` keys and every dynamic view re-renders in the active language. Code, URLs, and tokens stay LTR via `dir="ltr"` / `<bdi>`.
- Overlays are modal dialogs: focus moves in, `Tab` / `Shift+Tab` are trapped, `Escape` and backdrop click close, and focus returns to the trigger.
- Live regions announce toasts, connection errors, and copy progress. The language toggle, demo switch, filters, and token reveal expose ARIA state.
- **Reduce motion** (Settings → Preferences, or `prefers-reduced-motion`) shortens or disables the ambient star field, glider transitions, and connecting duration.

---

## `.gitignore`

Ignores `.env*`, private keys and certificates, `secrets/`, `credentials.json`, `service_role*`, shell/cloud credential folders, `node_modules/`, editor/OS noise, logs, temp folders, HAR captures (`*.har`), coverage output, and local headless-browser profiles / screenshots (`chrome-profile-*/`, `shots/`). `js/config.js` stays tracked; it must only ever hold the public Project URL and anon/publishable key.

---

## Security notes

- **Content-Security-Policy** (`index.html`, meta): `default-src 'self'`; scripts only from `'self'` and `https://cdn.jsdelivr.net` (the exact host `js/auth.js` imports the Supabase JS SDK from); connections only to `'self'`, `https://*.supabase.co` / `wss://*.supabase.co`, and `https://*.ts.net` (private Tailscale Serve HTTPS endpoints for any developer — no global `*` wildcard and no `127.0.0.1:3773`); images `'self' data: blob:`; no `'unsafe-inline'` for scripts or styles. Inline `style="…"` attributes are avoided in generated markup — dynamic widths are applied through the CSSOM (`element.style.*`), which CSP does not block.
- **Zero-cost Guided Help Bot (`js/help-bot.js`):** runs 100% locally with zero API keys, zero network requests, and zero HTML-string DOM sinks (constructs every element with `document.createElement` and `textContent`).
- **Bridge CORS & auth:** `timbuktu-bridge` binds strictly to `127.0.0.1:3774`, allows only the exact `https://yosifahmedsaad-gif.github.io` origin (plus `Access-Control-Allow-Private-Network: true` only on verified allow-listed preflights for Tailscale CGNAT access), requires `Authorization: Bearer <pairing-token>` on every `/api/*` route (tokens in query strings are rejected), and keeps the exchanged T3 access token in memory only.
- **Referrer:** `<meta name="referrer" content="strict-origin-when-cross-origin">` keeps OAuth callback query strings (`?code=…`) out of outbound `Referer` headers.
- **Clickjacking:** `frame-ancestors` is intentionally **not** in the meta CSP — browsers ignore it in `<meta>` (Chrome logs a console error for the ignored directive), so the page stays free of console errors. Configure `Content-Security-Policy: frame-ancestors 'none'` and `X-Frame-Options: DENY` as real **HTTP headers** at your host / reverse proxy for clickjacking protection.
- **Server URL rule:** `https://` anywhere (no embedded credentials), or `http://` only for loopback hosts (`localhost`, `127.0.0.1`, `[::1]`). Previously saved non-loopback `http://…` URLs are rejected on the next real connect and must be replaced with `https://`. This is intentional: a pairing token should never travel over plaintext off-device.
- **Pairing token storage:** the token lives only in this browser's `localStorage` (`timbuktu.pairingToken`), is sent only via the `Authorization: Bearer` header, is never rendered back in full, and is removed by *Forget saved connection*. Any script running on the origin could read it — the CSP and the escaped rendering in `js/app.js` exist to keep injected script from running at all.
- **Auth redirect pinning:** `getRedirectUrl()` in `js/auth.js` returns `window.location.origin + window.location.pathname` only — query and fragment are never propagated into `redirectTo` / `emailRedirectTo`.
- **Service worker:** auth surfaces, redirected requests, OAuth/OIDC callbacks (`access_token=`, `code=`) and `js/config.js` bypass the worker entirely; cross-origin bridge API calls are never intercepted or cached; the shell cache is versioned (`timbuktu-shell-v4`) and old caches are deleted on activate.
- Full findings and test evidence: see [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md).

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Sign-in isn't configured yet" notice | Fill `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `js/config.js`, then hard-reload. |
| OAuth redirects back with an error | Check the provider is enabled in Supabase and the exact site URL / redirect URL is listed in Auth → URL Configuration. |
| Changes don't show after deploy | Bump `CACHE_VERSION` in `sw.js` and reload twice (or unregister the SW in DevTools → Application). |
| Install button doesn't appear | The browser decides when the app is installable (HTTPS + manifest + SW + engagement). Use the browser's own install menu; on iOS use Share → Add to Home Screen. |
| Cannot reach your T3 host in Real Mode (`offline`) | Check that T3 Code, `node server.mjs` (in `timbuktu-bridge`), and `tailscale serve` are running, and that this device is on the same Tailscale tailnet (URL must be `https://<device>.<tailnet>.ts.net`). |
| "Pairing token is invalid, expired, or already used" (`repair_required`) | Pairing tokens are one-time and T3 sessions live only in bridge memory. Run `t3 auth pairing create --scope orchestration:read --scope orchestration:operate --label "TIMBUKTU"` and paste the fresh token in **Edit connection**. |
