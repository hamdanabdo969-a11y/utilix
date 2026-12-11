/* Utilities — QR (CDN lib) + unit conversion (pure JS). */
"use strict";
(function () {
  registerTool("qr-generator", function (box) {
    var inp = window.TK.input("text", "https://example.com", "https://example.com"); box.appendChild(window.TK.field("Text or link", inp));
    var size = window.TK.input("number", "Size px", "256"); box.appendChild(window.TK.field("Size (px)", size));
    var wrap = window.TK.el("div", "result"); wrap.hidden = false; box.appendChild(wrap);
    var cv = document.createElement("canvas");
    function draw() {
      wrap.innerHTML = "";
      if (!window.QRCode) { wrap.textContent = "QR library did not load from the CDN — check your connection and reload."; return; }
      window.QRCode.toCanvas(cv, inp.value || " ", { width: parseInt(size.value, 10) || 256, margin: 2 }, function (err) { if (err) wrap.textContent = "QR error: " + err.message; else wrap.appendChild(cv); });
    }
    inp.addEventListener("input", draw);
    box.appendChild(window.TK.button(window.t("generate"), "btn-primary", draw));
    box.appendChild(window.TK.button(window.t("download") + " PNG", "", function () { cv.toBlob(function (b) { window.TK.downloadBlob(b, "qr.png"); }, "image/png"); }));
    draw();
  });
  var UNITS = {
    length: { base: "m", u: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.34 } },
    weight: { base: "kg", u: { g: 0.001, kg: 1, lb: 0.453592, oz: 0.0283495, t: 1000 } },
    data: { base: "B", u: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 } }
  };
  registerTool("unit-converter", function (box) {
    var cat = document.createElement("select"); cat.className = "input";
    ["length", "weight", "data", "temperature"].forEach(function (c) { var o = document.createElement("option"); o.value = c; o.textContent = c; cat.appendChild(o); });
    var val = window.TK.input("number", "Value", "1"); var from = document.createElement("select"); from.className = "input"; var to = document.createElement("select"); to.className = "input";
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); res.hidden = false;
    function fill() {
      from.innerHTML = ""; to.innerHTML = "";
      var keys = cat.value === "temperature" ? ["C", "F", "K"] : Object.keys(UNITS[cat.value].u);
      keys.forEach(function (k, i) { var a = document.createElement("option"); a.value = k; a.textContent = k; from.appendChild(a); var b = document.createElement("option"); b.value = k; b.textContent = k; to.appendChild(b); if (i === 1) b.selected = true; });
      convert();
    }
    function convert() {
      var v = parseFloat(val.value); if (isNaN(v)) { out.textContent = "Enter a number."; return; }
      var r;
      if (cat.value === "temperature") {
        var c = from.value === "C" ? v : from.value === "F" ? (v - 32) * 5 / 9 : v - 273.15;
        r = to.value === "C" ? c : to.value === "F" ? c * 9 / 5 + 32 : c + 273.15;
      } else { var u = UNITS[cat.value].u; r = v * u[from.value] / u[to.value]; }
      out.textContent = v + " " + from.value + " = " + (+r.toFixed(6)) + " " + to.value;
    }
    cat.addEventListener("change", fill); val.addEventListener("input", convert); from.addEventListener("change", convert); to.addEventListener("change", convert);
    var g = window.TK.el("div", "row2"); g.appendChild(window.TK.field("Category", cat)); g.appendChild(window.TK.field("Value", val)); box.appendChild(g);
    var g2 = window.TK.el("div", "row2"); g2.appendChild(window.TK.field("From", from)); g2.appendChild(window.TK.field("To", to)); box.appendChild(g2);
    box.appendChild(res); fill();
  });
})();

