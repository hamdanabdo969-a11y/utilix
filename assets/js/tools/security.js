/* Security tools — strength scoring (local heuristic) + hashing (WebCrypto). */
"use strict";
(function () {
  registerTool("password-strength", function (box) {
    var inp = window.TK.input("password", "Type a password to check"); box.appendChild(window.TK.field("Password (never leaves your device)", inp));
    var meter = window.TK.el("div", "meter"); meter.appendChild(window.TK.el("i")); box.appendChild(meter);
    var res = window.TK.resultBox(); res.hidden = false; box.appendChild(res);
    box.appendChild(window.TK.note("Checked entirely in your browser. Nothing is sent or stored."));
    function check() {
      var p = inp.value, score = 0, tips = [];
      if (p.length >= 12) score += 2; else if (p.length >= 8) score += 1; else tips.push("Use at least 12 characters.");
      if (/[a-z]/.test(p)) score += 1; else tips.push("Add lowercase letters.");
      if (/[A-Z]/.test(p)) score += 1; else tips.push("Add uppercase letters.");
      if (/\d/.test(p)) score += 1; else tips.push("Add digits.");
      if (/[^A-Za-z0-9]/.test(p)) score += 1; else tips.push("Add symbols like ! @ #.");
      if (/(.)\1\1/.test(p)) { score -= 1; tips.push("Avoid repeated characters."); }
      var pool = (/[a-z]/.test(p) ? 26 : 0) + (/[A-Z]/.test(p) ? 26 : 0) + (/\d/.test(p) ? 10 : 0) + (/[^A-Za-z0-9]/.test(p) ? 32 : 0);
      var entropy = pool ? (p.length * Math.log2(pool)).toFixed(0) : 0;
      var labels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Very strong"];
      var idx = Math.max(0, Math.min(5, score - 1));
      meter.firstChild.style.width = ((idx + 1) / 6 * 100) + "%";
      res.innerHTML = "<b>" + labels[idx] + "</b> — estimated entropy ≈ " + entropy + " bits.<br>" + (tips.length ? "Tips: " + tips.join(" ") : "Nice — long, varied, and unpredictable.");
    }
    inp.addEventListener("input", check); check();
  });
  registerTool("hash-generator", function (box) {
    var inp = window.TK.textarea(4, "Text to hash"); box.appendChild(window.TK.field("Text", inp));
    var algo = document.createElement("select"); algo.className = "input";
    ["SHA-256", "SHA-384", "SHA-512"].forEach(function (a) { var o = document.createElement("option"); o.value = a; o.textContent = a; algo.appendChild(o); });
    box.appendChild(window.TK.field("Algorithm", algo));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.button("Hash", "btn-primary", async function () { if (!inp.value) return window.TK.toast(window.t("needText")); out.textContent = await window.TK.sha(algo.value, new TextEncoder().encode(inp.value)); res.hidden = false; }));
    box.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
  });
})();

/* Batch 2 — Security: passphrase generator + AES-GCM text encryptor. */
"use strict";
(function () {
  var WORDS = ("apple banana river mountain cloud forest ocean desert valley meadow harbor bridge castle garden lantern compass anchor feather thunder willow cedar beacon summit glacier prairie canyon ember velvet marble copper silver golden crystal amber coral pearl onyx quartz jasper topaz ruby sapphire emerald diamond violet indigo scarlet azure teal olive lilac mint sage basil thyme rosemary pepper ginger cinnamon nutmeg vanilla honey maple pine oak birch elm ash rowan alder juniper spruce larch poplar falcon eagle raven owl fox wolf bear deer moose otter beaver badger lynx panther jaguar leopard tiger lion zebra giraffe elephant rhino hippo crocodile python cobra viper salmon trout bass perch pike marlin tuna shark whale dolphin seal walrus penguin puffin heron crane stork ibis flamingo peacock sparrow robin finch wren lark swift swallow martin hawk osprey condor vulture kite harrier buzzard thrush blackbird starling crow magpie jay rook jackdaw chough dove pigeon quail pheasant grouse partridge turkey goose duck swan egret bittern spoonbill avocet curlew snipe plover lapwing oystercatcher dunlin knot godwit sandpiper redshank greenshank turnstone sanderling phalarope skua gull tern kittiwake fulmar shearwater petrel albatross gannet cormorant shag darter anhinga pelican frigate tropicbird booby guillemot razorbill murre auklet murrelet dovekie").split(" ").filter(function (w, i, a) { return a.indexOf(w) === i; });
  registerTool("passphrase-generator", function (box) {
    var count = document.createElement("select"); count.className = "input";
    [["4", "4 words"], ["5", "5 words"], ["6", "6 words"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; count.appendChild(o); });
    count.value = "5";
    var sep = document.createElement("select"); sep.className = "input";
    [["-", "dash (-)"], [" ", "space"], [".", "dot (.)"], ["_", "underscore (_)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; sep.appendChild(o); });
    var cap = window.TK.input("checkbox");
    var addNum = window.TK.input("checkbox"); addNum.checked = true;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Words", count)); g.appendChild(window.TK.field("Separator", sep)); box.appendChild(g);
    var g2 = window.TK.el("div", "row2");
    g2.appendChild(window.TK.field("Capitalize words", cap)); g2.appendChild(window.TK.field("Add a number", addNum)); box.appendChild(g2);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.note("Words come from a small built-in list (" + WORDS.length + " words) stored in this page — nothing is downloaded. A bigger list would raise entropy; see the note below the result."));
    function gen() {
      var n = parseInt(count.value, 10) || 5, picks = [], arr = new Uint32Array(n);
      crypto.getRandomValues(arr);
      for (var i = 0; i < n; i++) { var w = WORDS[arr[i] % WORDS.length]; if (cap.checked) w = w.charAt(0).toUpperCase() + w.slice(1); picks.push(w); }
      var s = picks.join(sep.value);
      if (addNum.checked) s += sep.value + Math.floor(Math.random() * 90 + 10);
      out.textContent = s;
      var entropy = (n * Math.log2(WORDS.length) + (addNum.checked ? Math.log2(90) : 0)).toFixed(0);
      out.textContent += "\n— estimated entropy ≈ " + entropy + " bits (" + n + " words from a " + WORDS.length + "-word list)";
      res.hidden = false;
    }
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("generate"), "btn-primary", gen));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent.split("\n")[0]); }));
    box.appendChild(row);
    gen();
  });
  function bufToB64(buf) { var s = "", b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function b64ToBuf(s) { var bin = atob(s), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b.buffer; }
  async function deriveKey(password, salt) {
    var base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: 100000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  registerTool("text-encryptor", function (box) {
    var pw = window.TK.input("password", "A strong password — keep it safe, it cannot be recovered");
    box.appendChild(window.TK.field("Password (never leaves your device)", pw));
    var plain = window.TK.textarea(5, "Secret message…"); box.appendChild(window.TK.field("Text to encrypt", plain));
    var cipher = window.TK.textarea(5, "Paste an encrypted bundle here to decrypt"); box.appendChild(window.TK.field("Encrypted bundle (for decryption)", cipher));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.note("AES-256-GCM with a key derived from your password (PBKDF2, 100,000 rounds, random salt + IV). The bundle is a JSON string: {salt, iv, data} in Base64. Lose the password and the text is gone — there is no recovery."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Encrypt →", "btn-primary", async function () {
      if (!pw.value) return window.TK.toast("Enter a password first.");
      if (!plain.value) return window.TK.toast(window.t("needText"));
      try {
        var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
        var key = await deriveKey(pw.value, salt);
        var ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, new TextEncoder().encode(plain.value));
        out.textContent = JSON.stringify({ v: 1, salt: bufToB64(salt), iv: bufToB64(iv), data: bufToB64(ct) });
        res.hidden = false;
      } catch (e) { out.textContent = "Encryption failed: " + e.message; res.hidden = false; }
    }));
    row.appendChild(window.TK.button("← Decrypt", "", async function () {
      if (!pw.value) return window.TK.toast("Enter a password first.");
      if (!cipher.value.trim()) return window.TK.toast("Paste an encrypted bundle first.");
      try {
        var bundle = JSON.parse(cipher.value.trim());
        var key = await deriveKey(pw.value, b64ToBuf(bundle.salt));
        var pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(b64ToBuf(bundle.iv)) }, key, b64ToBuf(bundle.data));
        out.textContent = new TextDecoder().decode(pt); res.hidden = false;
      } catch (e) { out.textContent = "Decryption failed — wrong password or a damaged bundle."; res.hidden = false; }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    box.appendChild(row);
  });
})();

