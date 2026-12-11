/* Media tools — audio recorder (MediaRecorder) + metronome (Web Audio). */
"use strict";
(function () {
  registerTool("audio-recorder", function (box) {
    var status = window.TK.el("p", "note", "Microphone not started. Your browser will ask for permission.");
    var audio = document.createElement("audio"); audio.controls = true; audio.hidden = true;
    var rec = null, chunks = [], timer = null, secs = 0, timeEl = window.TK.el("b", "", "00:00");
    var startBtn = window.TK.button("● Start recording", "btn-primary", async function () {
      try {
        var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunks = []; rec = new MediaRecorder(stream);
        rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
        rec.onstop = function () {
          stream.getTracks().forEach(function (tr) { tr.stop(); });
          var blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
          audio.src = URL.createObjectURL(blob); audio.hidden = false;
          dl.onclick = function () { window.TK.downloadBlob(blob, "recording.webm"); };
          dl.disabled = false; status.textContent = "Recorded " + window.TK.fmtBytes(blob.size) + " — listen below, then download.";
        };
        rec.start(); status.textContent = "Recording…"; startBtn.disabled = true; stopBtn.disabled = false;
        secs = 0; timer = setInterval(function () { secs++; timeEl.textContent = String(Math.floor(secs / 60)).padStart(2, "0") + ":" + String(secs % 60).padStart(2, "0"); }, 1000);
      } catch (e) { status.textContent = "Microphone unavailable: " + e.message; }
    });
    var stopBtn = window.TK.button("■ Stop", "", function () { if (rec && rec.state !== "inactive") rec.stop(); clearInterval(timer); startBtn.disabled = false; stopBtn.disabled = true; });
    stopBtn.disabled = true;
    var dl = window.TK.button(window.t("download") + " WebM", ""); dl.disabled = true;
    var row = window.TK.el("div", "actions"); row.appendChild(startBtn); row.appendChild(stopBtn); row.appendChild(dl);
    box.appendChild(row); box.appendChild(timeEl); box.appendChild(status); box.appendChild(audio);
    box.appendChild(window.TK.note("Recording stays on your device. Format depends on the browser (usually WebM/Opus)."));
  });
  registerTool("metronome", function (box) {
    var bpm = window.TK.input("range", null, 100); bpm.min = 40; bpm.max = 220;
    var beats = window.TK.input("number", "Beats per bar", "4"); beats.min = 2; beats.max = 8;
    box.appendChild(window.TK.field("Tempo (BPM)", bpm));
    var bpmLabel = window.TK.el("b", "", "100 BPM"); box.appendChild(bpmLabel);
    box.appendChild(window.TK.field("Beats per bar", beats));
    var dot = window.TK.el("div", "result"); dot.hidden = false; dot.style.textAlign = "center"; dot.style.fontSize = "28px"; dot.textContent = "♪"; box.appendChild(dot);
    var ctx = null, timer = null, beat = 0;
    function click(high) {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = high ? 1200 : 800; g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.09);
    }
    var startBtn = window.TK.button("▶ Start", "btn-primary", function () {
      if (timer) return; if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
      beat = 0; var step = function () { var n = +beats.value || 4; click(beat % n === 0); dot.textContent = "●".repeat((beat % n) + 1); beat++; };
      step(); timer = setInterval(step, 60000 / (+bpm.value || 100)); startBtn.disabled = true; stopBtn.disabled = false;
    });
    var stopBtn = window.TK.button("■ Stop", ""); stopBtn.disabled = true;
    stopBtn.addEventListener("click", function () { clearInterval(timer); timer = null; startBtn.disabled = false; stopBtn.disabled = true; dot.textContent = "♪"; });
    bpm.addEventListener("input", function () { bpmLabel.textContent = bpm.value + " BPM"; if (timer) { clearInterval(timer); timer = setInterval(function () { var n = +beats.value || 4; click(beat % n === 0); beat++; }, 60000 / (+bpm.value || 100)); } });
    var row = window.TK.el("div", "actions"); row.appendChild(startBtn); row.appendChild(stopBtn); box.appendChild(row);
  });
})();