/* Batch 2 — Utilities: stopwatch & timer + date difference / age. */
"use strict";
(function () {
  registerTool("stopwatch-timer", function (box) {
    var disp = window.TK.el("div", "result"); disp.hidden = false; disp.style.textAlign = "center"; disp.style.fontSize = "32px"; disp.textContent = "00:00.0"; box.appendChild(disp);
    var mode = document.createElement("select"); mode.className = "input";
    [["stopwatch", "Stopwatch"], ["timer", "Countdown timer"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    var mins = window.TK.input("number", "Timer minutes", "5"); mins.min = 0.1; mins.step = 0.5;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Mode", mode)); g.appendChild(window.TK.field("Timer length (minutes)", mins)); box.appendChild(g);
    var laps = window.TK.el("div", "result"); laps.hidden = true; box.appendChild(laps);
    var start = 0, elapsed = 0, left = 0, timer = null, lapList = [];
    function fmt(ms) {
      var t = Math.max(0, ms), s = Math.floor(t / 1000), m = Math.floor(s / 60);
      return String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") + "." + Math.floor((t % 1000) / 100);
    }
    function beep() {
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.25, 0.5].forEach(function (d) {
          var o = ctx.createOscillator(), gn = ctx.createGain();
          o.frequency.value = 880; gn.gain.setValueAtTime(0.25, ctx.currentTime + d); gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.2);
          o.connect(gn); gn.connect(ctx.destination); o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.22);
        });
      } catch (e) {}
    }
    function tick() {
      if (mode.value === "stopwatch") disp.textContent = fmt(Date.now() - start + elapsed);
      else { var rem = left - (Date.now() - start); disp.textContent = fmt(rem); if (rem <= 0) { clearInterval(timer); timer = null; disp.textContent = "00:00.0 — Time's up!"; beep(); startBtn.disabled = false; stopBtn.disabled = true; } }
    }
    var startBtn = window.TK.button("▶ Start", "btn-primary", function () {
      if (timer) return;
      start = Date.now();
      if (mode.value === "timer" && elapsed === 0 && left === 0) left = (parseFloat(mins.value) || 5) * 60000;
      timer = setInterval(tick, 100); startBtn.disabled = true; stopBtn.disabled = false;
    });
    var stopBtn = window.TK.button("⏸ Pause", ""); stopBtn.disabled = true;
    stopBtn.addEventListener("click", function () {
      clearInterval(timer); timer = null;
      if (mode.value === "stopwatch") elapsed += Date.now() - start; else left -= (Date.now() - start);
      startBtn.disabled = false; stopBtn.disabled = true;
    });
    var resetBtn = window.TK.button("Reset", "", function () { clearInterval(timer); timer = null; elapsed = 0; left = 0; lapList = []; disp.textContent = "00:00.0"; laps.hidden = true; startBtn.disabled = false; stopBtn.disabled = true; });
    var lapBtn = window.TK.button("Lap", "", function () {
      if (mode.value !== "stopwatch") return;
      lapList.push(disp.textContent);
      laps.innerHTML = lapList.map(function (l, i) { return "Lap " + (i + 1) + " — " + l; }).join("<br>"); laps.hidden = false;
    });
    mode.addEventListener("change", function () { resetBtn.click(); lapBtn.style.display = mode.value === "stopwatch" ? "" : "none"; });
    var row = window.TK.el("div", "actions"); row.appendChild(startBtn); row.appendChild(stopBtn); row.appendChild(lapBtn); row.appendChild(resetBtn); box.appendChild(row);
  });
  registerTool("date-diff", function (box) {
    var d1 = window.TK.input("date"); d1.value = "2000-01-01";
    var d2 = window.TK.input("date"); d2.value = new Date().toISOString().slice(0, 10);
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("From date", d1)); g.appendChild(window.TK.field("To date", d2)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.button("Calculate", "btn-primary", function () {
      var a = new Date(d1.value + "T00:00:00"), b = new Date(d2.value + "T00:00:00");
      if (isNaN(a) || isNaN(b)) { out.textContent = "Pick both dates."; return; }
      var days = Math.round((b - a) / 86400000);
      var sign = days < 0 ? -1 : 1; days = Math.abs(days);
      var years = Math.floor(days / 365.25), rem = days - Math.floor(years * 365.25);
      var months = Math.floor(rem / 30.44), remDays = Math.round(rem - months * 30.44);
      out.innerHTML = "<table>" +
        "<tr><th>Total days</th><td>" + (sign * days).toLocaleString() + "</td></tr>" +
        "<tr><th>Weeks</th><td>" + (days / 7).toFixed(1) + "</td></tr>" +
        "<tr><th>Approximate</th><td>" + years + " year(s), " + months + " month(s), " + remDays + " day(s)</td></tr>" +
        "<tr><th>Hours / minutes</th><td>" + (days * 24).toLocaleString() + " h · " + (days * 1440).toLocaleString() + " min</td></tr></table>" +
        "<p class='note'>Tip: put your birthdate in “From” and today in “To” to get your age in days — years/months are approximate (365.25 days per year).</p>";
    }));
    box.appendChild(window.TK.button("Set “To” = today", "", function () { d2.value = new Date().toISOString().slice(0, 10); }));
  });
})();

