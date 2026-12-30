/*
 * TIMBUKTU — $0 Local Guided Help Bot.
 *
 * 100% static, offline-capable interactive setup & troubleshooting drawer.
 * - Zero API keys, zero network requests, zero cost.
 * - Zero HTML-string DOM sinks: builds all nodes purely via createElement and textContent.
 * - Zero inline styles or inline event handlers (strict CSP compatible).
 * - Full English / Arabic (LTR / RTL) parity.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var COPY = {
    en: {
      badge: "$0 LOCAL GUIDE",
      title: "TIMBUKTU Help Bot",
      sub: "Offline setup & troubleshooting · zero API keys",
      close: "Close help guide",
      day: "Guided setup",
      botName: "TIMBUKTU Guide",
      youName: "You",
      welcome: "Hi! I am TIMBUKTU's built-in $0 local guide. Tap any quick topic below to get exact setup commands and fixes — no API keys or external servers needed.",
      topicsLabel: "Help topics",
      copyBtn: "Copy",
      copiedBtn: "Copied",
      commandLabel: "Command",
      warningTitle: "Security warning",
      topics: {
        overview: {
          chip: "Demo vs. Live",
          question: "What is TIMBUKTU and how do Demo Mode and Live Mode differ?",
          answer: "TIMBUKTU is an open-source, mobile-first PWA remote console for any developer's local T3 Code server.\n\n• Demo Mode: runs 100% offline in your browser with sample chats, agents, and files — great for previewing the UI with zero setup.\n• Live Mode: connects over HTTPS (Tailscale Serve) to your own local timbuktu-bridge, streaming real T3 Code Chats, configured AI providers, and project-scoped Files from your machine.",
          commands: [],
          warning: ""
        },
        bridge: {
          chip: "Start Bridge",
          question: "How do I start the local TIMBUKTU Bridge?",
          answer: "Run the zero-dependency Node.js bridge on the machine hosting T3 Code. It binds strictly to loopback (127.0.0.1:3774), enforces strict CORS, and keeps exchanged T3 sessions in memory only.",
          commands: [
            { label: "Bash / macOS / Linux", code: "cd timbuktu-bridge && node server.mjs" },
            { label: "Windows PowerShell", code: "cd timbuktu-bridge; node server.mjs" }
          ],
          warning: ""
        },
        tailscale: {
          chip: "Tailscale Serve",
          question: "How do I expose the bridge privately with Tailscale Serve?",
          answer: "Install Tailscale on your host machine and phone (signed into the same tailnet), then publish the loopback bridge privately over HTTPS. Your personal https://<device>.<tailnet>.ts.net URL works automatically with TIMBUKTU's CSP.",
          commands: [
            { label: "Start private HTTPS Serve", code: "tailscale serve --bg --https=443 http://127.0.0.1:3774" },
            { label: "Print your https://*.ts.net URL", code: "tailscale serve status" }
          ],
          warning: "NEVER use Tailscale Funnel (tailscale funnel). Funnel exposes your local bridge to the public internet. Always use private tailscale serve so only devices on your own tailnet can reach it."
        },
        token: {
          chip: "Pairing Token",
          question: "How do I create a least-privilege T3 Code pairing token?",
          answer: "Generate a one-time pairing token scoped strictly to orchestration reads and operations. Paste the token into Connection details — it stays only in this browser's localStorage and is sent exclusively in the Authorization: Bearer header.",
          commands: [
            { label: "Least-privilege pairing token", code: 't3 auth pairing create --scope orchestration:read --scope orchestration:operate --label "TIMBUKTU"' }
          ],
          warning: ""
        },
        troubleshoot: {
          chip: "Fix Errors",
          question: "How do I fix offline, repair_required, or timeout errors?",
          answer: "• offline: confirm T3 Code, node server.mjs, and tailscale serve are running, and that this device is connected to the same Tailscale tailnet.\n• repair_required: pairing tokens are one-time and exchanged T3 sessions live only in bridge memory — restarting the bridge or token expiry clears the session. Create a fresh pairing token and paste it in Edit connection.\n• timeout: wake the host machine, verify tailscale serve status, and confirm local T3 Code (http://127.0.0.1:3773) responds.",
          commands: [
            { label: "Check Tailscale Serve", code: "tailscale serve status" },
            { label: "Mint a fresh pairing token", code: 't3 auth pairing create --scope orchestration:read --scope orchestration:operate --label "TIMBUKTU"' }
          ],
          warning: ""
        }
      }
    },
    ar: {
      badge: "دليل محلي مجاني $0",
      title: "مساعد تمبكتو الإرشادي",
      sub: "إعداد وحل مشكلات دون اتصال · دون مفاتيح API",
      close: "إغلاق دليل المساعدة",
      day: "إعداد موجّه",
      botName: "دليل تمبكتو",
      youName: "أنت",
      welcome: "مرحبًا! أنا الدليل المحلي المجاني المدمج في تمبكتو. اضغط على أي موضوع أدناه للحصول على أوامر الإعداد والحلول الفورية — دون مفاتيح API أو أي خادم خارجي.",
      topicsLabel: "مواضيع المساعدة",
      copyBtn: "نسخ",
      copiedBtn: "تم النسخ",
      commandLabel: "أمر",
      warningTitle: "تحذير أمني",
      topics: {
        overview: {
          chip: "تجريبي أم مباشر",
          question: "ما هو تمبكتو وما الفرق بين الوضع التجريبي والوضع المباشر؟",
          answer: "تمبكتو هو تطبيق PWA مفتوح المصدر موجّه للهواتف للتحكم عن بُعد في خادم T3 Code المحلي لأي مطوّر.\n\n• الوضع التجريبي: يعمل دون اتصال بالكامل داخل المتصفح ببيانات تجريبية للمحادثات والوكلاء والملفات — مثالي لاستعراض الواجهة فورًا دون إعداد.\n• الوضع المباشر: يتصل عبر HTTPS (عبر Tailscale Serve) بجسر timbuktu-bridge المحلي لديك لعرض المحادثات الحقيقية ومزوّدي الذكاء الاصطناعي وملفات المشاريع من جهازك.",
          commands: [],
          warning: ""
        },
        bridge: {
          chip: "تشغيل الجسر",
          question: "كيف أُشغّل جسر تمبكتو المحلي؟",
          answer: "شغّل جسر Node.js الخالي من أي حزم خارجية على الجهاز الذي يستضيف T3 Code. يستمع محليًا فقط على 127.0.0.1:3774، ويفرض CORS صارمًا، ويحفظ جلسات T3 في الذاكرة فقط.",
          commands: [
            { label: "Bash / macOS / Linux", code: "cd timbuktu-bridge && node server.mjs" },
            { label: "Windows PowerShell", code: "cd timbuktu-bridge; node server.mjs" }
          ],
          warning: ""
        },
        tailscale: {
          chip: "Tailscale Serve",
          question: "كيف أُتيح الجسر بشكل خاص عبر Tailscale Serve؟",
          answer: "ثبّت Tailscale على حاسوبك وهاتفك (على نفس شبكة tailnet)، ثم انشر الجسر المحلي بشكل خاص عبر HTTPS. سيعمل رابطك https://<device>.<tailnet>.ts.net تلقائيًا مع سياسة CSP في تمبكتو.",
          commands: [
            { label: "تفعيل HTTPS الخاص عبر Serve", code: "tailscale serve --bg --https=443 http://127.0.0.1:3774" },
            { label: "عرض رابط https://*.ts.net الخاص بك", code: "tailscale serve status" }
          ],
          warning: "لا تستخدم Tailscale Funnel أبدًا (tailscale funnel). يقوم Funnel بكشف الجسر للإنترنت العام. استخدم دائمًا tailscale serve الخاص ليبقى الوصول محصورًا بأجهزتك فقط."
        },
        token: {
          chip: "رمز الاقتران",
          question: "كيف أُنشئ رمز اقتران بأقل صلاحيات لـ T3 Code؟",
          answer: "أنشئ رمز اقتران يُستخدم مرة واحدة بصلاحيات القراءة والتشغيل فقط. الصقه في تفاصيل الاتصال — يبقى الرمز في localStorage داخل متصفحك فقط ويُرسل حصرًا عبر ترويسة Authorization: Bearer.",
          commands: [
            { label: "إنشاء رمز اقتران بأقل صلاحيات", code: 't3 auth pairing create --scope orchestration:read --scope orchestration:operate --label "TIMBUKTU"' }
          ],
          warning: ""
        },
        troubleshoot: {
          chip: "حل الأخطاء",
          question: "كيف أعالج أخطاء offline و repair_required و timeout؟",
          answer: "• offline: تأكّد من تشغيل T3 Code و node server.mjs و tailscale serve، ومن اتصال هذا الجهاز بنفس شبكة Tailscale.\n• repair_required: رموز الاقتران تُستخدم مرة واحدة، وجلسات T3 محفوظة في ذاكرة الجسر فقط — إعادة تشغيل الجسر أو انتهاء الصلاحية يمسح الجلسة. أنشئ رمز اقتران جديدًا وحدّث تفاصيل الاتصال.\n• timeout: تأكّد من أن الحاسوب مستيقظ، وافحص tailscale serve status، وتأكّد أن خادم T3 Code المحلي (http://127.0.0.1:3773) يستجيب.",
          commands: [
            { label: "فحص حالة Tailscale Serve", code: "tailscale serve status" },
            { label: "إنشاء رمز اقتران جديد", code: 't3 auth pairing create --scope orchestration:read --scope orchestration:operate --label "TIMBUKTU"' }
          ],
          warning: ""
        }
      }
    }
  };

  var TOPIC_ORDER = ["overview", "bridge", "tailscale", "token", "troubleshoot"];

  var botState = {
    open: false,
    history: [],
    activeTopic: null,
    lastFocus: null,
    langGetter: null,
    copyFn: null,
    toastFn: null
  };

  function getLang() {
    if (typeof botState.langGetter === "function") {
      return botState.langGetter() === "ar" ? "ar" : "en";
    }
    return document.documentElement.getAttribute("lang") === "ar" ? "ar" : "en";
  }

  function dict() {
    return COPY[getLang()] || COPY.en;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function makeIcon(name, extraClass) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "icon" + (extraClass ? " " + extraClass : ""));
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#i-" + name);
    svg.appendChild(use);
    return svg;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function focusEl(node) {
    if (!node || typeof node.focus !== "function") {
      return;
    }
    try {
      node.focus({ preventScroll: true });
    } catch (error) {
      node.focus();
    }
  }

  function fallbackCopy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return false; }
      );
    }
    return Promise.resolve(false);
  }

  function handleCopyCommand(commandText, buttonEl) {
    var d = dict();
    var copier = typeof botState.copyFn === "function" ? botState.copyFn : fallbackCopy;
    Promise.resolve(copier(commandText)).then(function (ok) {
      if (ok) {
        if (buttonEl) {
          var labelSpan = buttonEl.querySelector("[data-copy-label]");
          if (labelSpan) {
            labelSpan.textContent = d.copiedBtn;
            window.setTimeout(function () {
              if (document.contains(labelSpan)) {
                labelSpan.textContent = dict().copyBtn;
              }
            }, 1600);
          }
        }
        if (typeof botState.toastFn === "function") {
          botState.toastFn("toast.commandCopied", "success");
        }
      } else if (typeof botState.toastFn === "function") {
        botState.toastFn("toast.copyFailed", "error");
      }
    });
  }

  function buildMessageBubble(role, text, metaText) {
    var row = el("div", "msg " + (role === "user" ? "msg-user" : "msg-agent"));
    var avatar = el("span", "msg-avatar", role === "user" ? "U" : "T3");
    avatar.setAttribute("aria-hidden", "true");
    var col = el("div", "msg-col");
    var bubble = el("div", "msg-bubble", text);
    var meta = el("span", "msg-meta", metaText);
    col.appendChild(bubble);
    col.appendChild(meta);
    row.appendChild(avatar);
    row.appendChild(col);
    return row;
  }

  function buildCommandCard(cmd, d) {
    var card = el("div", "tool-event");
    var ico = el("span", "tool-ico");
    ico.appendChild(makeIcon("terminal", "icon-sm"));

    var copyWrap = el("span", "tool-copy");
    copyWrap.appendChild(el("span", "tool-label", cmd.label || d.commandLabel));
    var codeSpan = el("span", "tool-file mono", cmd.code);
    codeSpan.setAttribute("dir", "ltr");
    copyWrap.appendChild(codeSpan);

    var btn = el("button", "btn btn-ghost btn-sm");
    btn.type = "button";
    btn.setAttribute("data-help-copy", cmd.code);
    btn.setAttribute("aria-label", d.copyBtn + ": " + cmd.code);
    btn.appendChild(makeIcon("copy", "icon-xs"));
    var lbl = el("span", "", d.copyBtn);
    lbl.setAttribute("data-copy-label", "1");
    btn.appendChild(lbl);
    btn.addEventListener("click", function () {
      handleCopyCommand(cmd.code, btn);
    });

    card.appendChild(ico);
    card.appendChild(copyWrap);
    card.appendChild(btn);
    return card;
  }

  function buildWarningNotice(text, d) {
    var box = el("div", "notice notice-error");
    box.setAttribute("role", "note");
    var iconWrap = el("span", "notice-icon");
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.appendChild(makeIcon("alert", "icon-xs"));

    var copySpan = el("span", "notice-copy");
    var strong = el("strong", "", d.warningTitle + ": ");
    copySpan.appendChild(strong);
    copySpan.appendChild(document.createTextNode(text));

    box.appendChild(iconWrap);
    box.appendChild(copySpan);
    return box;
  }

  function getHost() {
    return document.getElementById("help-root");
  }

  function render(opts) {
    opts = opts || {};
    var root = getHost();
    if (!root) {
      return;
    }
    clearNode(root);
    if (!botState.open) {
      if (!document.querySelector("#overlay-root .overlay")) {
        document.body.classList.remove("overlay-open");
      }
      return;
    }

    var d = dict();
    var overlay = el("div", "overlay");
    overlay.setAttribute("data-overlay", "help");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "help-bot-title");

    var backdrop = el("div", "overlay-backdrop");
    backdrop.addEventListener("click", function () {
      close();
    });

    var sheet = el("section", "sheet thread-sheet");
    sheet.setAttribute("tabindex", "-1");

    // Header
    var head = el("header", "thread-head");
    var heading = el("div", "thread-heading");
    var metaRow = el("div", "thread-meta");
    var badgeChip = el("span", "chip chip-sapphire", d.badge);
    metaRow.appendChild(badgeChip);
    var titleEl = el("h2", "", d.title);
    titleEl.id = "help-bot-title";
    var subEl = el("p", "", d.sub);
    heading.appendChild(metaRow);
    heading.appendChild(titleEl);
    heading.appendChild(subEl);

    var closeBtn = el("button", "icon-btn");
    closeBtn.type = "button";
    closeBtn.setAttribute("data-close-help", "1");
    closeBtn.setAttribute("aria-label", d.close);
    closeBtn.appendChild(makeIcon("x", "icon-sm"));
    closeBtn.addEventListener("click", function () {
      close();
    });

    head.appendChild(heading);
    head.appendChild(closeBtn);

    // Body
    var body = el("div", "thread-body");
    body.id = "help-bot-body";
    var dayRow = el("div", "thread-day");
    dayRow.appendChild(el("span", "", d.day));
    body.appendChild(dayRow);

    // Welcome bubble
    body.appendChild(buildMessageBubble("agent", d.welcome, d.botName));

    // Topic conversation entries
    for (var i = 0; i < botState.history.length; i += 1) {
      var topicId = botState.history[i];
      var item = d.topics[topicId];
      if (!item) continue;
      body.appendChild(buildMessageBubble("user", item.question, d.youName));
      body.appendChild(buildMessageBubble("agent", item.answer, d.botName));
      if (item.warning) {
        body.appendChild(buildWarningNotice(item.warning, d));
      }
      if (Array.isArray(item.commands)) {
        for (var j = 0; j < item.commands.length; j += 1) {
          body.appendChild(buildCommandCard(item.commands[j], d));
        }
      }
    }

    // Footer with quick-reply topic chips
    var foot = el("footer", "file-sheet-foot");
    var chips = el("div", "filter-chips");
    chips.setAttribute("role", "group");
    chips.setAttribute("aria-label", d.topicsLabel);

    for (var k = 0; k < TOPIC_ORDER.length; k += 1) {
      (function (tid) {
        var tItem = d.topics[tid];
        if (!tItem) return;
        var active = botState.activeTopic === tid;
        var chip = el("button", "filter-chip" + (active ? " is-active" : ""), tItem.chip);
        chip.type = "button";
        chip.setAttribute("data-help-topic", tid);
        chip.setAttribute("aria-pressed", String(active));
        chip.addEventListener("click", function () {
          selectTopic(tid);
        });
        chips.appendChild(chip);
      })(TOPIC_ORDER[k]);
    }
    foot.appendChild(chips);

    sheet.appendChild(head);
    sheet.appendChild(body);
    sheet.appendChild(foot);
    overlay.appendChild(backdrop);
    overlay.appendChild(sheet);
    root.appendChild(overlay);
    document.body.classList.add("overlay-open");

    body.scrollTop = body.scrollHeight;
    if (!opts.skipFocus) {
      if (opts.focusTopic) {
        var chipTarget = root.querySelector('[data-help-topic="' + opts.focusTopic + '"]');
        focusEl(chipTarget || sheet);
      } else {
        focusEl(sheet);
      }
    }
  }

  function selectTopic(topicId) {
    if (TOPIC_ORDER.indexOf(topicId) === -1) {
      return;
    }
    botState.activeTopic = topicId;
    botState.history.push(topicId);
    if (botState.history.length > 12) {
      botState.history = botState.history.slice(-12);
    }
    render({ focusTopic: topicId });
  }

  function open(opts) {
    opts = opts || {};
    botState.lastFocus = opts.opener || document.activeElement;
    botState.open = true;
    if (opts.topic && TOPIC_ORDER.indexOf(opts.topic) !== -1) {
      botState.activeTopic = opts.topic;
      botState.history.push(opts.topic);
    }
    render({});
  }

  function close(opts) {
    opts = opts || {};
    if (!botState.open) {
      return;
    }
    var prev = botState.lastFocus;
    botState.open = false;
    botState.lastFocus = null;
    render({ skipFocus: true });
    if (opts.restoreFocus !== false && prev && document.contains(prev)) {
      focusEl(prev);
    }
  }

  function refresh() {
    if (botState.open) {
      render({ skipFocus: true });
    }
  }

  function isOpen() {
    return botState.open;
  }

  function configure(opts) {
    opts = opts || {};
    if (typeof opts.getLang === "function") {
      botState.langGetter = opts.getLang;
    }
    if (typeof opts.copyText === "function") {
      botState.copyFn = opts.copyText;
    }
    if (typeof opts.showToast === "function") {
      botState.toastFn = opts.showToast;
    }
  }

  function trapFocus(event) {
    var root = getHost();
    if (!root || !botState.open) {
      return false;
    }
    var nodes = Array.prototype.slice.call(
      root.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (node) {
      return node.getClientRects().length > 0;
    });
    if (!nodes.length) {
      event.preventDefault();
      return true;
    }
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    var active = document.activeElement;
    var index = nodes.indexOf(active);
    if (index === -1) {
      event.preventDefault();
      focusEl(event.shiftKey ? last : first);
      return true;
    }
    if (event.shiftKey && index === 0) {
      event.preventDefault();
      focusEl(last);
      return true;
    }
    if (!event.shiftKey && index === nodes.length - 1) {
      event.preventDefault();
      focusEl(first);
      return true;
    }
    return false;
  }

  var api = Object.freeze({
    configure: configure,
    open: open,
    close: close,
    refresh: refresh,
    isOpen: isOpen,
    selectTopic: selectTopic,
    trapFocus: trapFocus,
    topics: Object.freeze(TOPIC_ORDER.slice())
  });

  window.TimbuktuHelpBot = api;
  window.Timbuktu = window.Timbuktu || {};
  window.Timbuktu.helpBot = api;
})();