/* Batch 2 — Media: audio trimmer (Web Audio → WAV) + video thumbnail extractor. */
"use strict";
(function () {
  function encodeWAV(buffer, startSec, endSec) {
    var sr = buffer.sampleRate, ch = buffer.numberOfChannels;
    var start = Math.floor(startSec * sr), end = Math.min(buffer.length, Math.floor(endSec * sr));
    var len = Math.max(0, end - start);
    var out = new DataView(new ArrayBuffer(44 + len * ch * 2));
    function wstr(o, s) { for (var i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); }
    wstr(0, "RIFF"); out.setUint32(4, 36 + len * ch * 2, true); wstr(8, "WAVE"); wstr(12, "fmt ");
    out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
    out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true);
    wstr(36, "data"); out.setUint32(40, len * ch * 2, true);
    var off = 44;
    for (var i = 0; i < len; i++) for (var c = 0; c < ch; c++) {
      var v = Math.max(-1, Math.min(1, buffer.getChannelData(c)[start + i]));
      out.setInt16(off, v < 0 ? v * 32768 : v * 32767, true); off += 2;
    }
    return new Blob([out.buffer], { type: "audio/wav" });
  }
  registerTool("audio-trimmer", function (box) {
    var buf = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("audio/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var wave = document.createElement("canvas"); wave.className = "preview"; wave.style.width = "100%"; wave.height = 90; box.appendChild(wave);
    var startIn = window.TK.input("number", "Start (seconds)", "0"); startIn.min = 0; startIn.step = 0.1;
    var endIn = window.TK.input("number", "End (seconds)", "10"); endIn.min = 0; endIn.step = 0.1;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Start (s)", startIn)); g.appendChild(window.TK.field("End (s)", endIn)); box.appendChild(g);
    var audio = document.createElement("audio"); audio.controls = true; audio.hidden = true; box.appendChild(audio);
    function drawWave() {
      var ctx = wave.getContext("2d"); wave.width = wave.clientWidth || 600;
      ctx.fillStyle = "#f7f7f2"; ctx.fillRect(0, 0, wave.width, wave.height);
      if (!buf) { ctx.fillStyle = "#888"; ctx.font = "14px sans-serif"; ctx.fillText("Choose an audio file to see its waveform.", 12, 48); return; }
      var data = buf.getChannelData(0), step = Math.floor(data.length / wave.width) || 1;
      var s0 = (parseFloat(startIn.value) || 0) / buf.duration * wave.width, s1 = (parseFloat(endIn.value) || buf.duration) / buf.duration * wave.width;
      ctx.fillStyle = "rgba(79,70,229,.18)"; ctx.fillRect(s0, 0, Math.max(0, s1 - s0), wave.height);
      ctx.fillStyle = "#4f46e5";
      for (var x = 0; x < wave.width; x++) {
        var peak = 0; for (var i = x * step; i < (x + 1) * step && i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
        var h = Math.max(1, peak * wave.height * 0.9); ctx.fillRect(x, (wave.height - h) / 2, 1, h);
      }
    }
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Decoding " + file.name + " …";
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        buf = await ctx.decodeAudioData(await window.TK.readFileAsArrayBuffer(file));
        info.textContent = file.name + " — " + buf.duration.toFixed(1) + " s · " + buf.sampleRate + " Hz · " + buf.numberOfChannels + " channel(s)";
        endIn.value = Math.min(30, buf.duration).toFixed(1);
        drawWave();
      } catch (e) { info.textContent = "Could not decode this audio file: " + e.message + " (try MP3, WAV or OGG)."; }
    });
    [startIn, endIn].forEach(function (e) { e.addEventListener("input", drawWave); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("▶ Play selection", "", function () {
      if (!buf) return window.TK.toast(window.t("needFile"));
      var s = Math.max(0, parseFloat(startIn.value) || 0), e = Math.min(buf.duration, parseFloat(endIn.value) || buf.duration);
      if (e <= s) return window.TK.toast("End must be after start.");
      var blob = encodeWAV(buf, s, e); audio.src = URL.createObjectURL(blob); audio.hidden = false; audio.play();
    }));
    row.appendChild(window.TK.button(window.t("download") + " trimmed .wav", "btn-primary", function () {
      if (!buf) return window.TK.toast(window.t("needFile"));
      var s = Math.max(0, parseFloat(startIn.value) || 0), e = Math.min(buf.duration, parseFloat(endIn.value) || buf.duration);
      if (e <= s) return window.TK.toast("End must be after start.");
      window.TK.downloadBlob(encodeWAV(buf, s, e), "trimmed.wav");
    }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Export is uncompressed WAV (16-bit PCM) — quality is preserved, but the file is larger than MP3. Trimming is sample-accurate; the highlighted region on the waveform is your selection."));
    drawWave();
  });
  registerTool("video-thumbnail", function (box) {
    var vid = document.createElement("video"); vid.controls = true; vid.style.maxWidth = "100%"; vid.preload = "metadata"; vid.muted = true;
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("video/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    box.appendChild(vid);
    var timeIn = window.TK.input("number", "Frame time (seconds)", "1"); timeIn.min = 0; timeIn.step = 0.1;
    box.appendChild(window.TK.field("Capture frame at (s)", timeIn));
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function meta() {
      if (!vid.videoWidth) return;
      info.textContent = (file ? file.name + " — " : "") + "duration " + vid.duration.toFixed(1) + " s · " + vid.videoWidth + "×" + vid.videoHeight +
        " · " + (file ? file.type || "unknown codec" : "");
    }
    inp.addEventListener("change", function () {
      file = inp.files[0]; if (!file) return;
      vid.src = URL.createObjectURL(file);
      vid.onloadedmetadata = function () { meta(); timeIn.value = Math.min(1, vid.duration / 2).toFixed(1); };
    });
    vid.addEventListener("seeked", function () {
      cv.width = vid.videoWidth; cv.height = vid.videoHeight;
      cv.getContext("2d").drawImage(vid, 0, 0);
    });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Capture this frame", "btn-primary", function () {
      if (!vid.videoWidth) return window.TK.toast(window.t("needFile"));
      vid.currentTime = Math.max(0, Math.min(vid.duration - 0.01, parseFloat(timeIn.value) || 0));
    }));
    row.appendChild(window.TK.button("Capture 3 (start / middle / end)", "", async function () {
      if (!vid.videoWidth) return window.TK.toast(window.t("needFile"));
      var times = [0.1, vid.duration / 2, vid.duration - 0.2];
      for (var i = 0; i < times.length; i++) {
        await new Promise(function (res) { vid.onseeked = res; vid.currentTime = Math.max(0, times[i]); });
        cv.width = vid.videoWidth; cv.height = vid.videoHeight; cv.getContext("2d").drawImage(vid, 0, 0);
        var blob = await window.TK.canvasToBlob(cv, "image/png");
        window.TK.downloadBlob(blob, "thumbnail-" + (i + 1) + ".png");
      }
      window.TK.toast("3 thumbnails downloaded.");
    }));
    row.appendChild(window.TK.button(window.t("download") + " PNG", "", async function () {
      if (!cv.width) return window.TK.toast("Capture a frame first.");
      var blob = await window.TK.canvasToBlob(cv, "image/png");
      window.TK.downloadBlob(blob, "thumbnail.png");
    }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Codec shown is the file's MIME type as reported by the browser; the exact codec string is not exposed by browsers. Seeking is frame-accurate only to the nearest keyframe the browser can decode."));
  });
})();

/* Batch 3 — Media: audio speed changer (playback only) + video contact sheet. */
"use strict";
(function () {
  registerTool("audio-speed", function (box) {
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("audio/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var audio = document.createElement("audio"); audio.controls = true; audio.style.width = "100%"; audio.hidden = true; box.appendChild(audio);
    var rate = window.TK.input("range", null, 100); rate.min = 50; rate.max = 200; rate.step = 5;
    box.appendChild(window.TK.field("Playback speed", rate));
    var rateLabel = window.TK.el("b", "", "1.00× — normal speed"); box.appendChild(rateLabel);
    var pitch = window.TK.input("checkbox"); pitch.checked = true;
    box.appendChild(window.TK.field("Preserve pitch (keep the voice sounding natural)", pitch));
    var loop = window.TK.input("checkbox");
    box.appendChild(window.TK.field("Loop playback", loop));
    function apply() {
      var r = (parseInt(rate.value, 10) || 100) / 100;
      rateLabel.textContent = r.toFixed(2) + "×" + (r < 1 ? " — slower" : r > 1 ? " — faster" : " — normal speed");
      audio.playbackRate = r; audio.preservesPitch = pitch.checked; audio.loop = loop.checked;
    }
    [rate, pitch, loop].forEach(function (e) { e.addEventListener("input", apply); e.addEventListener("change", apply); });
    inp.addEventListener("change", function () {
      file = inp.files[0]; if (!file) return;
      audio.src = URL.createObjectURL(file); audio.hidden = false;
      audio.onloadedmetadata = function () { info.textContent = file.name + " — " + audio.duration.toFixed(1) + " s · " + (file.type || "audio"); };
      apply(); audio.play().catch(function () {});
    });
    box.appendChild(window.TK.note("Playback only — this tool changes how the file sounds while it plays. It does NOT export a faster/slower file: browsers do not re-encode audio, and a proper export would need an offline render. Use the Audio Trimmer tool if you need a downloadable file."));
  });
  registerTool("video-contact-sheet", function (box) {
    var vid = document.createElement("video"); vid.controls = true; vid.style.maxWidth = "100%"; vid.preload = "metadata"; vid.muted = true;
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("video/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    box.appendChild(vid);
    var frames = document.createElement("select"); frames.className = "input";
    [["4", "4 frames (2 × 2)"], ["6", "6 frames (3 × 2)"], ["9", "9 frames (3 × 3)"], ["12", "12 frames (4 × 3)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; frames.appendChild(o); });
    frames.value = "6";
    var thumbW = window.TK.input("number", "Each frame width (px)", "320"); thumbW.min = 120; thumbW.max = 640;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Frames", frames)); g.appendChild(window.TK.field("Frame width (px)", thumbW)); box.appendChild(g);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function meta() {
      if (!vid.videoWidth) return;
      info.textContent = (file ? file.name + " — " : "") + "duration " + vid.duration.toFixed(1) + " s · " + vid.videoWidth + "×" + vid.videoHeight + " · " + (file ? file.type || "unknown type" : "");
    }
    inp.addEventListener("change", function () {
      file = inp.files[0]; if (!file) return;
      vid.src = URL.createObjectURL(file);
      vid.onloadedmetadata = meta;
    });
    function waitSeek(t) {
      return new Promise(function (res) {
        vid.onseeked = function () { res(); };
        vid.currentTime = t;
        setTimeout(res, 2000);
      });
    }
    box.appendChild(window.TK.button("Build contact sheet", "btn-primary", async function () {
      if (!vid.videoWidth) return window.TK.toast(window.t("needFile"));
      var n = parseInt(frames.value, 10) || 6;
      var cols = n === 4 ? 2 : n === 12 ? 4 : 3, rows = Math.ceil(n / cols);
      var tw = Math.max(120, Math.min(640, parseInt(thumbW.value, 10) || 320));
      var th = Math.round(tw * vid.videoHeight / vid.videoWidth);
      cv.width = cols * tw; cv.height = rows * (th + 22);
      var ctx = cv.getContext("2d"); ctx.fillStyle = "#111"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = "#fff"; ctx.font = "13px sans-serif";
      for (var i = 0; i < n; i++) {
        var t = vid.duration * (i + 0.5) / n;
        await waitSeek(Math.min(t, Math.max(0, vid.duration - 0.05)));
        var x = (i % cols) * tw, y = Math.floor(i / cols) * (th + 22);
        ctx.drawImage(vid, x, y, tw, th);
        ctx.fillText("0:0" + Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0") + "  (" + t.toFixed(1) + "s)", x + 6, y + th + 15);
      }
      window.TK.toast("Contact sheet ready — download it below.");
    }));
    box.appendChild(window.TK.button(window.t("download") + " PNG", "", async function () {
      if (!cv.width) return window.TK.toast("Build the contact sheet first.");
      window.TK.downloadBlob(await window.TK.canvasToBlob(cv, "image/png"), "contact-sheet.png");
    }));
    box.appendChild(window.TK.note("Frames are captured evenly across the video (middle of each segment) with a timestamp label. Seeking lands on the nearest frame the browser can decode, so timestamps are approximate to a few frames."));
  });
})();

/* Batch 4 — Media: silence detector (Web Audio, approximate) + video batch duration/size estimator. */
"use strict";
(function () {
  registerTool("silence-detector", function (box) {
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("audio/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var threshold = window.TK.input("range", null, -40); threshold.min = -60; threshold.max = -10; threshold.step = 1;
    var minSilence = window.TK.input("number", "Minimum silence length (seconds)", "0.5"); minSilence.min = 0.1; minSilence.max = 5; minSilence.step = 0.1;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Silence threshold (dB) — quieter than this counts as silence", threshold));
    g.appendChild(window.TK.field("Minimum silence (s)", minSilence)); box.appendChild(g);
    var thLabel = window.TK.el("b", "", "Threshold: −40 dB"); box.appendChild(thLabel);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Honest label — this is APPROXIMATE. Silence is judged by loudness only: the audio is split into 100 ms windows, each window's RMS level is measured, and windows quieter than the threshold count as silent. Quiet speech, room noise or a fade-out can be misread, and 'silence' here means 'very quiet', not 'digital zero'. Nothing is exported — this tool only finds the quiet parts."));
    threshold.addEventListener("input", function () { thLabel.textContent = "Threshold: " + threshold.value + " dB"; });
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Decoding " + file.name + " (" + window.TK.fmtBytes(file.size) + ") …";
      out.hidden = true;
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var buf = await ctx.decodeAudioData(await window.TK.readFileAsArrayBuffer(file));
        var data = buf.getChannelData(0), sr = buf.sampleRate, dur = buf.duration;
        var win = Math.floor(sr * 0.1), th = Math.pow(10, (parseInt(threshold.value, 10) || -40) / 20);
        var minLen = parseFloat(minSilence.value) || 0.5;
        var silent = [], i = 0;
        while (i < data.length) {
          var sum = 0, n = Math.min(win, data.length - i);
          for (var j = 0; j < n; j++) sum += data[i + j] * data[i + j];
          var rms = Math.sqrt(sum / n);
          if (rms < th) {
            var start = i;
            while (i < data.length) {
              var s2 = 0, n2 = Math.min(win, data.length - i);
              for (var k = 0; k < n2; k++) s2 += data[i + k] * data[i + k];
              if (Math.sqrt(s2 / n2) >= th) break;
              i += n2;
            }
            var len = (i - start) / sr;
            if (len >= minLen) silent.push([start / sr, i / sr]);
          } else i += n;
        }
        var silentTotal = silent.reduce(function (a, s) { return a + (s[1] - s[0]); }, 0);
        var fmt = function (t) { var m = Math.floor(t / 60); return m + ":" + String(Math.floor(t % 60)).padStart(2, "0") + "." + String(Math.round(t % 1 * 10)); };
        cv.width = 640; cv.height = 140;
        var c2 = cv.getContext("2d");
        c2.fillStyle = "#f3f4f6"; c2.fillRect(0, 0, cv.width, cv.height);
        c2.fillStyle = "#dc2626";
        silent.forEach(function (s) { c2.fillRect(s[0] / dur * cv.width, 0, Math.max(2, (s[1] - s[0]) / dur * cv.width), cv.height); });
        c2.strokeStyle = "#4f46e5"; c2.beginPath();
        var step = Math.max(1, Math.floor(data.length / cv.width));
        for (var x = 0; x < cv.width; x++) {
          var peak = 0;
          for (var y = x * step; y < Math.min(data.length, (x + 1) * step); y += 4) peak = Math.max(peak, Math.abs(data[y]));
          var hgt = peak * cv.height * 0.9;
          c2.moveTo(x, (cv.height - hgt) / 2); c2.lineTo(x, (cv.height + hgt) / 2);
        }
        c2.stroke();
        out.innerHTML = "<p><b>" + silent.length + " silence segment(s)</b> — " + silentTotal.toFixed(1) + " s of " + dur.toFixed(1) + " s total (" + Math.round(silentTotal / dur * 100) + "% silent).</p>" +
          (silent.length ? "<table><tr><th>#</th><th>Start</th><th>End</th><th>Length</th></tr>" + silent.map(function (s, idx) {
            return "<tr><td>" + (idx + 1) + "</td><td>" + fmt(s[0]) + "</td><td>" + fmt(s[1]) + "</td><td>" + (s[1] - s[0]).toFixed(2) + " s</td></tr>";
          }).join("") + "</table>" : "<p class='note'>No silence longer than " + minLen + " s at " + threshold.value + " dB — try a higher (less negative) threshold.</p>") +
          "<p class='note'>Waveform: blue = sound, red bands = detected silence.</p>";
        out.hidden = false;
        info.textContent = file.name + " — " + dur.toFixed(1) + " s · " + buf.numberOfChannels + " channel(s) · " + sr + " Hz";
        await ctx.close();
      } catch (e) { info.textContent = "Could not decode this audio: " + e.message; }
    });
  });
  registerTool("video-batch-estimator", function (box) {
    var files = [];
    var inp = window.TK.fileInput("video/*", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); }));
    var list = window.TK.el("div", "result"); list.hidden = false; list.textContent = "No files yet — pick several video files."; box.appendChild(list);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Durations and resolutions are read from each file's metadata by the browser — nothing is uploaded and nothing is re-encoded. A file the browser cannot play (an unsupported codec) reports no duration and is listed as 'unreadable' instead of guessed. These are estimates for planning storage and upload time, not exact encoder figures."));
    inp.addEventListener("change", function () {
      files = Array.from(inp.files);
      list.innerHTML = files.length + " file(s) selected — " + window.TK.fmtBytes(files.reduce(function (a, f) { return a + f.size; }, 0)) + " total.";
      out.hidden = true;
    });
    function loadMeta(file) {
      return new Promise(function (res) {
        var v = document.createElement("video"); v.preload = "metadata"; v.muted = true;
        var url = URL.createObjectURL(file);
        var done = function (ok) { URL.revokeObjectURL(url); res(ok ? { dur: v.duration, w: v.videoWidth, h: v.videoHeight } : null); };
        v.onloadedmetadata = function () { done(true); };
        v.onerror = function () { done(false); };
        v.src = url;
        setTimeout(function () { if (!v.videoWidth && !isFinite(v.duration)) done(false); }, 8000);
      });
    }
    box.appendChild(window.TK.button("Estimate batch", "btn-primary", async function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      out.innerHTML = "<p class='note'>Reading metadata for " + files.length + " file(s)…</p>"; out.hidden = false;
      var rows = [], totalDur = 0, totalSize = 0, unreadable = 0;
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        out.innerHTML = "<p class='note'>Reading metadata… " + (i + 1) + " / " + files.length + "</p>";
        var meta = await loadMeta(f);
        totalSize += f.size;
        if (!meta || !isFinite(meta.dur)) { unreadable++; rows.push([f.name, f.size, null, null]); continue; }
        totalDur += meta.dur;
        rows.push([f.name, f.size, meta.dur, meta.w + "×" + meta.h]);
      }
      function fmtT(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = Math.floor(s % 60); return (h ? h + "h " : "") + String(m).padStart(2, "0") + "m " + String(sec).padStart(2, "0") + "s"; }
      var avgBitrate = totalDur ? (totalSize * 8 / totalDur / 1000000) : 0;
      out.innerHTML = "<table><tr><th>File</th><th>Size</th><th>Duration</th><th>Resolution</th></tr>" +
        rows.map(function (r) { return "<tr><td>" + window.TK.escapeHtml(r[0]) + "</td><td>" + window.TK.fmtBytes(r[1]) + "</td><td>" + (r[2] == null ? "unreadable" : fmtT(r[2])) + "</td><td>" + (r[3] || "—") + "</td></tr>"; }).join("") + "</table>" +
        "<table style='margin-top:10px'><tr><th>Total files</th><td>" + files.length + (unreadable ? " (" + unreadable + " unreadable)" : "") + "</td></tr>" +
        "<tr><th>Total size</th><td><b>" + window.TK.fmtBytes(totalSize) + "</b></td></tr>" +
        "<tr><th>Total duration</th><td><b>" + fmtT(totalDur) + "</b></td></tr>" +
        "<tr><th>Average bitrate (readable files)</th><td>" + (avgBitrate ? avgBitrate.toFixed(2) + " Mbps" : "—") + "</td></tr></table>";
    }));
  });
})();