/* Batch 3 — Utilities: Pomodoro timer + world clock (real Intl time). */
"use strict";
(function () {
  function beepTimes(ctx, freq, times) {
    times.forEach(function (d) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; g.gain.setValueAtTime(0.25, ctx.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.25);
      o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.3);
    });
  }
  registerTool("pomodoro-timer", function (box) {
    var work = window.TK.input("number", "Focus minutes", "25"); work.min = 1; work.max = 120;
    var shortBreak = window.TK.input("number", "Short break minutes", "5"); shortBreak.min = 1; shortBreak.max = 30;
    var longBreak = window.TK.input("number", "Long break minutes", "15"); longBreak.min = 1; longBreak.max = 60;
    var cycles = window.TK.input("number", "Focus sessions before a long break", "4"); cycles.min = 2; cycles.max = 8;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Focus (min)", work)); g.appendChild(window.TK.field("Short break (min)", shortBreak)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Long break (min)", longBreak)); g.appendChild(window.TK.field("Sessions before long break", cycles)); box.appendChild(g);
    var phaseEl = window.TK.el("h3", "", "Ready — press Start for a focus session.");
    var disp = window.TK.el("div", "result"); disp.hidden = false; disp.style.textAlign = "center"; disp.style.fontSize = "40px"; disp.textContent = "25:00"; box.appendChild(phaseEl); box.appendChild(disp);
    var doneEl = window.TK.el("p", "note", "Completed focus sessions: 0"); box.appendChild(doneEl);
    var timer = null, endAt = 0, left = 0, phase = "focus", done = 0, running = false;
    function fmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); return String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
    function phaseLen() { return (phase === "focus" ? (+work.value || 25) : phase === "short" ? (+shortBreak.value || 5) : (+longBreak.value || 15)) * 60000; }
    function show() { disp.textContent = fmt(running ? endAt - Date.now() : left); }
    function beep() { try { var ctx = new (window.AudioContext || window.webkitAudioContext)(); beepTimes(ctx, 880, [0, 0.3, 0.6]); } catch (e) {} }
    function nextPhase() {
      beep();
      if (phase === "focus") { done++; doneEl.textContent = "Completed focus sessions: " + done; phase = (done % (+cycles.value || 4) === 0) ? "long" : "short"; }
      else phase = "focus";
      phaseEl.textContent = phase === "focus" ? "Focus — work on one thing." : phase === "short" ? "Short break — stand up, drink water." : "Long break — you earned it.";
      left = phaseLen(); running = false; show();
      startBtn.disabled = false; pauseBtn.disabled = true;
    }
    function tick() {
      var rem = endAt - Date.now();
      if (rem <= 0) { clearInterval(timer); timer = null; nextPhase(); return; }
      disp.textContent = fmt(rem);
    }
    var startBtn = window.TK.button("▶ Start", "btn-primary", function () {
      if (running) return;
      if (left <= 0) left = phaseLen();
      endAt = Date.now() + left; running = true; timer = setInterval(tick, 250);
      startBtn.disabled = true; pauseBtn.disabled = false; show();
    });
    var pauseBtn = window.TK.button("⏸ Pause", ""); pauseBtn.disabled = true;
    pauseBtn.addEventListener("click", function () { clearInterval(timer); timer = null; running = false; left = Math.max(0, endAt - Date.now()); show(); startBtn.disabled = false; pauseBtn.disabled = true; });
    var resetBtn = window.TK.button("Reset", "", function () {
      clearInterval(timer); timer = null; running = false; left = 0; done = 0; phase = "focus";
      phaseEl.textContent = "Ready — press Start for a focus session."; doneEl.textContent = "Completed focus sessions: 0";
      disp.textContent = fmt((+work.value || 25) * 60000); startBtn.disabled = false; pauseBtn.disabled = true;
    });
    var skipBtn = window.TK.button("Skip to next phase →", "", function () { clearInterval(timer); timer = null; running = false; nextPhase(); });
    var row = window.TK.el("div", "actions"); row.appendChild(startBtn); row.appendChild(pauseBtn); row.appendChild(skipBtn); row.appendChild(resetBtn); box.appendChild(row);
    box.appendChild(window.TK.note("Classic Pomodoro: 25 minutes of focus, 5-minute break, and a longer break after every 4 focus sessions. The beep uses your speakers — the timer keeps running only while this tab is open."));
    disp.textContent = fmt((+work.value || 25) * 60000);
  });
  var ZONES = [
    ["UTC", "UTC"], ["London", "Europe/London"], ["Paris · Berlin", "Europe/Paris"], ["Madrid", "Europe/Madrid"],
    ["Istanbul", "Europe/Istanbul"], ["Moscow", "Europe/Moscow"], ["Dubai", "Asia/Dubai"], ["Beirut · Damascus", "Asia/Beirut"],
    ["Karachi", "Asia/Karachi"], ["Mumbai", "Asia/Kolkata"], ["Dhaka", "Asia/Dhaka"], ["Bangkok", "Asia/Bangkok"],
    ["Singapore", "Asia/Singapore"], ["Shanghai", "Asia/Shanghai"], ["Tokyo", "Asia/Tokyo"], ["Sydney", "Australia/Sydney"],
    ["Auckland", "Pacific/Auckland"], ["Los Angeles", "America/Los_Angeles"], ["Denver", "America/Denver"],
    ["Chicago", "America/Chicago"], ["New York", "America/New_York"], ["São Paulo", "America/Sao_Paulo"]
  ];
  registerTool("world-clock", function (box) {
    var sel = document.createElement("select"); sel.className = "input"; sel.multiple = true; sel.size = 8;
    ZONES.forEach(function (z) { var o = document.createElement("option"); o.value = z[1]; o.textContent = z[0] + " — " + z[1]; if (["Europe/London", "America/New_York", "Asia/Tokyo", "Asia/Dubai"].indexOf(z[1]) !== -1) o.selected = true; sel.appendChild(o); });
    box.appendChild(window.TK.field("Pick time zones (Ctrl/Cmd-click for several)", sel));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    var myZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    box.appendChild(window.TK.note("Your browser reports your own time zone as " + myZone + ". Times below are computed from your device's clock with the browser's Intl API — no server, no fetched data."));
    function offsetString(tz, now) {
      try {
        var parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(now);
        var off = parts.filter(function (p) { return p.type === "timeZoneName"; })[0];
        return off ? off.value : "";
      } catch (e) { return ""; }
    }
    function draw() {
      var chosen = Array.from(sel.selectedOptions).map(function (o) { return o.value; });
      if (!chosen.length) { out.innerHTML = "<p class='note'>Pick at least one time zone above.</p>"; return; }
      var now = new Date();
      var rows = chosen.map(function (tz) {
        var label = (ZONES.filter(function (z) { return z[1] === tz; })[0] || [tz, tz])[0];
        var time = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
        var date = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(now);
        return "<tr><th>" + window.TK.escapeHtml(label) + "</th><td><b>" + time + "</b></td><td>" + window.TK.escapeHtml(date) + "</td><td>" + window.TK.escapeHtml(offsetString(tz, now)) + "</td></tr>";
      }).join("");
      out.innerHTML = "<table><tr><th>Place</th><th>Time</th><th>Date</th><th>Offset</th></tr>" + rows + "</table><p class='note'>Updating every second. Offsets follow daylight-saving rules built into your browser.</p>";
    }
    sel.addEventListener("change", draw);
    draw(); setInterval(draw, 1000);
  });
})();

