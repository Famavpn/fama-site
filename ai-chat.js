/* fama vpn — живая ИИ-поддержка на сайте.
   Без сервера и без ключей: запрос идёт напрямую к открытому текстовому API.
   Если сервис недоступен — предлагает написать в бота. */
(function () {
  var SYS = "Ты поддержка сервиса fama vpn. Отвечай по-русски, коротко и по делу. " +
    "Продукт: VPN на VLESS + Reality, VMess, Trojan, Shadowsocks. " +
    "Клиенты: Windows (установщик fama-vpn-setup), Android (FamaVPN.apk), iOS (FamaVPN.ipa, бета). " +
    "Подписка и пробный доступ — в боте @openfama_bot, новости — @famavpn_news. " +
    "Промокод выдаёт бот подписчикам канала, один раз на аккаунт. " +
    "Не выдумывай цены и сроки. По оплате и возвратам направляй в @openfama_bot. " +
    "Если не знаешь — скажи честно.";

  var css = document.createElement("style");
  css.textContent = [
    "#faBtn{position:fixed;left:22px;bottom:22px;z-index:99999;width:58px;height:58px;border-radius:50%;",
    "background:#b6f34b;color:#0d1117;border:none;cursor:pointer;font:700 22px/1 system-ui;",
    "box-shadow:0 10px 26px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center}",
    "#faPanel{position:fixed;left:22px;bottom:92px;width:352px;max-width:calc(100vw - 32px);height:470px;",
    "max-height:calc(100vh - 140px);background:#12161d;color:#e8edf4;border-radius:18px;z-index:99998;",
    "box-shadow:0 18px 50px rgba(0,0,0,.45);display:none;flex-direction:column;overflow:hidden;",
    "font:15px/1.45 system-ui,sans-serif;border:1px solid #232b38}",
    "#faPanel.open{display:flex}",
    "#faHead{padding:14px 16px;border-bottom:1px solid #232b38;display:flex;justify-content:space-between;align-items:center}",
    "#faHead b{font-weight:700}#faHead span{color:#8b97a8;font-size:12px;display:block;margin-top:2px}",
    "#faClose{background:none;border:none;color:#8b97a8;font-size:20px;cursor:pointer}",
    "#faBody{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}",
    ".faMsg{max-width:85%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}",
    ".faBot{background:#1b2230;align-self:flex-start;border-bottom-left-radius:5px}",
    ".faMe{background:#b6f34b;color:#0d1117;align-self:flex-end;border-bottom-right-radius:5px}",
    "#faForm{display:flex;gap:8px;padding:10px;border-top:1px solid #232b38}",
    "#faIn{flex:1;background:#0d1117;border:1px solid #232b38;border-radius:12px;color:#e8edf4;",
    "padding:10px 12px;font:15px system-ui;outline:none}",
    "#faSend{background:#b6f34b;color:#0d1117;border:none;border-radius:12px;padding:0 15px;font:700 15px system-ui;cursor:pointer}",
    "#faTg{font-size:12.5px;color:#8b97a8;text-align:center;padding:0 12px 10px}",
    "#faTg a{color:#b6f34b;text-decoration:none}"
  ].join("");
  document.head.appendChild(css);

  var btn = document.createElement("button");
  btn.id = "faBtn"; btn.title = "Поддержка"; btn.textContent = "💬";
  var panel = document.createElement("div");
  panel.id = "faPanel";
  panel.innerHTML =
    '<div id="faHead"><div><b>Поддержка fama vpn</b><span>ИИ-помощник, отвечает сразу</span></div>' +
    '<button id="faClose" aria-label="Закрыть">×</button></div>' +
    '<div id="faBody"></div>' +
    '<form id="faForm"><input id="faIn" placeholder="Ваш вопрос…" autocomplete="off"><button id="faSend">→</button></form>' +
    '<div id="faTg">Сложный вопрос? <a href="https://t.me/openfama_bot" target="_blank" rel="noopener">напишите в бот</a></div>';
  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var body = panel.querySelector("#faBody");
  var input = panel.querySelector("#faIn");
  var form = panel.querySelector("#faForm");
  var history = [];
  var busy = false;

  function add(text, who) {
    var d = document.createElement("div");
    d.className = "faMsg " + (who === "me" ? "faMe" : "faBot");
    d.textContent = text;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  }

  function open() {
    panel.classList.add("open");
    if (!body.children.length) add("Здравствуйте! Спросите про подключение, установку или подписку — отвечу сразу.", "bot");
    setTimeout(function () { input.focus(); }, 50);
  }

  btn.onclick = function () { panel.classList.contains("open") ? panel.classList.remove("open") : open(); };
  panel.querySelector("#faClose").onclick = function () { panel.classList.remove("open"); };

  form.onsubmit = function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy) return;
    input.value = "";
    add(text, "me");
    history.push({ role: "user", content: text });
    busy = true;
    var wait = add("печатает…", "bot");

    var prompt = SYS + "\n\nДиалог:\n" + history.map(function (m) {
      return (m.role === "user" ? "Клиент: " : "Поддержка: ") + m.content;
    }).join("\n") + "\nПоддержка:";

    (function ask(n) {
      return fetch("https://text.pollinations.ai/" + encodeURIComponent(prompt), { method: "GET" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) { if (!t || !t.trim()) throw new Error("empty"); return t; })
        .catch(function (e) {
          if (n <= 0) throw e;
          return new Promise(function (res) { setTimeout(res, 800); }).then(function () { return ask(n - 1); });
        });
    })(3)
      .then(function (t) {
        var answer = (t || "").trim().slice(0, 900);
        if (!answer) throw new Error("empty");
        wait.textContent = answer;
        history.push({ role: "assistant", content: answer });
      })
      .catch(function () {
        wait.innerHTML = "<b>Передаю вопрос оператору…</b><br><a href=""https://t.me/openfama_bot?text="" + encodeURIComponent(history.map(function(m){return m.content}).join(\" / \")) + """" target=""_blank"" rel=""noopener"" style=""color:#b6f34b"">Открыть чат поддержки</a>";
      })
      .then(function () { busy = false; body.scrollTop = body.scrollHeight; });
  };
})();