/* Batch 5 — Media: live microphone volume meter + SRT timing shifter. */
"use strict";
(function () {
  registerTool("audio-volume-meter", function (box) {
    var info = window.TK.el("span", "note");
    var bar = document.createElement("div");
    bar.style.cssText = "background:#e5e7eb;border-radius:6px;height:22px;margin:10px 0;overflow:hidden";
    var fill = document.createElement("div");
    fill.style.cssText = "height:22px;width:0%;background:#4f46e5;border-radius:6px";
    bar.appendChild(fill);
    var read = window.TK.el("p", "note", "Press Start and speak — the meter shows your live microphone level.");
    var peakEl = window.TK.el("p", "note", "");
    var ctx = null, analyser = null, stream = null, raf = null, peak = 0, running = false;
    box.appendChild(bar); box.appendChild(read); box.appendChild(peakEl);
    var startBtn = window.TK.button("🎙 Start microphone", "btn-primary", async function () {
      if (running) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { info.textContent = "This browser does not support microphone access."; return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        var src = ctx.createMediaStreamSource(stream);
        analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
        src.connect(analyser);
        running = true; peak = 0;
        info.textContent = "Listening… speak into the microphone. Nothing is recorded or stored.";
        startBtn.disabled = true; stopBtn.disabled = false;
        var buf = new Float32Array(analyser.fftSize);
        (function loop() {
          if (!running) return;
          analyser.getFloatTimeDomainData(buf);
          var sum = 0;
          for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          var rms = Math.sqrt(sum / buf.length);
          var db = rms > 0 ? Math.round(20 * Math.log10(rms) * 10) / 10 : -80;
          var pct = Math.max(0, Math.min(100, (db + 60) / 60 * 100));
          fill.style.width = pct + "%";
          fill.style.background = pct > 85 ? "#dc2626" : pct > 60 ? "#f59e0b" : "#4f46e5";
          if (db > peak) peak = db;
          read.textContent = "Level: " + db + " dBFS (approximate) — " + (pct < 5 ? "silent" : pct < 35 ? "quiet" : pct < 70 ? "normal speech" : "loud");
          peakEl.textContent = "Peak this session: " + peak + " dBFS";
          raf = requestAnimationFrame(loop);
        })();
      } catch (e) { info.textContent = "Microphone access was denied or failed: " + e.message; }
    });
    var stopBtn = window.TK.button("Stop", "", function () {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      if (ctx) ctx.close();
      stream = null; ctx = null;
      fill.style.width = "0%";
      startBtn.disabled = false; stopBtn.disabled = true;
      info.textContent = "Stopped. The microphone is released.";
    });
    stopBtn.disabled = true;
    var row = window.TK.el("div", "actions");
    row.appendChild(startBtn); row.appendChild(stopBtn); box.appendChild(row);
    box.appendChild(info);
    box.appendChild(window.TK.note("Your microphone audio stays on your device — it is analysed live and never recorded, uploaded or stored. The dBFS reading is approximate: browsers do not expose a calibrated loudness value, so use it to compare levels, not as a sound-pressure meter."));
  });
  function srtToMs(t) {
    var m = t.match(/(\d+):(\d\d):(\d\d)[,.](\d\d\d)/);
    if (!m) return null;
    return (parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10)) * 1000 + parseInt(m[4], 10);
  }
  function msToSrt(ms) {
    ms = Math.max(0, Math.round(ms));
    var h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000), x = ms % 1000;
    function p(n, l) { return String(n).padStart(l, "0"); }
    return p(h, 2) + ":" + p(m, 2) + ":" + p(s, 2) + "," + p(x, 3);
  }
  registerTool("srt-shifter", function (box) {
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(".srt,text/plain", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var offset = window.TK.input("number", "Seconds, e.g. 2.5 or -1.5", "2.5"); offset.step = "0.1";
    box.appendChild(window.TK.field("Shift by (seconds — positive = later, negative = earlier)", offset));
    var out = window.TK.textarea(8, "Shifted SRT preview"); out.readOnly = true;
    box.appendChild(window.TK.field("Preview (first blocks)", out));
    var status = window.TK.el("p", "note", ""); box.appendChild(status);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) info.textContent = file.name + " — " + window.TK.fmtBytes(file.size); });
    box.appendChild(window.TK.button("Shift & download .srt", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      var text = await window.TK.readFileAsText(file);
      var ms = Math.round((parseFloat(offset.value) || 0) * 1000);
      var shifted = 0, skipped = 0;
      var result = text.replace(/(\d+:\d\d:\d\d[,.]\d\d\d)\s*-->\s*(\d+:\d\d:\d\d[,.]\d\d\d)/g, function (m, a, b) {
        var sa = srtToMs(a), sb = srtToMs(b);
        if (sa === null || sb === null) { skipped++; return m; }
        shifted++;
        return msToSrt(sa + ms) + " --> " + msToSrt(sb + ms);
      });
      var blocks = result.split(/\n\s*\n/).slice(0, 4).join("\n\n");
      out.value = blocks;
      status.textContent = shifted + " cue(s) shifted by " + (ms / 1000) + "s" + (skipped ? " — " + skipped + " line(s) did not look like timestamps and were left unchanged." : ".") + " Times before 00:00:00,000 are clamped to zero.";
      window.TK.downloadText(result, file.name.replace(/\.srt$/i, "") + "-shifted.srt");
    }));
    box.appendChild(window.TK.note("Only the timestamps move — the subtitle text, numbering and formatting are untouched. A negative shift that would push a cue before zero clamps it to 00:00:00,000 instead of producing a negative time."));
  });
})();