/* Batch 4 — Utilities: BMI calculator (with disclaimer) + live countdown to a date. */
"use strict";
(function () {
  registerTool("bmi-calculator", function (box) {
    var system = document.createElement("select"); system.className = "input";
    [["metric", "Metric — kg and cm"], ["imperial", "Imperial — lb and ft/in"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; system.appendChild(o); });
    box.appendChild(window.TK.field("Units", system));
    var weight = window.TK.input("number", "Weight (kg)", "75"); weight.min = 1; weight.max = 500;
    var heightCm = window.TK.input("number", "Height (cm)", "178"); heightCm.min = 50; heightCm.max = 250;
    var feet = window.TK.input("number", "Height (feet)", "5"); feet.min = 2; feet.max = 8;
    var inches = window.TK.input("number", "Height (inches)", "10"); inches.min = 0; inches.max = 11;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Weight", weight)); g.appendChild(window.TK.field("Height (cm)", heightCm)); box.appendChild(g);
    var impRow = window.TK.el("div", "row2");
    impRow.appendChild(window.TK.field("Height (feet)", feet)); impRow.appendChild(window.TK.field("Height (inches)", inches));
    impRow.style.display = "none"; box.appendChild(impRow);
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Not medical advice — BMI is a rough screening number, not a diagnosis. It does not measure body fat, muscle, age, sex or health, and it is not valid for children, pregnant people or athletes with a lot of muscle. If you are worried about your weight, talk to a doctor, not a calculator."));
    function calc() {
      var w = parseFloat(weight.value) || 0, h;
      var metric = system.value === "metric";
      heightCm.parentNode.style.display = metric ? "" : "none";
      impRow.style.display = metric ? "none" : "";
      weight.placeholder = metric ? "Weight (kg)" : "Weight (lb)";
      if (metric) { h = (parseFloat(heightCm.value) || 0) / 100; }
      else { h = ((parseFloat(feet.value) || 0) * 12 + (parseFloat(inches.value) || 0)) * 0.0254; w = w * 0.45359237; }
      if (!w || !h) { out.innerHTML = "<p class='note'>Enter your weight and height.</p>"; return; }
      var bmi = w / (h * h);
      var cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy weight" : bmi < 30 ? "Overweight" : "Obese";
      var lo = (18.5 * h * h).toFixed(1), hi = (24.9 * h * h).toFixed(1);
      var unit = metric ? "kg" : "lb";
      var loU = metric ? lo : (lo / 0.45359237).toFixed(1), hiU = metric ? hi : (hi / 0.45359237).toFixed(1);
      var pct = Math.max(0, Math.min(100, (bmi - 14) / (40 - 14) * 100));
      out.innerHTML = "<table>" +
        "<tr><th>Your BMI</th><td><b>" + bmi.toFixed(1) + "</b> — " + cat + "</td></tr>" +
        "<tr><th>Healthy range for your height</th><td>BMI 18.5–24.9, i.e. about " + loU + "–" + hiU + " " + unit + "</td></tr></table>" +
        "<div class='meter' style='margin-top:10px'><i style='width:" + pct.toFixed(0) + "%'></i></div>" +
        "<p class='note'>Scale: 14 (low) → 40 (high). WHO bands: under 18.5 underweight · 18.5–24.9 healthy · 25–29.9 overweight · 30+ obese.</p>";
    }
    system.addEventListener("change", calc);
    [weight, heightCm, feet, inches].forEach(function (e) { e.addEventListener("input", calc); });
    calc();
  });
  registerTool("countdown-timer", function (box) {
    var target = window.TK.input("datetime-local", "Target date and time", "");
    var label = window.TK.input("text", "Event name (optional)", "My event");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Event name", label)); g.appendChild(window.TK.field("Target date & time", target)); box.appendChild(g);
    var big = window.TK.el("div", "result"); big.hidden = false; big.style.textAlign = "center"; big.style.fontSize = "32px"; big.textContent = "Pick a date and time"; box.appendChild(big);
    var sub = window.TK.el("p", "note", ""); box.appendChild(sub);
    box.appendChild(window.TK.note("The countdown ticks from your device's clock, once a second. It keeps running only while this tab is open — close the tab and it stops. Times are in your local time zone."));
    var timer = null;
    function pad(n) { return String(n).padStart(2, "0"); }
    function tick() {
      if (!target.value) { big.textContent = "Pick a date and time"; sub.textContent = ""; return; }
      var t = new Date(target.value).getTime(), now = Date.now(), diff = t - now;
      var name = label.value || "The event";
      if (diff <= 0) {
        big.textContent = "🎉 " + name + " has arrived!";
        var ago = -diff, d = Math.floor(ago / 86400000), h = Math.floor(ago % 86400000 / 3600000), m = Math.floor(ago % 3600000 / 60000);
        sub.textContent = "It started " + (d ? d + " day(s) " : "") + pad(h) + "h " + pad(m) + "m ago (" + new Date(t).toLocaleString() + ").";
        return;
      }
      var days = Math.floor(diff / 86400000), hours = Math.floor(diff % 86400000 / 3600000),
          mins = Math.floor(diff % 3600000 / 60000), secs = Math.floor(diff % 60000 / 1000);
      big.textContent = days + "d : " + pad(hours) + "h : " + pad(mins) + "m : " + pad(secs) + "s";
      sub.textContent = name + " — " + new Date(t).toLocaleString() + " (" + Math.round(diff / 86400000 * 10) / 10 + " days away).";
    }
    target.addEventListener("change", tick); label.addEventListener("input", tick);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Set to next New Year", "", function () {
      var y = new Date().getFullYear() + 1;
      target.value = y + "-01-01T00:00"; label.value = "New Year " + y; tick();
    }));
    row.appendChild(window.TK.button("Set to 7 days from now", "", function () {
      var d = new Date(Date.now() + 7 * 86400000);
      var p = function (n) { return String(n).padStart(2, "0"); };
      target.value = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes());
      tick();
    }));
    box.appendChild(row);
    tick(); timer = setInterval(tick, 1000);
  });
})();