/* Batch 3 — Security: TOTP authenticator (RFC 6238) + HMAC generator. */
"use strict";
(function () {
  function base32Decode(s) {
    var alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", bits = "", out = [];
    s = s.replace(/[\s=]/g, "").toUpperCase();
    for (var i = 0; i < s.length; i++) {
      var v = alpha.indexOf(s[i]);
      if (v === -1) throw new Error("Invalid Base32 character '" + s[i] + "' — a secret uses only A–Z and 2–7.");
      bits += ("00000" + v.toString(2)).slice(-5);
    }
    for (var j = 0; j + 8 <= bits.length; j += 8) out.push(parseInt(bits.slice(j, j + 8), 2));
    return new Uint8Array(out);
  }
  async function hotp(secretBytes, counter, digits, algo) {
    var ctr = new ArrayBuffer(8), dv = new DataView(ctr);
    dv.setUint32(0, Math.floor(counter / 4294967296)); dv.setUint32(4, counter >>> 0);
    var key = await crypto.subtle.importKey("raw", secretBytes, { name: "HMAC", hash: algo || "SHA-1" }, false, ["sign"]);
    var sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, ctr));
    var off = sig[sig.length - 1] & 0x0f;
    var code = ((sig[off] & 0x7f) << 24 | (sig[off + 1] & 0xff) << 16 | (sig[off + 2] & 0xff) << 8 | (sig[off + 3] & 0xff)) % Math.pow(10, digits);
    return String(code).padStart(digits, "0");
  }
  registerTool("totp-authenticator", function (box) {
    var secret = window.TK.input("text", "Base32 secret, e.g. JBSWY3DPEHPK3PXP", "JBSWY3DPEHPK3PXP");
    box.appendChild(window.TK.field("Secret (Base32) — the demo secret JBSWY3DPEHPK3PXP is pre-filled so you can try it", secret));
    var digits = document.createElement("select"); digits.className = "input";
    [["6", "6 digits (standard)"], ["8", "8 digits"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; digits.appendChild(o); });
    var period = window.TK.input("number", "Period (seconds)", "30"); period.min = 10; period.max = 120;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Digits", digits)); g.appendChild(window.TK.field("Period (seconds)", period)); box.appendChild(g);
    var codeEl = window.TK.el("div", "result"); codeEl.hidden = false; codeEl.style.textAlign = "center"; codeEl.style.fontSize = "40px"; codeEl.style.letterSpacing = "6px"; codeEl.textContent = "------"; box.appendChild(codeEl);
    var bar = window.TK.el("div", "meter"); bar.appendChild(window.TK.el("i")); box.appendChild(bar);
    var status = window.TK.el("p", "note", ""); box.appendChild(status);
    box.appendChild(window.TK.note("Your secret stays in this page only — it is never sent, stored or saved. Do not paste a real production secret on a shared computer. Codes follow RFC 6238 (TOTP, HMAC-SHA-1, 30-second steps by default)."));
    var timer = null;
    async function update() {
      var per = parseInt(period.value, 10) || 30;
      var now = Math.floor(Date.now() / 1000), step = Math.floor(now / per), remain = per - (now % per);
      bar.firstChild.style.width = (remain / per * 100) + "%";
      status.textContent = "Code changes in " + remain + " s · step " + step + " · your time: " + new Date().toLocaleTimeString();
      try {
        var bytes = base32Decode(secret.value);
        if (!bytes.length) throw new Error("Secret is empty.");
        codeEl.textContent = await hotp(bytes, step, parseInt(digits.value, 10) || 6, "SHA-1");
      } catch (e) { codeEl.textContent = "------"; status.textContent = e.message; }
    }
    secret.addEventListener("input", update); digits.addEventListener("change", update); period.addEventListener("input", update);
    box.appendChild(window.TK.button(window.t("copy") + " current code", "btn-primary", function () { window.TK.copyText(codeEl.textContent); }));
    update(); timer = setInterval(update, 1000);
  });
  function bufToHex(buf) { return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join(""); }
  function bufToB64(buf) { var s = "", b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  registerTool("hmac-generator", function (box) {
    var msg = window.TK.textarea(4, "The quick brown fox jumps over the lazy dog");
    box.appendChild(window.TK.field("Message", msg));
    var key = window.TK.input("text", "Secret key", "secret-key");
    box.appendChild(window.TK.field("Secret key (never leaves your device)", key));
    var algo = document.createElement("select"); algo.className = "input";
    ["SHA-256", "SHA-384", "SHA-512"].forEach(function (a) { var o = document.createElement("option"); o.value = a; o.textContent = a; algo.appendChild(o); });
    var fmt = document.createElement("select"); fmt.className = "input";
    [["hex", "Hex (lowercase)"], ["base64", "Base64"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; fmt.appendChild(o); });
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Algorithm", algo)); g.appendChild(window.TK.field("Output format", fmt)); box.appendChild(g);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.button("Generate HMAC", "btn-primary", async function () {
      if (!key.value) return window.TK.toast("Enter a secret key first.");
      try {
        var k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key.value), { name: "HMAC", hash: algo.value }, false, ["sign"]);
        var sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg.value));
        out.textContent = fmt.value === "hex" ? bufToHex(sig) : bufToB64(sig);
        res.hidden = false;
      } catch (e) { out.textContent = "HMAC failed: " + e.message; res.hidden = false; }
    }));
    box.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    box.appendChild(window.TK.note("HMAC proves a message was signed with the key — it is not encryption, and the same key + message always give the same signature. Compare signatures with a constant-time check on the server side, never with == on raw strings in production."));
  });
})();