/* Batch 6 — Media: audio fade in/out (offline render → WAV) + video aspect-ratio checker. */
"use strict";
(function () {
  function b6EncodeWAV(buffer) {
    var sr = buffer.sampleRate, ch = buffer.numberOfChannels, len = buffer.length;
    var out = new DataView(new ArrayBuffer(44 + len * ch * 2));
    function wstr(o, s) { for (var i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); }
    wstr(0, "RIFF"); out.setUint32(4, 36 + len * ch * 2, true); wstr(8, "WAVE"); wstr(12, "fmt ");
    out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
    out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true);
    wstr(36, "data"); out.setUint32(40, len * ch * 2, true);
    var off = 44;
    for (var i = 0; i < len; i++) for (var c = 0; c < ch; c++) {
      var v = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]));
      out.setInt16(off, v < 0 ? v * 32768 : v * 32767, true); off += 2;
    }
    return new Blob([out.buffer], { type: "audio/wav" });
  }
  registerTool("audio-fade", function (box) {
    var buf = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("audio/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var fadeIn = window.TK.input("number", "Fade-in (seconds)", "2"); fadeIn.min = 0; fadeIn.step = 0.5;
    var fadeOut = window.TK.input("number", "Fade-out (seconds)", "2"); fadeOut.min = 0; fadeOut.step = 0.5;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Fade-in (s)", fadeIn)); g.appendChild(window.TK.field("Fade-out (s)", fadeOut)); box.appendChild(g);
    var audio = document.createElement("audio"); audio.controls = true; audio.hidden = true; box.appendChild(audio);
    box.appendChild(window.TK.note("Fades are linear volume ramps applied to the whole file. Export is uncompressed WAV (16-bit PCM) — quality is preserved, files are larger than MP3. Decoding depends on the browser (MP3/WAV/OGG work in modern browsers)."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Decoding " + file.name + " …";
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        buf = await ctx.decodeAudioData(await window.TK.readFileAsArrayBuffer(file));
        info.textContent = file.name + " — " + buf.duration.toFixed(1) + " s · " + buf.sampleRate + " Hz · " + buf.numberOfChannels + " channel(s). Pick fade lengths, then apply.";
      } catch (e) { info.textContent = "Could not decode this audio file: " + e.message + " (try MP3, WAV or OGG)."; }
    });
    box.appendChild(window.TK.button("Apply fades & download WAV", "btn-primary", async function () {
      if (!buf) return window.TK.toast(window.t("needFile"));
      var fi = Math.max(0, parseFloat(fadeIn.value) || 0), fo = Math.max(0, parseFloat(fadeOut.value) || 0);
      if (fi + fo >= buf.duration) return window.TK.toast("Fade-in + fade-out must be shorter than the audio (" + buf.duration.toFixed(1) + " s).");
      info.textContent = "Rendering fades…";
      try {
        var off = new OfflineAudioContext(buf.numberOfChannels, buf.length, buf.sampleRate);
        var src = off.createBufferSource(); src.buffer = buf;
        var gain = off.createGain();
        gain.gain.setValueAtTime(0, 0);
        if (fi > 0) gain.gain.linearRampToValueAtTime(1, fi);
        else gain.gain.setValueAtTime(1, 0);
        gain.gain.setValueAtTime(1, Math.max(fi, buf.duration - fo));
        gain.gain.linearRampToValueAtTime(0, buf.duration);
        src.connect(gain); gain.connect(off.destination); src.start(0);
        var rendered = await off.startRendering();
        var blob = b6EncodeWAV(rendered);
        audio.src = URL.createObjectURL(blob); audio.hidden = false;
        window.TK.downloadBlob(blob, "faded.wav");
        info.textContent = file.name + " — fades applied (" + fi + " s in, " + fo + " s out). Preview below, WAV downloaded.";
      } catch (e) { info.textContent = "Could not render fades: " + e.message; }
    }));
  });
  registerTool("video-aspect-checker", function (box) {
    var files = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("video/*", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Resolution and duration come from the browser's video metadata. A file whose codec the browser cannot play is listed as unreadable — never guessed."));
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    function ratioLabel(w, h) {
      var g = gcd(w, h), rw = w / g, rh = h / g;
      var known = { "16:9": "16:9 widescreen", "4:3": "4:3 classic", "1:1": "1:1 square", "9:16": "9:16 vertical", "21:9": "21:9 ultra-wide", "3:2": "3:2", "2:1": "2:1", "5:4": "5:4" };
      var key = rw + ":" + rh;
      return rw + ":" + rh + (known[key] ? " (" + known[key] + ")" : " (" + (w / h).toFixed(2) + ":1)");
    }
    inp.addEventListener("change", async function () {
      files = Array.from(inp.files);
      if (!files.length) return;
      info.textContent = "Reading " + files.length + " video file(s) …";
      var rows = "";
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var meta = await new Promise(function (res) {
          var v = document.createElement("video"); v.preload = "metadata"; v.muted = true;
          v.onloadedmetadata = function () { res({ ok: true, w: v.videoWidth, h: v.videoHeight, d: v.duration }); URL.revokeObjectURL(v.src); };
          v.onerror = function () { res({ ok: false }); URL.revokeObjectURL(v.src); };
          v.src = URL.createObjectURL(f);
        });
        if (!meta.ok || !meta.w) rows += "<tr><td>" + window.TK.escapeHtml(f.name) + "</td><td colspan='3'>Unreadable — the browser cannot play this file/codec.</td><td>" + window.TK.fmtBytes(f.size) + "</td></tr>";
        else rows += "<tr><td>" + window.TK.escapeHtml(f.name) + "</td><td>" + meta.w + "×" + meta.h + "</td><td>" + ratioLabel(meta.w, meta.h) + "</td><td>" + (isFinite(meta.d) ? meta.d.toFixed(1) + " s" : "—") + "</td><td>" + window.TK.fmtBytes(f.size) + "</td></tr>";
      }
      out.innerHTML = "<table><tr><th>File</th><th>Resolution</th><th>Aspect ratio</th><th>Duration</th><th>Size</th></tr>" + rows + "</table>";
      out.hidden = false;
      info.textContent = files.length + " video file(s) checked.";
    });
  });
})();