/* Batch 5 — Utilities: weighted random picker + timezone converter (Intl tz database). */
"use strict";
(function () {
  registerTool("random-picker", function (box) {
    var inp = window.TK.textarea(6, "Pizza\nSushi\nTacos\n\nTip: write item:3 to give an item 3× the weight.");
    box.appendChild(window.TK.field("One option per line (optional weight with item:3)", inp));
    var big = window.TK.el("div", "result"); big.hidden = true; box.appendChild(big);
    var hist = window.TK.el("div", "result"); hist.hidden = true; box.appendChild(hist);
    var history = [];
    function parse() {
      return inp.value.split("\n").map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
        var m = l.match(/^(.*):(\d+)$/);
        return m ? { name: m[1].trim(), w: Math.max(1, parseInt(m[2], 10) || 1) } : { name: l, w: 1 };
      }).filter(function (o) { return o.name; });
    }
    box.appendChild(window.TK.button("🎲 Pick one", "btn-primary", function () {
      var opts = parse();
      if (!opts.length) return window.TK.toast("Add at least one option, one per line.");
      var total = opts.reduce(function (s, o) { return s + o.w; }, 0);
      function drawOne() {
        var r = Math.random() * total, acc = 0;
        for (var i = 0; i < opts.length; i++) { acc += opts[i].w; if (r < acc) return opts[i].name; }
        return opts[opts.length - 1].name;
      }
      big.hidden = false;
      var ticks = 0;
      var iv = setInterval(function () {
        big.innerHTML = "<h2 style='text-align:center'>" + window.TK.escapeHtml(drawOne()) + "</h2>";
        if (++ticks >= 12) {
          clearInterval(iv);
          var winner = drawOne();
          big.innerHTML = "<h2 style='text-align:center'>🎉 " + window.TK.escapeHtml(winner) + "</h2>";
          history.unshift(winner);
          if (history.length > 10) history.pop();
          hist.hidden = false;
          hist.innerHTML = "<b>Recent picks:</b> " + history.map(window.TK.escapeHtml).join(" · ");
        }
      }, 70);
    }));
    box.appendChild(window.TK.note("Picks use the browser's cryptographic random source (crypto.getRandomValues). Weights only change the odds — a weight of 3 means three times as likely, not guaranteed."));
  });
  var TZ_LIST = ["UTC", "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Madrid", "Europe/Rome", "Europe/Athens", "Europe/Moscow", "Africa/Cairo", "Asia/Dubai", "Asia/Beirut", "Asia/Damascus", "Asia/Jerusalem", "Asia/Riyadh", "Asia/Karachi", "Asia/Kolkata", "Asia/Dhaka", "Asia/Bangkok", "Asia/Singapore", "Asia/Shanghai", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Toronto", "America/Mexico_City", "America/Sao_Paulo"];
  function tzOffsetMs(date, tz) {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(date);
    var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? parseInt(p.value, 10) : 0; };
    var h = get("hour"); if (h === 24) h = 0;
    var asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), h, get("minute"), get("second"));
    return asUtc - Math.floor(date.getTime() / 1000) * 1000;
  }
  function zonedToUtc(wall, tz) {
    var d = wall.split("T")[0].split("-").map(Number), t = (wall.split("T")[1] || "00:00").split(":").map(Number);
    var guess = Date.UTC(d[0], d[1] - 1, d[2], t[0] || 0, t[1] || 0);
    var off = tzOffsetMs(new Date(guess), tz);
    var utc = new Date(guess - off);
    var off2 = tzOffsetMs(utc, tz);
    if (off2 !== off) utc = new Date(guess - off2);
    return utc;
  }
  function fmtOffset(ms) {
    var sign = ms < 0 ? "−" : "+";
    var abs = Math.abs(ms), h = Math.floor(abs / 3600000), m = Math.round((abs % 3600000) / 60000);
    return "UTC" + sign + String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }
  registerTool("timezone-converter", function (box) {
    var dt = window.TK.input("datetime-local", null, "");
    box.appendChild(window.TK.field("Date & time", dt));
    function tzSel() {
      var s = document.createElement("select"); s.className = "input";
      TZ_LIST.forEach(function (z) { var o = document.createElement("option"); o.value = z; o.textContent = z.replace("_", " "); s.appendChild(o); });
      return s;
    }
    var from = tzSel(), to = tzSel();
    from.value = "Asia/Damascus"; to.value = "UTC";
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("From time zone", from)); g.appendChild(window.TK.field("To time zone", to)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function convert() {
      if (!dt.value) { out.hidden = true; return; }
      try {
        var utc = zonedToUtc(dt.value, from.value);
        var fmt = function (tz) { return new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(utc); };
        var offFrom = tzOffsetMs(utc, from.value), offTo = tzOffsetMs(utc, to.value);
        out.innerHTML = "<table>" +
          "<tr><th>In " + window.TK.escapeHtml(from.value) + "</th><td>" + fmt(from.value) + " (" + fmtOffset(offFrom) + ")</td></tr>" +
          "<tr><th>In " + window.TK.escapeHtml(to.value) + "</th><td><b>" + fmt(to.value) + " (" + fmtOffset(offTo) + ")</b></td></tr>" +
          "<tr><th>UTC</th><td>" + fmt("UTC") + "</td></tr>" +
          "<tr><th>Difference</th><td>" + ((offTo - offFrom) / 3600000) + " hour(s)</td></tr></table>";
        out.hidden = false;
      } catch (e) { out.innerHTML = "<p class='note'>Conversion failed: " + window.TK.escapeHtml(e.message) + "</p>"; out.hidden = false; }
    }
    [dt, from, to].forEach(function (e) { e.addEventListener("input", convert); e.addEventListener("change", convert); });
    box.appendChild(window.TK.button("Convert", "btn-primary", convert));
    box.appendChild(window.TK.note("Conversion uses your browser's built-in time-zone database (Intl), so daylight-saving changes are handled by the browser, not by this tool. The list covers the most common zones; if yours is missing, pick the nearest equivalent offset."));
    convert();
  });
})();

