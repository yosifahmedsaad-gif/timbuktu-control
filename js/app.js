/*
 * TIMBUKTU — application shell.
 *
 * Views:  auth  →  device picker  →  connecting  →  workspace (Chats / Agents / Files / Settings)
 * Storage: localStorage only (language, demo flag, motion preference, optional server URL + pairing token).
 * Demo Mode uses local sample data and never performs network requests.
 * Real Mode connects to the local TIMBUKTU Bridge (js/bridge.js) using the saved Server URL and Pairing Token.
 */
(function () {
  "use strict";

  var NS = (window.Timbuktu = window.Timbuktu || {});
  var Auth = NS.auth;
  var Bridge = window.TimbuktuBridge || NS.bridge;
  var HelpBot = window.TimbuktuHelpBot || NS.helpBot;
  var DEVICE_NAME = "DESKTOP-K0O2CC5";
  var REAL_REFRESH_MS = 20000;

  var STORAGE = {
    lang: "timbuktu.lang",
    demo: "timbuktu.demo",
    serverUrl: "timbuktu.serverUrl",
    pairingToken: "timbuktu.pairingToken",
    reduceMotion: "timbuktu.reduceMotion"
  };

  var CONNECT_DURATION_MS = 3600;
  var CONNECT_DURATION_REDUCED_MS = 900;

  /* ======================================================================
     Translations (English / Arabic)
     ====================================================================== */
  var I18N = {
    en: {
      "meta.title": "TIMBUKTU — Remote T3 Code Console",
      "a11y.skip": "Skip to content",
      "boot.loading": "Opening your console…",
      "brand.sub": "REMOTE CONSOLE",
      "lang.switchToAr": "Switch language to Arabic",
      "lang.switchToEn": "Switch language to English",
      "tab.chats": "Chats",
      "tab.agents": "Agents",
      "tab.files": "Files",
      "tab.settings": "Settings",
      "dock.label": "Main navigation",
      "hero.tag": "T3 HOST",

      "auth.eyebrow": "REMOTE CODE CONSOLE",
      "auth.title.line1": "Your desktop,",
      "auth.title.line2": "in your pocket.",
      "auth.lede": "TIMBUKTU is your private remote for T3 Code on DESKTOP-K0O2CC5. Steer chats, watch agents, and grab files — from anywhere.",
      "auth.chip.secure": "SECURE ACCESS",
      "auth.panel.title": "Sign in to TIMBUKTU",
      "auth.panel.sub": "One account. Your desktop, one tap away.",
      "auth.google": "Continue with Google",
      "auth.github": "Continue with GitHub",
      "auth.apple": "Continue with Apple",
      "auth.email": "Continue with Email",
      "auth.email.label": "Email address",
      "auth.email.placeholder": "you@example.com",
      "auth.email.submit": "Send magic link",
      "auth.email.hint": "We will email you a secure sign-in link. No password needed.",
      "auth.demo.title": "Demo Mode",
      "auth.demo.sub": "Preview the full interface offline with sample data.",
      "auth.footnote": "Pairing secrets never leave this browser.",
      "auth.feature1.title": "Local-first pairing",
      "auth.feature1.sub": "Server URL and token stay in this browser.",
      "auth.feature2.title": "One dock, full control",
      "auth.feature2.sub": "Chats, agents, and files from DESKTOP-K0O2CC5.",
      "auth.feature3.title": "Installable PWA",
      "auth.feature3.sub": "Add TIMBUKTU to your home screen in seconds.",
      "auth.notice.notConfigured": "Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js, or switch on Demo Mode to explore offline.",
      "auth.notice.sdkLoad": "Could not load the Supabase client library. Check your connection and try again, or use Demo Mode.",
      "auth.notice.needHttp": "Sign-in needs the app served over http(s). Start a local server, then try again.",
      "auth.notice.invalidEmail": "Enter a valid email address first.",
      "auth.notice.magicSent": "Magic link sent to {email}. Open it on this device to finish signing in.",
      "auth.notice.signInFailed": "Sign-in could not start. Check your Supabase provider settings and try again.",
      "auth.notice.rateLimited": "Too many attempts. Wait a moment, then try again.",
      "auth.notice.providerUnavailable": "That sign-in provider is not enabled in your Supabase project yet.",
      "auth.notice.close": "Dismiss message",
      "auth.notice.info": "Notice",
      "auth.notice.success": "Success",
      "auth.notice.error": "Error",

      "picker.eyebrow": "DEVICE PICKER",
      "picker.title": "Choose your desktop.",
      "picker.sub": "Select the machine running your T3 Code server. One tap opens a private link.",
      "picker.device.ready": "Ready",
      "picker.device.label": "T3 CODE HOST",
      "picker.device.type": "Windows PC · T3 Code Server",
      "picker.device.spec1": "Windows host",
      "picker.device.spec2": "Local token",
      "picker.device.spec3": "PWA ready",
      "picker.connect": "Connect to desktop",
      "picker.connection.title": "Connection details",
      "picker.connection.sub": "Server URL & pairing token",
      "picker.connection.demoNote": "Demo Mode skips these fields. You can still save them for a real link later.",
      "picker.connection.serverLabel": "T3 Code Server URL",
      "picker.connection.serverPlaceholder": "https://<your-device>.<your-tailnet>.ts.net",
      "picker.connection.tokenLabel": "Pairing token",
      "picker.connection.tokenPlaceholder": "Paste pairing token",
      "picker.connection.hint": "Stored only in this browser's localStorage. Never synced to Supabase or any server.",
      "picker.connection.error.url": "Enter a full server URL starting with http:// or https://.",
      "picker.connection.error.token": "Enter the pairing token shown by your T3 Code server.",
      "picker.token.show": "Show token",
      "picker.token.hide": "Hide token",
      "picker.security.title": "Yours alone.",
      "picker.security.body": "TIMBUKTU keeps your server URL and pairing token on this device. Nothing is embedded in the app.",
      "picker.security.fact1Label": "Token storage",
      "picker.security.fact1Value": "This browser only",
      "picker.security.fact2Label": "Cloud sync",
      "picker.security.fact2Value": "Off",
      "picker.signout": "Sign out",
      "picker.modeDemo": "Demo",
      "picker.modeReal": "Signed in",

      "connect.eyebrow": "OPENING PRIVATE LINK",
      "connect.title": "Connecting to",
      "connect.sub": "Authenticating your pairing token and waking the workspace.",
      "connect.demoNote": "Demo preview · simulated connection",
      "connect.progress": "Connection progress",
      "connect.step.1": "Reaching DESKTOP-K0O2CC5",
      "connect.step.2": "Authenticating pairing token",
      "connect.step.3": "Opening secure channel",
      "connect.step.4": "Syncing your workspace",
      "connect.cancel": "Cancel connection",
      "connect.retry": "Retry connection",
      "connect.error.offline": "Could not reach DESKTOP-K0O2CC5. Check that TIMBUKTU Bridge and Tailscale Serve are running, then retry.",
      "connect.error.repair": "Pairing token is invalid, expired, or already used. Create a new pairing token on DESKTOP-K0O2CC5 and edit your connection.",
      "connect.error.timeout": "Timed out waiting for DESKTOP-K0O2CC5. Check that the laptop is awake and try again.",
      "connect.error.server": "The local bridge reported an error while connecting to T3 Code. Check that T3 Code is running on DESKTOP-K0O2CC5.",
      "connect.error.invalidUrl": "Enter a valid https:// bridge URL (or loopback http://localhost) before connecting.",
      "connect.error.generic": "Connection failed. Check your Server URL and pairing token, then retry.",

      "status.running": "Running",
      "status.needs_input": "Needs input",
      "status.done": "Completed",
      "status.paused": "Paused",
      "status.queued": "Queued",
      "time.now": "now",
      "time.2m": "2m ago",
      "time.8m": "8m ago",
      "time.18m": "18m ago",
      "time.1h": "1h ago",
      "time.2h": "2h ago",
      "time.3h": "3h ago",

      "ws.status.demo": "Demo link active",
      "ws.status.real": "Live bridge connected",
      "ws.status.offline": "Bridge offline",
      "ws.status.repair": "Re-pair required",
      "live.badge": "LIVE BRIDGE",
      "live.refresh": "Refresh",
      "live.loading": "Loading from DESKTOP-K0O2CC5…",
      "live.retry": "Retry",
      "live.error.title": "Could not sync live data.",
      "live.chats.emptyTitle": "No active threads yet.",
      "live.chats.emptyBody": "Start a new chat to run a session on DESKTOP-K0O2CC5.",
      "live.chats.threadTag": "Live T3 session",
      "live.chats.loading": "Loading conversation…",
      "live.chats.emptyMessages": "No messages in this thread yet. Send a message below to start.",
      "live.chats.sending": "Sending…",
      "live.chats.sendFailed": "Could not send message. Check your connection and retry.",
      "live.chats.newFailed": "Could not start a new chat on DESKTOP-K0O2CC5.",
      "live.chats.noProject": "No active project found in T3 Code on DESKTOP-K0O2CC5.",
      "live.chats.noProvider": "No enabled AI provider and model are ready on DESKTOP-K0O2CC5.",
      "live.agents.emptyTitle": "No providers configured.",
      "live.agents.emptyBody": "No AI providers were reported by T3 Code on DESKTOP-K0O2CC5.",
      "live.agents.stat.ready": "Ready",
      "live.agents.stat.attention": "Needs setup",
      "live.agents.stat.threads": "Active chats",
      "live.agents.stat.models": "Models",
      "live.agents.unit.providers": "providers",
      "live.agents.unit.provider": "provider",
      "live.agents.unit.chats": "chats",
      "live.agents.unit.chat": "chat",
      "live.agents.unit.models": "models",
      "live.agents.unit.model": "model",
      "live.agents.available": "Available",
      "live.agents.unavailable": "Unavailable",
      "live.agents.authNeeded": "Sign-in required",
      "live.agents.driver": "Driver",
      "live.agents.version": "Version",
      "live.agents.modelsCount": "{n} models",
      "live.files.emptyTitle": "This folder is empty.",
      "live.files.emptyBody": "No files or folders were returned for this directory.",
      "live.files.noProject": "No workspace project is available to browse.",
      "live.files.folder": "Folder",
      "live.files.up": "Up one level",
      "live.files.root": "Root",
      "live.files.projectLabel": "Project",
      "live.files.loading": "Loading file…",
      "live.files.truncated": "Truncated preview (1 MiB limit)",
      "live.files.binary": "Binary files cannot be previewed as text.",
      "live.files.tooLarge": "This file is larger than the 1 MiB preview limit.",
      "live.files.readError": "Could not read this file from DESKTOP-K0O2CC5.",
      "settings.connection.status": "Bridge status",
      "settings.connection.statusConnected": "Connected",
      "settings.connection.statusOffline": "Offline",
      "settings.connection.statusRepair": "Re-pair required",
      "settings.connection.version": "T3 Code version",
      "settings.connection.repairNote": "Your pairing token expired or the bridge restarted. Create a fresh token on DESKTOP-K0O2CC5 and update Connection details.",
      "toast.messageSent": "Message sent to DESKTOP-K0O2CC5.",
      "toast.chatCreated": "New live chat started on DESKTOP-K0O2CC5.",
      "toast.refreshed": "Workspace refreshed.",
      "toast.commandCopied": "Command copied.",
      "help.openBtn": "Setup guide & Help",
      "help.troubleshootBtn": "Troubleshoot",
      "empty.badge": "BRIDGE NOT WIRED YET",
      "empty.chats.title": "No live threads yet.",
      "empty.agents.title": "No agents reporting yet.",
      "empty.files.title": "No synced files yet.",
      "empty.body": "This static shell does not call T3 Code endpoints yet. Wire your bridge to stream {tab} from DESKTOP-K0O2CC5, or preview the full experience with Demo Mode.",
      "empty.demoBtn": "Switch to Demo Mode",
      "empty.settingsBtn": "Review connection",
      "empty.noun.chats": "chats",
      "empty.noun.agents": "agent activity",
      "empty.noun.files": "file changes",

      "demoUser.name": "Demo Explorer",
      "demoUser.email": "demo@local.preview",
      "chats.eyebrow": "REMOTE SESSIONS",
      "chats.title": "Chats",
      "chats.sub": "Threads running on DESKTOP-K0O2CC5, in one place.",
      "chats.new": "New chat",
      "chats.newTitle": "New chat",
      "chats.newWelcome": "Tell the agent what to build, fix, or explain. Your message starts a new demo thread on this device.",
      "chats.summary.running": "running",
      "chats.summary.waiting": "needs you",
      "chats.summary.done": "completed",
      "chats.thread.today": "Today",
      "chats.thread.agent": "T3 Agent",
      "chats.thread.you": "You",
      "chats.thread.working": "Agent is working",
      "chats.thread.placeholder": "Message DESKTOP-K0O2CC5…",
      "chats.thread.send": "Send message",
      "chats.thread.attach": "Attach file",
      "chats.thread.back": "Close conversation",
      "chats.thread.demoTag": "Demo thread",
      "chats.tool.edited": "Edited",
      "demo.autoReply": "Demo Mode is on, so this thread lives only in your browser. Wire the T3 bridge to execute it on DESKTOP-K0O2CC5.",
      "toast.demoOnly": "Added to this demo thread — nothing was sent to your desktop.",

      "chat.auth.title": "Refactor auth middleware",
      "chat.auth.preview": "Hardening session refresh and updating the guard tests…",
      "chat.auth.m1": "Refactor the auth middleware to refresh expired sessions safely. Add tests for the race condition we saw yesterday.",
      "chat.auth.m2": "On it. I mapped the refresh flow and found two places where concurrent requests can race. I am adding a single-flight guard around token refresh now.",
      "chat.auth.m3": "The guard is in place. Running the auth test suite now — I will report back with the results.",
      "chat.pr.title": "Review PR #148: billing retries",
      "chat.pr.preview": "Draft review ready — waiting for your approval before I post it.",
      "chat.pr.m1": "Review PR #148. Focus on idempotency and retry backoff, and leave comments as a draft.",
      "chat.pr.m2": "I found one blocking issue: a retried charge can reuse an idempotency key after a timeout. I drafted a comment with a suggested fix and two smaller notes on backoff jitter.",
      "chat.pr.m3": "The draft is ready. Approve it and I will post the review to PR #148.",
      "chat.tokens.title": "Upgrade Tailwind tokens",
      "chat.tokens.preview": "Migrated colors and radii to CSS variables. All 214 tests pass.",
      "chat.tokens.m1": "Replace the hard-coded colors with the new design tokens and make sure the visual tests still pass.",
      "chat.tokens.m2": "Done. Every color and radius now reads from CSS variables, and the visual snapshot suite is green. 214 tests passed, 0 failed.",
      "chat.notes.title": "Draft v2.4 release notes",
      "chat.notes.preview": "Grouped 23 merged PRs into features, fixes, and upgrades.",
      "chat.notes.m1": "Draft release notes for v2.4 from the merged PRs since v2.3. Keep it short and developer-focused.",
      "chat.notes.m2": "Grouped 23 merged PRs into three sections. The highlights: faster cold starts, idempotent billing retries, and a new audit-log export endpoint.",
      "chat.notes.m3": "The draft is in docs/release-notes-v2.4.md. Want me to tighten the migration section?",

      "agents.eyebrow": "AUTONOMY",
      "agents.title": "Agents",
      "agents.sub": "Watch every task on DESKTOP-K0O2CC5 and step in when needed.",
      "agents.stat.active": "Active now",
      "agents.stat.needs": "Needs you",
      "agents.stat.queued": "In queue",
      "agents.stat.done": "Completed",
      "agents.stat.unit": "tasks",
      "agents.stat.unitOne": "task",
      "agents.currentStep": "Current step",
      "agents.elapsed": "Elapsed",
      "agents.action.pause": "Pause",
      "agents.action.resume": "Resume",
      "agents.action.review": "Review draft",
      "agents.action.files": "View changes",
      "agents.action.queued": "Waiting for a free slot",
      "agent.auth.title": "Refactor auth middleware",
      "agent.auth.desc": "Single-flight session refresh with new guard tests.",
      "agent.auth.step": "Running the auth test suite",
      "agent.pr.title": "Review PR #148: billing retries",
      "agent.pr.desc": "Draft review on idempotency and retry backoff.",
      "agent.pr.step": "Waiting for your approval",
      "agent.tokens.title": "Upgrade Tailwind tokens",
      "agent.tokens.desc": "Hard-coded colors moved to CSS variables.",
      "agent.tokens.step": "All 214 tests passed",
      "agent.sweep.title": "Nightly test sweep",
      "agent.sweep.desc": "Full regression run across orbit-api and atlas-web.",
      "agent.sweep.step": "Queued behind the auth task",
      "toast.agentPaused": "Agent paused. It will wait for you.",
      "toast.agentResumed": "Agent resumed.",
      "toast.connected": "Link established with DESKTOP-K0O2CC5.",
      "toast.connectingCancelled": "Connection cancelled.",

      "files.eyebrow": "WORKSPACE OUTPUT",
      "files.title": "Files",
      "files.sub": "Recent changes written by agents on DESKTOP-K0O2CC5.",
      "files.searchPlaceholder": "Search files…",
      "files.searchLabel": "Search files",
      "files.filter.label": "Filter by file type",
      "files.filter.all": "All",
      "files.filter.code": "Code",
      "files.filter.docs": "Docs",
      "files.filter.config": "Config",
      "files.count": "Showing {shown} of {total} files",
      "files.empty.title": "No files found",
      "files.empty.body": "Try a different name or clear the filters.",
      "files.empty.clear": "Clear filters",
      "files.preview.lines": "{n} lines",
      "files.preview.writtenBy": "Written in",
      "files.preview.copy": "Copy path",
      "files.preview.ask": "Open related chat",
      "files.preview.codeLabel": "File contents",
      "toast.pathCopied": "File path copied.",
      "toast.copyFailed": "Could not copy automatically. Select the path and copy it manually.",

      "settings.eyebrow": "CONTROL ROOM",
      "settings.title": "Settings",
      "settings.sub": "Account, connection, and preferences for this device.",
      "settings.account.title": "Account",
      "settings.account.fallbackName": "T3 User",
      "settings.account.demoNote": "You are exploring a local preview. No account or network request is involved.",
      "settings.account.realNote": "Signed in with Supabase Auth. Pairing details never sync to your account.",
      "settings.account.chipDemo": "Demo Mode",
      "settings.account.chipReal": "Signed in",
      "settings.connection.title": "Desktop connection",
      "settings.connection.device": "Device",
      "settings.connection.url": "Server URL",
      "settings.connection.token": "Pairing token",
      "settings.connection.notSet": "Not set",
      "settings.connection.tokenSaved": "Saved locally",
      "settings.connection.note": "Stored only in this browser's localStorage. Never synced to Supabase or any server.",
      "settings.connection.demoNote": "Demo Mode is using simulated data. Saved details stay here for a real link.",
      "settings.connection.edit": "Edit connection",
      "settings.prefs.title": "Preferences",
      "settings.prefs.language": "Language",
      "settings.prefs.languageSub": "Switch between English and Arabic. Layout mirrors instantly.",
      "settings.prefs.demo": "Demo Mode",
      "settings.prefs.demoSub": "Preview with local sample data, no account needed.",
      "settings.prefs.motion": "Reduce motion",
      "settings.prefs.motionSub": "Calms background and transition animations.",
      "settings.prefs.install": "Install TIMBUKTU",
      "settings.prefs.installSub": "Add the app to your home screen for a standalone window.",
      "settings.prefs.installBtn": "Install",
      "settings.data.title": "Data & access",
      "settings.data.note": "Forgetting clears the saved URL and pairing token from this browser only.",
      "settings.data.forget": "Forget saved connection",
      "settings.data.signout": "Sign out",
      "settings.data.exitDemo": "Exit Demo Mode",
      "toast.demoOn": "Demo Mode on — exploring with local sample data.",
      "toast.demoOff": "Demo Mode off.",
      "toast.signedOut": "Signed out. See you soon.",
      "toast.forgotten": "Saved server URL and pairing token removed from this browser.",
      "toast.installed": "TIMBUKTU installed. Open it from your home screen."
    },
    ar: {
      "meta.title": "تمبكتو — وحدة تحكم T3 Code عن بُعد",
      "a11y.skip": "تخطَّ إلى المحتوى",
      "boot.loading": "جارٍ فتح وحدة التحكم…",
      "brand.sub": "تحكّم عن بُعد",
      "lang.switchToAr": "التبديل إلى اللغة العربية",
      "lang.switchToEn": "التبديل إلى اللغة الإنجليزية",
      "tab.chats": "المحادثات",
      "tab.agents": "الوكلاء",
      "tab.files": "الملفات",
      "tab.settings": "الإعدادات",
      "dock.label": "التنقل الرئيسي",
      "hero.tag": "مضيف T3",

      "auth.eyebrow": "وحدة تحكم برمجية عن بُعد",
      "auth.title.line1": "سطح مكتبك،",
      "auth.title.line2": "في جيبك.",
      "auth.lede": "تمبكتو هو جهاز التحكم الخاص بك عن بُعد في \u2066T3 Code\u2069 على \u2066DESKTOP-K0O2CC5\u2069. أدر المحادثات، تابع الوكلاء، وتصفّح الملفات — من أي مكان.",
      "auth.chip.secure": "وصول آمن",
      "auth.panel.title": "سجّل الدخول إلى تمبكتو",
      "auth.panel.sub": "حساب واحد. سطح مكتبك على بُعد لمسة واحدة.",
      "auth.google": "المتابعة باستخدام Google",
      "auth.github": "المتابعة باستخدام GitHub",
      "auth.apple": "المتابعة باستخدام Apple",
      "auth.email": "المتابعة باستخدام البريد الإلكتروني",
      "auth.email.label": "عنوان البريد الإلكتروني",
      "auth.email.placeholder": "you@example.com",
      "auth.email.submit": "أرسل رابط الدخول",
      "auth.email.hint": "سنرسل إليك رابط دخول آمنًا عبر البريد. لا حاجة إلى كلمة مرور.",
      "auth.demo.title": "الوضع التجريبي",
      "auth.demo.sub": "استعرض الواجهة الكاملة دون اتصال ببيانات تجريبية.",
      "auth.footnote": "أسرار الاقتران لا تغادر هذا المتصفح.",
      "auth.feature1.title": "اقتران محلي أولًا",
      "auth.feature1.sub": "يبقى رابط الخادم والرمز في هذا المتصفح.",
      "auth.feature2.title": "رصيف واحد، تحكّم كامل",
      "auth.feature2.sub": "المحادثات والوكلاء والملفات من \u2066DESKTOP-K0O2CC5\u2069.",
      "auth.feature3.title": "تطبيق PWA قابل للتثبيت",
      "auth.feature3.sub": "أضف تمبكتو إلى شاشتك الرئيسية في ثوانٍ.",
      "auth.notice.notConfigured": "لم يتم إعداد \u2066Supabase\u2069 بعد. أضف \u2066SUPABASE_URL\u2069 و\u2066SUPABASE_ANON_KEY\u2069 في \u2066js/config.js\u2069، أو فعّل الوضع التجريبي للاستكشاف دون اتصال.",
      "auth.notice.sdkLoad": "تعذّر تحميل مكتبة عميل \u2066Supabase\u2069. تحقّق من اتصالك وحاول مجددًا، أو استخدم الوضع التجريبي.",
      "auth.notice.needHttp": "يتطلب تسجيل الدخول تشغيل التطبيق عبر \u2066http(s)\u2069. شغّل خادمًا محليًا ثم حاول مجددًا.",
      "auth.notice.invalidEmail": "أدخل بريدًا إلكترونيًا صالحًا أولًا.",
      "auth.notice.magicSent": "أُرسل رابط الدخول السحري إلى \u2066{email}\u2069. افتحه على هذا الجهاز لإكمال تسجيل الدخول.",
      "auth.notice.signInFailed": "تعذّر بدء تسجيل الدخول. تحقّق من إعدادات المزوّد في \u2066Supabase\u2069 وحاول مجددًا.",
      "auth.notice.rateLimited": "محاولات كثيرة جدًا. انتظر قليلًا ثم حاول مجددًا.",
      "auth.notice.providerUnavailable": "مزوّد تسجيل الدخول هذا غير مفعّل في مشروع \u2066Supabase\u2069 بعد.",
      "auth.notice.close": "إغلاق الرسالة",
      "auth.notice.info": "تنبيه",
      "auth.notice.success": "تم",
      "auth.notice.error": "خطأ",

      "picker.eyebrow": "اختيار الجهاز",
      "picker.title": "اختر سطح مكتبك.",
      "picker.sub": "اختر الجهاز الذي يشغّل خادم \u2066T3 Code\u2069. لمسة واحدة تفتح اتصالًا خاصًا.",
      "picker.device.ready": "جاهز",
      "picker.device.label": "مضيف T3 CODE",
      "picker.device.type": "حاسوب Windows · خادم T3 Code",
      "picker.device.spec1": "مضيف Windows",
      "picker.device.spec2": "رمز محلي",
      "picker.device.spec3": "يدعم PWA",
      "picker.connect": "اتصل بسطح المكتب",
      "picker.connection.title": "تفاصيل الاتصال",
      "picker.connection.sub": "رابط الخادم ورمز الاقتران",
      "picker.connection.demoNote": "يتخطى الوضع التجريبي هذين الحقلين. يمكنك مع ذلك حفظهما لاتصال حقيقي لاحقًا.",
      "picker.connection.serverLabel": "رابط خادم T3 Code",
      "picker.connection.serverPlaceholder": "https://<your-device>.<your-tailnet>.ts.net",
      "picker.connection.tokenLabel": "رمز الاقتران",
      "picker.connection.tokenPlaceholder": "الصق رمز الاقتران",
      "picker.connection.hint": "يُحفظ فقط في \u2066localStorage\u2069 داخل هذا المتصفح. لا يُزامَن مع \u2066Supabase\u2069 أو أي خادم.",
      "picker.connection.error.url": "أدخل رابط خادم كاملًا يبدأ بـ \u2066http://\u2069 أو \u2066https://\u2069.",
      "picker.connection.error.token": "أدخل رمز الاقتران الظاهر في خادم \u2066T3 Code\u2069.",
      "picker.token.show": "إظهار الرمز",
      "picker.token.hide": "إخفاء الرمز",
      "picker.security.title": "ملكك وحدك.",
      "picker.security.body": "يحتفظ تمبكتو برابط الخادم ورمز الاقتران على هذا الجهاز. لا شيء مضمّن داخل التطبيق.",
      "picker.security.fact1Label": "تخزين الرمز",
      "picker.security.fact1Value": "هذا المتصفح فقط",
      "picker.security.fact2Label": "المزامنة السحابية",
      "picker.security.fact2Value": "متوقفة",
      "picker.signout": "تسجيل الخروج",
      "picker.modeDemo": "تجريبي",
      "picker.modeReal": "مسجّل الدخول",

      "connect.eyebrow": "فتح اتصال خاص",
      "connect.title": "جارٍ الاتصال بـ",
      "connect.sub": "التحقق من رمز الاقتران وإيقاظ مساحة العمل.",
      "connect.demoNote": "معاينة تجريبية · اتصال محاكى",
      "connect.progress": "تقدّم الاتصال",
      "connect.step.1": "الوصول إلى \u2066DESKTOP-K0O2CC5\u2069",
      "connect.step.2": "التحقق من رمز الاقتران",
      "connect.step.3": "فتح قناة آمنة",
      "connect.step.4": "مزامنة مساحة العمل",
      "connect.cancel": "إلغاء الاتصال",
      "connect.retry": "إعادة المحاولة",
      "connect.error.offline": "تعذّر الوصول إلى \u2066DESKTOP-K0O2CC5\u2069. تأكّد من تشغيل \u2066TIMBUKTU Bridge\u2069 و\u2066Tailscale Serve\u2069 ثم أعد المحاولة.",
      "connect.error.repair": "رمز الاقتران غير صالح أو منتهي الصلاحية أو استُخدم مسبقًا. أنشئ رمز اقتران جديدًا على \u2066DESKTOP-K0O2CC5\u2069 وعدّل الاتصال.",
      "connect.error.timeout": "انتهت مهلة الاتصال بـ \u2066DESKTOP-K0O2CC5\u2069. تأكّد من أن الجهاز يعمل وحاول مجددًا.",
      "connect.error.server": "أبلغ الجسر المحلي عن خطأ أثناء الاتصال بـ \u2066T3 Code\u2069. تأكّد من تشغيل \u2066T3 Code\u2069 على \u2066DESKTOP-K0O2CC5\u2069.",
      "connect.error.invalidUrl": "أدخل رابط جسر صالحًا يبدأ بـ \u2066https://\u2069 (أو \u2066http://localhost\u2069 محليًا) قبل الاتصال.",
      "connect.error.generic": "فشل الاتصال. تحقّق من رابط الخادم ورمز الاقتران ثم أعد المحاولة.",

      "status.running": "قيد التشغيل",
      "status.needs_input": "بانتظار ردك",
      "status.done": "مكتمل",
      "status.paused": "متوقف مؤقتًا",
      "status.queued": "في الانتظار",
      "time.now": "الآن",
      "time.2m": "قبل دقيقتين",
      "time.8m": "قبل 8 دقائق",
      "time.18m": "قبل 18 دقيقة",
      "time.1h": "قبل ساعة",
      "time.2h": "قبل ساعتين",
      "time.3h": "قبل 3 ساعات",

      "ws.status.demo": "الاتصال التجريبي نشط",
      "ws.status.real": "الجسر المباشر متصل",
      "ws.status.offline": "الجسر غير متصل",
      "ws.status.repair": "يلزم إعادة الاقتران",
      "live.badge": "اتصال مباشر",
      "live.refresh": "تحديث",
      "live.loading": "جارٍ التحميل من \u2066DESKTOP-K0O2CC5\u2069…",
      "live.retry": "إعادة المحاولة",
      "live.error.title": "تعذّرت مزامنة البيانات المباشرة.",
      "live.chats.emptyTitle": "لا توجد محادثات نشطة بعد.",
      "live.chats.emptyBody": "ابدأ محادثة جديدة لتشغيل جلسة على \u2066DESKTOP-K0O2CC5\u2069.",
      "live.chats.threadTag": "جلسة T3 مباشرة",
      "live.chats.loading": "جارٍ تحميل المحادثة…",
      "live.chats.emptyMessages": "لا توجد رسائل في هذه المحادثة بعد. أرسل رسالة أدناه للبدء.",
      "live.chats.sending": "جارٍ الإرسال…",
      "live.chats.sendFailed": "تعذّر إرسال الرسالة. تحقّق من اتصالك وأعد المحاولة.",
      "live.chats.newFailed": "تعذّر بدء محادثة جديدة على \u2066DESKTOP-K0O2CC5\u2069.",
      "live.chats.noProject": "لا يوجد مشروع نشط في \u2066T3 Code\u2069 على \u2066DESKTOP-K0O2CC5\u2069.",
      "live.chats.noProvider": "لا يوجد مزوّد ذكاء اصطناعي ونموذج جاهز على \u2066DESKTOP-K0O2CC5\u2069.",
      "live.agents.emptyTitle": "لا يوجد مزوّدون مُعدّون.",
      "live.agents.emptyBody": "لم يُبلّغ \u2066T3 Code\u2069 على \u2066DESKTOP-K0O2CC5\u2069 عن أي مزوّدين.",
      "live.agents.stat.ready": "جاهز",
      "live.agents.stat.attention": "يحتاج إعدادًا",
      "live.agents.stat.threads": "محادثات نشطة",
      "live.agents.stat.models": "النماذج",
      "live.agents.unit.providers": "مزوّدين",
      "live.agents.unit.provider": "مزوّد",
      "live.agents.unit.chats": "محادثات",
      "live.agents.unit.chat": "محادثة",
      "live.agents.unit.models": "نماذج",
      "live.agents.unit.model": "نموذج",
      "live.agents.available": "متاح",
      "live.agents.unavailable": "غير متاح",
      "live.agents.authNeeded": "يلزم تسجيل الدخول",
      "live.agents.driver": "المحرّك",
      "live.agents.version": "الإصدار",
      "live.agents.modelsCount": "{n} نموذج",
      "live.files.emptyTitle": "هذا المجلد فارغ.",
      "live.files.emptyBody": "لم تُرجَع أي ملفات أو مجلدات لهذا المسار.",
      "live.files.noProject": "لا يوجد مشروع متاح للاستعراض.",
      "live.files.folder": "مجلد",
      "live.files.up": "المستوى الأعلى",
      "live.files.root": "الجذر",
      "live.files.projectLabel": "المشروع",
      "live.files.loading": "جارٍ تحميل الملف…",
      "live.files.truncated": "معاينة مقتطعة (حد 1 ميغابايت)",
      "live.files.binary": "لا يمكن معاينة الملفات الثنائية كنص.",
      "live.files.tooLarge": "يتجاوز هذا الملف حد المعاينة البالغ 1 ميغابايت.",
      "live.files.readError": "تعذّرت قراءة هذا الملف من \u2066DESKTOP-K0O2CC5\u2069.",
      "settings.connection.status": "حالة الجسر",
      "settings.connection.statusConnected": "متصل",
      "settings.connection.statusOffline": "غير متصل",
      "settings.connection.statusRepair": "يلزم إعادة الاقتران",
      "settings.connection.version": "إصدار T3 Code",
      "settings.connection.repairNote": "انتهت صلاحية رمز الاقتران أو أُعيد تشغيل الجسر. أنشئ رمزًا جديدًا على \u2066DESKTOP-K0O2CC5\u2069 وحدّث تفاصيل الاتصال.",
      "toast.messageSent": "أُرسلت الرسالة إلى \u2066DESKTOP-K0O2CC5\u2069.",
      "toast.chatCreated": "بدأت محادثة مباشرة جديدة على \u2066DESKTOP-K0O2CC5\u2069.",
      "toast.refreshed": "تم تحديث مساحة العمل.",
      "toast.commandCopied": "نُسخ الأمر.",
      "help.openBtn": "دليل الإعداد والمساعدة",
      "help.troubleshootBtn": "حل المشكلة",
      "empty.badge": "جسر البيانات غير موصول بعد",
      "empty.chats.title": "لا توجد محادثات مباشرة بعد.",
      "empty.agents.title": "لا يوجد وكلاء يُبلّغون بعد.",
      "empty.files.title": "لا توجد ملفات متزامنة بعد.",
      "empty.body": "لا تستدعي هذه الواجهة الثابتة نقاط اتصال \u2066T3 Code\u2069 بعد. اربط الجسر لبث {tab} من \u2066DESKTOP-K0O2CC5\u2069، أو استكشف التجربة الكاملة عبر الوضع التجريبي.",
      "empty.demoBtn": "التبديل إلى الوضع التجريبي",
      "empty.settingsBtn": "مراجعة الاتصال",
      "empty.noun.chats": "المحادثات",
      "empty.noun.agents": "نشاط الوكلاء",
      "empty.noun.files": "تغيّرات الملفات",

      "demoUser.name": "مستكشف تجريبي",
      "demoUser.email": "demo@local.preview",
      "chats.eyebrow": "الجلسات عن بُعد",
      "chats.title": "المحادثات",
      "chats.sub": "كل المحادثات الجارية على \u2066DESKTOP-K0O2CC5\u2069 في مكان واحد.",
      "chats.new": "محادثة جديدة",
      "chats.newTitle": "محادثة جديدة",
      "chats.newWelcome": "أخبر الوكيل بما تريد بناءه أو إصلاحه أو شرحه. رسالتك تبدأ محادثة تجريبية جديدة على هذا الجهاز.",
      "chats.summary.running": "قيد التشغيل",
      "chats.summary.waiting": "بانتظارك",
      "chats.summary.done": "مكتملة",
      "chats.thread.today": "اليوم",
      "chats.thread.agent": "وكيل T3",
      "chats.thread.you": "أنت",
      "chats.thread.working": "الوكيل يعمل",
      "chats.thread.placeholder": "راسل \u2066DESKTOP-K0O2CC5\u2069…",
      "chats.thread.send": "إرسال الرسالة",
      "chats.thread.attach": "إرفاق ملف",
      "chats.thread.back": "إغلاق المحادثة",
      "chats.thread.demoTag": "محادثة تجريبية",
      "chats.tool.edited": "عُدّل",
      "demo.autoReply": "الوضع التجريبي مفعّل، لذا تعيش هذه المحادثة في متصفحك فقط. اربط جسر T3 لتنفيذها على \u2066DESKTOP-K0O2CC5\u2069.",
      "toast.demoOnly": "أُضيفت الرسالة إلى هذه المحادثة التجريبية — لم يُرسل شيء إلى سطح المكتب.",

      "chat.auth.title": "إعادة هيكلة وسيط المصادقة",
      "chat.auth.preview": "تقوية تجديد الجلسة وتحديث اختبارات الحماية…",
      "chat.auth.m1": "أعد هيكلة وسيط المصادقة ليجدّد الجلسات المنتهية بأمان. وأضف اختبارات لحالة التزامن التي واجهناها أمس.",
      "chat.auth.m2": "حاضر. تتبّعت مسار التجديد ووجدت موضعين حيث يمكن أن تتعارض الطلبات المتزامنة. سأضيف الآن قفلًا موحّدًا حول تجديد الرمز.",
      "chat.auth.m3": "أصبح القفل جاهزًا. أُشغّل الآن مجموعة اختبارات المصادقة وسأوافيك بالنتائج.",
      "chat.pr.title": "مراجعة طلب الدمج رقم 148: إعادة محاولات الفوترة",
      "chat.pr.preview": "مسودة المراجعة جاهزة — بانتظار موافقتك قبل نشرها.",
      "chat.pr.m1": "راجع طلب الدمج رقم 148. ركّز على منع التكرار وفترة الانتظار المتزايدة، واترك التعليقات كمسودة.",
      "chat.pr.m2": "وجدت مشكلة واحدة مانعة: قد تُعاد استخدام بصمة منع التكرار لدفعة مُعادة المحاولة بعد انتهاء المهلة. أعددت تعليقًا بالحل المقترح وملاحظتين أصغر حول تفاوت فترة الانتظار.",
      "chat.pr.m3": "المسودة جاهزة. وافق عليها وسأنشر المراجعة على طلب الدمج رقم 148.",
      "chat.tokens.title": "ترقية رموز Tailwind",
      "chat.tokens.preview": "نُقلت الألوان والزوايا إلى متغيرات CSS. نجحت الاختبارات الـ214 كلها.",
      "chat.tokens.m1": "استبدل الألوان المكتوبة يدويًا برموز التصميم الجديدة وتأكد من نجاح الاختبارات البصرية.",
      "chat.tokens.m2": "تم. أصبحت كل الألوان والزوايا تُقرأ من متغيرات CSS، ومجموعة اللقطات البصرية ناجحة. نجح 214 اختبارًا وفشل 0.",
      "chat.notes.title": "مسودة ملاحظات إصدار 2.4",
      "chat.notes.preview": "جُمعت 23 طلب دمج في ميزات وإصلاحات وترقيات.",
      "chat.notes.m1": "أعدّ ملاحظات إصدار 2.4 من طلبات الدمج المكتملة منذ الإصدار 2.3. اجعلها قصيرة وموجّهة للمطورين.",
      "chat.notes.m2": "جمعت 23 طلب دمج في ثلاثة أقسام. أبرز المستجدات: بدء تشغيل أسرع، وإعادة محاولات فوترة آمنة من التكرار، ونقطة تصدير جديدة لسجل التدقيق.",
      "chat.notes.m3": "المسودة في \u2066docs/release-notes-v2.4.md\u2069. هل تريد أن أختصر قسم الترحيل؟",

      "agents.eyebrow": "الاستقلالية",
      "agents.title": "الوكلاء",
      "agents.sub": "تابع كل مهمة على \u2066DESKTOP-K0O2CC5\u2069 وتدخّل عند الحاجة.",
      "agents.stat.active": "نشط الآن",
      "agents.stat.needs": "بانتظارك",
      "agents.stat.queued": "في الانتظار",
      "agents.stat.done": "مكتمل",
      "agents.stat.unit": "مهام",
      "agents.stat.unitOne": "مهمة",
      "agents.currentStep": "الخطوة الحالية",
      "agents.elapsed": "المدة",
      "agents.action.pause": "إيقاف مؤقت",
      "agents.action.resume": "استئناف",
      "agents.action.review": "راجع المسودة",
      "agents.action.files": "اعرض التغييرات",
      "agents.action.queued": "بانتظار مقعد متاح",
      "agent.auth.title": "إعادة هيكلة وسيط المصادقة",
      "agent.auth.desc": "تجديد موحّد للجلسات مع اختبارات حماية جديدة.",
      "agent.auth.step": "تشغيل مجموعة اختبارات المصادقة",
      "agent.pr.title": "مراجعة طلب الدمج رقم 148: إعادة محاولات الفوترة",
      "agent.pr.desc": "مسودة مراجعة حول منع التكرار وفترة إعادة المحاولة.",
      "agent.pr.step": "بانتظار موافقتك",
      "agent.tokens.title": "ترقية رموز Tailwind",
      "agent.tokens.desc": "نقل الألوان المكتوبة يدويًا إلى متغيرات CSS.",
      "agent.tokens.step": "نجحت الاختبارات الـ214 كلها",
      "agent.sweep.title": "جولة الاختبارات الليلية",
      "agent.sweep.desc": "تشغيل انحدار شامل على orbit-api وatlas-web.",
      "agent.sweep.step": "في الانتظار بعد مهمة المصادقة",
      "toast.agentPaused": "أُوقف الوكيل مؤقتًا. سينتظر عودتك.",
      "toast.agentResumed": "استُؤنف عمل الوكيل.",
      "toast.connected": "تم إنشاء الاتصال مع \u2066DESKTOP-K0O2CC5\u2069.",
      "toast.connectingCancelled": "أُلغي الاتصال.",

      "files.eyebrow": "مخرجات مساحة العمل",
      "files.title": "الملفات",
      "files.sub": "أحدث التغييرات التي كتبها الوكلاء على \u2066DESKTOP-K0O2CC5\u2069.",
      "files.searchPlaceholder": "ابحث في الملفات…",
      "files.searchLabel": "البحث في الملفات",
      "files.filter.label": "التصفية حسب نوع الملف",
      "files.filter.all": "الكل",
      "files.filter.code": "شفرة",
      "files.filter.docs": "مستندات",
      "files.filter.config": "إعدادات",
      "files.count": "عرض {shown} من {total} ملفات",
      "files.empty.title": "لم يُعثر على ملفات",
      "files.empty.body": "جرّب اسمًا مختلفًا أو امسح عوامل التصفية.",
      "files.empty.clear": "مسح عوامل التصفية",
      "files.preview.lines": "{n} سطرًا",
      "files.preview.writtenBy": "كُتب في",
      "files.preview.copy": "انسخ المسار",
      "files.preview.ask": "افتح المحادثة المرتبطة",
      "files.preview.codeLabel": "محتويات الملف",
      "toast.pathCopied": "نُسخ مسار الملف.",
      "toast.copyFailed": "تعذّر النسخ تلقائيًا. حدّد المسار وانسخه يدويًا.",

      "settings.eyebrow": "غرفة التحكم",
      "settings.title": "الإعدادات",
      "settings.sub": "الحساب والاتصال والتفضيلات على هذا الجهاز.",
      "settings.account.title": "الحساب",
      "settings.account.fallbackName": "مستخدم T3",
      "settings.account.demoNote": "أنت تستكشف معاينة محلية. لا حساب ولا طلب شبكة.",
      "settings.account.realNote": "مسجّل الدخول عبر \u2066Supabase Auth\u2069. تفاصيل الاقتران لا تُزامَن مع حسابك أبدًا.",
      "settings.account.chipDemo": "الوضع التجريبي",
      "settings.account.chipReal": "مسجّل الدخول",
      "settings.connection.title": "اتصال سطح المكتب",
      "settings.connection.device": "الجهاز",
      "settings.connection.url": "رابط الخادم",
      "settings.connection.token": "رمز الاقتران",
      "settings.connection.notSet": "غير محدد",
      "settings.connection.tokenSaved": "محفوظ محليًا",
      "settings.connection.note": "يُحفظ فقط في \u2066localStorage\u2069 داخل هذا المتصفح. لا يُزامَن مع \u2066Supabase\u2069 أو أي خادم.",
      "settings.connection.demoNote": "يستخدم الوضع التجريبي بيانات محاكاة. تبقى التفاصيل المحفوظة هنا لاتصال حقيقي.",
      "settings.connection.edit": "تعديل الاتصال",
      "settings.prefs.title": "التفضيلات",
      "settings.prefs.language": "اللغة",
      "settings.prefs.languageSub": "بدّل بين الإنجليزية والعربية. تنعكس الواجهة فورًا.",
      "settings.prefs.demo": "الوضع التجريبي",
      "settings.prefs.demoSub": "معاينة ببيانات محلية تجريبية دون الحاجة إلى حساب.",
      "settings.prefs.motion": "تقليل الحركة",
      "settings.prefs.motionSub": "تهدّئ حركات الخلفية والانتقالات.",
      "settings.prefs.install": "تثبيت تمبكتو",
      "settings.prefs.installSub": "أضف التطبيق إلى شاشتك الرئيسية ليعمل في نافذة مستقلة.",
      "settings.prefs.installBtn": "تثبيت",
      "settings.data.title": "البيانات والوصول",
      "settings.data.note": "المسح يزيل رابط الخادم والرمز المحفوظين من هذا المتصفح فقط.",
      "settings.data.forget": "امسح الاتصال المحفوظ",
      "settings.data.signout": "تسجيل الخروج",
      "settings.data.exitDemo": "الخروج من الوضع التجريبي",
      "toast.demoOn": "الوضع التجريبي مفعّل — استكشف ببيانات محلية تجريبية.",
      "toast.demoOff": "الوضع التجريبي متوقف.",
      "toast.signedOut": "تم تسجيل الخروج. إلى اللقاء قريبًا.",
      "toast.forgotten": "أُزيل رابط الخادم ورمز الاقتران المحفوظان من هذا المتصفح.",
      "toast.installed": "تم تثبيت تمبكتو. افتحه من شاشتك الرئيسية."
    }
  };

  /* ======================================================================
     State, utilities & storage
     ====================================================================== */
  var state = {
    view: "auth",
    booted: false,
    lang: "en",
    demo: false,
    reduceMotion: false,
    session: null,
    user: null,
    authInitialized: false,
    authInitPromise: null,
    authNotice: null,
    authBusy: null,
    emailOpen: false,
    emailSending: false,
    connectionOpen: false,
    connectionError: null,
    tokenVisible: false,
    tab: "chats",
    overlay: null,
    activeChatId: null,
    filePreviewId: null,
    chats: [],
    customChats: [],
    customSeq: 0,
    agents: [],
    fileFilter: "all",
    fileQuery: "",
    installPrompt: null,
    toast: null,
    connectRunId: 0,
    connectRaf: 0,
    connectProgress: 0,
    connectStep: 0,
    real: {
      connected: false,
      status: "idle",
      connectingError: null,
      device: DEVICE_NAME,
      version: "",
      scopes: [],
      expiresAt: "",
      projects: [],
      activeProjectId: "",
      chats: [],
      chatsLoaded: false,
      chatsLoading: false,
      chatsError: null,
      agents: [],
      agentsLoaded: false,
      agentsLoading: false,
      agentsError: null,
      files: [],
      filesPath: "",
      filesParentPath: null,
      filesProjectTitle: "",
      filesTruncated: false,
      filesLoaded: false,
      filesLoading: false,
      filesError: null,
      activeThread: null,
      activeFile: null,
      creatingChat: false,
      refreshTimer: 0,
      refreshSeq: 0
    },
    ambient: { raf: 0, stars: [], w: 0, h: 0, dpr: 1, ctx: null, canvas: null, last: 0 }
  };

  function createEmptyRealState() {
    return {
      connected: false,
      status: "idle",
      connectingError: null,
      device: DEVICE_NAME,
      version: "",
      scopes: [],
      expiresAt: "",
      projects: [],
      activeProjectId: "",
      chats: [],
      chatsLoaded: false,
      chatsLoading: false,
      chatsError: null,
      agents: [],
      agentsLoaded: false,
      agentsLoading: false,
      agentsError: null,
      files: [],
      filesPath: "",
      filesParentPath: null,
      filesProjectTitle: "",
      filesTruncated: false,
      filesLoaded: false,
      filesLoading: false,
      filesError: null,
      activeThread: null,
      activeFile: null,
      creatingChat: false,
      refreshTimer: 0,
      refreshSeq: 0
    };
  }

  function stopRealRefresh() {
    if (state.real && state.real.refreshTimer) {
      window.clearInterval(state.real.refreshTimer);
      state.real.refreshTimer = 0;
    }
  }

  function resetRealState(clearBridge) {
    stopRealRefresh();
    state.real = createEmptyRealState();
    if (clearBridge && Bridge && typeof Bridge.clearConnection === "function") {
      Bridge.clearConnection();
    }
  }

  function mapBridgeErrorKey(error) {
    var code = error && typeof error.code === "string" ? error.code : "";
    switch (code) {
      case "repair_required":
      case "unauthorized":
        return "connect.error.repair";
      case "offline":
      case "upstream_unreachable":
      case "upstream_disconnected":
        return "connect.error.offline";
      case "timeout":
        return "connect.error.timeout";
      case "invalid_url":
        return "connect.error.invalidUrl";
      case "server_error":
      case "upstream_error":
      case "protocol_error":
        return "connect.error.server";
      default:
        return "connect.error.generic";
    }
  }

  function isRepairError(error) {
    var code = error && typeof error.code === "string" ? error.code : "";
    return code === "repair_required" || code === "unauthorized";
  }

  function formatRelativeTime(iso) {
    if (!iso) {
      return "";
    }
    var ts = Date.parse(iso);
    if (isNaN(ts)) {
      return "";
    }
    var diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) {
      return t("time.now");
    }
    var mins = Math.floor(diffSec / 60);
    if (mins < 60) {
      return state.lang === "ar" ? "قبل " + mins + " د" : mins + "m ago";
    }
    var hours = Math.floor(mins / 60);
    if (hours < 24) {
      return state.lang === "ar" ? "قبل " + hours + " س" : hours + "h ago";
    }
    var days = Math.floor(hours / 24);
    return state.lang === "ar" ? "قبل " + days + " ي" : days + "d ago";
  }

  function formatBytes(bytes) {
    var n = Number(bytes) || 0;
    if (n < 1024) {
      return n + " B";
    }
    if (n < 1024 * 1024) {
      return (n / 1024).toFixed(1) + " KB";
    }
    return (n / (1024 * 1024)).toFixed(2) + " MB";
  }

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    var map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return map[ch];
    });
  }

  function svgIcon(name, extraClass) {
    return '<svg class="icon' + (extraClass ? " " + extraClass : "") + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.en;
    var text = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : (Object.prototype.hasOwnProperty.call(I18N.en, key) ? I18N.en[key] : key);
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, function (match, name) {
        return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match;
      });
    }
    return text;
  }

  function readStore(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function removeStore(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* Storage can be unavailable in hardened or private contexts. */
    }
  }

  function focusSelector(selector) {
    var el = typeof selector === "string" ? $(selector) : selector;
    if (!el) {
      return false;
    }
    try {
      el.focus({ preventScroll: true });
    } catch (error) {
      el.focus();
    }
    return true;
  }

  function firstNonEmpty(list) {
    for (var i = 0; i < list.length; i += 1) {
      var value = list[i];
      if (typeof value === "string" && value.trim()) {
        return value.trim();
      }
    }
    return "";
  }

  function initialOf(name, email) {
    var source = (name || email || "T").trim();
    var chars = Array.from(source);
    return (chars[0] || "T").toUpperCase();
  }

  function currentUser() {
    if (state.demo) {
      var demoName = t("demoUser.name");
      return { name: demoName, email: t("demoUser.email"), initial: initialOf(demoName) };
    }
    var user = state.user || {};
    var meta = user.user_metadata || {};
    var email = typeof user.email === "string" ? user.email : "";
    var fallback = t("settings.account.fallbackName");
    var name = firstNonEmpty([
      meta.full_name,
      meta.name,
      meta.user_name,
      meta.preferred_username,
      email ? email.split("@")[0] : "",
      fallback
    ]);
    return { name: name, email: email, initial: initialOf(name, email) };
  }

  /* ======================================================================
     Translations on static DOM
     ====================================================================== */
  function updateLangToggle() {
    var toggle = $("#lang-toggle");
    if (!toggle) {
      return;
    }
    toggle.setAttribute("aria-label", t(state.lang === "en" ? "lang.switchToAr" : "lang.switchToEn"));
    $$(".lang-opt", toggle).forEach(function (opt) {
      var isActive = opt.getAttribute("data-lang-opt") === state.lang;
      opt.classList.toggle("is-active", isActive);
      if (isActive) {
        opt.setAttribute("aria-current", "true");
      } else {
        opt.removeAttribute("aria-current");
      }
    });
  }

  function applyStaticTranslations() {
    var html = document.documentElement;
    html.setAttribute("lang", state.lang);
    html.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");
    document.title = t("meta.title");

    $$("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    $$("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    $$("[data-i18n-aria-label]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria-label")));
    });

    var demoToggle = $("#demo-toggle");
    if (demoToggle) {
      demoToggle.setAttribute("aria-label", t("auth.demo.title"));
    }
    updateLangToggle();
  }

  function captureOverlayScroll() {
    var info = { type: null, top: 0, left: 0, atBottom: true };
    if (!state.overlay) {
      return info;
    }
    info.type = state.overlay.type;
    if (state.overlay.type === "chat") {
      var body = $("#thread-body");
      if (body) {
        info.top = body.scrollTop;
        info.atBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 32;
      }
    } else if (state.overlay.type === "file") {
      var code = $(".code-view");
      if (code) {
        info.top = code.scrollTop;
        info.left = code.scrollLeft;
      }
    }
    return info;
  }

  function setLanguage(lang) {
    var next = lang === "ar" ? "ar" : "en";
    if (next === state.lang && document.documentElement.lang === next) {
      return;
    }
    var active = document.activeElement;
    var refreshSegFocus = !!(active && active.getAttribute && active.getAttribute("data-action") === "set-lang");

    state.lang = next;
    writeStore(STORAGE.lang, next);
    applyStaticTranslations();
    renderIdentity();
    renderAuthNotice();
    refreshPickerDynamic();
    renderToast();
    if (HelpBot && typeof HelpBot.refresh === "function") {
      HelpBot.refresh();
    }

    if (state.view === "workspace") {
      var overlaySnapshot = state.overlay
        ? { type: state.overlay.type, id: state.overlay.id, lastFocus: state.overlay.lastFocus }
        : null;
      var scrollSnapshot = captureOverlayScroll();
      renderWorkspace();
      if (overlaySnapshot) {
        state.overlay = overlaySnapshot;
        state.activeChatId = overlaySnapshot.type === "chat" ? overlaySnapshot.id : null;
        state.filePreviewId = overlaySnapshot.type === "file" ? overlaySnapshot.id : null;
        renderOverlay({ restoreScroll: scrollSnapshot, skipFocus: true });
      }
      if (refreshSegFocus) {
        focusSelector('.seg-btn[data-action="set-lang"][data-lang="' + next + '"]');
      }
    } else if (state.view === "connecting") {
      updateConnectVisual(state.connectProgress);
      renderConnectError();
      var steps = $$("#connect-steps li");
      steps.forEach(function (li, index) {
        var currentStep = Math.min(3, state.connectStep);
        var done = state.connectProgress >= 1;
        li.classList.toggle("is-active", !done && index === currentStep);
        li.classList.toggle("is-done", done || index < currentStep);
      });
    }
  }

  /* ======================================================================
     Toasts & auth notices
     ====================================================================== */
  function renderToast() {
    var el = $("#toast");
    var iconEl = $("#toast-icon");
    var textEl = $("#toast-text");
    var toast = state.toast;
    if (!el || !iconEl || !textEl || !toast) {
      return;
    }
    var isError = toast.type === "error";
    el.classList.toggle("is-error", isError);
    el.setAttribute("role", isError ? "alert" : "status");
    iconEl.innerHTML = svgIcon(isError ? "alert" : (toast.type === "success" ? "check-circle" : "info"), "icon-sm");
    textEl.textContent = t(toast.key, toast.vars);
  }

  function hideToast() {
    var el = $("#toast");
    if (!el) {
      return;
    }
    el.classList.remove("is-visible");
    state.toast = null;
    window.clearTimeout(showToast._hideTimer);
    showToast._hideTimer = window.setTimeout(function () {
      if (!state.toast) {
        el.hidden = true;
      }
    }, 320);
  }

  function showToast(key, type, vars) {
    var el = $("#toast");
    if (!el) {
      return;
    }
    state.toast = { key: key, type: type || "info", vars: vars || null };
    renderToast();
    el.hidden = false;
    el.classList.remove("is-visible");
    void el.offsetWidth;
    el.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    window.clearTimeout(showToast._hideTimer);
    showToast._timer = window.setTimeout(hideToast, 3800);
  }

  function renderAuthNotice() {
    var el = $("#auth-notice");
    if (!el) {
      return;
    }
    var notice = state.authNotice;
    if (!notice) {
      el.hidden = true;
      el.className = "notice";
      el.removeAttribute("role");
      el.innerHTML = "";
      return;
    }
    var type = notice.type === "error" || notice.type === "success" ? notice.type : "info";
    var iconName = type === "error" ? "alert" : (type === "success" ? "check-circle" : "info");
    var typeLabel = t("auth.notice." + type);
    el.className = "notice notice-" + type;
    el.hidden = false;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    el.innerHTML =
      '<span class="notice-icon" aria-hidden="true">' + svgIcon(iconName, "icon-xs") + "</span>" +
      '<span class="notice-copy"><strong>' + esc(typeLabel) + ":</strong> " + esc(t(notice.key, notice.vars)) + "</span>" +
      '<button type="button" class="notice-close" data-action="dismiss-notice" aria-label="' + esc(t("auth.notice.close")) + '">' +
      svgIcon("x", "icon-xs") +
      "</button>";
  }

  function showAuthNotice(type, key, vars) {
    state.authNotice = { type: type, key: key, vars: vars || null };
    renderAuthNotice();
  }

  /* ======================================================================
     Authentication UI & flow
     ====================================================================== */
  function setEmailFormOpen(open, focus) {
    state.emailOpen = !!open;
    var form = $("#email-form");
    var emailBtn = $('[data-provider="email"]');
    if (form) {
      form.hidden = !state.emailOpen;
    }
    if (emailBtn) {
      emailBtn.setAttribute("aria-expanded", String(state.emailOpen));
    }
    if (state.emailOpen && focus) {
      focusSelector("#auth-email");
    }
  }

  function syncAuthControls() {
    var busy = !!state.authBusy;
    var locked = busy || state.emailSending;
    $$(".oauth-stack [data-provider]").forEach(function (btn) {
      var provider = btn.getAttribute("data-provider");
      btn.disabled = locked;
      var loading = provider !== "email" && state.authBusy === provider;
      btn.classList.toggle("is-loading", loading);
      btn.setAttribute("aria-busy", loading ? "true" : "false");
    });
    var submit = $("#email-submit");
    if (submit) {
      submit.disabled = locked;
      submit.classList.toggle("is-loading", state.emailSending);
      submit.setAttribute("aria-busy", state.emailSending ? "true" : "false");
    }
    var emailInput = $("#auth-email");
    if (emailInput) {
      emailInput.disabled = state.emailSending;
    }
  }

  function resetAuthUi() {
    state.authNotice = null;
    state.authBusy = null;
    state.emailSending = false;
    setEmailFormOpen(false, false);
    var input = $("#auth-email");
    if (input) {
      input.value = "";
      input.removeAttribute("aria-invalid");
    }
    renderAuthNotice();
    syncAuthControls();
  }

  function mapAuthError(error) {
    var code = "";
    if (error && typeof error.code === "string") {
      code = error.code;
    } else if (typeof error === "string") {
      code = error;
    }
    switch (code) {
      case "not_configured":
        return { type: "info", key: "auth.notice.notConfigured" };
      case "sdk_load_failed":
        return { type: "error", key: "auth.notice.sdkLoad" };
      case "need_http":
        return { type: "error", key: "auth.notice.needHttp" };
      case "invalid_email":
        return { type: "error", key: "auth.notice.invalidEmail" };
      case "rate_limited":
        return { type: "error", key: "auth.notice.rateLimited" };
      case "provider_unavailable":
        return { type: "error", key: "auth.notice.providerUnavailable" };
      default:
        return { type: "error", key: "auth.notice.signInFailed" };
    }
  }

  function handleProviderClick(provider) {
    if (state.authBusy || state.emailSending) {
      return;
    }
    if (provider === "email") {
      setEmailFormOpen(!state.emailOpen, true);
      return;
    }
    if (!Auth || typeof Auth.signInWithProvider !== "function") {
      showAuthNotice("info", "auth.notice.notConfigured");
      return;
    }
    state.authBusy = provider;
    syncAuthControls();
    Promise.resolve()
      .then(function () {
        return Auth.signInWithProvider(provider);
      })
      .then(function () {
        /* Normally the browser has navigated to the provider by now. */
      }, function (error) {
        var info = mapAuthError(error);
        showAuthNotice(info.type, info.key);
      })
      .then(function () {
        if (state.authBusy === provider) {
          state.authBusy = null;
          syncAuthControls();
        }
      });
  }

  function handleEmailSubmit(event) {
    event.preventDefault();
    if (state.authBusy || state.emailSending) {
      return;
    }
    var input = $("#auth-email");
    if (!input) {
      return;
    }
    var email = String(input.value || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      input.setAttribute("aria-invalid", "true");
      showAuthNotice("error", "auth.notice.invalidEmail");
      focusSelector(input);
      return;
    }
    input.removeAttribute("aria-invalid");
    if (!Auth || typeof Auth.sendMagicLink !== "function") {
      showAuthNotice("info", "auth.notice.notConfigured");
      return;
    }
    state.emailSending = true;
    syncAuthControls();
    Promise.resolve()
      .then(function () {
        return Auth.sendMagicLink(email);
      })
      .then(function () {
        state.emailSending = false;
        syncAuthControls();
        showAuthNotice("success", "auth.notice.magicSent", { email: email });
      }, function (error) {
        state.emailSending = false;
        syncAuthControls();
        var info = mapAuthError(error);
        showAuthNotice(info.type, info.key);
      });
  }

  function initAuth() {
    if (state.authInitPromise) {
      return state.authInitPromise;
    }
    if (!Auth || typeof Auth.init !== "function") {
      state.authInitPromise = Promise.resolve({ configured: false, session: null });
      return state.authInitPromise;
    }
    state.authInitialized = true;
    state.authInitPromise = Promise.resolve()
      .then(function () {
        return Auth.init(handleAuthChange);
      })
      .then(function (result) {
        result = result || { configured: false, session: null };
        if (result.session) {
          state.session = result.session;
          state.user = result.session.user || null;
        }
        if (result.error && result.configured && state.view === "auth") {
          var info = mapAuthError({ code: result.error });
          showAuthNotice(info.type, info.key);
        }
        return result;
      })
      .catch(function () {
        return { configured: false, session: null };
      });
    return state.authInitPromise;
  }

  function handleAuthChange(session, event) {
    if (event === "SIGNED_OUT") {
      state.session = null;
      state.user = null;
      if (state.booted && !state.demo && state.view !== "auth") {
        enterAuth({ focus: true, resetUi: true });
      }
      return;
    }
    state.session = session || null;
    state.user = (session && session.user) || null;
    if (!state.booted || state.demo) {
      return;
    }
    if (event === "SIGNED_IN" && state.view === "auth") {
      enterPicker({ focus: true });
    } else if (state.view === "picker" || state.view === "workspace") {
      renderIdentity();
      if (state.view === "workspace" && !state.overlay) {
        renderWorkspace();
      }
    }
  }

  function enableDemo() {
    if (state.authBusy || state.emailSending) {
      return;
    }
    resetRealState(true);
    state.demo = true;
    writeStore(STORAGE.demo, "1");
    state.authNotice = null;
    renderAuthNotice();
    enterPicker({ focus: true });
    showToast("toast.demoOn", "info");
  }

  function disableDemo() {
    if (!state.demo || state.authBusy || state.emailSending) {
      return;
    }
    state.demo = false;
    removeStore(STORAGE.demo);
    resetRealState(true);
    stopConnecting();
    clearOverlayState();
    resetAuthUi();
    setView("auth");
    renderIdentity();
    window.scrollTo(0, 0);
    focusViewHeading("#auth-heading");
    initAuth().then(function (result) {
      if (state.demo) {
        return;
      }
      var session = (result && result.session) || state.session;
      if (session) {
        state.session = session;
        state.user = session.user || state.user;
        if (state.view === "auth") {
          enterPicker({ focus: true });
        }
      }
      showToast("toast.demoOff", "info");
    });
  }

  function handleSignOut() {
    if (state.authBusy || state.emailSending) {
      return;
    }
    var notifyAuth = state.authInitialized && Auth && typeof Auth.signOut === "function";
    resetRealState(true);
    state.demo = false;
    removeStore(STORAGE.demo);
    state.session = null;
    state.user = null;
    resetAuthUi();
    enterAuth({ focus: true, resetUi: false });
    if (notifyAuth) {
      try {
        Promise.resolve(Auth.signOut()).catch(function () {
          /* Local cleanup already happened. */
        });
      } catch (error) {
        /* Nothing else to do. */
      }
    }
    showToast("toast.signedOut", "success");
  }

  /* ======================================================================
     Views, identity & boot
     ====================================================================== */
  function focusViewHeading(selector) {
    var el = typeof selector === "string" ? $(selector) : selector;
    if (!el) {
      return;
    }
    if (!el.hasAttribute("tabindex")) {
      el.setAttribute("tabindex", "-1");
    }
    try {
      el.focus({ preventScroll: true });
    } catch (error) {
      el.focus();
    }
  }

  function clearOverlayState() {
    state.overlay = null;
    state.activeChatId = null;
    state.filePreviewId = null;
    var root = $("#overlay-root");
    if (root) {
      root.innerHTML = "";
    }
    document.body.classList.remove("overlay-open");
  }

  function setView(view) {
    state.view = view;
    document.body.dataset.view = view;
    $$(".view").forEach(function (section) {
      var active = section.getAttribute("data-view") === view;
      section.hidden = !active;
      section.classList.toggle("is-active", active);
    });
    var topbarDevice = $("#topbar-device");
    if (topbarDevice) {
      topbarDevice.hidden = view !== "workspace";
    }
    if (view !== "workspace") {
      stopRealRefresh();
      clearOverlayState();
    }
    if (HelpBot && typeof HelpBot.close === "function") {
      HelpBot.close({ restoreFocus: false });
    }
    if (view === "workspace") {
      window.requestAnimationFrame(function () {
        positionDockGlider(true);
      });
    }
  }

  function stopConnecting() {
    state.connectRunId += 1;
    if (state.connectRaf) {
      window.cancelAnimationFrame(state.connectRaf);
      state.connectRaf = 0;
    }
    if (Bridge && typeof Bridge.abortAll === "function") {
      Bridge.abortAll();
    }
  }

  function enterAuth(opts) {
    opts = opts || {};
    stopConnecting();
    clearOverlayState();
    if (opts.resetUi !== false) {
      resetAuthUi();
    }
    setView("auth");
    renderIdentity();
    window.scrollTo(0, 0);
    if (opts.focus) {
      focusViewHeading("#auth-heading");
    }
  }

  function renderIdentity() {
    var user = currentUser();
    var isDemo = state.demo;
    var modeClass = "mode-pill " + (isDemo ? "mode-demo" : "mode-real");
    var modeText = t(isDemo ? "picker.modeDemo" : "picker.modeReal");

    var pickerAvatar = $("#picker-avatar");
    if (pickerAvatar) {
      pickerAvatar.textContent = user.initial;
    }
    var pickerName = $("#picker-user-name");
    if (pickerName) {
      pickerName.textContent = user.name;
    }
    var pickerEmail = $("#picker-user-email");
    if (pickerEmail) {
      pickerEmail.textContent = user.email;
      pickerEmail.hidden = !user.email;
    }
    var pickerPill = $("#picker-mode-pill");
    if (pickerPill) {
      pickerPill.className = modeClass;
      pickerPill.textContent = modeText;
    }
    var pickerSignoutLabel = $("#picker-signout-label");
    if (pickerSignoutLabel) {
      pickerSignoutLabel.textContent = t("picker.signout");
    }

    var wsPill = $("#ws-mode-pill");
    if (wsPill) {
      wsPill.className = modeClass;
      wsPill.textContent = modeText;
    }
    var wsAvatar = $("#ws-avatar");
    if (wsAvatar) {
      wsAvatar.textContent = user.initial;
    }
    var wsStatus = $("#ws-status-text");
    if (wsStatus) {
      if (isDemo) {
        wsStatus.textContent = t("ws.status.demo");
      } else if (state.real.status === "repair") {
        wsStatus.textContent = t("ws.status.repair");
      } else if (state.real.status === "offline") {
        wsStatus.textContent = t("ws.status.offline");
      } else {
        wsStatus.textContent = t("ws.status.real");
      }
    }
  }

  /* ======================================================================
     Device picker & connection details
     ====================================================================== */
  function savedConnection() {
    return {
      url: String(readStore(STORAGE.serverUrl) || "").trim(),
      token: String(readStore(STORAGE.pairingToken) || "").trim()
    };
  }

  function isValidHttpUrl(value) {
    var text = String(value || "").trim();
    // Hard-block dangerous schemes before any URL parsing.
    if (/^(javascript|data|vbscript|file|blob|about|chrome|view-source)\s*:/i.test(text)) {
      return false;
    }
    if (/\s/.test(text)) {
      return false;
    }
    var parsed;
    try {
      parsed = new URL(text);
    } catch (error) {
      return false;
    }
    if (parsed.protocol === "https:") {
      // HTTPS is allowed anywhere, but never with embedded credentials.
      return !!parsed.hostname && !parsed.username && !parsed.password;
    }
    if (parsed.protocol === "http:") {
      // Plain HTTP is allowed only for loopback development hosts.
      var host = (parsed.hostname || "").toLowerCase();
      return (
        (host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]") &&
        !parsed.username &&
        !parsed.password
      );
    }
    return false;
  }

  function setTokenVisible(visible) {
    state.tokenVisible = !!visible;
    var input = $("#pairing-token");
    var button = $("#token-reveal");
    if (input) {
      input.type = state.tokenVisible ? "text" : "password";
    }
    if (button) {
      button.setAttribute("aria-pressed", String(state.tokenVisible));
      button.setAttribute("aria-label", t(state.tokenVisible ? "picker.token.hide" : "picker.token.show"));
      button.innerHTML = svgIcon(state.tokenVisible ? "eye-off" : "eye", "icon-sm");
    }
  }

  function renderConnectionError() {
    var errorEl = $("#connection-error");
    var urlField = $("#field-url");
    var tokenField = $("#field-token");
    var urlInput = $("#server-url");
    var tokenInput = $("#pairing-token");
    if (urlField) {
      urlField.classList.remove("is-invalid");
    }
    if (tokenField) {
      tokenField.classList.remove("is-invalid");
    }
    if (urlInput) {
      urlInput.removeAttribute("aria-invalid");
    }
    if (tokenInput) {
      tokenInput.removeAttribute("aria-invalid");
    }
    if (!errorEl) {
      return;
    }
    var error = state.connectionError;
    if (!error) {
      errorEl.hidden = true;
      errorEl.textContent = "";
      return;
    }
    error.fields.forEach(function (fieldName) {
      var field = fieldName === "url" ? urlField : tokenField;
      var input = fieldName === "url" ? urlInput : tokenInput;
      if (field) {
        field.classList.add("is-invalid");
      }
      if (input) {
        input.setAttribute("aria-invalid", "true");
      }
    });
    errorEl.textContent = t(error.key);
    errorEl.hidden = false;
  }

  function setConnectionOpen(open, opts) {
    opts = opts || {};
    state.connectionOpen = !!open;
    var toggle = $("#connection-toggle");
    var form = $("#connection-form");
    var demoNote = $("#connection-demo-note");
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(state.connectionOpen));
    }
    if (form) {
      form.hidden = !state.connectionOpen;
    }
    if (demoNote) {
      demoNote.hidden = !state.demo;
    }
    if (state.connectionOpen && opts.focus) {
      var urlInput = $("#server-url");
      var tokenInput = $("#pairing-token");
      var target = urlInput;
      if (urlInput && urlInput.value.trim() && tokenInput && !tokenInput.value.trim()) {
        target = tokenInput;
      }
      focusSelector(target);
    }
  }

  function refreshPickerDynamic() {
    var demoNote = $("#connection-demo-note");
    if (demoNote) {
      demoNote.hidden = !state.demo;
    }
    setTokenVisible(state.tokenVisible);
    renderConnectionError();
  }

  function enterPicker(opts) {
    opts = opts || {};
    stopConnecting();
    clearOverlayState();
    setView("picker");

    var saved = savedConnection();
    var urlInput = $("#server-url");
    var tokenInput = $("#pairing-token");
    if (urlInput) {
      urlInput.value = saved.url;
    }
    if (tokenInput) {
      tokenInput.value = saved.token;
    }
    state.connectionError = null;
    state.tokenVisible = false;
    refreshPickerDynamic();
    renderIdentity();

    var openPanel = opts.openConnection === true || (state.demo && !saved.url && !saved.token);
    setConnectionOpen(openPanel, { focus: !!(opts.focusConnection && openPanel) });
    window.scrollTo(0, 0);

    if (opts.focus && !(openPanel && opts.focusConnection)) {
      focusViewHeading("#picker-heading");
    }
  }

  function handleConnect() {
    var urlInput = $("#server-url");
    var tokenInput = $("#pairing-token");
    if (!urlInput || !tokenInput) {
      return;
    }
    var rawUrl = urlInput.value.trim();
    var rawToken = tokenInput.value.trim();
    var urlOk = isValidHttpUrl(rawUrl);
    var tokenOk = rawToken.length > 0;

    if (!state.demo) {
      if (!urlOk || !tokenOk) {
        state.connectionError = {
          fields: (urlOk ? [] : ["url"]).concat(tokenOk ? [] : ["token"]),
          key: urlOk ? "picker.connection.error.token" : "picker.connection.error.url"
        };
        renderConnectionError();
        focusSelector(urlOk ? tokenInput : urlInput);
        return;
      }
      urlInput.value = rawUrl;
      tokenInput.value = rawToken;
      writeStore(STORAGE.serverUrl, rawUrl);
      writeStore(STORAGE.pairingToken, rawToken);
    } else if (urlOk && tokenOk) {
      /* Demo Mode skips validation, but still saves a complete pair for later. */
      urlInput.value = rawUrl;
      tokenInput.value = rawToken;
      writeStore(STORAGE.serverUrl, rawUrl);
      writeStore(STORAGE.pairingToken, rawToken);
    }

    state.connectionError = null;
    renderConnectionError();
    startConnecting();
  }

  /* ======================================================================
     Connecting flow (simulated in Demo Mode; live bridge handshake in Real Mode)
     ====================================================================== */
  function renderConnectError() {
    var errEl = $("#connect-error");
    var actionsEl = $("#connect-error-actions");
    var errKey = state.real && state.real.connectingError;
    if (!errEl || !actionsEl) {
      return;
    }
    if (!errKey || state.demo) {
      errEl.hidden = true;
      errEl.textContent = "";
      actionsEl.hidden = true;
      return;
    }
    errEl.textContent = t(errKey);
    errEl.hidden = false;
    actionsEl.hidden = false;
  }

  function updateConnectVisual(progress) {
    var value = Math.max(0, Math.min(1, Number(progress) || 0));
    state.connectProgress = value;
    var pct = Math.round(value * 100);
    var fill = $("#connect-progress-fill");
    var percent = $("#connect-percent");
    var track = $("#connect-progress");
    var label = $("#connect-status-label");
    var steps = $$("#connect-steps li");
    var stepIndex = value >= 1 ? 4 : Math.min(3, Math.floor(value * 4));
    state.connectStep = stepIndex;

    if (fill) {
      fill.style.width = (value * 100).toFixed(2) + "%";
    }
    if (percent) {
      percent.textContent = pct + "%";
    }
    if (track) {
      track.setAttribute("aria-valuenow", String(pct));
      track.setAttribute("aria-valuetext", pct + "%");
    }
    if (label) {
      label.textContent = t("connect.step." + (Math.min(stepIndex, 3) + 1));
    }
    steps.forEach(function (item, index) {
      var done = value >= 1 || index < stepIndex;
      var active = value < 1 && index === stepIndex;
      item.classList.toggle("is-done", done);
      item.classList.toggle("is-active", active);
      if (active) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function finishConnecting(runId) {
    if (runId !== state.connectRunId) {
      return;
    }
    state.connectRunId += 1;
    state.connectRaf = 0;
    enterWorkspace();
  }

  function startRealConnecting(runId) {
    var saved = savedConnection();
    resetRealState(true);
    state.real.status = "connecting";
    renderConnectError();
    updateConnectVisual(0.18);

    if (!Bridge || typeof Bridge.connect !== "function") {
      state.real.status = "offline";
      state.real.connectingError = "connect.error.generic";
      renderConnectError();
      return;
    }

    Bridge.connect(saved.url, saved.token)
      .then(function (info) {
        if (runId !== state.connectRunId || state.view !== "connecting") {
          return null;
        }
        state.real.connected = true;
        state.real.status = "connected";
        state.real.device = (info && info.device) || DEVICE_NAME;
        state.real.version = (info && info.version) || "";
        state.real.scopes = Array.isArray(info && info.scopes) ? info.scopes : [];
        state.real.expiresAt = (info && info.expiresAt) || "";
        updateConnectVisual(0.58);

        return Promise.all([
          Bridge.getChats().then(
            function (data) {
              state.real.chats = Array.isArray(data && data.chats) ? data.chats : [];
              state.real.projects = Array.isArray(data && data.projects) ? data.projects : [];
              if (!state.real.activeProjectId && state.real.projects.length) {
                state.real.activeProjectId = state.real.projects[0].id;
              }
              state.real.chatsLoaded = true;
              state.real.chatsError = null;
            },
            function (err) {
              state.real.chatsError = mapBridgeErrorKey(err);
              if (isRepairError(err)) {
                throw err;
              }
            }
          ),
          Bridge.getAgents().then(
            function (data) {
              state.real.agents = Array.isArray(data && data.agents) ? data.agents : [];
              state.real.agentsLoaded = true;
              state.real.agentsError = null;
            },
            function (err) {
              state.real.agentsError = mapBridgeErrorKey(err);
              if (isRepairError(err)) {
                throw err;
              }
            }
          )
        ]).then(function () {
          if (runId !== state.connectRunId || state.view !== "connecting") {
            return null;
          }
          updateConnectVisual(0.84);
          if (state.real.activeProjectId) {
            return Bridge.listFiles(state.real.activeProjectId, "").then(
              function (data) {
                state.real.files = Array.isArray(data && data.entries) ? data.entries : [];
                state.real.filesPath = (data && data.path) || "";
                state.real.filesParentPath = data && data.parentPath != null ? data.parentPath : null;
                state.real.filesProjectTitle = (data && data.projectTitle) || "";
                state.real.filesTruncated = !!(data && data.truncated);
                state.real.filesLoaded = true;
                state.real.filesError = null;
              },
              function (err) {
                state.real.filesError = mapBridgeErrorKey(err);
              }
            );
          }
          state.real.filesLoaded = true;
          return null;
        });
      })
      .then(function () {
        if (runId !== state.connectRunId || state.view !== "connecting") {
          return;
        }
        updateConnectVisual(1);
        finishConnecting(runId);
      })
      .catch(function (err) {
        if (runId !== state.connectRunId || state.view !== "connecting") {
          return;
        }
        if (err && err.code === "aborted") {
          return;
        }
        state.real.connected = false;
        state.real.status = isRepairError(err) ? "repair" : "offline";
        state.real.connectingError = mapBridgeErrorKey(err);
        renderConnectError();
      });
  }

  function startConnecting() {
    stopConnecting();
    clearOverlayState();
    state.tokenVisible = false;
    setTokenVisible(false);
    setView("connecting");
    window.scrollTo(0, 0);

    var demoNote = $("#connect-demo-note");
    if (demoNote) {
      demoNote.hidden = !state.demo;
    }
    if (state.real) {
      state.real.connectingError = null;
    }
    renderConnectError();
    updateConnectVisual(0);

    var runId = state.connectRunId;
    if (!state.demo) {
      startRealConnecting(runId);
      return;
    }

    var duration = state.reduceMotion ? CONNECT_DURATION_REDUCED_MS : CONNECT_DURATION_MS;
    var startTime = null;

    function frame(now) {
      if (runId !== state.connectRunId || state.view !== "connecting") {
        return;
      }
      if (startTime === null) {
        startTime = now;
      }
      var value = Math.min(1, (now - startTime) / duration);
      updateConnectVisual(value);
      if (value < 1) {
        state.connectRaf = window.requestAnimationFrame(frame);
      } else {
        state.connectRaf = 0;
        finishConnecting(runId);
      }
    }

    state.connectRaf = window.requestAnimationFrame(frame);
  }

  function cancelConnect() {
    if (state.view !== "connecting") {
      return;
    }
    stopConnecting();
    state.connectionError = null;
    setView("picker");
    refreshPickerDynamic();
    renderIdentity();
    window.scrollTo(0, 0);
    focusSelector("#connect-btn");
    showToast("toast.connectingCancelled", "info");
  }

  function boot() {
    var storedLang = readStore(STORAGE.lang);
    if (storedLang === "en" || storedLang === "ar") {
      state.lang = storedLang;
    } else {
      var navLang = String(navigator.language || navigator.userLanguage || "").toLowerCase();
      state.lang = navLang.indexOf("ar") === 0 ? "ar" : "en";
    }
    var storedMotion = readStore(STORAGE.reduceMotion);
    if (storedMotion === "1" || storedMotion === "0") {
      state.reduceMotion = storedMotion === "1";
    } else {
      try {
        state.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      } catch (error) {
        state.reduceMotion = false;
      }
    }
    applyMotionPreference(false);
    state.demo = readStore(STORAGE.demo) === "1";

    applyStaticTranslations();
    if (HelpBot && typeof HelpBot.configure === "function") {
      HelpBot.configure({
        getLang: function () { return state.lang; },
        copyText: copyText,
        showToast: showToast
      });
    }
    initAmbient();
    bindEvents();
    setupInstallPrompt();
    registerServiceWorker();

    var bootPromise;
    if (state.demo) {
      state.booted = true;
      enterPicker({ focus: false });
      bootPromise = Promise.resolve();
    } else {
      bootPromise = initAuth().then(function (result) {
        state.booted = true;
        if (state.demo) {
          return;
        }
        var session = state.session || (result && result.session) || null;
        if (session) {
          state.session = session;
          state.user = session.user || state.user;
          enterPicker({ focus: false });
        } else {
          enterAuth({ focus: false, resetUi: false });
        }
      });
    }

    bootPromise
      .catch(function () {
        state.booted = true;
        if (!state.demo && state.view !== "picker" && state.view !== "workspace") {
          enterAuth({ focus: false, resetUi: false });
        }
      })
      .then(finishBoot);
  }

  function finishBoot() {
    var splash = $("#boot-splash");
    if (splash) {
      splash.classList.add("is-hidden");
      splash.setAttribute("aria-hidden", "true");
      window.setTimeout(function () {
        splash.hidden = true;
      }, 420);
    }
    document.body.classList.remove("is-booting");
    startAmbient();
  }

  /* ======================================================================
     Demo dataset — files, chats, agents
     ====================================================================== */
  var FILE_DATA = [
    {
      id: "auth.ts",
      name: "auth.ts",
      path: "src/middleware/auth.ts",
      type: "code",
      icon: "file-code",
      size: "4.2 KB",
      chatId: "auth-refactor",
      code: [
        `import type { NextFunction, Request, Response } from "express";`,
        `import { verifySession, attachFreshSession } from "../lib/session";`,
        ``,
        `// Coalesce parallel refreshes so a rotating token is never redeemed twice.`,
        `export async function requireAuth(req: Request, res: Response, next: NextFunction) {`,
        `  const token = req.cookies?.session;`,
        `  if (!token) return res.status(401).json({ error: "missing_session" });`,
        `  try {`,
        `    req.user = (await verifySession(token)).user;`,
        `    return next();`,
        `  } catch (err) {`,
        `    // Refresh only expired sessions, never forged signatures.`,
        `    if (err.code !== "SESSION_EXPIRED") return next(err);`,
        `    return attachFreshSession(req, res, next, token);`,
        `  }`,
        `}`
      ]
    },
    {
      id: "rate-limit.ts",
      name: "rate-limit.ts",
      path: "src/lib/rate-limit.ts",
      type: "code",
      icon: "file-code",
      size: "2.8 KB",
      chatId: "auth-refactor",
      code: [
        `type Bucket = { count: number; resetAt: number };`,
        ``,
        `const buckets = new Map<string, Bucket>();`,
        `const WINDOW_MS = 60_000;`,
        `const MAX_ATTEMPTS = 20;`,
        ``,
        `// Sliding-window limiter keyed by IP and route.`,
        `export function rateLimit(key: string, now = Date.now()) {`,
        `  const current = buckets.get(key);`,
        `  if (!current || current.resetAt <= now) {`,
        `    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });`,
        `    return { allowed: true, remaining: MAX_ATTEMPTS - 1 };`,
        `  }`,
        `  current.count += 1;`,
        `  const remaining = Math.max(0, MAX_ATTEMPTS - current.count);`,
        `  return { allowed: current.count <= MAX_ATTEMPTS, remaining, resetAt: current.resetAt };`,
        `}`
      ]
    },
    {
      id: "auth.spec.ts",
      name: "auth.spec.ts",
      path: "tests/auth.spec.ts",
      type: "code",
      icon: "file-code",
      size: "6.1 KB",
      chatId: "auth-refactor",
      code: [
        `import { describe, expect, it, vi } from "vitest";`,
        `import { requireAuth } from "../src/middleware/auth";`,
        `import { refreshSession } from "../src/lib/session";`,
        ``,
        `describe("requireAuth", () => {`,
        `  it("rejects requests without a session cookie", async () => {`,
        `    const res = mockResponse();`,
        `    await requireAuth({ cookies: {} } as never, res as never, vi.fn());`,
        `    expect(res.status).toHaveBeenCalledWith(401);`,
        `  });`,
        ``,
        `  it("coalesces concurrent refreshes for the same token", async () => {`,
        `    const [a, b] = await Promise.all([refresh("expired-token"), refresh("expired-token")]);`,
        `    expect(a).toEqual(b);`,
        `    expect(refreshSession).toHaveBeenCalledTimes(1);`,
        `  });`,
        `});`
      ]
    },
    {
      id: "release-notes-v2.4.md",
      name: "release-notes-v2.4.md",
      path: "docs/release-notes-v2.4.md",
      type: "docs",
      icon: "file-text",
      size: "3.4 KB",
      chatId: "release-notes",
      code: [
        `# Release notes — v2.4.0`,
        ``,
        `Released: 12 June 2026`,
        ``,
        `## Highlights`,
        ``,
        `- **Faster cold starts** — route modules load lazily, cutting median boot time by 38%.`,
        `- **Idempotent billing retries** — every retried charge reuses its original idempotency key.`,
        `- **Audit-log export** — workspace owners can download the last 90 days as NDJSON.`,
        ``,
        `## Fixes`,
        ``,
        `- Auth middleware now coalesces concurrent session refreshes into a single request.`,
        `- The Tailwind preset no longer leaks hard-coded brand colors into consumer builds.`,
        ``,
        `## Upgrades`,
        ``,
        `- Node.js 24 is now the minimum supported runtime.`
      ]
    },
    {
      id: "package.json",
      name: "package.json",
      path: "package.json",
      type: "config",
      icon: "terminal",
      size: "1.9 KB",
      chatId: "tailwind-tokens",
      code: [
        `{`,
        `  "name": "atlas-web",`,
        `  "version": "2.4.0",`,
        `  "private": true,`,
        `  "type": "module",`,
        `  "scripts": {`,
        `    "dev": "vite --host",`,
        `    "build": "tsc -b && vite build",`,
        `    "test": "vitest run"`,
        `  },`,
        `  "dependencies": {`,
        `    "react": "^19.1.0",`,
        `    "react-dom": "^19.1.0"`,
        `  },`,
        `  "devDependencies": {`,
        `    "vite": "^7.0.0",`,
        `    "vitest": "^3.2.0"`,
        `  }`,
        `}`
      ]
    },
    {
      id: "tailwind.config.ts",
      name: "tailwind.config.ts",
      path: "tailwind.config.ts",
      type: "config",
      icon: "sliders",
      size: "2.1 KB",
      chatId: "tailwind-tokens",
      code: [
        `import type { Config } from "tailwindcss";`,
        `import { tokens } from "./src/styles/tokens";`,
        ``,
        `// v2.4: every color reads from the shared CSS variable tokens.`,
        `export default {`,
        `  content: ["./index.html", "./src/**/*.{ts,tsx}"],`,
        `  theme: {`,
        `    extend: {`,
        `      colors: {`,
        `        obsidian: "rgb(var(--color-obsidian) / <alpha-value>)",`,
        `        sapphire: "rgb(var(--color-sapphire) / <alpha-value>)",`,
        `        ruby: "rgb(var(--color-ruby) / <alpha-value>)",`,
        `        silver: "rgb(var(--color-silver) / <alpha-value>)"`,
        `      },`,
        `      borderRadius: { card: tokens.radius.card, pill: tokens.radius.pill }`,
        `    }`,
        `  },`,
        `  plugins: []`,
        `} satisfies Config;`
      ]
    }
  ];

  function createDemoChats() {
    return [
      {
        id: "auth-refactor",
        titleKey: "chat.auth.title",
        previewKey: "chat.auth.preview",
        repo: "orbit-api",
        branch: "main",
        status: "running",
        unread: 2,
        timeKey: "time.now",
        messages: [
          { role: "user", textKey: "chat.auth.m1", timeKey: "time.18m" },
          { role: "tool", file: "src/middleware/auth.ts", add: 48, del: 12 },
          { role: "agent", textKey: "chat.auth.m2", timeKey: "time.8m" },
          { role: "agent", textKey: "chat.auth.m3", timeKey: "time.now" }
        ]
      },
      {
        id: "billing-retry",
        titleKey: "chat.pr.title",
        previewKey: "chat.pr.preview",
        repo: "orbit-api",
        branch: "feat/billing-retries",
        status: "needs_input",
        unread: 1,
        timeKey: "time.18m",
        messages: [
          { role: "user", textKey: "chat.pr.m1", timeKey: "time.2h" },
          { role: "agent", textKey: "chat.pr.m2", timeKey: "time.1h" },
          { role: "agent", textKey: "chat.pr.m3", timeKey: "time.18m" }
        ]
      },
      {
        id: "tailwind-tokens",
        titleKey: "chat.tokens.title",
        previewKey: "chat.tokens.preview",
        repo: "atlas-web",
        branch: "chore/tokens",
        status: "done",
        unread: 0,
        timeKey: "time.1h",
        messages: [
          { role: "user", textKey: "chat.tokens.m1", timeKey: "time.2h" },
          { role: "tool", file: "tailwind.config.ts", add: 31, del: 24 },
          { role: "agent", textKey: "chat.tokens.m2", timeKey: "time.1h" }
        ]
      },
      {
        id: "release-notes",
        titleKey: "chat.notes.title",
        previewKey: "chat.notes.preview",
        repo: "orbit-api",
        branch: "main",
        status: "done",
        unread: 0,
        timeKey: "time.1h",
        messages: [
          { role: "user", textKey: "chat.notes.m1", timeKey: "time.3h" },
          { role: "agent", textKey: "chat.notes.m2", timeKey: "time.2h" },
          { role: "agent", textKey: "chat.notes.m3", timeKey: "time.1h" }
        ]
      }
    ];
  }

  function createAgents() {
    return [
      {
        id: "auth",
        chatId: "auth-refactor",
        status: "running",
        progress: 64,
        glyph: "code",
        glyphTone: "",
        titleKey: "agent.auth.title",
        descKey: "agent.auth.desc",
        stepKey: "agent.auth.step",
        elapsedKey: "time.8m",
        repo: "orbit-api"
      },
      {
        id: "pr",
        chatId: "billing-retry",
        status: "needs_input",
        progress: 100,
        glyph: "chat",
        glyphTone: "tone-ruby",
        titleKey: "agent.pr.title",
        descKey: "agent.pr.desc",
        stepKey: "agent.pr.step",
        elapsedKey: "time.1h",
        repo: "orbit-api"
      },
      {
        id: "tokens",
        chatId: "tailwind-tokens",
        status: "done",
        progress: 100,
        glyph: "check-circle",
        glyphTone: "tone-silver",
        titleKey: "agent.tokens.title",
        descKey: "agent.tokens.desc",
        stepKey: "agent.tokens.step",
        elapsedKey: "time.2h",
        repo: "atlas-web",
        fileId: "tailwind.config.ts"
      },
      {
        id: "sweep",
        chatId: null,
        status: "queued",
        progress: 0,
        glyph: "clock",
        glyphTone: "tone-silver",
        titleKey: "agent.sweep.title",
        descKey: "agent.sweep.desc",
        stepKey: "agent.sweep.step",
        elapsedKey: null,
        repo: ""
      }
    ];
  }

  function findFile(fileId) {
    for (var i = 0; i < FILE_DATA.length; i += 1) {
      if (FILE_DATA[i].id === fileId) {
        return FILE_DATA[i];
      }
    }
    return null;
  }

  function findAgent(agentId) {
    for (var i = 0; i < state.agents.length; i += 1) {
      if (state.agents[i].id === agentId) {
        return state.agents[i];
      }
    }
    return null;
  }

  /* ======================================================================
     Workspace shell, dock & tabs
     ====================================================================== */
  var TAB_META = {
    chats: {
      eyebrow: "chats.eyebrow",
      title: "chats.title",
      sub: "chats.sub",
      icon: "chat",
      noun: "empty.noun.chats",
      emptyTitle: "empty.chats.title"
    },
    agents: {
      eyebrow: "agents.eyebrow",
      title: "agents.title",
      sub: "agents.sub",
      icon: "sparkles",
      noun: "empty.noun.agents",
      emptyTitle: "empty.agents.title"
    },
    files: {
      eyebrow: "files.eyebrow",
      title: "files.title",
      sub: "files.sub",
      icon: "folder",
      noun: "empty.noun.files",
      emptyTitle: "empty.files.title"
    }
  };

  function statusLabel(status) {
    return t("status." + status);
  }

  function renderStatusChip(status) {
    return '<span class="status-chip status-' + esc(status) + '"><i></i>' + esc(statusLabel(status)) + "</span>";
  }

  function renderTabHead(eyebrowKey, titleKey, subKey, actionsHtml) {
    return (
      '<header class="tab-head">' +
        "<div>" +
          '<span class="eyebrow"><span class="eyebrow-dot"></span>' + esc(t(eyebrowKey)) + "</span>" +
          '<h1 class="tab-title" id="tab-title" tabindex="-1">' + esc(t(titleKey)) + "</h1>" +
          '<p class="lede-sm">' + esc(t(subKey)) + "</p>" +
        "</div>" +
        (actionsHtml ? '<div class="tab-actions">' + actionsHtml + "</div>" : "") +
      "</header>"
    );
  }

  function renderEmptyState(tab) {
    var meta = TAB_META[tab];
    return (
      renderTabHead(meta.eyebrow, meta.title, meta.sub, "") +
      '<section class="empty-state glass-card">' +
        '<div class="empty-visual" aria-hidden="true">' +
          '<span class="empty-ring er1"></span><span class="empty-ring er2"></span>' +
          svgIcon(meta.icon, "") +
        "</div>" +
        '<span class="chip chip-sapphire">' + esc(t("empty.badge")) + "</span>" +
        "<h2>" + esc(t(meta.emptyTitle)) + "</h2>" +
        "<p>" + esc(t("empty.body", { tab: t(meta.noun) })) + "</p>" +
        '<div class="empty-actions">' +
          '<button type="button" class="btn btn-sapphire btn-sm" data-action="toggle-demo">' + svgIcon("play", "icon-xs") + "<span>" + esc(t("empty.demoBtn")) + "</span></button>" +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="go-settings">' + svgIcon("sliders", "icon-xs") + "<span>" + esc(t("empty.settingsBtn")) + "</span></button>" +
        "</div>" +
      "</section>"
    );
  }

  // CSP-safe progress bars: widths are applied through the CSSOM after the
  // markup is inserted, so no inline style="" attributes are ever emitted.
  function applyProgressWidths(root) {
    $$(".progress-fill[data-progress]", root).forEach(function (fill) {
      var value = Math.max(0, Math.min(100, Number(fill.getAttribute("data-progress")) || 0));
      fill.style.width = value + "%";
    });
  }

  function positionDockGlider(immediate) {
    var dock = $("#dock");
    var glider = $("#dock-glider");
    if (!dock || !glider || state.view !== "workspace") {
      return;
    }
    var active = $(".dock-item.is-active", dock);
    if (!active) {
      return;
    }
    var dockRect = dock.getBoundingClientRect();
    var itemRect = active.getBoundingClientRect();
    if (!dockRect.width || !itemRect.width) {
      return;
    }
    var dockStyle = window.getComputedStyle(dock);
    var borderLeft = parseFloat(dockStyle.borderLeftWidth) || 0;
    var x = itemRect.left - dockRect.left - borderLeft;
    if (immediate) {
      glider.style.transition = "none";
    }
    glider.style.width = itemRect.width + "px";
    glider.style.transform = "translate3d(" + x + "px, 0, 0)";
    if (immediate) {
      void glider.offsetWidth;
      glider.style.transition = "";
    }
  }

  function syncDock() {
    $$("#dock .dock-item").forEach(function (btn) {
      var active = btn.getAttribute("data-tab") === state.tab;
      btn.classList.toggle("is-active", active);
      if (active) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  function renderWorkspace() {
    renderIdentity();
    syncDock();
    var host = $("#workspace-content");
    if (!host) {
      return;
    }
    if (state.tab === "agents") {
      host.innerHTML = renderAgentsTab();
    } else if (state.tab === "files") {
      host.innerHTML = renderFilesTab();
    } else if (state.tab === "settings") {
      host.innerHTML = renderSettingsTab();
    } else {
      host.innerHTML = renderChatsTab();
    }
    applyProgressWidths(host);
    window.requestAnimationFrame(function () {
      positionDockGlider(false);
    });
  }

  function setTab(tab, opts) {
    opts = opts || {};
    if (state.view !== "workspace" || ["chats", "agents", "files", "settings"].indexOf(tab) === -1) {
      return;
    }
    state.tab = tab;
    window.scrollTo(0, 0);
    renderWorkspace();
    if (!state.demo) {
      if (tab === "chats" && !state.real.chatsLoaded && !state.real.chatsLoading) {
        loadRealChats({});
      } else if (tab === "agents" && !state.real.agentsLoaded && !state.real.agentsLoading) {
        loadRealAgents({});
      } else if (tab === "files" && !state.real.filesLoaded && !state.real.filesLoading) {
        loadRealFiles(state.real.activeProjectId, state.real.filesPath, {});
      }
    }
    if (opts.focusTitle) {
      focusViewHeading("#workspace-content .tab-title");
    }
  }

  function startRealRefreshLoop() {
    stopRealRefresh();
    if (state.demo) {
      return;
    }
    state.real.refreshTimer = window.setInterval(function () {
      if (state.demo || state.view !== "workspace" || document.visibilityState === "hidden") {
        return;
      }
      refreshRealActiveTab({ silent: true });
    }, REAL_REFRESH_MS);
  }

  function markRealBridgeStatus(err) {
    if (!err) {
      state.real.connected = true;
      state.real.status = "connected";
    } else if (isRepairError(err)) {
      state.real.connected = false;
      state.real.status = "repair";
    } else if (err.code === "offline" || err.code === "timeout" || err.code === "upstream_unreachable") {
      state.real.connected = false;
      state.real.status = "offline";
    }
    renderIdentity();
  }

  function loadRealChats(opts) {
    opts = opts || {};
    if (state.demo || !Bridge) {
      return Promise.resolve();
    }
    var seq = ++state.real.refreshSeq;
    if (!opts.silent) {
      state.real.chatsLoading = true;
      state.real.chatsError = null;
      if (state.view === "workspace" && state.tab === "chats") {
        renderWorkspace();
      }
    }
    return Bridge.getChats().then(
      function (data) {
        if (state.demo) return;
        markRealBridgeStatus(null);
        state.real.chats = Array.isArray(data && data.chats) ? data.chats : [];
        state.real.projects = Array.isArray(data && data.projects) ? data.projects : [];
        if (!state.real.activeProjectId && state.real.projects.length) {
          state.real.activeProjectId = state.real.projects[0].id;
        }
        state.real.chatsLoaded = true;
        state.real.chatsLoading = false;
        state.real.chatsError = null;
        if (state.view === "workspace" && state.tab === "chats") {
          renderWorkspace();
        }
        if (opts.notify) {
          showToast("toast.refreshed", "success");
        }
      },
      function (err) {
        if (state.demo || (err && err.code === "aborted")) return;
        if (seq !== state.real.refreshSeq && opts.silent) return;
        markRealBridgeStatus(err);
        state.real.chatsLoading = false;
        state.real.chatsError = mapBridgeErrorKey(err);
        if (state.view === "workspace" && state.tab === "chats") {
          renderWorkspace();
        }
      }
    );
  }

  function loadRealAgents(opts) {
    opts = opts || {};
    if (state.demo || !Bridge) {
      return Promise.resolve();
    }
    if (!opts.silent) {
      state.real.agentsLoading = true;
      state.real.agentsError = null;
      if (state.view === "workspace" && state.tab === "agents") {
        renderWorkspace();
      }
    }
    return Bridge.getAgents().then(
      function (data) {
        if (state.demo) return;
        markRealBridgeStatus(null);
        state.real.agents = Array.isArray(data && data.agents) ? data.agents : [];
        state.real.agentsLoaded = true;
        state.real.agentsLoading = false;
        state.real.agentsError = null;
        if (state.view === "workspace" && state.tab === "agents") {
          renderWorkspace();
        }
        if (opts.notify) {
          showToast("toast.refreshed", "success");
        }
      },
      function (err) {
        if (state.demo || (err && err.code === "aborted")) return;
        markRealBridgeStatus(err);
        state.real.agentsLoading = false;
        state.real.agentsError = mapBridgeErrorKey(err);
        if (state.view === "workspace" && state.tab === "agents") {
          renderWorkspace();
        }
      }
    );
  }

  function loadRealFiles(projectId, dirPath, opts) {
    opts = opts || {};
    if (state.demo || !Bridge) {
      return Promise.resolve();
    }
    var pid = projectId || state.real.activeProjectId || (state.real.projects[0] && state.real.projects[0].id) || "";
    var targetPath = typeof dirPath === "string" ? dirPath : state.real.filesPath;
    if (!pid) {
      state.real.files = [];
      state.real.filesLoaded = true;
      state.real.filesLoading = false;
      state.real.filesError = null;
      if (state.view === "workspace" && state.tab === "files") {
        renderWorkspace();
      }
      return Promise.resolve();
    }
    state.real.activeProjectId = pid;
    if (!opts.silent) {
      state.real.filesLoading = true;
      state.real.filesError = null;
      if (state.view === "workspace" && state.tab === "files") {
        renderWorkspace();
      }
    }
    return Bridge.listFiles(pid, targetPath).then(
      function (data) {
        if (state.demo) return;
        markRealBridgeStatus(null);
        state.real.files = Array.isArray(data && data.entries) ? data.entries : [];
        state.real.filesPath = (data && data.path) || "";
        state.real.filesParentPath = data && data.parentPath != null ? data.parentPath : null;
        state.real.filesProjectTitle = (data && data.projectTitle) || "";
        state.real.filesTruncated = !!(data && data.truncated);
        state.real.filesLoaded = true;
        state.real.filesLoading = false;
        state.real.filesError = null;
        if (state.view === "workspace" && state.tab === "files") {
          renderWorkspace();
        }
        if (opts.notify) {
          showToast("toast.refreshed", "success");
        }
      },
      function (err) {
        if (state.demo || (err && err.code === "aborted")) return;
        markRealBridgeStatus(err);
        state.real.filesLoading = false;
        state.real.filesError = mapBridgeErrorKey(err);
        if (state.view === "workspace" && state.tab === "files") {
          renderWorkspace();
        }
      }
    );
  }

  function refreshRealActiveTab(opts) {
    opts = opts || {};
    if (state.demo) {
      return;
    }
    if (state.overlay && state.overlay.type === "chat" && state.real.activeThread) {
      loadRealThread(state.overlay.id, { silent: true });
      return;
    }
    if (state.tab === "agents") {
      loadRealAgents(opts);
    } else if (state.tab === "files") {
      loadRealFiles(state.real.activeProjectId, state.real.filesPath, opts);
    } else if (state.tab === "chats") {
      loadRealChats(opts);
    } else if (state.tab === "settings" && Bridge && !opts.silent) {
      Bridge.status().then(
        function (info) {
          markRealBridgeStatus(null);
          if (info && info.version) {
            state.real.version = info.version;
          }
          if (state.view === "workspace" && state.tab === "settings") {
            renderWorkspace();
          }
          if (opts.notify) {
            showToast("toast.refreshed", "success");
          }
        },
        function (err) {
          markRealBridgeStatus(err);
          if (state.view === "workspace" && state.tab === "settings") {
            renderWorkspace();
          }
        }
      );
    }
  }

  function enterWorkspace() {
    stopConnecting();
    clearOverlayState();
    if (state.demo) {
      state.chats = createDemoChats();
      state.customChats = [];
      state.customSeq = 0;
      state.agents = createAgents();
    } else {
      state.chats = [];
      state.customChats = [];
      state.customSeq = 0;
      state.agents = [];
    }
    state.tab = "chats";
    state.fileFilter = "all";
    state.fileQuery = "";
    setView("workspace");
    renderWorkspace();
    if (!state.demo) {
      startRealRefreshLoop();
    }
    window.scrollTo(0, 0);
    window.requestAnimationFrame(function () {
      positionDockGlider(true);
    });
    showToast("toast.connected", "success");
    window.setTimeout(function () {
      if (state.view === "workspace" && !state.overlay) {
        focusViewHeading("#workspace-content .tab-title");
      }
    }, 80);
  }

  /* ======================================================================
     Chats tab & thread overlay
     ====================================================================== */
  function allChats() {
    return state.demo ? state.customChats.concat(state.chats) : state.real.chats;
  }

  function findChat(chatId) {
    var chats = allChats();
    for (var i = 0; i < chats.length; i += 1) {
      if (chats[i].id === chatId) {
        return chats[i];
      }
    }
    if (!state.demo && state.real.activeThread && state.real.activeThread.id === chatId && state.real.activeThread.chat) {
      return state.real.activeThread.chat;
    }
    return null;
  }

  function chatTitle(chat) {
    if (!chat) {
      return "";
    }
    return typeof chat.title === "string" ? chat.title : t(chat.titleKey);
  }

  function chatPreview(chat) {
    if (!chat) {
      return "";
    }
    return typeof chat.preview === "string" ? chat.preview : t(chat.previewKey);
  }

  function chatTimeLabel(chat) {
    if (!chat) {
      return "";
    }
    if (chat.timeKey) {
      return t(chat.timeKey);
    }
    return formatRelativeTime(chat.updatedAt || chat.createdAt);
  }

  function messageText(message) {
    return message && typeof message.text === "string" ? message.text : t(message.textKey);
  }

  function renderLiveStateCard(iconName, titleKey, bodyKey, opts) {
    opts = opts || {};
    var badge = opts.badgeKey ? '<span class="chip chip-sapphire">' + esc(t(opts.badgeKey)) + "</span>" : "";
    var actions = "";
    if (opts.showRetry || opts.showEdit || opts.showNewChat) {
      actions = '<div class="empty-actions">';
      if (opts.showNewChat) {
        actions += '<button type="button" class="btn btn-sapphire btn-sm" data-action="new-chat">' + svgIcon("plus", "icon-xs") + "<span>" + esc(t("chats.new")) + "</span></button>";
      }
      if (opts.showRetry) {
        actions += '<button type="button" class="btn btn-sapphire btn-sm" data-action="refresh-live">' + svgIcon("refresh", "icon-xs") + "<span>" + esc(t("live.retry")) + "</span></button>";
      }
      if (opts.showEdit) {
        actions += '<button type="button" class="btn btn-ghost btn-sm" data-action="edit-connection">' + svgIcon("link", "icon-xs") + "<span>" + esc(t("settings.connection.edit")) + "</span></button>";
      }
      actions += "</div>";
    }
    return (
      '<section class="empty-state glass-card">' +
        '<div class="empty-visual" aria-hidden="true">' +
          '<span class="empty-ring er1"></span><span class="empty-ring er2"></span>' +
          svgIcon(iconName, "") +
        "</div>" +
        badge +
        "<h2>" + esc(t(titleKey)) + "</h2>" +
        (bodyKey ? "<p>" + esc(t(bodyKey)) + "</p>" : "") +
        actions +
      "</section>"
    );
  }

  function renderChatCard(chat) {
    var unread = chat.unread > 0 ? '<span class="unread-badge">' + esc(chat.unread) + "</span>" : "";
    return (
      '<button type="button" class="chat-card glass-card tone-' + esc(chat.status) + '" data-action="open-chat" data-chat-id="' + esc(chat.id) + '">' +
        '<span class="chat-rail" aria-hidden="true"></span>' +
        '<span class="chat-top">' +
          renderStatusChip(chat.status) +
          '<span class="chat-time">' + esc(chatTimeLabel(chat)) + "</span>" +
        "</span>" +
        '<span class="chat-title">' + esc(chatTitle(chat)) + "</span>" +
        '<span class="chat-preview">' + esc(chatPreview(chat)) + "</span>" +
        '<span class="chat-foot">' +
          '<span class="chat-repo">' +
            svgIcon("git-branch", "icon-xs") +
            '<span class="mono" dir="ltr">' + esc(chat.repo || "Workspace") + "</span>" +
            '<span class="repo-sep" aria-hidden="true">/</span>' +
            '<span class="mono" dir="ltr">' + esc(chat.branch || "main") + "</span>" +
          "</span>" +
          '<span class="chat-end">' + unread + svgIcon("chevron-right", "icon-sm chat-arrow dir-flip") + "</span>" +
        "</span>" +
      "</button>"
    );
  }

  function renderChatsTab() {
    var chats = allChats();
    var running = 0;
    var waiting = 0;
    var done = 0;
    chats.forEach(function (chat) {
      if (chat.status === "running") {
        running += 1;
      } else if (chat.status === "needs_input") {
        waiting += 1;
      } else if (chat.status === "done") {
        done += 1;
      }
    });

    var refreshBtn = !state.demo
      ? '<button type="button" class="btn btn-ghost btn-sm" data-action="refresh-live" aria-label="' + esc(t("live.refresh")) + '">' +
          svgIcon("refresh", "icon-xs") +
          "<span>" + esc(t("live.refresh")) + "</span>" +
        "</button>"
      : "";
    var newChatBtn =
      refreshBtn +
      '<button type="button" class="btn btn-sapphire btn-sm" data-action="new-chat"' + (!state.demo && state.real.creatingChat ? " disabled" : "") + ">" +
        svgIcon("plus", "icon-sm") +
        "<span>" + esc(t("chats.new")) + "</span>" +
      "</button>";

    if (!state.demo) {
      if (state.real.chatsLoading && !state.real.chatsLoaded) {
        return renderTabHead("chats.eyebrow", "chats.title", "chats.sub", newChatBtn) +
          renderLiveStateCard("chat", "live.loading", "", { badgeKey: "live.badge" });
      }
      if (state.real.chatsError && !chats.length) {
        return renderTabHead("chats.eyebrow", "chats.title", "chats.sub", newChatBtn) +
          renderLiveStateCard("alert", "live.error.title", state.real.chatsError, { showRetry: true, showEdit: true });
      }
      if (!chats.length) {
        return renderTabHead("chats.eyebrow", "chats.title", "chats.sub", newChatBtn) +
          renderLiveStateCard("chat", "live.chats.emptyTitle", "live.chats.emptyBody", { badgeKey: "live.badge", showNewChat: true });
      }
    }

    var summary =
      '<div class="summary-row">' +
        '<span class="summary-pill tone-blue">' + svgIcon("activity", "icon-xs") + esc(running + " " + t("chats.summary.running")) + "</span>" +
        '<span class="summary-pill tone-ruby">' + svgIcon("alert", "icon-xs") + esc(waiting + " " + t("chats.summary.waiting")) + "</span>" +
        '<span class="summary-pill">' + svgIcon("check-circle", "icon-xs") + esc(done + " " + t("chats.summary.done")) + "</span>" +
      "</div>";

    var cards = chats.map(renderChatCard).join("");
    return (
      renderTabHead("chats.eyebrow", "chats.title", "chats.sub", newChatBtn) +
      summary +
      '<div class="chat-grid">' + cards + "</div>"
    );
  }

  function createCustomChat() {
    state.customSeq += 1;
    var chat = {
      id: "local-" + state.customSeq,
      titleKey: "chats.newTitle",
      previewKey: "chats.newWelcome",
      repo: "timbuktu",
      branch: "demo",
      status: "running",
      unread: 0,
      timeKey: "time.now",
      isCustom: true,
      messages: [
        { role: "agent", textKey: "chats.newWelcome", timeKey: "time.now" }
      ]
    };
    state.customChats.unshift(chat);
    return chat;
  }

  function renderMessages(chat) {
    var user = currentUser();
    var isReal = !state.demo;
    var realThread = isReal ? state.real.activeThread : null;
    if (isReal && realThread && realThread.loading && (!realThread.messages || !realThread.messages.length)) {
      return '<div class="thread-day"><span>' + esc(t("live.chats.loading")) + "</span></div>";
    }
    if (isReal && realThread && realThread.error && (!realThread.messages || !realThread.messages.length)) {
      return (
        '<div class="notice notice-error" role="alert">' +
          '<span class="notice-icon" aria-hidden="true">' + svgIcon("alert", "icon-xs") + "</span>" +
          '<span class="notice-copy">' + esc(t(realThread.error)) + "</span>" +
        "</div>"
      );
    }
    var messages = isReal ? ((realThread && realThread.messages) || []) : (chat.messages || []);
    if (isReal && !messages.length) {
      return '<div class="thread-day"><span>' + esc(t("live.chats.emptyMessages")) + "</span></div>";
    }
    var html = '<div class="thread-day"><span>' + esc(t("chats.thread.today")) + "</span></div>";
    messages.forEach(function (message) {
      var timeLabel = message.timeKey ? t(message.timeKey) : (formatRelativeTime(message.timestamp) || t("time.now"));
      if (message.role === "tool") {
        html +=
          '<div class="tool-event">' +
            '<span class="tool-ico">' + svgIcon("code", "icon-sm") + "</span>" +
            '<span class="tool-copy">' +
              '<span class="tool-label">' + esc(t("chats.tool.edited")) + "</span>" +
              '<span class="tool-file mono" dir="ltr">' + esc(message.file) + "</span>" +
            "</span>" +
            '<span class="tool-diff" dir="ltr"><span class="add">+' + esc(message.add) + '</span><span class="del">&minus;' + esc(message.del) + "</span></span>" +
          "</div>";
      } else if (message.role === "user") {
        html +=
          '<div class="msg msg-user">' +
            '<span class="msg-avatar" aria-hidden="true">' + esc(user.initial) + "</span>" +
            '<div class="msg-col">' +
              '<div class="msg-bubble">' + esc(messageText(message)) + "</div>" +
              '<span class="msg-meta">' + esc(t("chats.thread.you")) + " · " + esc(timeLabel) + "</span>" +
            "</div>" +
          "</div>";
      } else {
        html +=
          '<div class="msg msg-agent">' +
            '<span class="msg-avatar" aria-hidden="true">T3</span>' +
            '<div class="msg-col">' +
              '<div class="msg-bubble">' + esc(messageText(message)) + "</div>" +
              '<span class="msg-meta">' + esc(t("chats.thread.agent")) + " · " + esc(timeLabel) + "</span>" +
            "</div>" +
          "</div>";
      }
    });
    if (chat.status === "running") {
      html +=
        '<div class="typing-row" role="status">' +
          '<span class="typing-bubble" aria-hidden="true"><span></span><span></span><span></span></span>' +
          '<span class="typing-label">' + esc(t("chats.thread.working")) + "</span>" +
        "</div>";
    }
    if (isReal && realThread && realThread.sendError) {
      html +=
        '<div class="notice notice-error" role="alert">' +
          '<span class="notice-icon" aria-hidden="true">' + svgIcon("alert", "icon-xs") + "</span>" +
          '<span class="notice-copy">' + esc(t(realThread.sendError)) + "</span>" +
        "</div>";
    }
    return html;
  }

  function renderThreadOverlay(chat) {
    var placeholder = t("chats.thread.placeholder");
    var tagKey = state.demo ? "chats.thread.demoTag" : "live.chats.threadTag";
    var sending = !state.demo && state.real.activeThread && state.real.activeThread.sending;
    var draft = (!state.demo && state.real.activeThread && state.real.activeThread.draft) || "";
    return (
      '<div class="overlay" data-overlay="chat" role="dialog" aria-modal="true" aria-labelledby="thread-title">' +
        '<div class="overlay-backdrop" data-close-overlay></div>' +
        '<section class="sheet thread-sheet" tabindex="-1">' +
          '<header class="thread-head">' +
            '<div class="thread-heading">' +
              '<div class="thread-meta">' +
                renderStatusChip(chat.status) +
                '<span class="chat-time">' + esc(chatTimeLabel(chat)) + "</span>" +
              "</div>" +
              '<h2 id="thread-title">' + esc(chatTitle(chat)) + "</h2>" +
              '<p><span class="mono" dir="ltr">' + esc((chat.repo || "Workspace") + " / " + (chat.branch || "main")) + "</span> · " + esc(t(tagKey)) + "</p>" +
            "</div>" +
            '<span class="thread-badge">' + svgIcon("zap", "icon-xs") + esc(t(tagKey)) + "</span>" +
            '<button type="button" class="icon-btn" data-close-overlay aria-label="' + esc(t("chats.thread.back")) + '">' + svgIcon("x", "icon-sm") + "</button>" +
          "</header>" +
          '<div class="thread-body" id="thread-body">' + renderMessages(chat) + "</div>" +
          '<form class="composer" id="thread-form" novalidate>' +
            '<textarea id="thread-input" name="message" rows="1" maxlength="4000" placeholder="' + esc(placeholder) + '" aria-label="' + esc(placeholder) + '"' + (sending ? " disabled" : "") + ">" + esc(draft) + "</textarea>" +
            '<button type="submit" class="send-btn" aria-label="' + esc(t("chats.thread.send")) + '"' + (sending ? " disabled" : "") + ">" + svgIcon("send", "icon-sm dir-flip") + "</button>" +
          "</form>" +
        "</section>" +
      "</div>"
    );
  }

  function loadRealThread(threadId, opts) {
    opts = opts || {};
    if (state.demo || !Bridge) {
      return Promise.resolve();
    }
    return Bridge.getChat(threadId).then(
      function (data) {
        if (state.demo || !state.overlay || state.overlay.type !== "chat" || state.overlay.id !== threadId) {
          return;
        }
        markRealBridgeStatus(null);
        var current = state.real.activeThread || { id: threadId, sending: false, sendError: null, draft: "" };
        var existingInput = $("#thread-input");
        var draftText = opts.clearDraft
          ? ""
          : (existingInput && !current.sending ? existingInput.value : current.draft || "");
        var scrollInfo = captureOverlayScroll();
        state.real.activeThread = {
          id: threadId,
          chat: (data && data.chat) || current.chat || findChat(threadId),
          messages: Array.isArray(data && data.messages) ? data.messages : [],
          loading: false,
          error: null,
          sending: current.sending,
          sendError: current.sendError,
          draft: draftText
        };
        renderOverlay({ restoreScroll: opts.silent ? scrollInfo : null, skipFocus: !!opts.silent });
      },
      function (err) {
        if (state.demo || (err && err.code === "aborted")) return;
        if (!state.overlay || state.overlay.type !== "chat" || state.overlay.id !== threadId) {
          return;
        }
        markRealBridgeStatus(err);
        if (state.real.activeThread) {
          state.real.activeThread.loading = false;
          state.real.activeThread.error = mapBridgeErrorKey(err);
          renderOverlay({ skipFocus: !!opts.silent });
        }
      }
    );
  }

  function renderOverlay(opts) {
    opts = opts || {};
    var root = $("#overlay-root");
    if (!root) {
      return;
    }
    if (!state.overlay) {
      root.innerHTML = "";
      document.body.classList.remove("overlay-open");
      return;
    }
    var scrollInfo = opts.restoreScroll || null;
    if (state.overlay.type === "chat") {
      var chat = findChat(state.overlay.id);
      if (!chat) {
        clearOverlayState();
        return;
      }
      root.innerHTML = renderThreadOverlay(chat);
      document.body.classList.add("overlay-open");
      var body = $("#thread-body", root);
      if (body) {
        if (scrollInfo && scrollInfo.type === "chat" && !scrollInfo.atBottom) {
          body.scrollTop = scrollInfo.top;
        } else {
          body.scrollTop = body.scrollHeight;
        }
      }
      if (!opts.skipFocus) {
        var target = opts.focusSelector ? $(opts.focusSelector, root) : $(".thread-sheet", root);
        focusSelector(target);
      }
    } else if (state.overlay.type === "file") {
      var file = state.demo ? findFile(state.overlay.id) : state.real.activeFile;
      if (!file) {
        clearOverlayState();
        return;
      }
      root.innerHTML = renderFileOverlay(file);
      document.body.classList.add("overlay-open");
      var codeView = $(".code-view", root);
      if (codeView && scrollInfo && scrollInfo.type === "file") {
        codeView.scrollTop = scrollInfo.top;
        codeView.scrollLeft = scrollInfo.left;
      }
      if (!opts.skipFocus) {
        var fileTarget = opts.focusSelector ? $(opts.focusSelector, root) : $(".file-sheet", root);
        focusSelector(fileTarget);
      }
    }
  }

  function openChatOverlay(chatId, opener) {
    var chat = findChat(chatId);
    if (!chat) {
      return;
    }
    chat.unread = 0;
    var lastFocus = opener || (state.overlay && state.overlay.lastFocus) || document.activeElement;
    state.overlay = { type: "chat", id: chatId, lastFocus: lastFocus };
    state.activeChatId = chatId;
    state.filePreviewId = null;
    if (!state.demo) {
      state.real.activeThread = {
        id: chatId,
        chat: chat,
        messages: [],
        loading: true,
        error: null,
        sending: false,
        sendError: null,
        draft: ""
      };
      renderOverlay({});
      loadRealThread(chatId, {});
      return;
    }
    renderOverlay({});
  }

  function findChatCard(chatId) {
    var cards = $$("#workspace-content .chat-card");
    for (var i = 0; i < cards.length; i += 1) {
      if (cards[i].getAttribute("data-chat-id") === chatId) {
        return cards[i];
      }
    }
    return null;
  }

  function findFileRow(fileId) {
    var rows = $$("#workspace-content .file-row");
    for (var i = 0; i < rows.length; i += 1) {
      if (rows[i].getAttribute("data-file-id") === fileId) {
        return rows[i];
      }
    }
    return null;
  }

  function openNewChat() {
    if (state.demo) {
      var chat = createCustomChat();
      renderWorkspace();
      openChatOverlay(chat.id, null);
      return;
    }
    if (!Bridge || state.real.creatingChat) {
      return;
    }
    state.real.creatingChat = true;
    renderWorkspace();
    Bridge.createChat({ projectId: state.real.activeProjectId || undefined }).then(
      function (res) {
        state.real.creatingChat = false;
        if (state.demo) return;
        markRealBridgeStatus(null);
        var createdChat = res && res.chat ? res.chat : null;
        if (createdChat && createdChat.id) {
          state.real.chats = [createdChat].concat(state.real.chats.filter(function (c) { return c.id !== createdChat.id; }));
          renderWorkspace();
          showToast("toast.chatCreated", "success");
          openChatOverlay(createdChat.id, null);
          loadRealChats({ silent: true });
        } else {
          renderWorkspace();
          showToast("live.chats.newFailed", "error");
        }
      },
      function (err) {
        state.real.creatingChat = false;
        if (state.demo || (err && err.code === "aborted")) return;
        markRealBridgeStatus(err);
        renderWorkspace();
        var key = "live.chats.newFailed";
        if (err && err.code === "no_project") {
          key = "live.chats.noProject";
        } else if (err && err.code === "no_provider_model") {
          key = "live.chats.noProvider";
        } else if (isRepairError(err)) {
          key = "connect.error.repair";
        }
        showToast(key, "error");
      }
    );
  }

  function handleThreadSubmit(event) {
    event.preventDefault();
    var input = $("#thread-input");
    if (!input || !state.overlay || state.overlay.type !== "chat") {
      return;
    }
    var value = input.value.trim();
    if (!value) {
      focusSelector(input);
      return;
    }
    var chat = findChat(state.overlay.id);
    if (!chat) {
      return;
    }
    if (state.demo) {
      chat.messages.push({ role: "user", text: value, timeKey: "time.now" });
      chat.messages.push({ role: "agent", textKey: "demo.autoReply", timeKey: "time.now" });
      chat.previewKey = "demo.autoReply";
      chat.timeKey = "time.now";
      if (chat.isCustom) {
        chat.status = "needs_input";
      }
      renderOverlay({ focusSelector: "#thread-input" });
      showToast("toast.demoOnly", "success");
      return;
    }
    var thread = state.real.activeThread;
    if (!Bridge || !thread || thread.sending) {
      return;
    }
    var threadId = chat.id;
    thread.sending = true;
    thread.sendError = null;
    thread.draft = value;
    renderOverlay({ skipFocus: true });
    Bridge.sendMessage(threadId, value).then(
      function () {
        if (state.demo || !state.real.activeThread || state.real.activeThread.id !== threadId) {
          return;
        }
        markRealBridgeStatus(null);
        state.real.activeThread.sending = false;
        state.real.activeThread.sendError = null;
        state.real.activeThread.draft = "";
        showToast("toast.messageSent", "success");
        loadRealThread(threadId, { clearDraft: true }).then(function () {
          if (state.overlay && state.overlay.type === "chat" && state.overlay.id === threadId) {
            focusSelector("#thread-input");
          }
        });
        loadRealChats({ silent: true });
      },
      function (err) {
        if (state.demo || (err && err.code === "aborted")) return;
        markRealBridgeStatus(err);
        if (state.real.activeThread && state.real.activeThread.id === threadId) {
          state.real.activeThread.sending = false;
          state.real.activeThread.sendError = isRepairError(err) ? "connect.error.repair" : "live.chats.sendFailed";
          state.real.activeThread.draft = value;
          renderOverlay({ focusSelector: "#thread-input" });
        }
        showToast(isRepairError(err) ? "connect.error.repair" : "live.chats.sendFailed", "error");
      }
    );
  }

  function closeOverlay(opts) {
    opts = opts || {};
    var was = state.overlay;
    if (!was) {
      return;
    }
    var wasChatTab = state.tab === "chats";
    clearOverlayState();
    if (was.type === "chat" && state.view === "workspace" && wasChatTab) {
      renderWorkspace();
    }
    if (opts.restoreFocus === false) {
      return;
    }
    var previous = was.lastFocus;
    if (previous && document.contains(previous)) {
      focusSelector(previous);
      return;
    }
    if (was.type === "chat" && state.view === "workspace" && wasChatTab) {
      var card = findChatCard(was.id);
      if (card && focusSelector(card)) {
        return;
      }
      if (focusSelector('#workspace-content [data-action="new-chat"]')) {
        return;
      }
    }
    if (was.type === "file" && state.view === "workspace" && state.tab === "files") {
      var row = findFileRow(was.id);
      if (row && focusSelector(row)) {
        return;
      }
    }
    if (state.view === "workspace") {
      focusViewHeading("#workspace-content .tab-title");
    }
  }

  /* ======================================================================
     Agents tab
     ====================================================================== */
  function renderAgentStat(labelKey, value, iconName, toneClass) {
    return (
      '<div class="agent-stat glass-card' + (toneClass ? " " + toneClass : "") + '">' +
        '<div class="agent-stat-top">' +
          '<span class="agent-stat-icon">' + svgIcon(iconName, "icon-sm") + "</span>" +
          "<span>" + esc(t(labelKey)) + "</span>" +
        "</div>" +
        '<div class="agent-stat-value">' + esc(value) + "<small>" + esc(t(Number(value) === 1 ? "agents.stat.unitOne" : "agents.stat.unit")) + "</small></div>" +
      "</div>"
    );
  }

  function renderAgentAction(agent) {
    if (agent.status === "running" || agent.status === "paused") {
      var isPaused = agent.status === "paused";
      return (
        '<button type="button" class="btn btn-ghost btn-sm" data-action="agent-toggle" data-agent-id="' + esc(agent.id) + '">' +
          svgIcon(isPaused ? "play" : "pause", "icon-xs") +
          "<span>" + esc(t(isPaused ? "agents.action.resume" : "agents.action.pause")) + "</span>" +
        "</button>"
      );
    }
    if (agent.status === "needs_input" && agent.chatId) {
      return (
        '<button type="button" class="btn btn-sapphire btn-sm" data-action="agent-review" data-chat-id="' + esc(agent.chatId) + '">' +
          svgIcon("chat", "icon-xs") +
          "<span>" + esc(t("agents.action.review")) + "</span>" +
        "</button>"
      );
    }
    if (agent.status === "done" && agent.fileId) {
      return (
        '<button type="button" class="btn btn-ghost btn-sm" data-action="agent-files" data-file-id="' + esc(agent.fileId) + '">' +
          svgIcon("folder", "icon-xs") +
          "<span>" + esc(t("agents.action.files")) + "</span>" +
        "</button>"
      );
    }
    if (agent.status === "queued") {
      return '<span class="queued-note">' + svgIcon("clock", "icon-xs") + esc(t("agents.action.queued")) + "</span>";
    }
    return "";
  }

  function renderAgentCard(agent) {
    var paused = agent.status === "paused";
    var stepText;
    if (paused) {
      stepText = t("status.paused");
    } else if (agent.status === "queued") {
      stepText = t(agent.stepKey);
    } else {
      stepText = t("agents.currentStep") + ": " + t(agent.stepKey);
    }
    var progress = Math.max(0, Math.min(100, Number(agent.progress) || 0));
    var elapsed = "";
    if (agent.elapsedKey) {
      elapsed =
        '<span class="agent-elapsed">' +
          svgIcon("clock", "icon-xs") +
          "<span>" + esc(t("agents.elapsed")) + ": " + esc(t(agent.elapsedKey)) + "</span>" +
          (agent.repo ? '<span class="mono" dir="ltr">· ' + esc(agent.repo) + "</span>" : "") +
        "</span>";
    }
    var actionHtml = renderAgentAction(agent);
    return (
      '<article class="agent-card glass-card tone-' + esc(agent.status) + '" data-agent-id="' + esc(agent.id) + '">' +
        '<div class="agent-main">' +
          '<span class="agent-glyph' + (agent.glyphTone ? " " + esc(agent.glyphTone) : "") + '">' + svgIcon(agent.glyph, "icon-sm") + "</span>" +
          '<div class="agent-title-wrap">' +
            "<h2>" + esc(t(agent.titleKey)) + "</h2>" +
            "<p>" + esc(t(agent.descKey)) + "</p>" +
          "</div>" +
          renderStatusChip(agent.status) +
        "</div>" +
        '<div class="agent-progress">' +
          '<div class="meter-head">' +
            "<span>" + esc(stepText) + "</span>" +
            '<span class="mono" dir="ltr">' + progress + "%</span>" +
          "</div>" +
          '<div class="progress-track" role="progressbar" aria-label="' + esc(t(agent.titleKey)) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '">' +
            '<span class="progress-fill' + (paused ? " is-paused" : "") + '" data-progress="' + progress + '"></span>' +
          "</div>" +
        "</div>" +
        (elapsed || actionHtml
          ? '<div class="agent-foot">' + elapsed + (actionHtml ? '<div class="agent-action">' + actionHtml + "</div>" : "") + "</div>"
          : "") +
      "</article>"
    );
  }

  function renderLiveAgentStat(labelKey, value, iconName, toneClass, unitOneKey, unitManyKey) {
    return (
      '<div class="agent-stat glass-card' + (toneClass ? " " + toneClass : "") + '">' +
        '<div class="agent-stat-top">' +
          '<span class="agent-stat-icon">' + svgIcon(iconName, "icon-sm") + "</span>" +
          "<span>" + esc(t(labelKey)) + "</span>" +
        "</div>" +
        '<div class="agent-stat-value">' + esc(value) + "<small>" + esc(t(Number(value) === 1 ? unitOneKey : unitManyKey)) + "</small></div>" +
      "</div>"
    );
  }

  function renderLiveProviderCard(provider) {
    var status = provider.status || "done";
    var progress = status === "paused" ? 0 : (status === "needs_input" ? 50 : 100);
    var glyph = status === "running" ? "activity" : (status === "needs_input" ? "alert" : (status === "paused" ? "cpu" : "check-circle"));
    var glyphTone = status === "needs_input" ? "tone-ruby" : (status === "paused" ? "tone-silver" : "");
    var descParts = [t("live.agents.driver") + ": " + (provider.driver || provider.id)];
    if (provider.version) {
      descParts.push(t("live.agents.version") + " " + provider.version);
    }
    var stateText = status === "paused"
      ? t("live.agents.unavailable")
      : (status === "needs_input" ? t("live.agents.authNeeded") : t("live.agents.available"));
    if (provider.message) {
      stateText = stateText + " · " + provider.message;
    }
    var modelsLabel = t("live.agents.modelsCount", { n: Number(provider.modelCount) || 0 });
    return (
      '<article class="agent-card glass-card tone-' + esc(status) + '" data-agent-id="' + esc(provider.id) + '">' +
        '<div class="agent-main">' +
          '<span class="agent-glyph' + (glyphTone ? " " + esc(glyphTone) : "") + '">' + svgIcon(glyph, "icon-sm") + "</span>" +
          '<div class="agent-title-wrap">' +
            "<h2>" + esc(provider.name || provider.id) + "</h2>" +
            "<p>" + esc(descParts.join(" · ")) + "</p>" +
          "</div>" +
          renderStatusChip(status) +
        "</div>" +
        '<div class="agent-progress">' +
          '<div class="meter-head">' +
            "<span>" + esc(stateText) + "</span>" +
            '<span class="mono" dir="ltr">' + esc(modelsLabel) + "</span>" +
          "</div>" +
          '<div class="progress-track" role="progressbar" aria-label="' + esc(provider.name || provider.id) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '">' +
            '<span class="progress-fill' + (status === "paused" ? " is-paused" : "") + '" data-progress="' + progress + '"></span>' +
          "</div>" +
        "</div>" +
        '<div class="agent-foot">' +
          '<span class="agent-elapsed">' +
            svgIcon("cpu", "icon-xs") +
            "<span>" + esc(t("live.agents.stat.threads")) + ": " + esc(provider.activeThreads || 0) + "</span>" +
            (provider.defaultModel ? '<span class="mono" dir="ltr">· ' + esc(provider.defaultModel) + "</span>" : "") +
          "</span>" +
        "</div>" +
      "</article>"
    );
  }

  function renderAgentsTab() {
    if (!state.demo) {
      var refreshBtn =
        '<button type="button" class="btn btn-ghost btn-sm" data-action="refresh-live" aria-label="' + esc(t("live.refresh")) + '">' +
          svgIcon("refresh", "icon-xs") +
          "<span>" + esc(t("live.refresh")) + "</span>" +
        "</button>";
      var providers = state.real.agents || [];
      if (state.real.agentsLoading && !state.real.agentsLoaded) {
        return renderTabHead("agents.eyebrow", "agents.title", "agents.sub", refreshBtn) +
          renderLiveStateCard("sparkles", "live.loading", "", { badgeKey: "live.badge" });
      }
      if (state.real.agentsError && !providers.length) {
        return renderTabHead("agents.eyebrow", "agents.title", "agents.sub", refreshBtn) +
          renderLiveStateCard("alert", "live.error.title", state.real.agentsError, { showRetry: true, showEdit: true });
      }
      if (!providers.length) {
        return renderTabHead("agents.eyebrow", "agents.title", "agents.sub", refreshBtn) +
          renderLiveStateCard("sparkles", "live.agents.emptyTitle", "live.agents.emptyBody", { badgeKey: "live.badge", showRetry: true });
      }
      var readyCount = 0;
      var attentionCount = 0;
      var threadCount = 0;
      var modelCount = 0;
      providers.forEach(function (p) {
        if (p.status === "running" || p.status === "done") {
          readyCount += 1;
        } else {
          attentionCount += 1;
        }
        threadCount += Number(p.activeThreads) || 0;
        modelCount += Number(p.modelCount) || 0;
      });
      var liveStats =
        '<div class="agent-stats">' +
          renderLiveAgentStat("live.agents.stat.ready", readyCount, "check-circle", "tone-blue", "live.agents.unit.provider", "live.agents.unit.providers") +
          renderLiveAgentStat("live.agents.stat.attention", attentionCount, "alert", "tone-ruby", "live.agents.unit.provider", "live.agents.unit.providers") +
          renderLiveAgentStat("live.agents.stat.threads", threadCount, "activity", "", "live.agents.unit.chat", "live.agents.unit.chats") +
          renderLiveAgentStat("live.agents.stat.models", modelCount, "cpu", "", "live.agents.unit.model", "live.agents.unit.models") +
        "</div>";
      return (
        renderTabHead("agents.eyebrow", "agents.title", "agents.sub", refreshBtn) +
        liveStats +
        '<div class="agent-list">' + providers.map(renderLiveProviderCard).join("") + "</div>"
      );
    }
    var active = 0;
    var needs = 0;
    var queued = 0;
    var done = 0;
    state.agents.forEach(function (agent) {
      if (agent.status === "running") {
        active += 1;
      } else if (agent.status === "needs_input") {
        needs += 1;
      } else if (agent.status === "queued") {
        queued += 1;
      } else if (agent.status === "done") {
        done += 1;
      }
    });
    var stats =
      '<div class="agent-stats">' +
        renderAgentStat("agents.stat.active", active, "activity", "tone-blue") +
        renderAgentStat("agents.stat.needs", needs, "alert", "tone-ruby") +
        renderAgentStat("agents.stat.queued", queued, "clock", "") +
        renderAgentStat("agents.stat.done", done, "check-circle", "") +
      "</div>";
    var cards = state.agents.map(renderAgentCard).join("");
    return (
      renderTabHead("agents.eyebrow", "agents.title", "agents.sub", "") +
      stats +
      '<div class="agent-list">' + cards + "</div>"
    );
  }

  function handleAgentToggle(agentId) {
    var agent = findAgent(agentId);
    if (!agent) {
      return;
    }
    if (agent.status === "running") {
      agent.status = "paused";
      showToast("toast.agentPaused", "info");
    } else if (agent.status === "paused") {
      agent.status = "running";
      showToast("toast.agentResumed", "success");
    } else {
      return;
    }
    renderWorkspace();
    var buttons = $$('#workspace-content [data-action="agent-toggle"]');
    for (var i = 0; i < buttons.length; i += 1) {
      if (buttons[i].getAttribute("data-agent-id") === agentId) {
        focusSelector(buttons[i]);
        break;
      }
    }
  }

  function openAgentFile(fileId) {
    var file = findFile(fileId);
    if (!file) {
      return;
    }
    state.fileFilter = "all";
    state.fileQuery = "";
    state.tab = "files";
    window.scrollTo(0, 0);
    renderWorkspace();
    openFileOverlay(fileId, null);
  }

  /* ======================================================================
     Files tab & file preview overlay
     ====================================================================== */
  function visibleFiles() {
    var source = state.demo ? FILE_DATA : (state.real.files || []);
    var query = state.fileQuery.trim().toLowerCase();
    return source.filter(function (file) {
      if (state.fileFilter !== "all") {
        if (!state.demo && file.kind === "directory") {
          return false;
        }
        if (file.type !== state.fileFilter) {
          return false;
        }
      }
      if (!query) {
        return true;
      }
      var haystack = ((file.name || "") + " " + (file.path || "") + " " + (file.type || "") + " " + (file.size || "")).toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
  }

  function renderFileRow(file) {
    if (!state.demo && file.kind === "directory") {
      return (
        '<button type="button" class="file-row glass-card" data-action="file-dir" data-path="' + esc(file.path) + '">' +
          '<span class="file-ico type-config">' + svgIcon("folder", "icon-sm") + "</span>" +
          '<span class="file-main">' +
            '<span class="file-name">' + esc(file.name) + "</span>" +
            '<span class="file-path mono" dir="ltr">' + esc(file.path) + "</span>" +
          "</span>" +
          '<span class="file-meta">' +
            "<span>" + esc(t("live.files.folder")) + "</span>" +
          "</span>" +
          '<span class="file-arrow">' + svgIcon("chevron-right", "icon-sm dir-flip") + "</span>" +
        "</button>"
      );
    }
    var idVal = state.demo ? file.id : file.path;
    var metaHtml = state.demo
      ? '<span class="file-size">' + esc(file.size) + "</span><span>" + esc(t("files.preview.lines", { n: file.code.length })) + "</span>"
      : "<span>" + esc(t("files.filter." + (file.type || "code"))) + "</span>";
    return (
      '<button type="button" class="file-row glass-card" data-action="open-file" data-file-id="' + esc(idVal) + '">' +
        '<span class="file-ico type-' + esc(file.type || "code") + '">' + svgIcon(file.icon || "file-code", "icon-sm") + "</span>" +
        '<span class="file-main">' +
          '<span class="file-name">' + esc(file.name) + "</span>" +
          '<span class="file-path mono" dir="ltr">' + esc(file.path) + "</span>" +
        "</span>" +
        '<span class="file-meta">' + metaHtml + "</span>" +
        '<span class="file-arrow">' + svgIcon("chevron-right", "icon-sm dir-flip") + "</span>" +
      "</button>"
    );
  }

  function renderFileResultsHtml() {
    var source = state.demo ? FILE_DATA : (state.real.files || []);
    var files = visibleFiles();
    var total = source.length;
    var count = '<p class="file-list-head" id="file-count" aria-live="polite"><span>' +
      esc(t("files.count", { shown: files.length, total: total })) +
      "</span></p>";
    if (!files.length) {
      return (
        count +
        '<div class="files-empty glass-card">' +
          svgIcon("search", "") +
          "<h3>" + esc(t("files.empty.title")) + "</h3>" +
          "<p>" + esc(t("files.empty.body")) + "</p>" +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="file-clear">' + esc(t("files.empty.clear")) + "</button>" +
        "</div>"
      );
    }
    return count + '<div class="file-list">' + files.map(renderFileRow).join("") + "</div>";
  }

  function renderFileResults() {
    var host = $("#file-results");
    if (host) {
      host.innerHTML = renderFileResultsHtml();
    }
  }

  function renderFilesTab() {
    var source = state.demo ? FILE_DATA : (state.real.files || []);
    if (!state.demo) {
      var refreshBtn =
        '<button type="button" class="btn btn-ghost btn-sm" data-action="refresh-live" aria-label="' + esc(t("live.refresh")) + '">' +
          svgIcon("refresh", "icon-xs") +
          "<span>" + esc(t("live.refresh")) + "</span>" +
        "</button>";
      if (state.real.filesLoading && !state.real.filesLoaded) {
        return renderTabHead("files.eyebrow", "files.title", "files.sub", refreshBtn) +
          renderLiveStateCard("folder", "live.loading", "", { badgeKey: "live.badge" });
      }
      if (state.real.filesError && !source.length) {
        return renderTabHead("files.eyebrow", "files.title", "files.sub", refreshBtn) +
          renderLiveStateCard("alert", "live.error.title", state.real.filesError, { showRetry: true, showEdit: true });
      }
      if (!state.real.activeProjectId) {
        return renderTabHead("files.eyebrow", "files.title", "files.sub", refreshBtn) +
          renderLiveStateCard("folder", "live.files.noProject", "live.chats.noProject", { badgeKey: "live.badge", showRetry: true });
      }
    }

    var counts = { all: source.length, code: 0, docs: 0, config: 0 };
    source.forEach(function (file) {
      if (file.kind === "directory") {
        return;
      }
      counts[file.type] = (counts[file.type] || 0) + 1;
    });
    var chips = ["all", "code", "docs", "config"].map(function (filter) {
      var active = state.fileFilter === filter;
      return (
        '<button type="button" class="filter-chip' + (active ? " is-active" : "") + '" data-action="file-filter" data-filter="' + filter + '" aria-pressed="' + String(active) + '">' +
          esc(t("files.filter." + filter)) +
          "<span>" + counts[filter] + "</span>" +
        "</button>"
      );
    }).join("");

    var liveNavHtml = "";
    if (!state.demo) {
      var projChips = "";
      if (state.real.projects.length > 1) {
        projChips = '<div class="filter-chips" role="group" aria-label="' + esc(t("live.files.projectLabel")) + '">' +
          state.real.projects.map(function (proj) {
            var active = proj.id === state.real.activeProjectId;
            return '<button type="button" class="filter-chip' + (active ? " is-active" : "") + '" data-action="file-project" data-project-id="' + esc(proj.id) + '" aria-pressed="' + String(active) + '">' + esc(proj.title) + "</button>";
          }).join("") +
        "</div>";
      }
      var dirBar =
        '<div class="summary-row">' +
          '<span class="summary-pill tone-blue">' + svgIcon("folder", "icon-xs") + '<span class="mono" dir="ltr">' + esc(state.real.filesProjectTitle || "Workspace") + (state.real.filesPath ? "/" + esc(state.real.filesPath) : "") + "</span></span>" +
          (state.real.filesParentPath !== null
            ? '<button type="button" class="btn btn-ghost btn-sm" data-action="file-dir" data-path="' + esc(state.real.filesParentPath) + '">' + svgIcon("arrow-left", "icon-xs dir-flip") + "<span>" + esc(t("live.files.up")) + "</span></button>"
            : "") +
        "</div>";
      liveNavHtml = projChips + dirBar;
    }

    var toolbar =
      '<div class="files-toolbar glass-card">' +
        '<label class="search-box">' +
          svgIcon("search", "icon-sm") +
          '<input id="file-search" type="search" value="' + esc(state.fileQuery) + '" placeholder="' + esc(t("files.searchPlaceholder")) + '" aria-label="' + esc(t("files.searchLabel")) + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        "</label>" +
        '<div class="filter-chips" role="group" aria-label="' + esc(t("files.filter.label")) + '">' + chips + "</div>" +
      "</div>";
    var headActions = !state.demo
      ? '<button type="button" class="btn btn-ghost btn-sm" data-action="refresh-live" aria-label="' + esc(t("live.refresh")) + '">' +
          svgIcon("refresh", "icon-xs") +
          "<span>" + esc(t("live.refresh")) + "</span>" +
        "</button>"
      : "";
    var resultsHtml = (!state.demo && !source.length)
      ? renderLiveStateCard("folder", "live.files.emptyTitle", "live.files.emptyBody", { showRetry: true })
      : '<div id="file-results">' + renderFileResultsHtml() + "</div>";
    return (
      renderTabHead("files.eyebrow", "files.title", "files.sub", headActions) +
      liveNavHtml +
      toolbar +
      resultsHtml
    );
  }

  function handleFileFilter(filter) {
    if (["all", "code", "docs", "config"].indexOf(filter) === -1) {
      return;
    }
    state.fileFilter = filter;
    $$('#workspace-content .filter-chip[data-action="file-filter"]').forEach(function (chip) {
      var active = chip.getAttribute("data-filter") === filter;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    renderFileResults();
  }

  function handleFileClear() {
    state.fileFilter = "all";
    state.fileQuery = "";
    var search = $("#file-search");
    if (search) {
      search.value = "";
    }
    $$('#workspace-content .filter-chip[data-action="file-filter"]').forEach(function (chip) {
      var active = chip.getAttribute("data-filter") === "all";
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    renderFileResults();
    focusSelector("#file-search");
  }

  function codeLineClass(line, type) {
    var trimmed = String(line).trim();
    if (!trimmed) {
      return "";
    }
    if (type === "docs" && trimmed.charAt(0) === "#") {
      return " tok-h";
    }
    if (trimmed.indexOf("//") === 0 || trimmed.indexOf("/*") === 0 || trimmed.indexOf("*") === 0) {
      return " tok-c";
    }
    return "";
  }

  function renderCodeLines(file) {
    return file.code.map(function (line, index) {
      return (
        '<span class="code-line' + codeLineClass(line, file.type) + '">' +
          '<span class="ln" aria-hidden="true">' + (index + 1) + "</span>" +
          '<span class="lc">' + esc(line) + "</span>" +
        "</span>"
      );
    }).join("");
  }

  function renderFileOverlay(file) {
    var isDemo = state.demo;
    var chat = isDemo && file.chatId ? findChat(file.chatId) : null;
    var relatedTitle = chat ? chatTitle(chat) : (file.chatId || "");
    var lines = Array.isArray(file.code) ? file.code : [];
    var sizeText = file.size || (file.byteLength != null ? formatBytes(file.byteLength) : "");
    var bodyHtml = "";
    if (!isDemo && file.loading) {
      bodyHtml = '<div class="thread-day"><span>' + esc(t("live.files.loading")) + "</span></div>";
    } else if (!isDemo && file.error) {
      bodyHtml =
        '<div class="notice notice-error" role="alert">' +
          '<span class="notice-icon" aria-hidden="true">' + svgIcon("alert", "icon-xs") + "</span>" +
          '<span class="notice-copy">' + esc(t(file.error)) + "</span>" +
        "</div>";
    } else {
      bodyHtml = "<pre><code>" + renderCodeLines({ code: lines, type: file.type || "code" }) + "</code></pre>";
    }
    var metaHtml = "";
    if (isDemo) {
      metaHtml =
        "<span>" + esc(t("files.preview.lines", { n: lines.length })) + "</span>" +
        '<span aria-hidden="true">·</span>' +
        "<span>" + esc(sizeText) + "</span>" +
        '<span class="agent-byline">' +
          svgIcon("sparkles", "icon-xs") +
          "<span>" + esc(t("files.preview.writtenBy")) + "</span> " +
          "<bdi>" + esc(relatedTitle) + "</bdi>" +
        "</span>";
    } else if (!file.loading && !file.error) {
      metaHtml =
        "<span>" + esc(t("files.preview.lines", { n: file.lineCount || lines.length })) + "</span>" +
        (sizeText ? '<span aria-hidden="true">·</span><span>' + esc(sizeText) + "</span>" : "") +
        (file.truncated ? '<span aria-hidden="true">·</span><span>' + esc(t("live.files.truncated")) + "</span>" : "");
    }
    var askBtn = isDemo && file.chatId
      ? '<button type="button" class="btn btn-sapphire btn-sm" data-action="file-ask" data-chat-id="' + esc(file.chatId) + '">' +
          svgIcon("chat", "icon-xs") +
          "<span>" + esc(t("files.preview.ask")) + "</span>" +
        "</button>"
      : "";
    return (
      '<div class="overlay" data-overlay="file" role="dialog" aria-modal="true" aria-labelledby="file-sheet-title">' +
        '<div class="overlay-backdrop" data-close-overlay></div>' +
        '<section class="sheet file-sheet" tabindex="-1">' +
          '<header class="file-sheet-head">' +
            '<span class="file-ico type-' + esc(file.type || "code") + '">' + svgIcon(file.icon || "file-code", "icon-sm") + "</span>" +
            '<div class="file-sheet-title">' +
              '<h2 id="file-sheet-title" class="mono" dir="ltr">' + esc(file.name) + "</h2>" +
              '<p class="mono" dir="ltr">' + esc(file.path) + "</p>" +
            "</div>" +
            '<button type="button" class="icon-btn" data-close-overlay aria-label="' + esc(t("chats.thread.back")) + '">' + svgIcon("x", "icon-sm") + "</button>" +
          "</header>" +
          (metaHtml ? '<div class="file-sheet-meta">' + metaHtml + "</div>" : "") +
          '<div class="code-view" tabindex="0" role="region" aria-label="' + esc(t("files.preview.codeLabel")) + '">' +
            bodyHtml +
          "</div>" +
          '<footer class="file-sheet-foot">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-action="copy-path" data-path="' + esc(file.path) + '">' +
              svgIcon("copy", "icon-xs") +
              "<span>" + esc(t("files.preview.copy")) + "</span>" +
            "</button>" +
            askBtn +
          "</footer>" +
        "</section>" +
      "</div>"
    );
  }

  function getActiveTrigger() {
    var active = document.activeElement;
    if (!active || active === document.body || active === document.documentElement) {
      return null;
    }
    if (active.closest && active.closest("#overlay-root")) {
      return null;
    }
    return active;
  }

  function openFileOverlay(fileId, opener) {
    if (state.demo) {
      var file = findFile(fileId);
      if (!file) {
        return;
      }
      var lastFocus = opener || (state.overlay && state.overlay.lastFocus) || getActiveTrigger();
      state.overlay = { type: "file", id: fileId, lastFocus: lastFocus };
      state.filePreviewId = fileId;
      state.activeChatId = null;
      renderOverlay({});
      return;
    }
    if (!Bridge || !fileId || !state.real.activeProjectId) {
      return;
    }
    var relPath = String(fileId);
    var entry = null;
    for (var i = 0; i < state.real.files.length; i += 1) {
      if (state.real.files[i].path === relPath) {
        entry = state.real.files[i];
        break;
      }
    }
    var name = (entry && entry.name) || relPath.split("/").pop() || relPath;
    var lastRealFocus = opener || (state.overlay && state.overlay.lastFocus) || getActiveTrigger();
    state.real.activeFile = {
      projectId: state.real.activeProjectId,
      path: relPath,
      name: name,
      type: (entry && entry.type) || "code",
      icon: (entry && entry.icon) || "file-code",
      code: [],
      byteLength: null,
      lineCount: 0,
      truncated: false,
      loading: true,
      error: null
    };
    state.overlay = { type: "file", id: relPath, lastFocus: lastRealFocus };
    state.filePreviewId = relPath;
    state.activeChatId = null;
    renderOverlay({});

    var pid = state.real.activeProjectId;
    Bridge.readFile(pid, relPath).then(
      function (data) {
        if (state.demo || !state.overlay || state.overlay.type !== "file" || state.overlay.id !== relPath) {
          return;
        }
        markRealBridgeStatus(null);
        var text = typeof (data && data.contents) === "string" ? data.contents : "";
        var lines = text ? text.split(/\r?\n/) : [];
        state.real.activeFile = {
          projectId: pid,
          path: (data && data.path) || relPath,
          name: (data && data.name) || name,
          type: (data && data.type) || "code",
          icon: (data && data.icon) || "file-code",
          code: lines,
          byteLength: data && data.byteLength != null ? data.byteLength : null,
          lineCount: (data && data.lineCount) || lines.length,
          truncated: !!(data && data.truncated),
          loading: false,
          error: null
        };
        renderOverlay({ skipFocus: true });
      },
      function (err) {
        if (state.demo || (err && err.code === "aborted")) return;
        if (!state.overlay || state.overlay.type !== "file" || state.overlay.id !== relPath) {
          return;
        }
        markRealBridgeStatus(err);
        var errKey = "live.files.readError";
        if (err && err.code === "binary_file") {
          errKey = "live.files.binary";
        } else if (err && err.code === "file_too_large") {
          errKey = "live.files.tooLarge";
        } else if (isRepairError(err)) {
          errKey = "connect.error.repair";
        }
        if (state.real.activeFile) {
          state.real.activeFile.loading = false;
          state.real.activeFile.error = errKey;
          renderOverlay({ skipFocus: true });
        }
      }
    );
  }

  function legacyCopy(text) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (error) {
        ok = false;
      }
      document.body.removeChild(area);
      return !!ok;
    } catch (error) {
      return false;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function handleCopyPath(path) {
    if (!path) {
      return;
    }
    copyText(path).then(function (ok) {
      if (ok) {
        showToast("toast.pathCopied", "success");
      } else {
        showToast("toast.copyFailed", "error");
      }
    });
  }

  function handleFileAsk(actionEl) {
    var currentFileId = state.overlay && state.overlay.type === "file" ? state.overlay.id : null;
    var previousFocus = state.overlay ? state.overlay.lastFocus : null;
    var row = currentFileId ? findFileRow(currentFileId) : null;
    openChatOverlay(actionEl.getAttribute("data-chat-id") || "", row || previousFocus);
  }

  /* ======================================================================
     Settings tab
     ====================================================================== */
  function renderSwitch(action, checked, labelKey) {
    return (
      '<button type="button" class="switch" role="switch" aria-checked="' + String(!!checked) + '" aria-label="' + esc(t(labelKey)) + '" data-action="' + esc(action) + '">' +
        '<span class="switch-thumb"></span>' +
      "</button>"
    );
  }

  function renderLanguageSegmented() {
    var options = [
      { code: "en", label: "English", lang: "en", dir: "ltr" },
      { code: "ar", label: "العربية", lang: "ar", dir: "rtl" }
    ];
    return (
      '<div class="seg-control" role="group" aria-label="' + esc(t("settings.prefs.language")) + '">' +
        options.map(function (option) {
          var active = state.lang === option.code;
          return (
            '<button type="button" class="seg-btn' + (active ? " is-active" : "") + '" lang="' + option.lang + '" dir="' + option.dir + '" data-action="set-lang" data-lang="' + option.code + '" aria-pressed="' + String(active) + '">' +
              option.label +
            "</button>"
          );
        }).join("") +
      "</div>"
    );
  }

  function renderSettingsTab() {
    var user = currentUser();
    var saved = savedConnection();
    var hasSaved = !!(saved.url || saved.token);
    var isDemo = state.demo;

    var accountCard =
      '<section class="settings-card glass-card">' +
        '<div class="settings-card-head">' +
          '<span class="head-icon">' + svgIcon("shield", "icon-sm") + "</span>" +
          "<h2>" + esc(t("settings.account.title")) + "</h2>" +
        "</div>" +
        '<div class="profile-row">' +
          '<span class="avatar" aria-hidden="true">' + esc(user.initial) + "</span>" +
          '<div class="profile-copy">' +
            "<strong>" + esc(user.name) + "</strong>" +
            (user.email ? '<span dir="ltr">' + esc(user.email) + "</span>" : "") +
          "</div>" +
          '<span class="mode-pill ' + (isDemo ? "mode-demo" : "mode-real") + '">' +
            esc(t(isDemo ? "settings.account.chipDemo" : "settings.account.chipReal")) +
          "</span>" +
        "</div>" +
        '<p class="profile-note">' + esc(t(isDemo ? "settings.account.demoNote" : "settings.account.realNote")) + "</p>" +
      "</section>";

    var urlValue = saved.url
      ? '<dd class="mono"><bdi dir="ltr">' + esc(saved.url) + "</bdi></dd>"
      : '<dd class="is-unset">' + esc(t("settings.connection.notSet")) + "</dd>";
    var tokenValue = saved.token
      ? "<dd>" + esc(t("settings.connection.tokenSaved")) + "</dd>"
      : '<dd class="is-unset">' + esc(t("settings.connection.notSet")) + "</dd>";

    var statusRow = "";
    var versionRow = "";
    var repairNote = "";
    if (!isDemo) {
      var stKey = state.real.status === "repair"
        ? "settings.connection.statusRepair"
        : (state.real.status === "offline" ? "settings.connection.statusOffline" : "settings.connection.statusConnected");
      statusRow = '<div class="kv-row"><dt>' + esc(t("settings.connection.status")) + "</dt><dd>" + esc(t(stKey)) + "</dd></div>";
      if (state.real.version) {
        versionRow = '<div class="kv-row"><dt>' + esc(t("settings.connection.version")) + '</dt><dd class="mono" dir="ltr">' + esc(state.real.version) + "</dd></div>";
      }
      if (state.real.status === "repair") {
        repairNote = '<p class="settings-note">' + svgIcon("alert", "icon-xs") + "<span>" + esc(t("settings.connection.repairNote")) + "</span></p>";
      }
    }

    var connectionCard =
      '<section class="settings-card glass-card">' +
        '<div class="settings-card-head">' +
          '<span class="head-icon">' + svgIcon("link", "icon-sm") + "</span>" +
          "<h2>" + esc(t("settings.connection.title")) + "</h2>" +
        "</div>" +
        '<dl class="kv-list">' +
          '<div class="kv-row"><dt>' + esc(t("settings.connection.device")) + '</dt><dd class="mono" dir="ltr">' + esc((!isDemo && state.real.device) || DEVICE_NAME) + "</dd></div>" +
          statusRow +
          versionRow +
          '<div class="kv-row"><dt>' + esc(t("settings.connection.url")) + "</dt>" + urlValue + "</div>" +
          '<div class="kv-row"><dt>' + esc(t("settings.connection.token")) + "</dt>" + tokenValue + "</div>" +
        "</dl>" +
        repairNote +
        '<p class="settings-note">' + svgIcon("lock", "icon-xs") + "<span>" + esc(t("settings.connection.note")) + "</span></p>" +
        (isDemo
          ? '<p class="settings-note">' + svgIcon("info", "icon-xs") + "<span>" + esc(t("settings.connection.demoNote")) + "</span></p>"
          : "") +
        '<button type="button" class="btn btn-ghost btn-sm btn-block btn-edit" data-action="edit-connection">' +
          svgIcon("link", "icon-xs") +
          "<span>" + esc(t("settings.connection.edit")) + "</span>" +
        "</button>" +
      "</section>";

    var installRow = "";
    if (state.installPrompt) {
      installRow =
        '<div class="pref-row">' +
          '<div class="pref-copy">' +
            "<strong>" + esc(t("settings.prefs.install")) + "</strong>" +
            "<span>" + esc(t("settings.prefs.installSub")) + "</span>" +
          "</div>" +
          '<button type="button" class="btn btn-sapphire btn-sm" data-action="install-app">' +
            svgIcon("install", "icon-xs") +
            "<span>" + esc(t("settings.prefs.installBtn")) + "</span>" +
          "</button>" +
        "</div>";
    }

    var prefsCard =
      '<section class="settings-card glass-card">' +
        '<div class="settings-card-head">' +
          '<span class="head-icon tone-ruby">' + svgIcon("sliders", "icon-sm") + "</span>" +
          "<h2>" + esc(t("settings.prefs.title")) + "</h2>" +
        "</div>" +
        '<div class="pref-list">' +
          '<div class="pref-row">' +
            '<div class="pref-copy">' +
              "<strong>" + esc(t("settings.prefs.language")) + "</strong>" +
              "<span>" + esc(t("settings.prefs.languageSub")) + "</span>" +
            "</div>" +
            renderLanguageSegmented() +
          "</div>" +
          '<div class="pref-row">' +
            '<div class="pref-copy">' +
              "<strong>" + esc(t("settings.prefs.demo")) + "</strong>" +
              "<span>" + esc(t("settings.prefs.demoSub")) + "</span>" +
            "</div>" +
            renderSwitch("toggle-demo", isDemo, "settings.prefs.demo") +
          "</div>" +
          '<div class="pref-row">' +
            '<div class="pref-copy">' +
              "<strong>" + esc(t("settings.prefs.motion")) + "</strong>" +
              "<span>" + esc(t("settings.prefs.motionSub")) + "</span>" +
            "</div>" +
            renderSwitch("toggle-motion", state.reduceMotion, "settings.prefs.motion") +
          "</div>" +
          installRow +
        "</div>" +
      "</section>";

    var dataCard =
      '<section class="settings-card glass-card">' +
        '<div class="settings-card-head">' +
          '<span class="head-icon tone-ruby">' + svgIcon("shield", "icon-sm") + "</span>" +
          "<h2>" + esc(t("settings.data.title")) + "</h2>" +
        "</div>" +
        '<p class="settings-note">' + svgIcon("info", "icon-xs") + "<span>" + esc(t("settings.data.note")) + "</span></p>" +
        '<div class="settings-actions">' +
          '<button type="button" class="btn btn-danger btn-sm" data-action="forget-connection"' + (hasSaved ? "" : " disabled") + ">" +
            svgIcon("trash", "icon-xs") +
            "<span>" + esc(t("settings.data.forget")) + "</span>" +
          "</button>" +
          (isDemo
            ? '<button type="button" class="btn btn-ghost btn-sm" data-action="exit-demo">' +
                svgIcon("logout", "icon-xs dir-flip") +
                "<span>" + esc(t("settings.data.exitDemo")) + "</span>" +
              "</button>"
            : '<button type="button" class="btn btn-ghost btn-sm" data-action="sign-out">' +
                svgIcon("logout", "icon-xs dir-flip") +
                "<span>" + esc(t("settings.data.signout")) + "</span>" +
              "</button>") +
        "</div>" +
      "</section>";

    var helpBtn =
      '<button type="button" class="btn btn-ghost btn-sm" data-action="open-help">' +
        svgIcon("info", "icon-xs") +
        "<span>" + esc(t("help.openBtn")) + "</span>" +
      "</button>";

    return (
      renderTabHead("settings.eyebrow", "settings.title", "settings.sub", helpBtn) +
      '<div class="settings-grid">' + accountCard + connectionCard + prefsCard + dataCard + "</div>"
    );
  }

  function handleForgetConnection() {
    resetRealState(true);
    removeStore(STORAGE.serverUrl);
    removeStore(STORAGE.pairingToken);
    var urlInput = $("#server-url");
    var tokenInput = $("#pairing-token");
    if (urlInput) {
      urlInput.value = "";
    }
    if (tokenInput) {
      tokenInput.value = "";
    }
    state.connectionError = null;
    renderConnectionError();
    if (state.view === "workspace" && state.tab === "settings") {
      renderWorkspace();
      focusSelector('#workspace-content [data-action="edit-connection"]');
    }
    showToast("toast.forgotten", "success");
  }

  function handleToggleMotion() {
    state.reduceMotion = !state.reduceMotion;
    applyMotionPreference(true, true);
    if (state.view === "workspace" && state.tab === "settings") {
      renderWorkspace();
      focusSelector('#workspace-content [data-action="toggle-motion"]');
    }
  }

  /* ======================================================================
     Ambient star canvas (lightweight, 30fps, static when motion is reduced)
     ====================================================================== */
  function drawAmbient(seconds) {
    var ambient = state.ambient;
    var ctx = ambient.ctx;
    if (!ctx || !ambient.w || !ambient.h) {
      return;
    }
    ctx.clearRect(0, 0, ambient.w, ambient.h);
    for (var i = 0; i < ambient.stars.length; i += 1) {
      var star = ambient.stars[i];
      var twinkle = state.reduceMotion ? 1 : 0.62 + 0.38 * Math.sin(seconds * star.speed + star.phase);
      var alpha = Math.max(0.05, Math.min(0.92, star.base * twinkle));
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + star.rgb + "," + alpha.toFixed(3) + ")";
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function buildAmbientStars() {
    var ambient = state.ambient;
    var canvas = ambient.canvas;
    var ctx = ambient.ctx;
    if (!canvas || !ctx) {
      return;
    }
    var width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
    var height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    ambient.w = width;
    ambient.h = height;
    ambient.dpr = dpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = Math.max(34, Math.min(96, Math.round((width * height) / 22000)));
    var palette = [
      { rgb: "209,213,219", weight: 7 },
      { rgb: "126,158,255", weight: 2 },
      { rgb: "255,102,124", weight: 1 }
    ];
    ambient.stars = [];
    for (var i = 0; i < count; i += 1) {
      var pick = Math.random() * 10;
      var color = pick < 7 ? palette[0] : (pick < 9 ? palette[1] : palette[2]);
      ambient.stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.45 + Math.random() * 1.35,
        base: 0.22 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.85,
        rgb: color.rgb
      });
    }
  }

  function stopAmbient() {
    var ambient = state.ambient;
    if (ambient.raf) {
      window.cancelAnimationFrame(ambient.raf);
      ambient.raf = 0;
    }
  }

  function startAmbient() {
    var ambient = state.ambient;
    if (!ambient.ctx) {
      return;
    }
    stopAmbient();
    ambient.last = 0;
    if (state.reduceMotion) {
      drawAmbient(0);
      return;
    }
    function tick(now) {
      if (state.reduceMotion) {
        ambient.raf = 0;
        return;
      }
      ambient.raf = window.requestAnimationFrame(tick);
      if (now - ambient.last < 32) {
        return;
      }
      ambient.last = now;
      drawAmbient(now / 1000);
    }
    ambient.raf = window.requestAnimationFrame(tick);
  }

  function initAmbient() {
    var canvas = $("#ambient-canvas");
    if (!canvas || typeof canvas.getContext !== "function") {
      return;
    }
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    state.ambient.canvas = canvas;
    state.ambient.ctx = ctx;
    buildAmbientStars();
    drawAmbient(0);
    window.addEventListener("resize", function () {
      buildAmbientStars();
      drawAmbient(performance.now() / 1000);
    });
  }

  function applyMotionPreference(restartAmbient, persist) {
    document.documentElement.setAttribute("data-reduce-motion", state.reduceMotion ? "true" : "false");
    if (persist) {
      writeStore(STORAGE.reduceMotion, state.reduceMotion ? "1" : "0");
    }
    if (restartAmbient) {
      if (state.reduceMotion) {
        stopAmbient();
        drawAmbient(0);
      } else {
        startAmbient();
      }
    }
  }

  /* ======================================================================
     PWA install prompt & service worker
     ====================================================================== */
  function setupInstallPrompt() {
    window.addEventListener("beforeinstallprompt", function (event) {
      event.preventDefault();
      state.installPrompt = event;
      if (state.view === "workspace" && state.tab === "settings") {
        renderWorkspace();
      }
    });
    window.addEventListener("appinstalled", function () {
      state.installPrompt = null;
      showToast("toast.installed", "success");
      if (state.view === "workspace" && state.tab === "settings") {
        renderWorkspace();
      }
    });
  }

  function handleInstallApp() {
    var prompt = state.installPrompt;
    if (!prompt) {
      return;
    }
    try {
      prompt.prompt();
      Promise.resolve(prompt.userChoice).then(function (choice) {
        state.installPrompt = null;
        if (choice && choice.outcome === "accepted") {
          showToast("toast.installed", "success");
        }
        if (state.view === "workspace" && state.tab === "settings") {
          renderWorkspace();
        }
      }, function () {
        state.installPrompt = null;
        if (state.view === "workspace" && state.tab === "settings") {
          renderWorkspace();
        }
      });
    } catch (error) {
      state.installPrompt = null;
      if (state.view === "workspace" && state.tab === "settings") {
        renderWorkspace();
      }
    }
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      return;
    }
    if (!/^https?:$/.test(window.location.protocol)) {
      return;
    }
    function register() {
      try {
        navigator.serviceWorker.register("./sw.js").catch(function () {
          /* Offline caching is an enhancement; ignore registration failures. */
        });
      } catch (error) {
        /* Ignore unsupported or blocked registrations. */
      }
    }
    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }
  }

  /* ======================================================================
     Event handling
     ====================================================================== */
  function autoGrowThreadInput(input) {
    if (!input) {
      return;
    }
    input.style.height = "auto";
    input.style.height = Math.min(120, Math.max(44, input.scrollHeight)) + "px";
  }

  function trapFocus(event) {
    var root = $("#overlay-root");
    if (!root) {
      return;
    }
    var focusables = $$(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      root
    ).filter(function (el) {
      return el.getClientRects().length > 0;
    });
    if (!focusables.length) {
      event.preventDefault();
      return;
    }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    var active = document.activeElement;
    var index = focusables.indexOf(active);
    if (index === -1) {
      event.preventDefault();
      focusSelector(event.shiftKey ? last : first);
      return;
    }
    if (event.shiftKey && index === 0) {
      event.preventDefault();
      focusSelector(last);
    } else if (!event.shiftKey && index === focusables.length - 1) {
      event.preventDefault();
      focusSelector(first);
    }
  }

  function handleDocumentClick(event) {
    var target = event.target instanceof Element ? event.target : null;
    if (!target) {
      return;
    }

    var actionEl = target.closest("[data-action]");
    if (actionEl) {
      if (actionEl.disabled) {
        return;
      }
      var action = actionEl.getAttribute("data-action");
      switch (action) {
        case "dismiss-notice":
          state.authNotice = null;
          renderAuthNotice();
          break;
        case "new-chat":
          openNewChat();
          break;
        case "open-chat":
          openChatOverlay(actionEl.getAttribute("data-chat-id") || "", actionEl);
          break;
        case "agent-toggle":
          handleAgentToggle(actionEl.getAttribute("data-agent-id") || "");
          break;
        case "agent-review":
          openChatOverlay(actionEl.getAttribute("data-chat-id") || "", actionEl);
          break;
        case "agent-files":
          openAgentFile(actionEl.getAttribute("data-file-id") || "");
          break;
        case "file-filter":
          handleFileFilter(actionEl.getAttribute("data-filter") || "all");
          break;
        case "file-clear":
          handleFileClear();
          break;
        case "open-file":
          openFileOverlay(actionEl.getAttribute("data-file-id") || "", actionEl);
          break;
        case "file-dir":
          if (!state.demo) {
            state.fileQuery = "";
            state.fileFilter = "all";
            loadRealFiles(state.real.activeProjectId, actionEl.getAttribute("data-path") || "", {});
          }
          break;
        case "file-project":
          if (!state.demo) {
            state.fileQuery = "";
            state.fileFilter = "all";
            loadRealFiles(actionEl.getAttribute("data-project-id") || "", "", {});
          }
          break;
        case "refresh-live":
          refreshRealActiveTab({ notify: true });
          break;
        case "retry-connect":
          if (state.view === "connecting" && !state.demo) {
            startConnecting();
          }
          break;
        case "open-help":
          if (HelpBot && typeof HelpBot.open === "function") {
            HelpBot.open({
              opener: actionEl,
              topic: actionEl.getAttribute("data-help-topic") || ""
            });
          }
          break;
        case "copy-path":
          handleCopyPath(actionEl.getAttribute("data-path") || "");
          break;
        case "file-ask":
          handleFileAsk(actionEl);
          break;
        case "set-lang":
          setLanguage(actionEl.getAttribute("data-lang") || "en");
          break;
        case "toggle-demo":
          if (state.demo && state.view === "workspace") {
            disableDemo();
          } else {
            enableDemo();
          }
          break;
        case "toggle-motion":
          handleToggleMotion();
          break;
        case "install-app":
          handleInstallApp();
          break;
        case "edit-connection":
          resetRealState(true);
          enterPicker({ openConnection: true, focus: true, focusConnection: true });
          break;
        case "forget-connection":
          handleForgetConnection();
          break;
        case "sign-out":
          handleSignOut();
          break;
        case "exit-demo":
          disableDemo();
          break;
        case "go-settings":
          setTab("settings", { focusTitle: true });
          break;
        default:
          break;
      }
      return;
    }

    if (target.closest("#lang-toggle")) {
      setLanguage(state.lang === "en" ? "ar" : "en");
      return;
    }
    if (target.closest("#connection-toggle")) {
      setConnectionOpen(!state.connectionOpen);
      return;
    }
    if (target.closest("#token-reveal")) {
      setTokenVisible(!state.tokenVisible);
      return;
    }
    if (target.closest("#demo-toggle")) {
      enableDemo();
      return;
    }
    if (target.closest("#connect-btn")) {
      handleConnect();
      return;
    }
    if (target.closest("#cancel-connect")) {
      cancelConnect();
      return;
    }
    if (target.closest("#picker-signout")) {
      handleSignOut();
      return;
    }

    var providerEl = target.closest("[data-provider]");
    if (providerEl) {
      handleProviderClick(providerEl.getAttribute("data-provider") || "");
      return;
    }

    var dockItem = target.closest("#dock .dock-item[data-tab]");
    if (dockItem) {
      setTab(dockItem.getAttribute("data-tab") || "chats");
      return;
    }

    var closeEl = target.closest("[data-close-overlay]");
    if (closeEl && closeEl.closest("#overlay-root")) {
      closeOverlay();
    }
  }

  function handleDocumentInput(event) {
    var target = event.target;
    if (!target || !target.id) {
      return;
    }
    if (target.id === "file-search") {
      state.fileQuery = target.value;
      renderFileResults();
      return;
    }
    if (target.id === "server-url" || target.id === "pairing-token") {
      if (state.connectionError) {
        state.connectionError = null;
        renderConnectionError();
      }
      return;
    }
    if (target.id === "auth-email") {
      target.removeAttribute("aria-invalid");
      return;
    }
    if (target.id === "thread-input") {
      autoGrowThreadInput(target);
    }
  }

  function handleDocumentSubmit(event) {
    var target = event.target;
    if (!target || !target.id) {
      return;
    }
    if (target.id === "email-form") {
      handleEmailSubmit(event);
    } else if (target.id === "thread-form") {
      handleThreadSubmit(event);
    }
  }

  function handleDocumentKeydown(event) {
    if (event.key === "Escape" || event.key === "Esc") {
      if (HelpBot && typeof HelpBot.isOpen === "function" && HelpBot.isOpen()) {
        event.preventDefault();
        HelpBot.close();
        return;
      }
      if (state.overlay) {
        event.preventDefault();
        closeOverlay();
      }
      return;
    }
    if (event.key === "Tab" && HelpBot && typeof HelpBot.isOpen === "function" && HelpBot.isOpen()) {
      HelpBot.trapFocus(event);
      return;
    }
    if (event.key === "Tab" && state.overlay) {
      trapFocus(event);
      return;
    }
    if (event.key === "Enter" && event.target && event.target.id === "thread-input" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      var form = $("#thread-form");
      if (!form) {
        return;
      }
      if (typeof form.requestSubmit === "function") {
        form.requestSubmit();
      } else {
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      }
    }
  }

  function bindEvents() {
    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("input", handleDocumentInput);
    document.addEventListener("submit", handleDocumentSubmit);
    document.addEventListener("keydown", handleDocumentKeydown);
    window.addEventListener("resize", function () {
      positionDockGlider(false);
    });
    window.addEventListener("orientationchange", function () {
      window.setTimeout(function () {
        positionDockGlider(false);
      }, 120);
    });
  }

  boot();
})();