/* Batch 7 — Media: audio loop maker + SRT subtitle viewer. */
"use strict";
(function () {
  registerTool("audio-loop-maker", function (box) {
    var buf = null, file = null, info = window.TK.el("span", "note"), ctx = null, src = null;
    var inp = window.TK.fileInput("audio/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var start = window.TK.input("range", null, 0); start.min = 0; start.max = 0; start.step = 0.01;
    var end = window.TK.input("range", null, 0); end.min = 0; end.max = 0; end.step = 0.01;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Loop start (s)", start)); g.appendChild(window.TK.field("Loop end (s)", end)); box.appendChild(g);
    var lab = window.TK.el("p", "note", "Load an audio file to set the loop."); box.appendChild(lab);
    function stop() { if (src) { try { src.stop(); } catch (e) {} src = null; } }
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Decoding " + file.name + " …";
      try {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        buf = await ctx.decodeAudioData(await window.TK.readFileAsArrayBuffer(file));
        start.max = buf.duration; end.max = buf.duration; end.value = buf.duration;
        lab.textContent = "Loop: 0.00 s → " + buf.duration.toFixed(2) + " s (duration " + buf.duration.toFixed(2) + " s)";
        info.textContent = file.name + " — " + buf.duration.toFixed(2) + " s, ready to loop.";
      } catch (e) { info.textContent = "Could not decode this audio file: " + e.message + " (try MP3, WAV or OGG)."; }
    });
    function upd() { if (buf) lab.textContent = "Loop: " + parseFloat(start.value).toFixed(2) + " s → " + parseFloat(end.value).toFixed(2) + " s (duration " + buf.duration.toFixed(2) + " s)"; }
    [start, end].forEach(function (e) { e.addEventListener("input", upd); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("▶ Play loop", "btn-primary", function () {
      if (!buf) return window.TK.toast(window.t("needFile"));
      var s = parseFloat(start.value), e2 = parseFloat(end.value);
      if (e2 <= s) return window.TK.toast("Loop end must be after loop start.");
      stop();
      src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = s; src.loopEnd = e2;
      src.connect(ctx.destination); src.start(0, s);
      info.textContent = "Looping " + s.toFixed(2) + " s → " + e2.toFixed(2) + " s…";
    }));
    row.appendChild(window.TK.button("■ Stop", "", function () { stop(); info.textContent = file ? file.name + " — stopped." : ""; }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Playback only — the loop is not exported as a file. Decoding depends on your browser (MP3/WAV/OGG work in modern browsers)."));
  });
  /* Pure helper (also unit-tested): parse an SRT file into {start, end, text} entries. */
  function b7SrtToMs(t) {
    var m = t.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
    if (!m) return 0;
    return ((parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) * 60 + parseInt(m[3], 10)) * 1000 + parseInt(m[4], 10);
  }
  function b7ParseSrt(text) {
    var entries = [];
    text.replace(/\r\n/g, "\n").split(/\n\s*\n/).forEach(function (block) {
      var lines = block.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      if (lines.length < 2) return;
      var tline = lines[0].indexOf("-->") !== -1 ? lines[0] : (lines[1] || "");
      if (tline.indexOf("-->") === -1) return;
      var parts = tline.split("-->");
      entries.push({ start: b7SrtToMs(parts[0]), end: b7SrtToMs(parts[1]), text: lines.slice(tline === lines[0] ? 1 : 2).join("\n") });
    });
    return entries.sort(function (a, b) { return a.start - b.start; });
  }
  function b7MsToSrt(ms) {
    var s = Math.floor(ms / 1000);
    return String(Math.floor(s / 3600)).padStart(2, "0") + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") + "," + String(ms % 1000).padStart(3, "0");
  }
  registerTool("srt-viewer", function (box) {
    var file = null, entries = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(".srt", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var q = window.TK.input("search", "Search subtitles…", "");
    box.appendChild(window.TK.field("Search", q));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Reads the file you pick and shows its subtitles in time order. The text is only displayed — nothing is played and nothing leaves your browser."));
    function draw() {
      if (!entries.length) { out.hidden = true; return; }
      var needle = q.value.trim().toLowerCase();
      var list = entries.filter(function (e) { return !needle || e.text.toLowerCase().indexOf(needle) !== -1; });
      out.innerHTML = list.length
        ? "<p><b>" + list.length + "</b> of " + entries.length + " subtitle(s).</p><table><tr><th>Start</th><th>End</th><th>Text</th></tr>" +
          list.map(function (e) { return "<tr><td>" + b7MsToSrt(e.start) + "</td><td>" + b7MsToSrt(e.end) + "</td><td>" + window.TK.escapeHtml(e.text) + "</td></tr>"; }).join("") + "</table>"
        : "<p class='note'>No subtitles match that search.</p>";
      out.hidden = false;
    }
    q.addEventListener("input", draw);
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        entries = b7ParseSrt(await window.TK.readFileAsText(file));
        if (!entries.length) { out.innerHTML = "<p class='note'>No subtitles found — is this a valid .srt file?</p>"; out.hidden = false; return; }
        draw();
        info.textContent = file.name + " — " + entries.length + " subtitle(s).";
      } catch (e) { info.textContent = "Could not read this file: " + e.message; }
    });
  });
})();