/* Batch 6 — Utilities: habit/streak counter (localStorage, per-browser) + running pace calculator. */
"use strict";
(function () {
  function b6TodayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function b6Streak(days) {
    if (!days.length) return 0;
    var set = {}, i;
    days.forEach(function (d) { set[d] = 1; });
    var cur = new Date(), streak = 0;
    var key = b6TodayKey();
    if (!set[key]) { cur.setDate(cur.getDate() - 1); key = cur.getFullYear() + "-" + String(cur.getMonth() + 1).padStart(2, "0") + "-" + String(cur.getDate()).padStart(2, "0"); }
    while (set[key]) {
      streak++;
      cur.setDate(cur.getDate() - 1);
      key = cur.getFullYear() + "-" + String(cur.getMonth() + 1).padStart(2, "0") + "-" + String(cur.getDate()).padStart(2, "0");
    }
    return streak;
  }
  registerTool("habit-streak", function (box) {
    var KEY = "tk_habits_v1", habits = [];
    try { habits = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { habits = []; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(habits)); } catch (e) {} }
    var nameIn = window.TK.input("text", "New habit, e.g. Read 20 minutes", "");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Habit name", nameIn)); box.appendChild(g);
    var list = window.TK.el("div", "result"); list.hidden = false; box.appendChild(list);
    box.appendChild(window.TK.note("Honest label — habits are stored ONLY in this browser (localStorage). Clearing browser data, switching browsers or devices loses them. There is no account and no sync, by design."));
    function render() {
      var today = b6TodayKey();
      if (!habits.length) { list.innerHTML = "<p class='note'>No habits yet — add one above, then mark it done each day to build a streak.</p>"; return; }
      list.innerHTML = habits.map(function (h, i) {
        var doneToday = h.days.indexOf(today) !== -1, streak = b6Streak(h.days);
        return "<div style='display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)'>" +
          "<span><b>" + window.TK.escapeHtml(h.name) + "</b><br><span class='note'>🔥 " + streak + "-day streak · " + h.days.length + " check-in(s) · last: " + (h.days[h.days.length - 1] || "never") + "</span></span>" +
          "<span><button class='btn " + (doneToday ? "" : "btn-primary") + "' data-done='" + i + "' " + (doneToday ? "disabled" : "") + ">" + (doneToday ? "✓ Done today" : "Mark done today") + "</button> " +
          "<button class='btn' data-del='" + i + "'>Delete</button></span></div>";
      }).join("");
      list.querySelectorAll("[data-done]").forEach(function (b) { b.addEventListener("click", function () { var h = habits[+b.getAttribute("data-done")]; if (h.days.indexOf(today) === -1) { h.days.push(today); h.days.sort(); save(); render(); } }); });
      list.querySelectorAll("[data-del]").forEach(function (b) { b.addEventListener("click", function () { habits.splice(+b.getAttribute("data-del"), 1); save(); render(); }); });
    }
    box.appendChild(window.TK.button("Add habit", "btn-primary", function () {
      var n = nameIn.value.trim(); if (!n) return window.TK.toast(window.t("needText"));
      habits.push({ name: n, days: [] }); save(); nameIn.value = ""; render();
    }));
    render();
  });
  function b6ParseTime(s) {
    s = (s || "").trim();
    if (!s) return NaN;
    if (s.indexOf(":") !== -1) {
      var p = s.split(":").map(function (x) { return parseFloat(x); });
      if (p.some(isNaN)) return NaN;
      if (p.length === 2) return p[0] * 60 + p[1];
      if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
      return NaN;
    }
    return parseFloat(s) * 60;
  }
  function b6FmtTime(sec) {
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  function b6FmtPace(secPerKm) {
    var m = Math.floor(secPerKm / 60), s = Math.round(secPerKm % 60);
    if (s === 60) { m++; s = 0; }
    return m + ":" + String(s).padStart(2, "0");
  }
  registerTool("pace-calculator", function (box) {
    var dist = window.TK.input("number", "Distance in km", "10"); dist.min = 0; dist.step = 0.1;
    var time = window.TK.input("text", "Time, e.g. 50:00 or 1:05:30", "50:00");
    var paceIn = window.TK.input("text", "Pace per km, e.g. 5:00", "5:00");
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Distance (km)", dist)); g.appendChild(window.TK.field("Time (mm:ss or hh:mm:ss)", time)); g.appendChild(window.TK.field("Pace (min:sec per km)", paceIn)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Pace is shown per kilometre and per mile (1 mile = 1.60934 km). Times can be typed as minutes (50), mm:ss (50:00) or hh:mm:ss (1:05:30)."));
    box.appendChild(window.TK.button("Calculate", "btn-primary", function () {
      var d = parseFloat(dist.value), t = b6ParseTime(time.value), pace = b6ParseTime(paceIn.value);
      if (!(d > 0)) { out.innerHTML = "<p class='note'>Enter a distance greater than 0 km.</p>"; out.hidden = false; return; }
      var rows = "";
      if (!isNaN(t) && t > 0) {
        var perKm = t / d, perMile = perKm * 1.60934;
        rows += "<tr><th>Your pace</th><td><b>" + b6FmtPace(perKm) + " / km</b> · " + b6FmtPace(perMile) + " / mile</td></tr>" +
          "<tr><th>Speed</th><td>" + (d / (t / 3600)).toFixed(2) + " km/h · " + (d / 1.60934 / (t / 3600)).toFixed(2) + " mph</td></tr>";
      }
      if (!isNaN(pace) && pace > 0) {
        var finish = pace * d;
        rows += "<tr><th>Finish time at " + window.TK.escapeHtml(paceIn.value) + " / km</th><td><b>" + b6FmtTime(finish) + "</b> for " + d + " km</td></tr>";
        [5, 10, 21.0975, 42.195].forEach(function (dd) {
          rows += "<tr><th>At that pace — " + dd + " km</th><td>" + b6FmtTime(pace * dd) + "</td></tr>";
        });
      }
      if (!rows) { out.innerHTML = "<p class='note'>Enter a time to get your pace, or a pace to get finish times.</p>"; out.hidden = false; return; }
      out.innerHTML = "<table>" + rows + "</table>";
      out.hidden = false;
    }));
  });
})();