/* Batch 4 — Security: token/session expiry calculator + one-time backup codes generator (local only). */
"use strict";
(function () {
  registerTool("token-expiry", function (box) {
    var issued = window.TK.input("datetime-local", "Issued at", "");
    var amount = window.TK.input("number", "Lifetime amount", "60"); amount.min = 1;
    var unit = document.createElement("select"); unit.className = "input";
    [["seconds", "Seconds"], ["minutes", "Minutes"], ["hours", "Hours"], ["days", "Days"], ["weeks", "Weeks"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; unit.appendChild(o); });
    unit.value = "minutes";
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Issued at (leave empty = now)", issued)); g.appendChild(window.TK.field("Lifetime amount", amount)); box.appendChild(g);
    box.appendChild(window.TK.field("Lifetime unit", unit));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Pure time maths in your browser — no token is read, decoded or sent anywhere. Useful for JWT exp claims, session cookies and API keys. Common lifetimes: access tokens 15–60 minutes, refresh tokens 7–30 days, password-reset links 1–24 hours."));
    var timer = null;
    function pad(n) { return String(n).padStart(2, "0"); }
    function fmtDur(ms) {
      var s = Math.floor(ms / 1000);
      var d = Math.floor(s / 86400); s %= 86400;
      var h = Math.floor(s / 3600); s %= 3600;
      var m = Math.floor(s / 60); s %= 60;
      var parts = [];
      if (d) parts.push(d + "d"); if (h || d) parts.push(pad(h) + "h"); parts.push(pad(m) + "m"); parts.push(pad(s) + "s");
      return parts.join(" ");
    }
    function tick() {
      var mult = { seconds: 1000, minutes: 60000, hours: 3600000, days: 86400000, weeks: 604800000 }[unit.value] || 60000;
      var start = issued.value ? new Date(issued.value).getTime() : Date.now();
      var life = (parseFloat(amount.value) || 0) * mult;
      var exp = start + life, now = Date.now(), left = exp - now;
      var pct = life ? Math.max(0, Math.min(100, left / life * 100)) : 0;
      var status = left <= 0 ? "<b style='color:#dc2626'>EXPIRED</b>" : left < 0.1 * life ? "<b style='color:#d97706'>Expiring soon</b>" : "<b style='color:#16a34a'>Valid</b>";
      out.innerHTML = "<table>" +
        "<tr><th>Issued at</th><td>" + new Date(start).toLocaleString() + "</td></tr>" +
        "<tr><th>Expires at</th><td><b>" + new Date(exp).toLocaleString() + "</b></td></tr>" +
        "<tr><th>Status</th><td>" + status + "</td></tr>" +
        "<tr><th>Time left</th><td>" + (left <= 0 ? "expired " + fmtDur(-left) + " ago" : fmtDur(left)) + "</td></tr>" +
        "<tr><th>Lifetime left</th><td>" + pct.toFixed(0) + "%</td></tr></table>" +
        "<div class='meter' style='margin-top:10px'><i style='width:" + pct.toFixed(0) + "%'></i></div>";
    }
    [issued, amount, unit].forEach(function (e) { e.addEventListener("input", tick); e.addEventListener("change", tick); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Set issued-at to now", "", function () {
      var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); };
      issued.value = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes());
      tick();
    }));
    box.appendChild(row);
    tick(); timer = setInterval(tick, 1000);
  });
  var BACKUP_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function backupCode() {
    var bytes = new Uint8Array(8), out = "";
    crypto.getRandomValues(bytes);
    for (var i = 0; i < 8; i++) out += BACKUP_ALPHA[bytes[i] % BACKUP_ALPHA.length];
    return out.slice(0, 4) + "-" + out.slice(4);
  }
  registerTool("backup-codes", function (box) {
    var count = window.TK.input("number", "How many codes", "10"); count.min = 4; count.max = 20;
    var group = document.createElement("select"); group.className = "input";
    [["4-4", "XXXX-XXXX (4 + 4)"], ["8", "XXXXXXXX (8 in a row)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; group.appendChild(o); });
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("How many codes", count)); g.appendChild(window.TK.field("Format", group)); box.appendChild(g);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.note("READ THIS FIRST — these codes are just random strings. They do nothing on their own: a backup code only works if you save it into your account's own 2FA settings (Google, GitHub, etc.) — this tool cannot register them for you, and Utilix never sees or stores them. Each code is meant to be used once, then it stops working. Print them or write them on paper and store them somewhere safe offline; do not email them to yourself or screenshot them into the cloud. Regenerating makes a brand-new set — the old set is not remembered anywhere."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("generate"), "btn-primary", function () {
      var n = Math.max(4, Math.min(20, parseInt(count.value, 10) || 10)), codes = [];
      for (var i = 0; i < n; i++) {
        var c = backupCode();
        if (group.value === "8") c = c.replace("-", "");
        codes.push((i + 1) + ". " + c);
      }
      out.textContent = "Utilix backup codes — generated " + new Date().toLocaleString() + "\nStore these offline. Each code is for one-time use.\n\n" + codes.join("\n");
      res.hidden = false;
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    row.appendChild(window.TK.button("Download .txt", "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "backup-codes.txt"); }));
    box.appendChild(row);
  });
})();

/* Batch 5 — Security: account security checklist + password rotation reminder calculator. */
"use strict";
(function () {
  var CHECKLISTS = {
    email: ["Use a unique password you use nowhere else", "Turn on two-factor authentication (authenticator app, not SMS if you can)", "Set a recovery email and recovery phone number", "Review recent sign-in activity and signed-in devices", "Remove old app passwords and third-party access you no longer use", "Turn on login alerts", "Check that your inbox is not forwarding mail to an address you don't know"],
    banking: ["Use a unique password and two-factor authentication", "Turn on transaction notifications (every payment, any amount)", "Set a daily transfer / spending limit", "Never log in from a link in an email or SMS — type the address yourself", "Review statements monthly for charges you don't recognise", "Lock the card in the app when you are not using it", "Keep the bank's real support number saved — not one from a message"],
    social: ["Use a unique password and two-factor authentication", "Review who can see your posts, friends list and tagged photos", "Remove third-party apps connected to the account", "Turn off location sharing on posts", "Check login sessions and log out unknown devices", "Hide your email and phone number from your public profile", "Turn on alerts for new logins"],
    work: ["Use the company password manager — never reuse a personal password", "Turn on two-factor authentication on every work account", "Lock your screen whenever you step away", "Do not forward work mail to a personal inbox", "Check that your work devices are encrypted and up to date", "Know how to report a phishing email at your company", "Review shared files and remove access for people who left the project"]
  };
  registerTool("security-checklist", function (box) {
    var type = document.createElement("select"); type.className = "input";
    [["email", "Email account"], ["banking", "Banking / money"], ["social", "Social media"], ["work", "Work accounts"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; type.appendChild(o); });
    box.appendChild(window.TK.field("Account type", type));
    var bar = window.TK.el("div", "result"); bar.hidden = false; box.appendChild(bar);
    var list = window.TK.el("div", "result"); list.hidden = false; box.appendChild(list);
    function draw() {
      var items = CHECKLISTS[type.value] || [];
      list.innerHTML = "";
      items.forEach(function (it, i) {
        var row = window.TK.el("label", "field");
        var cb = document.createElement("input"); cb.type = "checkbox"; cb.style.width = "auto";
        cb.addEventListener("change", update);
        row.appendChild(cb); row.appendChild(window.TK.el("span", "", it));
        list.appendChild(row);
      });
      update();
    }
    function update() {
      var boxes = list.querySelectorAll("input[type=checkbox]");
      var done = 0; boxes.forEach(function (b) { if (b.checked) done++; });
      var pct = boxes.length ? Math.round(done / boxes.length * 100) : 0;
      bar.innerHTML = "<b>" + done + " of " + boxes.length + " done — " + pct + "%</b>" +
        "<div style='background:#e5e7eb;border-radius:6px;height:12px;margin-top:6px'><div style='width:" + pct + "%;height:12px;border-radius:6px;background:#4f46e5'></div></div>" +
        (pct === 100 ? "<p class='note'>All done — nice work. Revisit this list every few months.</p>" : "");
    }
    type.addEventListener("change", draw);
    box.appendChild(window.TK.button("Print this checklist", "", function () { window.print(); }));
    box.appendChild(window.TK.note("Ticking boxes here only changes this page — nothing is saved or sent anywhere. The list is generic advice, not a security audit; for high-risk accounts, follow your provider's own security guide."));
    draw();
  });
  registerTool("password-rotation", function (box) {
    var last = window.TK.input("date", null, "");
    box.appendChild(window.TK.field("Last changed date", last));
    var interval = document.createElement("select"); interval.className = "input";
    [["30", "Every 30 days"], ["60", "Every 60 days"], ["90", "Every 90 days (common default)"], ["180", "Every 6 months"], ["365", "Every year"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; interval.appendChild(o); });
    interval.value = "90";
    box.appendChild(window.TK.field("Rotation interval", interval));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function calc() {
      if (!last.value) { out.hidden = true; return; }
      var days = parseInt(interval.value, 10);
      var changed = new Date(last.value + "T00:00:00");
      var next = new Date(changed.getTime() + days * 86400000);
      var today = new Date(); today.setHours(0, 0, 0, 0);
      var diff = Math.round((next - today) / 86400000);
      var status, cls;
      if (diff < 0) { status = "OVERDUE — change it now (" + (-diff) + " day(s) late)."; }
      else if (diff === 0) { status = "Due TODAY — change it now."; }
      else if (diff <= 7) { status = "Due soon — " + diff + " day(s) left."; }
      else { status = "OK — " + diff + " day(s) left."; }
      out.innerHTML = "<table>" +
        "<tr><th>Last changed</th><td>" + changed.toLocaleDateString() + "</td></tr>" +
        "<tr><th>Next change due</th><td><b>" + next.toLocaleDateString() + "</b></td></tr>" +
        "<tr><th>Status</th><td><b>" + status + "</b></td></tr></table>" +
        "<p class='note'>Modern guidance (NIST): rotating on a fixed schedule matters less than using a unique, strong password with two-factor authentication. Rotate sooner if you suspect the password leaked.</p>";
      out.hidden = false;
    }
    [last, interval].forEach(function (e) { e.addEventListener("input", calc); e.addEventListener("change", calc); });
    box.appendChild(window.TK.button("Calculate", "btn-primary", calc));
    box.appendChild(window.TK.note("This tool only calculates a date — it cannot remind you later. A static page has no way to notify you in 90 days; write the date in your calendar if you want a reminder."));
    calc();
  });
})();

/* Batch 6 — Security: Wi-Fi QR generator (qrcode CDN) + two-factor setup checklist. */
"use strict";
(function () {
  registerTool("wifi-qr", function (box) {
    var ssid = window.TK.input("text", "Network name (SSID)", "MyWiFi");
    var pass = window.TK.input("text", "Wi-Fi password", "");
    var enc = document.createElement("select"); enc.className = "input";
    [["WPA", "WPA / WPA2 (most networks)"], ["WEP", "WEP (old, insecure)"], ["nopass", "Open network (no password)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; enc.appendChild(o); });
    var hidden = document.createElement("input"); hidden.type = "checkbox";
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Network name (SSID)", ssid)); g.appendChild(window.TK.field("Password", pass)); box.appendChild(g);
    var g2 = window.TK.el("div", "row2");
    g2.appendChild(window.TK.field("Security", enc));
    var hidLab = window.TK.el("label", "field"); hidLab.appendChild(hidden); hidLab.appendChild(document.createTextNode(" Hidden network")); g2.appendChild(hidLab); box.appendChild(g2);
    var wrap = window.TK.el("div", "result"); wrap.hidden = false; box.appendChild(wrap);
    box.appendChild(window.TK.note("The QR code CONTAINS your Wi-Fi password in plain text — that is how Wi-Fi QR codes work. Anyone who scans it can join the network, so only print it for people you trust. Nothing is uploaded; the code is drawn on this page."));
    var cv = document.createElement("canvas");
    function esc(s) { return s.replace(/([\\;,:\"])/g, "\\$1"); }
    function draw() {
      wrap.innerHTML = "";
      if (!window.QRCode) { wrap.textContent = "QR library did not load from the CDN — check your connection and reload."; return; }
      if (!ssid.value.trim()) { wrap.textContent = "Enter a network name (SSID) first."; return; }
      var payload = "WIFI:T:" + enc.value + ";S:" + esc(ssid.value.trim()) + ";" + (enc.value === "nopass" ? "" : "P:" + esc(pass.value) + ";") + (hidden.checked ? "H:true;" : "") + ";";
      window.QRCode.toCanvas(cv, payload, { width: 256, margin: 2 }, function (err) {
        if (err) { wrap.textContent = "QR error: " + err.message; return; }
        wrap.appendChild(cv);
        var p = window.TK.el("p", "note", "Scan with a phone camera to join “" + ssid.value.trim() + "”.");
        wrap.appendChild(p);
      });
    }
    [ssid, pass, enc].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    hidden.addEventListener("change", draw);
    box.appendChild(window.TK.button(window.t("generate"), "btn-primary", draw));
    box.appendChild(window.TK.button(window.t("download") + " PNG", "", function () { cv.toBlob(function (b) { if (b) window.TK.downloadBlob(b, "wifi-qr.png"); }, "image/png"); }));
    draw();
  });
  var TFA_STEPS = {
    google: ["Google Account → Security", "Under “How you sign in to Google”, open “2-Step Verification”", "Follow the setup: phone prompt or authenticator app", "Save the backup codes it shows you (print or store offline)", "Add a second method (a second phone or a security key) if offered"],
    apple: ["iPhone/iPad → Settings → [your name] → Sign-In & Security", "Turn on “Two-Factor Authentication”", "Confirm with a trusted phone number", "On a Mac: System Settings → [your name] → Sign-In & Security → Two-Factor Authentication"],
    microsoft: ["account.microsoft.com → Security", "Open “Advanced security options”", "Under “Two-step verification”, choose “Turn on”", "Pick the Microsoft Authenticator app (or another authenticator)", "Save the recovery code it shows you"],
    github: ["GitHub → Settings → Password and authentication", "Under “Two-factor authentication”, choose “Enable two factor authentication”", "Scan the QR code with your authenticator app", "Download and store the recovery codes", "Consider adding a passkey or security key as well"],
    facebook: ["Facebook → Settings → Accounts Centre → Password and security", "Open “Two-factor authentication”", "Choose your account, then pick an authenticator app (recommended) or SMS", "Save the recovery codes shown"],
    instagram: ["Instagram → Settings → Accounts Centre → Password and security", "Open “Two-factor authentication”", "Choose your account, then pick an authenticator app (recommended) or SMS", "Save the recovery codes shown"],
    x: ["X → Settings → Security and account access → Security", "Open “Two-factor authentication”", "Turn on “Authentication app” (recommended) — SMS is weaker", "Save the backup code it shows you"],
    whatsapp: ["WhatsApp → Settings → Account → Two-step verification", "Tap “Turn on” and choose a 6-digit PIN", "Add an email address for PIN recovery (do not skip this)", "Keep the PIN somewhere safe — you will be asked for it regularly"],
    banking: ["Open your bank's app or website → Security settings", "Look for “two-factor”, “two-step verification” or “strong authentication”", "Prefer an authenticator app or a hardware token over SMS when offered", "Save any backup codes or recovery key offline, not in a photo on your phone"]
  };
  registerTool("twofa-checklist", function (box) {
    var svc = document.createElement("select"); svc.className = "input";
    [["google", "Google"], ["apple", "Apple"], ["microsoft", "Microsoft"], ["github", "GitHub"], ["facebook", "Facebook"], ["instagram", "Instagram"], ["x", "X (Twitter)"], ["whatsapp", "WhatsApp"], ["banking", "Banking (general)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; svc.appendChild(o); });
    box.appendChild(window.TK.field("Service", svc));
    var prog = window.TK.el("p", "note"); box.appendChild(prog);
    var list = window.TK.el("div", "result"); list.hidden = false; box.appendChild(list);
    box.appendChild(window.TK.note("Typical steps — app menus move and get renamed, so if a step has moved, search the app's settings for “two-factor” or “2-Step Verification”. Checked boxes are saved in this browser only (localStorage)."));
    var KEY = "tk_2fa_";
    function render() {
      var steps = TFA_STEPS[svc.value] || [];
      var saved = {};
      try { saved = JSON.parse(localStorage.getItem(KEY + svc.value) || "{}"); } catch (e) { saved = {}; }
      var done = steps.filter(function (_, i) { return saved[i]; }).length;
      prog.textContent = done + " of " + steps.length + " steps done for " + svc.options[svc.selectedIndex].textContent + ".";
      list.innerHTML = steps.map(function (s, i) {
        return "<label style='display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border)'><input type='checkbox' data-step='" + i + "' " + (saved[i] ? "checked" : "") + " style='margin-top:3px'><span>" + (i + 1) + ". " + window.TK.escapeHtml(s) + "</span></label>";
      }).join("");
      list.querySelectorAll("[data-step]").forEach(function (c) { c.addEventListener("change", function () { saved[+c.getAttribute("data-step")] = c.checked; try { localStorage.setItem(KEY + svc.value, JSON.stringify(saved)); } catch (e) {} render(); }); });
    }
    svc.addEventListener("change", render);
    render();
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Reset this checklist", "", function () { try { localStorage.removeItem(KEY + svc.value); } catch (e) {} render(); }));
    row.appendChild(window.TK.button("Print checklist", "", function () { window.print(); }));
    box.appendChild(row);
  });
})();

/* Batch 7 — Security: phishing red-flag checker + breach-response checklist. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): heuristic red flags in a message or URL. */
  function b7PhishingFlags(text) {
    var flags = [], lower = text.toLowerCase();
    var urls = text.match(/https?:\/\/[^\s"')<>]+/gi) || [];
    if (urls.some(function (u) { return u.toLowerCase().indexOf("http://") === 0; })) flags.push("Link uses plain http://, not https://");
    if (urls.some(function (u) { return u.indexOf("@") !== -1; })) flags.push("Link contains '@' — the part before it is ignored by browsers");
    if (urls.some(function (u) { return /https?:\/\/\d{1,3}(\.\d{1,3}){3}/.test(u); })) flags.push("Link points to a bare IP address, not a named site");
    if (urls.some(function (u) { return /(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|cutt\.ly|shorturl\.at)/i.test(u); })) flags.push("Link is a URL shortener — the real destination is hidden");
    if (urls.some(function (u) { return /\.(xyz|top|click|zip|mov|buzz|gq|tk|ml)(\/|$|\?|#)/i.test(u); })) flags.push("Link uses a domain ending often abused for scams (.xyz, .top, .click, .zip …)");
    if (urls.some(function (u) { var h = u.replace(/^https?:\/\//, "").split("/")[0]; return (h.match(/\./g) || []).length >= 4; })) flags.push("Link has many subdomains — a trick to make a fake host look real");
    ["urgent", "act now", "verify your account", "account will be closed", "account suspended", "limited time", "confirm your identity", "unusual activity", "you have won", "claim your prize"].forEach(function (w) {
      if (lower.indexOf(w) !== -1) flags.push("Urgency / threat wording: “" + w + "”");
    });
    if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.(xyz|top|click|gq|tk|ml)\b/i.test(text)) flags.push("Sender address uses a domain ending often abused for scams");
    return flags;
  }
  registerTool("phishing-checker", function (box) {
    var ta = window.TK.textarea(6, "Paste a suspicious message, email text or link here…");
    box.appendChild(window.TK.field("Message or link to check", ta));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Guidance only — not a verdict. This tool only matches known red-flag patterns; a clean result does NOT mean a message is safe, and a flagged one is not proof of a scam. When in doubt, open the real site yourself (type the address) and never log in through a link in a message."));
    box.appendChild(window.TK.button("Check for red flags", "btn-primary", function () {
      var text = ta.value.trim();
      if (!text) return window.TK.toast(window.t("needText"));
      var flags = b7PhishingFlags(text);
      var verdict = flags.length === 0 ? "No red flags found in this text — stay cautious anyway."
        : flags.length <= 2 ? "A few red flags — treat this message with caution."
        : "Multiple red flags — do not click anything in this message.";
      out.innerHTML = "<p><b>" + verdict + "</b></p>" +
        (flags.length ? "<ul>" + flags.map(function (f) { return "<li>⚠ " + window.TK.escapeHtml(f) + "</li>"; }).join("") + "</ul>" : "<p class='note'>Checked for: plain-http links, '@' tricks, IP-address links, URL shorteners, abused domain endings, many subdomains, and urgency/threat wording.</p>");
      out.hidden = false;
    }));
  });
  registerTool("breach-response-checklist", function (box) {
    var steps = [
      ["Change the password — now", "Use a new, unique password you have never used anywhere else."],
      ["Turn on two-factor authentication", "Authenticator app first, SMS only if nothing else is offered."],
      ["Sign out everywhere", "Use the account's “sign out of all sessions / devices” option if it has one."],
      ["Check what the attacker did", "Look at recent activity: sent messages, changed email/phone, new logins, purchases."],
      ["Undo their changes", "Put back your recovery email and phone number if they were changed."],
      ["Check your other accounts", "Any account sharing that password needs a new password too — start with email and banking."],
      ["Tell your bank / card issuer", "If payment details were in the account, ask them to watch or replace the card."],
      ["Warn your contacts", "If messages went out in your name, tell people not to click links from you until you say so."],
      ["Watch for follow-up phishing", "Expect fake “security alert” emails for a while — go to the site directly, never via a link."],
      ["Keep the evidence", "Screenshots and dates help if you report the account theft to the service or the police."]
    ];
    var list = window.TK.el("div", "");
    var done = new Array(steps.length).fill(false);
    var prog = window.TK.el("p", "note", "0 of " + steps.length + " done");
    box.appendChild(prog);
    steps.forEach(function (s, i) {
      var lab = window.TK.el("label", "field");
      var cb = document.createElement("input"); cb.type = "checkbox";
      cb.addEventListener("change", function () {
        done[i] = cb.checked;
        var n = done.filter(Boolean).length;
        prog.textContent = n + " of " + steps.length + " done" + (n === steps.length ? " — all steps done. Stay alert for a few weeks." : "");
      });
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(" " + s[0] + " — " + s[1]));
      list.appendChild(lab);
    });
    box.appendChild(list);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Print checklist", "", function () { window.print(); }));
    row.appendChild(window.TK.button("Reset", "", function () { list.querySelectorAll("input").forEach(function (c) { c.checked = false; }); done.fill(false); prog.textContent = "0 of " + steps.length + " done"; }));
    box.appendChild(row);
    box.appendChild(window.TK.note("A checklist, not a guarantee: if money was taken or your identity was used, contact your bank and the police. This page remembers nothing — ticked boxes disappear when you reload."));
  });
})();

/* Batch 8 — Security: data-leak self-assessment + privacy settings checklist. */
"use strict";
(function () {
  var B8_QUESTIONS = [
    { q: "Do you reuse the same password on more than one important account?", w: 3, tip: "One leaked password then opens every account that shares it. Give every important account its own password (a password manager helps)." },
    { q: "Is your full date of birth visible on a public profile?", w: 2, tip: "Birthdates are a favourite identity-theft ingredient. Hide the year, or remove it from public profiles." },
    { q: "Do you log in to accounts on public Wi-Fi without a VPN?", w: 2, tip: "Public Wi-Fi can be watched. Avoid logging in to email or banking on it, or use a VPN you trust." },
    { q: "Is your phone number posted publicly (bio, ad, forum signature)?", w: 2, tip: "A public number invites SIM-swap attempts and spam. Share it privately, not in a bio." },
    { q: "Have you ever clicked a link in an unexpected message and logged in?", w: 3, tip: "That is exactly how phishing works. Next time, open the real site yourself by typing its address." },
    { q: "Is two-factor authentication OFF on your email account?", w: 3, tip: "Email is the key to every other account (password resets go there). Turn 2FA on for email first." },
    { q: "Do you have old accounts you no longer use, still holding your data?", w: 1, tip: "Every forgotten account is a door you cannot watch. Delete accounts you no longer need." },
    { q: "Do your photos usually carry location tags or visible street signs?", w: 1, tip: "Photos can reveal where you live or work. Turn off location tagging before posting from home." }
  ];
  /* Pure helper (also unit-tested): score answers (true = risky) into 0–100. */
  function b8LeakScore(answers) {
    var total = 0, got = 0;
    B8_QUESTIONS.forEach(function (q, i) { total += q.w; if (answers[i]) got += q.w; });
    return { score: total ? Math.round(got / total * 100) : 0, max: total };
  }
  registerTool("data-leak-assessment", function (box) {
    var answers = B8_QUESTIONS.map(function () { return false; });
    var list = window.TK.el("div", ""); box.appendChild(list);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Guidance only — not a security audit. Answer honestly; nothing is stored or sent anywhere, and the score is a rough exposure gauge, not a verdict."));
    B8_QUESTIONS.forEach(function (q, i) {
      var lab = window.TK.el("label", "field");
      var cb = document.createElement("input"); cb.type = "checkbox";
      cb.addEventListener("change", function () { answers[i] = cb.checked; });
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(" " + (i + 1) + ". " + q.q));
      list.appendChild(lab);
    });
    box.appendChild(window.TK.button("Calculate my exposure score", "btn-primary", function () {
      var r = b8LeakScore(answers);
      var level = r.score < 25 ? "Low exposure" : r.score < 55 ? "Medium exposure" : "High exposure";
      var risky = B8_QUESTIONS.filter(function (_, i) { return answers[i]; });
      out.innerHTML = "<p><b>Exposure score: " + r.score + " / 100 — " + level + "</b></p>" +
        "<div class='meter' style='margin-top:10px'><i style='width:" + r.score + "%'></i></div>" +
        (risky.length
          ? "<p>Things to fix first:</p><ul>" + risky.map(function (q) { return "<li><b>" + window.TK.escapeHtml(q.q) + "</b><br><span class='note'>" + window.TK.escapeHtml(q.tip) + "</span></li>"; }).join("") + "</ul>"
          : "<p class='note'>No risky answers — good habits. The highest-value habit is still unique passwords + 2FA on email.</p>");
      out.hidden = false;
    }));
  });
  var B8_PRIVACY = {
    "Google": ["Ad personalisation is off (myadcenter.google.com)", "Location History is off or auto-deleted", "Web & App Activity is off or auto-deleted", "YouTube watch/search history is paused or auto-deleted", "Third-party sign-ins reviewed and unused ones removed"],
    "Facebook": ["Profile visibility is Friends, not Public", "“Do you want search engines to link to your profile?” is off", "Ad preferences reviewed (no sensitive interests kept)", "Apps and websites connected to Facebook reviewed", "Face recognition / tag suggestions reviewed"],
    "Instagram": ["Account is private (or you accept it being public)", "Activity status is off if you want it off", "Story sharing / re-sharing settings reviewed", "Apps and websites connected reviewed", "“Similar account suggestions” reviewed"],
    "X (Twitter)": ["Protected posts considered (or accepted as public)", "Location info is not added to posts", "Photo tagging is limited to people you follow", "Ad personalisation / data sharing reviewed", "Discoverability by email/phone is off if you want it off"],
    "LinkedIn": ["Profile viewing is set to private mode if you prefer", "“Share profile updates” reviewed", "Data sharing with third parties reviewed", "Who can see your connections is limited"],
    "WhatsApp": ["Two-step verification is ON", "Last seen / profile photo visibility is limited", "Read receipts reviewed (off = you cannot see others' either)", "Groups: only contacts can add you", "Disappearing messages considered for sensitive chats"]
  };
  registerTool("privacy-settings-checklist", function (box) {
    var KEY = "tk_privacy_checklist";
    var svc = document.createElement("select"); svc.className = "input";
    Object.keys(B8_PRIVACY).forEach(function (p) { var o = document.createElement("option"); o.value = p; o.textContent = p; svc.appendChild(o); });
    box.appendChild(window.TK.field("Service", svc));
    var prog = window.TK.el("p", "note"); box.appendChild(prog);
    var list = window.TK.el("div", "result"); list.hidden = false; box.appendChild(list);
    box.appendChild(window.TK.note("Menus move and get renamed — if a setting has moved, search the app's settings for its name. Checked boxes are saved in this browser only (localStorage)."));
    function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
    function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    function render() {
      var steps = B8_PRIVACY[svc.value] || [];
      var saved = load()[svc.value] || {};
      var done = steps.filter(function (_, i) { return saved[i]; }).length;
      prog.textContent = done + " of " + steps.length + " reviewed for " + svc.value + ".";
      list.innerHTML = steps.map(function (s, i) {
        return "<label style='display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border)'><input type='checkbox' data-step='" + i + "' " + (saved[i] ? "checked" : "") + " style='margin-top:3px'><span>" + window.TK.escapeHtml(s) + "</span></label>";
      }).join("");
      list.querySelectorAll("[data-step]").forEach(function (c) {
        c.addEventListener("change", function () {
          var all = load(); all[svc.value] = all[svc.value] || {};
          all[svc.value][+c.getAttribute("data-step")] = c.checked;
          save(all); render();
        });
      });
    }
    svc.addEventListener("change", render);
    render();
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Reset this service", "", function () { var all = load(); delete all[svc.value]; save(all); render(); }));
    row.appendChild(window.TK.button("Print checklist", "", function () { window.print(); }));
    box.appendChild(row);
  });
})();

/* Batch 9 — Security: file encryptor/decryptor + random PIN generator (WebCrypto, local only). */
"use strict";
(function () {
  async function b9DeriveKey(password, salt) {
    var base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: 100000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  registerTool("file-encryptor", function (box) {
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(null, false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var pw = window.TK.input("password", "Password (you will need it to decrypt)");
    box.appendChild(window.TK.field("Password", pw));
    var mode = document.createElement("select"); mode.className = "input";
    [["enc", "Encrypt this file → .enc"], ["dec", "Decrypt a .enc file"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; mode.appendChild(el);
    });
    box.appendChild(window.TK.field("Mode", mode));
    box.appendChild(window.TK.note("AES-256-GCM with PBKDF2 (100,000 rounds, SHA-256). The encrypted file starts with a 16-byte salt and a 12-byte IV, then the ciphertext. Lose the password and the file is unrecoverable — by design — and Utilix never sees the password or the file."));
    inp.addEventListener("change", function () {
      file = inp.files[0];
      if (file) info.textContent = file.name + " — " + window.TK.fmtBytes(file.size) + ". Enter a password, then run.";
    });
    box.appendChild(window.TK.button("Run", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      if (!pw.value) return window.TK.toast("Enter a password first.");
      try {
        var data = new Uint8Array(await window.TK.readFileAsArrayBuffer(file));
        if (mode.value === "enc") {
          var salt = crypto.getRandomValues(new Uint8Array(16));
          var iv = crypto.getRandomValues(new Uint8Array(12));
          var key = await b9DeriveKey(pw.value, salt);
          var ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, data));
          var out = new Uint8Array(28 + ct.length);
          out.set(salt, 0); out.set(iv, 16); out.set(ct, 28);
          window.TK.downloadBlob(new Blob([out], { type: "application/octet-stream" }), file.name + ".enc");
          info.textContent = "Encrypted — downloaded as " + file.name + ".enc. Keep the password safe.";
        } else {
          if (data.length < 29) { info.textContent = "This file is too small to be an encrypted file from this tool."; return; }
          var salt2 = data.slice(0, 16), iv2 = data.slice(16, 28), ct2 = data.slice(28);
          var key2 = await b9DeriveKey(pw.value, salt2);
          var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv2 }, key2, ct2);
          var name = file.name.replace(/\.enc$/i, "") || "decrypted";
          window.TK.downloadBlob(new Blob([plain], { type: "application/octet-stream" }), name);
          info.textContent = "Decrypted — downloaded as " + name + ".";
        }
      } catch (e) {
        info.textContent = mode.value === "dec"
          ? "Decryption failed — wrong password, or this file was not encrypted by this tool."
          : "Encryption failed: " + e.message;
      }
    }));
  });
  registerTool("pin-generator", function (box) {
    var len = document.createElement("select"); len.className = "input";
    [["4", "4 digits"], ["6", "6 digits"], ["8", "8 digits"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; if (o[0] === "6") el.selected = true; len.appendChild(el);
    });
    box.appendChild(window.TK.field("PIN length", len));
    var count = document.createElement("select"); count.className = "input";
    [["1", "1 PIN"], ["5", "5 PINs"], ["10", "10 PINs"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; count.appendChild(el);
    });
    box.appendChild(window.TK.field("How many", count));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Digits come from crypto.getRandomValues, so every digit — including a leading zero — is equally likely. A PIN alone is not strong security: it only protects a lock or code when combined with a limit on wrong tries."));
    function gen() {
      var n = parseInt(len.value, 10) || 6, c = parseInt(count.value, 10) || 1;
      var pins = [];
      for (var i = 0; i < c; i++) {
        var digits = crypto.getRandomValues(new Uint8Array(n));
        pins.push(Array.from(digits).map(function (d) { return String(d % 10); }).join(""));
      }
      out.innerHTML = pins.map(function (p) { return "<p style='font-size:22px;letter-spacing:6px;font-weight:700'>" + p + "</p>"; }).join("");
      out.hidden = false;
      out._pins = pins;
    }
    gen();
    [len, count].forEach(function (e) { e.addEventListener("change", gen); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("New PIN(s)", "btn-primary", gen));
    row.appendChild(window.TK.button("Copy", "", function () { if (out._pins) window.TK.copyText(out._pins.join("\n")); }));
    box.appendChild(row);
  });
})();