/* Batch 8 — Media: audio bitrate/format info + video resolution sorter. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): label an aspect ratio from width/height. */
  function b8RatioLabel(w, h) {
    if (!w || !h) return "—";
    var r = w / h;
    var known = [[16, 9, "16:9"], [4, 3, "4:3"], [21, 9, "21:9"], [1, 1, "1:1"], [9, 16, "9:16"], [3, 2, "3:2"], [2, 3, "2:3"]];
    for (var i = 0; i < known.length; i++) {
      if (Math.abs(r - known[i][0] / known[i][1]) < 0.02) return known[i][2];
    }
    return r.toFixed(2) + ":1";
  }
  function fmtTime(sec) {
    if (!isFinite(sec)) return "—";
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    return (m > 0 ? m + "m " : "") + s + "s";
  }
  registerTool("audio-format-info", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("audio/*", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Bitrate is ESTIMATED as file size ÷ duration — browsers do not expose the encoded bitrate of an audio file. A VBR file's real average bitrate can differ from the estimate. Duration and format come from the browser's own decoder."));
    inp.addEventListener("change", async function () {
      var files = Array.from(inp.files || []);
      if (!files.length) return;
      info.textContent = "Reading " + files.length + " audio file(s) …";
      var rows = "";
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var meta = await new Promise(function (res) {
          var a = document.createElement("audio"); a.preload = "metadata"; a.muted = true;
          a.onloadedmetadata = function () { res({ ok: true, d: a.duration }); URL.revokeObjectURL(a.src); };
          a.onerror = function () { res({ ok: false }); URL.revokeObjectURL(a.src); };
          a.src = URL.createObjectURL(f);
        });
        var ext = (f.name.split(".").pop() || "").toUpperCase();
        if (!meta.ok || !isFinite(meta.d) || meta.d <= 0) {
          rows += "<tr><td>" + window.TK.escapeHtml(f.name) + "</td><td>" + ext + "</td><td colspan='2'>Unreadable — the browser cannot decode this file.</td><td>" + window.TK.fmtBytes(f.size) + "</td></tr>";
        } else {
          var kbps = Math.round(f.size * 8 / meta.d / 1000);
          rows += "<tr><td>" + window.TK.escapeHtml(f.name) + "</td><td>" + ext + "</td><td>" + fmtTime(meta.d) + "</td><td>≈ " + kbps + " kbps (estimated)</td><td>" + window.TK.fmtBytes(f.size) + "</td></tr>";
        }
      }
      out.innerHTML = "<table><tr><th>File</th><th>Format</th><th>Duration</th><th>Bitrate</th><th>Size</th></tr>" + rows + "</table>";
      out.hidden = false;
      info.textContent = files.length + " audio file(s) checked.";
    });
  });
  registerTool("video-resolution-sorter", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("video/*", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var dir = document.createElement("select"); dir.className = "input";
    [["desc", "Highest resolution first"], ["asc", "Lowest resolution first"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; dir.appendChild(o); });
    box.appendChild(window.TK.field("Order", dir));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Resolution comes from the browser's own video decoder. A file with an unsupported codec is listed as unreadable, never guessed."));
    var items = [];
    function draw() {
      if (!items.length) { out.hidden = true; return; }
      var sorted = items.slice().sort(function (a, b) {
        var pa = a.ok ? a.w * a.h : -1, pb = b.ok ? b.w * b.h : -1;
        return dir.value === "desc" ? pb - pa : pa - pb;
      });
      var rows = sorted.map(function (x) {
        return x.ok
          ? "<tr><td>" + window.TK.escapeHtml(x.name) + "</td><td>" + x.w + "×" + x.h + "</td><td>" + b8RatioLabel(x.w, x.h) + "</td><td>" + fmtTime(x.d) + "</td><td>" + window.TK.fmtBytes(x.size) + "</td></tr>"
          : "<tr><td>" + window.TK.escapeHtml(x.name) + "</td><td colspan='3'>Unreadable — the browser cannot play this file/codec.</td><td>" + window.TK.fmtBytes(x.size) + "</td></tr>";
      }).join("");
      out.innerHTML = "<table><tr><th>File</th><th>Resolution</th><th>Aspect ratio</th><th>Duration</th><th>Size</th></tr>" + rows + "</table>";
      out.hidden = false;
    }
    dir.addEventListener("change", draw);
    inp.addEventListener("change", async function () {
      var files = Array.from(inp.files || []);
      if (!files.length) return;
      info.textContent = "Reading " + files.length + " video file(s) …";
      items = [];
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var meta = await new Promise(function (res) {
          var v = document.createElement("video"); v.preload = "metadata"; v.muted = true;
          v.onloadedmetadata = function () { res({ ok: true, w: v.videoWidth, h: v.videoHeight, d: v.duration }); URL.revokeObjectURL(v.src); };
          v.onerror = function () { res({ ok: false }); URL.revokeObjectURL(v.src); };
          v.src = URL.createObjectURL(f);
        });
        items.push({ name: f.name, size: f.size, ok: meta.ok && !!meta.w, w: meta.w || 0, h: meta.h || 0, d: meta.d || 0 });
      }
      draw();
      info.textContent = files.length + " video file(s) checked.";
    });
  });
})();