/* Batch 7 — Utilities: dice roller + savings goal planner. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): one die roll using a supplied 0..1 random source. */
  function b7RollDie(sides, rnd) { return 1 + Math.floor(rnd() * sides); }
  registerTool("dice-roller", function (box) {
    var sides = document.createElement("select"); sides.className = "input";
    [4, 6, 8, 10, 12, 20, 100].forEach(function (s) { var o = document.createElement("option"); o.value = s; o.textContent = "d" + s; if (s === 6) o.selected = true; sides.appendChild(o); });
    var count = window.TK.input("number", "How many dice", 1); count.min = 1; count.max = 10;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Die", sides)); g.appendChild(window.TK.field("Count (1–10)", count)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    var history = [];
    box.appendChild(window.TK.note("Rolls use your browser's cryptographic random numbers (crypto.getRandomValues) — not Math.random. History lives only on this page."));
    box.appendChild(window.TK.button("🎲 Roll", "btn-primary", function () {
      var n = Math.max(1, Math.min(10, parseInt(count.value, 10) || 1)), s = parseInt(sides.value, 10), rolls = [];
      var buf = new Uint32Array(n);
      crypto.getRandomValues(buf);
      for (var i = 0; i < n; i++) rolls.push(1 + (buf[i] % s));
      var total = rolls.reduce(function (a, b) { return a + b; }, 0);
      history.unshift({ label: n + "×d" + s, rolls: rolls, total: total });
      history = history.slice(0, 20);
      out.innerHTML = "<p style='font-size:28px'><b>" + total + "</b></p><p>Rolls: " + rolls.join(", ") + " (" + n + "×d" + s + ")</p>" +
        (history.length > 1 ? "<p class='note'>History: " + history.map(function (h) { return h.label + " → " + h.total + " (" + h.rolls.join("+") + ")"; }).join(" · ") + "</p>" : "");
      out.hidden = false;
    }));
  });
  /* Pure helper (also unit-tested): whole months needed to reach a target. */
  function b7SavingsMonths(target, monthly) {
    if (monthly <= 0 || target <= 0) return null;
    return Math.ceil(target / monthly);
  }
  registerTool("savings-goal-planner", function (box) {
    var target = window.TK.input("number", "Target amount", 1000); target.min = 0;
    var monthly = window.TK.input("number", "Saving per month", 100); monthly.min = 0;
    var start = window.TK.input("date", null, new Date().toISOString().slice(0, 10));
    var wantBy = window.TK.input("date", null, "");
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Target amount", target)); g.appendChild(window.TK.field("Saving per month", monthly)); box.appendChild(g);
    var g2 = window.TK.el("div", "row3");
    g2.appendChild(window.TK.field("Start date", start)); g2.appendChild(window.TK.field("Want it by (optional)", wantBy)); box.appendChild(g2);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Simple maths, no interest and no fees: months = target ÷ monthly saving, rounded up. If you set a target date, the tool tells you the monthly amount you would actually need."));
    box.appendChild(window.TK.button("Plan my goal", "btn-primary", function () {
      var t = parseFloat(target.value), m = parseFloat(monthly.value);
      if (!(t > 0)) return window.TK.toast("Enter a target amount above 0.");
      if (!(m > 0)) { out.innerHTML = "<p class='note'>Enter a monthly saving above 0 to get a date.</p>"; out.hidden = false; return; }
      var months = b7SavingsMonths(t, m);
      var reach = new Date(start.value || new Date());
      reach.setMonth(reach.getMonth() + months);
      var html = "<p><b>" + months + " month(s)</b> of saving " + m + " per month reaches " + t + ".</p><p>Projected reach date: <b>" + reach.toISOString().slice(0, 10) + "</b>.</p>";
      if (wantBy.value) {
        var by = new Date(wantBy.value), from = new Date(start.value || new Date());
        var avail = (by.getFullYear() - from.getFullYear()) * 12 + (by.getMonth() - from.getMonth());
        if (avail <= 0) html += "<p class='note'>That target date is before (or in) the start month — pick a later date.</p>";
        else {
          var needed = Math.ceil(t / avail);
          html += needed <= m
            ? "<p>On track: you need " + needed + " per month to hit " + wantBy.value + ", and you plan " + m + ". ✓</p>"
            : "<p><b>Not on track:</b> you would need " + needed + " per month to hit " + wantBy.value + " — " + (needed - m) + " more than planned.</p>";
        }
      }
      out.innerHTML = html; out.hidden = false;
    }));
  });
})();

/* Batch 8 — Utilities: coin flip + random name generator. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): flip a coin with an injected random source. */
  function b8Flip(rnd) { return rnd() < 0.5 ? "Heads" : "Tails"; }
  /* Pure helper (also unit-tested): pick one item with an injected random source. */
  function b8Pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; }
  function cryptoRnd() { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
  registerTool("coin-flip", function (box) {
    var heads = 0, tails = 0, history = [];
    var big = window.TK.el("p", "note", "Press Flip to toss the coin.");
    big.style.fontSize = "28px"; big.style.fontWeight = "700";
    box.appendChild(big);
    var counts = window.TK.el("p", "note", "Heads: 0 · Tails: 0 · Flips: 0"); box.appendChild(counts);
    var hist = window.TK.el("p", "note", ""); box.appendChild(hist);
    box.appendChild(window.TK.note("A real coin is 50/50; this one is too — it uses crypto.getRandomValues(), not Math.random(). Streaks happen: 5 heads in a row is still a fair coin."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("🪙 Flip the coin", "btn-primary", function () {
      var r = b8Flip(cryptoRnd);
      if (r === "Heads") heads++; else tails++;
      history.unshift(r); history = history.slice(0, 20);
      big.textContent = (r === "Heads" ? "◐ Heads" : "◑ Tails") + "!";
      counts.textContent = "Heads: " + heads + " · Tails: " + tails + " · Flips: " + (heads + tails);
      hist.textContent = "Recent: " + history.join(" · ");
    }));
    row.appendChild(window.TK.button("Reset", "", function () {
      heads = 0; tails = 0; history = [];
      big.textContent = "Press Flip to toss the coin.";
      counts.textContent = "Heads: 0 · Tails: 0 · Flips: 0"; hist.textContent = "";
    }));
    box.appendChild(row);
  });
  var B8_FIRST = ["Ada", "Alan", "Grace", "Linus", "Marie", "Nikola", "Katherine", "Tim", "Radia", "Edsger", "Barbara", "Donald", "Sophie", "Charles", "Dorothy", "John", "Margaret", "Claude", "Hedy", "Vint", "Joan", "Ken", "Frances", "Dennis", "Lynn", "Guido", "Yukihiro", "Bjarne", "Anders", "Rasmus"];
  var B8_LAST = ["Lovelace", "Turing", "Hopper", "Torvalds", "Curie", "Tesla", "Johnson", "Berners-Lee", "Perlman", "Dijkstra", "Liskov", "Knuth", "Wilson", "Babbage", "Vaughan", "von Neumann", "Hamilton", "Shannon", "Lamarr", "Cerf", "Clarke", "Thompson", "Allen", "Ritchie", "Conway", "van Rossum", "Matsumoto", "Stroustrup", "Hejlsberg", "Lerdorf"];
  registerTool("random-name-generator", function (box) {
    var count = window.TK.input("number", "How many", 5); count.min = 1; count.max = 20;
    box.appendChild(window.TK.field("How many names", count));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Names come from a local list of computing pioneers — good for placeholders, test data and mockups. They are real historical names, not invented people: do not present them as real users."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Generate", "btn-primary", function () {
      var n = Math.max(1, Math.min(20, parseInt(count.value, 10) || 5));
      var names = [];
      for (var i = 0; i < n; i++) names.push(b8Pick(B8_FIRST, cryptoRnd) + " " + b8Pick(B8_LAST, cryptoRnd));
      out.innerHTML = "<ol>" + names.map(function (nm) { return "<li>" + window.TK.escapeHtml(nm) + "</li>"; }).join("") + "</ol>";
      out.hidden = false;
      row._names = names;
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () {
      if (row._names) window.TK.copyText(row._names.join("\n"));
      else window.TK.toast("Generate names first.");
    }));
    box.appendChild(row);
  });
})();

/* Batch 9 — Utilities: percentage calculator + work hours calculator (fully client-side). */
"use strict";
(function () {
  function b9Num(v) { var n = parseFloat(v); return isNaN(n) ? null : n; }
  function b9Fmt(n) { return Math.round(n * 100) / 100; }
  registerTool("percentage-calculator", function (box) {
    function calcRow(label, inputs, fn) {
      var wrap = window.TK.el("div", "result"); wrap.hidden = false;
      wrap.appendChild(window.TK.el("b", "", label));
      var g = window.TK.el("div", "row2");
      inputs.forEach(function (cfg) {
        var inp = window.TK.input("number", cfg.ph, cfg.val || ""); inp.step = "any";
        g.appendChild(window.TK.field(cfg.label, inp)); cfg.el = inp;
      });
      wrap.appendChild(g);
      var res = window.TK.el("p", "note", "—"); wrap.appendChild(res);
      function run() {
        var vals = inputs.map(function (c) { return b9Num(c.el.value); });
        res.textContent = fn(vals);
      }
      inputs.forEach(function (c) { c.el.addEventListener("input", run); });
      box.appendChild(wrap);
      return run;
    }
    var r1 = calcRow("What is X% of Y?", [
      { label: "X (%)", ph: "e.g. 15" }, { label: "Y", ph: "e.g. 200" }
    ], function (v) {
      if (v[0] == null || v[1] == null) return "Enter both numbers.";
      return v[0] + "% of " + v[1] + " = " + b9Fmt(v[0] / 100 * v[1]);
    });
    var r2 = calcRow("Y is what % of X?", [
      { label: "Y (part)", ph: "e.g. 30" }, { label: "X (whole)", ph: "e.g. 200" }
    ], function (v) {
      if (v[0] == null || v[1] == null) return "Enter both numbers.";
      if (v[1] === 0) return "The whole cannot be zero.";
      return v[0] + " is " + b9Fmt(v[0] / v[1] * 100) + "% of " + v[1] + ".";
    });
    var r3 = calcRow("Percentage change (from → to)", [
      { label: "From", ph: "e.g. 80" }, { label: "To", ph: "e.g. 100" }
    ], function (v) {
      if (v[0] == null || v[1] == null) return "Enter both numbers.";
      if (v[0] === 0) return "Cannot compute a percentage change from zero.";
      var p = (v[1] - v[0]) / Math.abs(v[0]) * 100;
      return "Change: " + (p >= 0 ? "+" : "") + b9Fmt(p) + "% (" + (p >= 0 ? "increase" : "decrease") + " of " + b9Fmt(Math.abs(v[1] - v[0])) + ").";
    });
    box.appendChild(window.TK.note("Plain arithmetic — no rounding tricks: results are shown to two decimals. A percentage change from zero has no meaningful answer, so the tool says so instead of inventing one."));
    [r1, r2, r3].forEach(function (r) { r(); });
  });
  registerTool("work-hours-calculator", function (box) {
    var start = window.TK.input("time", null, "09:00");
    var end = window.TK.input("time", null, "17:00");
    var brk = window.TK.input("number", "Break (minutes)", "60"); brk.min = 0;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Start", start));
    g.appendChild(window.TK.field("End", end));
    g.appendChild(window.TK.field("Break (minutes)", brk));
    box.appendChild(g);
    var days = window.TK.input("number", "Same schedule, days per week", "5"); days.min = 1; days.max = 7;
    var target = window.TK.input("number", "Target hours per week", "40"); target.min = 0; target.step = "any";
    var g2 = window.TK.el("div", "row2");
    g2.appendChild(window.TK.field("Days per week", days));
    g2.appendChild(window.TK.field("Target hours / week", target));
    box.appendChild(g2);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("An end time earlier than the start is read as crossing midnight (night shift). This is simple time maths — it knows nothing about holidays, overtime law or paid vs unpaid breaks."));
    function toMin(t) { var p = String(t || "").split(":"); if (p.length < 2) return null; var h = parseInt(p[0], 10), m = parseInt(p[1], 10); return isNaN(h) || isNaN(m) ? null : h * 60 + m; }
    function fmtH(mins) { var h = Math.floor(mins / 60), m = Math.round(mins % 60); return h + " h " + (m < 10 ? "0" : "") + m + " min"; }
    function calc() {
      var s = toMin(start.value), e = toMin(end.value), b = b9Num(brk.value);
      var d = parseInt(days.value, 10), t = b9Num(target.value);
      if (s == null || e == null) { out.hidden = true; return; }
      if (e <= s) e += 24 * 60;
      var dayMin = Math.max(0, (e - s) - (b || 0));
      var weekMin = dayMin * (isNaN(d) ? 0 : d);
      var diff = weekMin - (t == null ? 0 : t * 60);
      out.innerHTML = "<table>" +
        "<tr><th>Shift length</th><td>" + fmtH(e - s) + "</td></tr>" +
        "<tr><th>Break</th><td>" + fmtH(b || 0) + "</td></tr>" +
        "<tr><th>Worked per day</th><td><b>" + fmtH(dayMin) + "</b></td></tr>" +
        "<tr><th>Worked per week (" + (isNaN(d) ? "?" : d) + " day(s))</th><td><b>" + fmtH(weekMin) + "</b></td></tr>" +
        "<tr><th>vs target</th><td>" + (t == null ? "—" : (diff === 0 ? "Exactly on target." : (diff > 0 ? "+" + fmtH(diff) + " over target." : fmtH(-diff) + " under target."))) + "</td></tr></table>";
      out.hidden = false;
    }
    [start, end, brk, days, target].forEach(function (e) { e.addEventListener("input", calc); });
    calc();
  });
})();