/* Batch 9 — Media: audio reverser + audio merger (Web Audio → WAV). */
"use strict";
(function () {
  function b9EncodeWAV(buffer) {
    var sr = buffer.sampleRate, ch = buffer.numberOfChannels, len = buffer.length;
    var out = new DataView(new ArrayBuffer(44 + len * ch * 2));
    function wstr(o, s) { for (var i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); }
    wstr(0, "RIFF"); out.setUint32(4, 36 + len * ch * 2, true); wstr(8, "WAVE"); wstr(12, "fmt ");
    out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
    out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true);
    wstr(36, "data"); out.setUint32(40, len * ch * 2, true);
    var off = 44;
    for (var i = 0; i < len; i++) for (var c = 0; c < ch; c++) {
      var v = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]));
      out.setInt16(off, v < 0 ? v * 32768 : v * 32767, true); off += 2;
    }
    return new Blob([out.buffer], { type: "audio/wav" });
  }
  registerTool("audio-reverser", function (box) {
    var buf = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("audio/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var audio = document.createElement("audio"); audio.controls = true; audio.hidden = true; box.appendChild(audio);
    box.appendChild(window.TK.note("The whole file is reversed sample by sample — the end becomes the start. Export is uncompressed WAV (16-bit PCM): quality is preserved, files are larger than MP3. Decoding depends on the browser (MP3/WAV/OGG work in modern browsers)."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Decoding " + file.name + " …";
      try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        buf = await ctx.decodeAudioData(await window.TK.readFileAsArrayBuffer(file));
        info.textContent = file.name + " — " + buf.duration.toFixed(1) + " s · " + buf.sampleRate + " Hz · " + buf.numberOfChannels + " channel(s). Press reverse.";
      } catch (e) { info.textContent = "Could not decode this audio file: " + e.message + " (try MP3, WAV or OGG)."; }
    });
    box.appendChild(window.TK.button("Reverse & download WAV", "btn-primary", function () {
      if (!buf) return window.TK.toast(window.t("needFile"));
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var rev = ctx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
      for (var c = 0; c < buf.numberOfChannels; c++) {
        var src = buf.getChannelData(c), dst = rev.getChannelData(c);
        for (var i = 0; i < buf.length; i++) dst[i] = src[buf.length - 1 - i];
      }
      var blob = b9EncodeWAV(rev);
      audio.src = URL.createObjectURL(blob); audio.hidden = false;
      window.TK.downloadBlob(blob, (file.name.replace(/\.[^.]+$/, "") || "audio") + "-reversed.wav");
      info.textContent = "Reversed — playing below, and downloaded as WAV.";
    }));
  });
  registerTool("audio-merger", function (box) {
    var bufs = [], files = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("audio/*", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var list = window.TK.el("div", "result"); list.hidden = false; box.appendChild(list);
    var audio = document.createElement("audio"); audio.controls = true; audio.hidden = true; box.appendChild(audio);
    box.appendChild(window.TK.note("Files are joined in the order you picked them, with no gap and no crossfade. Different sample rates are handled by rendering everything at 44,100 Hz — the output is stereo 16-bit WAV, so quality is preserved but the file is larger than MP3."));
    inp.addEventListener("change", async function () {
      files = Array.from(inp.files);
      bufs = [];
      if (!files.length) { list.innerHTML = ""; return; }
      info.textContent = "Decoding " + files.length + " file(s)…";
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var total = 0;
      for (var i = 0; i < files.length; i++) {
        try {
          var b = await ctx.decodeAudioData(await window.TK.readFileAsArrayBuffer(files[i]));
          bufs.push(b); total += b.duration;
        } catch (e) { info.textContent = "Could not decode " + files[i].name + " — it was skipped (" + e.message + ")."; }
      }
      list.innerHTML = "<ol>" + bufs.map(function (b, i) {
        return "<li>" + window.TK.escapeHtml(files[i].name) + " — " + b.duration.toFixed(1) + " s</li>";
      }).join("") + "</ol><p>Total: <b>" + total.toFixed(1) + " s</b> across " + bufs.length + " file(s).</p>";
      if (bufs.length) info.textContent = bufs.length + " file(s) ready — press merge.";
    });
    box.appendChild(window.TK.button("Merge & download WAV", "btn-primary", async function () {
      if (!bufs.length) return window.TK.toast(window.t("needFile"));
      info.textContent = "Rendering merged audio…";
      try {
        var total = bufs.reduce(function (a, b) { return a + b.duration; }, 0);
        var off = new OfflineAudioContext(2, Math.ceil(total * 44100), 44100);
        var at = 0;
        bufs.forEach(function (b) {
          var src = off.createBufferSource(); src.buffer = b; src.connect(off.destination);
          src.start(at); at += b.duration;
        });
        var rendered = await off.startRendering();
        var blob = b9EncodeWAV(rendered);
        audio.src = URL.createObjectURL(blob); audio.hidden = false;
        window.TK.downloadBlob(blob, "merged.wav");
        info.textContent = "Merged — " + total.toFixed(1) + " s, playing below, downloaded as merged.wav.";
      } catch (e) { info.textContent = "Merging failed: " + e.message; }
    }));
  });
})();
