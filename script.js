/* =========================================================
   Birthday surprise — all the magic ✨
   You shouldn't need to edit this file: personalise config.js
   ========================================================= */
(() => {
  "use strict";

  /* ---------- config (with safe fallbacks) ---------- */
  const USER = window.BIRTHDAY || {};
  const C = {
    name: "Bestie",
    from: "Me",
    candles: 5,
    trickCandle: true,
    photos: [],
    report: [],
    ...USER,
    letter: { greeting: "Dear {name},", paragraphs: ["Happy birthday! 🎉"], signoff: "Love,", sign: "{from}", ps: "", ...(USER.letter || {}) },
    mochi: { giftTaps: [], ...(USER.mochi || {}) },
  };
  const NAME = String(C.name);
  const FROM = String(C.from);
  const fill = (s) => String(s ?? "").replace(/\{name\}/g, NAME).replace(/\{from\}/g, FROM);

  /* ---------- tiny helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#ff8fb1", "#ffd166", "#7ee0b5", "#b69cff", "#7cc8ff", "#ff9f7a"];
  const DEEP = ["#f2668b", "#f0a020", "#2fb383", "#8b6cf0", "#3a9be0", "#ff7a45"];
  const INK = "#4a2c3d";

  let epoch = 0; // bumped on replay so running sequences stop

  /* =========================================================
     SOUND — music-box Happy Birthday + little sound effects
     ========================================================= */
  const Sound = (() => {
    let ctx = null, master = null, musicBus = null, noiseBuf = null;
    let on = true, musicWanted = false, held = false, timer = 0, nextT = 0, idx = 0;
    const BEAT = 0.4;
    const HZ = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    const SONG = [
      ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
      ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
      ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
      ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
      [null, 3],
    ];

    function unlock() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = on ? 1 : 0;
        master.connect(ctx.destination);
        musicBus = ctx.createGain();
        musicBus.gain.value = 0.16;
        musicBus.connect(master);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function bell(freq, t, dur, dest, vol = 1) {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      const g = ctx.createGain(), g2 = ctx.createGain();
      o1.type = "sine"; o1.frequency.value = freq;
      o2.type = "triangle"; o2.frequency.value = freq * 2;
      g2.gain.value = 0.22;
      o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
      const len = Math.min(1.4, dur + 0.35);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o1.start(t); o2.start(t); o1.stop(t + len + 0.05); o2.stop(t + len + 0.05);
    }

    function schedule() {
      while (nextT < ctx.currentTime + 0.3) {
        const [n, beats] = SONG[idx];
        if (n) bell(HZ[n], nextT, beats * BEAT, musicBus);
        nextT += beats * BEAT;
        idx = (idx + 1) % SONG.length;
      }
    }
    function play() {
      if (!on || held || timer || !ctx) return;
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(0.16, ctx.currentTime);
      nextT = ctx.currentTime + 0.08;
      schedule();
      timer = setInterval(schedule, 60);
    }
    function halt() {
      clearInterval(timer); timer = 0;
      if (ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      }
    }
    function applyGain() { if (ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.03); }

    /* first tap anywhere meaningful starts the music (if sound is on) */
    function autoStart() {
      if (!unlock()) return;
      if (!musicWanted) { musicWanted = true; play(); }
    }
    function toggle() {
      if (!unlock()) return on;
      if (!musicWanted) { musicWanted = true; on = true; }
      else on = !on;
      applyGain();
      if (on) play(); else halt();
      return on;
    }
    /* pause music while the mic listens, so speakers can't "blow" the candles */
    function hold() { held = true; halt(); }
    function release() { if (!held) return; held = false; if (musicWanted) play(); }

    function tone(type, f0, f1, dur, vol, t) {
      t = t ?? ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol, type, freq) {
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(master);
      s.start(t); s.stop(t + dur + 0.02);
    }
    const guard = (fn) => (...a) => { if (ctx && on) { try { fn(...a); } catch (e) { /* ignore */ } } };
    const sfx = {
      boing: guard(() => tone("triangle", 180, 460, 0.2, 0.25)),
      pop: guard(() => { noise(0.09, 0.45, "bandpass", 1500); tone("sine", 900, 160, 0.09, 0.22); }),
      puff: guard(() => noise(0.35, 0.22, "lowpass", 700)),
      thunk: guard(() => { tone("sine", 170, 45, 0.28, 0.6); noise(0.08, 0.3, "lowpass", 420); }),
      sad: guard(() => { const t = ctx.currentTime; tone("triangle", 330, 300, 0.26, 0.2, t); tone("triangle", 300, 210, 0.5, 0.2, t + 0.3); }),
      sparkle: guard(() => [1318.5, 1568, 2093].forEach((f, i) => bell(f, ctx.currentTime + i * 0.07, 0.2, master, 0.12))),
      tada: guard(() => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, ctx.currentTime + i * 0.09, 0.5, master, 0.25))),
    };

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend().catch(() => {});
      else ctx.resume().catch(() => {});
    });

    return { unlock, autoStart, toggle, hold, release, sfx, isOn: () => on };
  })();

  /* =========================================================
     CONFETTI — lightweight canvas particles
     ========================================================= */
  const Confetti = (() => {
    const cv = $("#confetti");
    const cx = cv.getContext("2d");
    let W = 0, H = 0, parts = [], raf = 0, last = 0;
    const PAL = [...COLORS, "#ffffff"];

    function resize() {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * d; cv.height = H * d;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      cx.setTransform(d, 0, 0, d, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const make = (x, y, vx, vy) => ({
      x, y, vx, vy, r: rand(0, 6.28), vr: rand(-0.2, 0.2), s: rand(7, 12), c: pick(PAL),
      k: Math.random() < 0.18 ? 2 : Math.random() < 0.5 ? 1 : 0, f: rand(0, 6.28),
    });
    function burst(x, y, n = 80, power = 1) {
      if (RM) n = Math.min(n, 16);
      for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const sp = rand(4, 13) * power;
        parts.push(make(x, y, Math.cos(a) * sp, Math.sin(a) * sp));
      }
      run();
    }
    function rain(n = 140) {
      if (RM) n = Math.min(n, 20);
      for (let i = 0; i < n; i++) parts.push(make(rand(0, W), rand(-H * 0.7, -10), rand(-1, 1), rand(1, 3)));
      run();
    }
    function clear() { parts = []; }
    function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

    function draw(p) {
      cx.save();
      cx.translate(p.x, p.y);
      cx.rotate(p.r);
      cx.scale(1, Math.cos(p.f * 1.6));
      cx.fillStyle = p.c;
      if (p.k === 0) cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      else if (p.k === 1) { cx.beginPath(); cx.arc(0, 0, p.s / 3, 0, 6.283); cx.fill(); }
      else {
        const h = p.s * 0.6;
        cx.beginPath();
        cx.moveTo(0, h * 0.35);
        cx.bezierCurveTo(-h, -h * 0.3, -h * 0.4, -h, 0, -h * 0.35);
        cx.bezierCurveTo(h * 0.4, -h, h, -h * 0.3, 0, h * 0.35);
        cx.fill();
      }
      cx.restore();
    }
    function tick(now) {
      const dt = Math.min(3, (now - last) / 16.67);
      last = now;
      cx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vy = Math.min(p.vy + 0.22 * dt, 4.2);
        p.vx *= Math.pow(0.985, dt);
        p.f += 0.08 * dt;
        p.x += p.vx * dt + Math.sin(p.f) * 0.6;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        if (p.y > H + 30) { parts.splice(i, 1); continue; }
        draw(p);
      }
      raf = parts.length ? requestAnimationFrame(tick) : 0;
      if (!raf) cx.clearRect(0, 0, W, H);
    }
    return { burst, rain, clear };
  })();

  const centerOf = (el, fy = 0.5) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height * fy];
  };

  /* =========================================================
     MOCHI the party cat (original character)
     ========================================================= */
  const MOCHI_SVG = `
<svg viewBox="0 -14 120 124" aria-hidden="true">
  <path d="M20 46 L27 14 Q29 8 35 12 L54 28 Z" fill="#fff6ee" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M100 46 L93 14 Q91 8 85 12 L66 28 Z" fill="#fff6ee" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M29 37 L31.5 21 L43 30 Z" fill="#ffc2d4"/>
  <path d="M91 37 L88.5 21 L77 30 Z" fill="#ffc2d4"/>
  <ellipse cx="60" cy="64" rx="48" ry="40" fill="#fff6ee" stroke="${INK}" stroke-width="3"/>
  <g class="m-eyes">
    <ellipse cx="43" cy="60" rx="5" ry="6.5" fill="#3b2530"/>
    <ellipse cx="77" cy="60" rx="5" ry="6.5" fill="#3b2530"/>
    <circle cx="45" cy="57.5" r="1.8" fill="#fff"/>
    <circle cx="79" cy="57.5" r="1.8" fill="#fff"/>
  </g>
  <ellipse cx="31" cy="73" rx="7.5" ry="4.5" fill="#ffadc4"/>
  <ellipse cx="89" cy="73" rx="7.5" ry="4.5" fill="#ffadc4"/>
  <path d="M53 71 Q56.5 75.5 60 71 Q63.5 75.5 67 71" fill="none" stroke="#3b2530" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M6 66 H19 M7 75 L19 71 M114 66 H101 M113 75 L101 71" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".5"/>
  <g transform="rotate(10 61 25)">
    <path d="M47 27 L61 -6 L75 27 Z" fill="#ffe28a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="56" cy="17" r="2.6" fill="#ff8fb1"/>
    <circle cx="64" cy="8" r="2.2" fill="#7ee0b5"/>
    <circle cx="66" cy="20" r="2.4" fill="#b69cff"/>
    <circle cx="61" cy="-7" r="5" fill="#ff8fb1" stroke="${INK}" stroke-width="2.5"/>
  </g>
</svg>`;

  function say(page, text, jump = false) {
    const pg = $(`#p${page}`);
    if (!pg) return;
    const b = $(".bubble", pg);
    b.textContent = fill(text);
    b.classList.remove("pop");
    void b.offsetWidth;
    b.classList.add("pop");
    if (jump) {
      const m = $(".mochi", pg);
      m.classList.remove("jump");
      void m.offsetWidth;
      m.classList.add("jump");
    }
  }
  function initBubbles() {
    say(1, C.mochi.giftStart);
    say(2, C.mochi.reportStart);
    say(3, C.mochi.photos);
    say(4, C.mochi.cakeStart);
    say(5, C.mochi.letterStart);
  }
  const showActions = (n) => { const a = $(`#p${n} .actions`); if (a) a.classList.add("show"); };

  /* =========================================================
     NAVIGATION — iris wipe between pages
     ========================================================= */
  const ORDER = [1, 2, 3, 4, 5].filter((n) => n !== 3 || (C.photos && C.photos.length));
  if (!ORDER.includes(3)) $("#p3").remove();

  let cur = ORDER[0];
  let busy = false;
  const WIPE_LINES = [
    "Loading more cuteness…", "Inflating balloons…", "Bribing the cake…",
    "Fixing my party hat…", "Summoning confetti…", "Hiding the evidence…",
  ];

  function renderDots() {
    const box = $("#dots");
    box.innerHTML = "";
    ORDER.forEach((n, i) => {
      const d = document.createElement("span");
      const ci = ORDER.indexOf(cur);
      d.className = "dot" + (i === ci ? " on" : i < ci ? " done" : "");
      box.appendChild(d);
    });
  }

  const enter = { 2: runReport, 3: dropPolaroids, 4: enterCake };

  async function go(n) {
    if (busy) return;
    busy = true;
    const wipe = $("#wipe");
    $("#wipeText").textContent = pick(WIPE_LINES);
    wipe.classList.remove("out");
    wipe.classList.add("in");
    await wait(RM ? 60 : 660);
    $(`#p${cur}`).classList.remove("active");
    const next = $(`#p${n}`);
    next.classList.add("active");
    next.scrollTop = 0;
    cur = n;
    document.body.dataset.page = n;
    renderDots();
    wipe.classList.remove("in");
    wipe.classList.add("out");
    if (enter[n]) enter[n](epoch);
    await wait(RM ? 60 : 620);
    wipe.classList.remove("out");
    busy = false;
  }

  $$("[data-next]").forEach((b) =>
    b.addEventListener("click", () => {
      Sound.autoStart();
      const i = ORDER.indexOf(cur);
      if (i < ORDER.length - 1) go(ORDER[i + 1]);
    })
  );

  const soundBtn = $("#soundBtn");
  soundBtn.addEventListener("click", () => {
    const on = Sound.toggle();
    soundBtn.textContent = on ? "🔊" : "🔇";
  });

  /* =========================================================
     PAGE 1 — the stubborn gift
     ========================================================= */
  const gift = $("#gift");
  const giftHint = $("#giftHint");
  let giftTaps = 0, giftOpen = false;

  function buildWavy() {
    const h = $("#wavy");
    h.innerHTML = "";
    const lines = ["Happy Birthday", NAME + "!"];
    let i = 0;
    lines.forEach((line, li) => {
      const row = document.createElement("span");
      row.className = "wavy-line" + (li ? " name" : "");
      line.split(" ").forEach((word, wi, arr) => {
        const w = document.createElement("span");
        w.className = "word";
        Array.from(word).forEach((ch) => {
          const s = document.createElement("span");
          s.className = "ch";
          s.textContent = ch;
          s.style.setProperty("--i", i);
          if (li) s.style.color = DEEP[i % DEEP.length];
          i++;
          w.appendChild(s);
        });
        row.appendChild(w);
        if (wi < arr.length - 1) row.appendChild(document.createTextNode(" "));
      });
      h.appendChild(row);
    });
    h.setAttribute("aria-label", lines.join(" "));
  }

  gift.addEventListener("animationend", () => gift.classList.remove("wiggle", "wiggle2"));
  gift.addEventListener("click", () => {
    Sound.autoStart();
    if (giftOpen) {
      const [x, y] = centerOf(gift, 0.4);
      Confetti.burst(x, y, 40, 0.9);
      Sound.sfx.pop();
      return;
    }
    giftTaps++;
    const taps = C.mochi.giftTaps || [];
    if (giftTaps <= taps.length && giftTaps < 3) {
      gift.classList.remove("wiggle", "wiggle2");
      void gift.offsetWidth;
      gift.classList.add(giftTaps === 1 ? "wiggle" : "wiggle2");
      Sound.sfx.boing();
      say(1, taps[giftTaps - 1], true);
      giftHint.textContent = giftTaps === 1 ? "again! 👆👆" : "one more!! 👆👆👆";
      return;
    }
    openGift();
  });

  function openGift() {
    giftOpen = true;
    gift.classList.remove("wiggle", "wiggle2");
    gift.classList.add("open");
    gift.setAttribute("aria-label", "Gift opened! Tap for more confetti");
    $("#p1").classList.add("opened");
    Sound.sfx.pop();
    Sound.sfx.tada();
    const [x, y] = centerOf(gift, 0.35);
    Confetti.burst(x, y, 150, 1.25);
    setTimeout(() => Confetti.rain(70), 300);
    say(1, C.mochi.giftOpen, true);
    const ep = epoch;
    setTimeout(() => { if (ep === epoch) showActions(1); }, 1400);
  }

  /* =========================================================
     PAGE 2 — official birthday report
     ========================================================= */
  function buildReport() {
    const ul = $("#stats");
    ul.innerHTML = "";
    (C.report || []).forEach((item) => {
      const li = document.createElement("li");
      li.className = "stat";
      li.innerHTML =
        '<div class="stat-top"><span class="stat-label"></span><span class="stat-val">0%</span></div>' +
        '<div class="bar"><div class="fill"></div></div><div class="stat-note"></div>';
      $(".stat-label", li).textContent = fill(item.label);
      $(".stat-note", li).textContent = fill(item.note || "");
      ul.appendChild(li);
    });
  }

  function countUp(el, from, to, ms) {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))) + "%";
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const showNote = (row, item) => {if (item.note) row.classList.add("noted");};
  async function animateStat(row, item) {
    row.classList.add("show");
    const f = $(".fill", row), v = $(".stat-val", row);
    const val = Number(item.value) || 0;
    await wait(RM ? 0 : 250);

    if (item.gag === "loading") {
      row.classList.add("loading");
      v.textContent = "loading…";
      f.style.width = "38%";
      await wait(RM ? 0 : 1400);
      row.classList.remove("loading");
      row.classList.add("snail");
      f.style.width = clamp(val, 1, 100) + "%";
      v.textContent = fill(item.text || val + "%");
      Sound.sfx.sad();
      showNote(row, item);
      await wait(RM ? 0 : 700);
      return;
    }

    const first = clamp(val, 0, 100);
    f.style.width = first + "%";
    if (!RM) countUp(v, 0, first, 950);
    await wait(RM ? 0 : 1050);

    if (item.gag === "overflow" && val > 100) {
      row.classList.add("overflow");
      showNote(row, item);
      f.style.width = clamp(val / 100 * 70 + 30, 110, 190) + "%";
      if (!RM) countUp(v, 100, val, 900);
      Sound.sfx.boing();
      await wait(RM ? 0 : 1000);
    }
    if (item.gag === "rainbow") {
      row.classList.add("rainbow");
      Sound.sfx.sparkle();
    }
    v.textContent = fill(item.text || val + "%");
    showNote(row, item);
  }

  async function runReport(ep) {
    const rows = $$("#stats .stat");
    await wait(600);
    for (let i = 0; i < rows.length; i++) {
      if (ep !== epoch) return;
      await animateStat(rows[i], C.report[i]);
      await wait(RM ? 0 : 280);
    }
    if (ep !== epoch) return;
    $("#stamp").classList.add("slam");
    await wait(RM ? 0 : 310);
    Sound.sfx.thunk();
    $("#clipboard").classList.add("thud");
    await wait(900);
    if (ep !== epoch) return;
    say(2, C.mochi.reportDone, true);
    showActions(2);
  }

  /* =========================================================
     PAGE 3 — memory lane polaroids
     ========================================================= */
  const PH_EMOJI = ["📷", "🌸", "🍰", "🦄", "💖", "✨", "🎀", "🌈"];

  function placeholder(i) {
    const d = document.createElement("div");
    d.className = "ph";
    d.innerHTML = PH_EMOJI[i % PH_EMOJI.length] + "<small>too cute to load 🙈</small>";
    return d;
  }

  function buildGarland() {
    const g = $("#garland");
    if (!g) return;
    g.innerHTML =
      '<svg viewBox="0 0 100 28" preserveAspectRatio="none"><path d="M0 4 Q50 44 100 4" fill="none" stroke="#4a2c3d" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
    const n = 12;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const b = document.createElement("span");
      b.className = "bulb";
      b.style.left = t * 100 + "%";
      b.style.top = ((4 + 80 * t * (1 - t)) / 28) * 100 + "%";
      b.style.setProperty("--c", COLORS[i % COLORS.length]);
      b.style.setProperty("--d", (i * 0.17).toFixed(2) + "s");
      g.appendChild(b);
    }
  }

  function buildPolaroids() {
    const box = $("#polaroids");
    if (!box) return;
    box.innerHTML = "";
    C.photos.forEach((ph, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "polaroid";
      b.style.setProperty("--r", rand(-7, 7).toFixed(1) + "deg");
      b.style.setProperty("--d", i * 160 + "ms");

      const tape = document.createElement("span");
      tape.className = "tape";
      tape.style.setProperty("--tc", COLORS[(i + 1) % COLORS.length]);
      tape.style.setProperty("--tr", rand(-8, 8).toFixed(1) + "deg");

      const pic = document.createElement("span");
      pic.className = "pic";
      const img = new Image();
      img.alt = fill(ph.caption) || "A memory";
      img.decoding = "async";
      img.onerror = () => {
        console.warn("📸 Photo not found:", ph.src, "— check the file name in config.js");
        pic.replaceChildren(placeholder(i));
      };
      img.src = ph.src;
      pic.appendChild(img);

      const cap = document.createElement("span");
      cap.className = "cap";
      cap.textContent = fill(ph.caption);

      b.append(tape, pic, cap);
      b.addEventListener("click", () => openLightbox(b));
      b.addEventListener("animationend", (e) => {
        if (e.animationName === "drop") { b.classList.remove("drop"); b.classList.add("landed"); }
      });
      box.appendChild(b);
    });
  }

  function dropPolaroids(ep) {
    const cards = $$(".polaroid");
    cards.forEach((p) => { p.classList.remove("landed"); p.classList.add("drop"); });
    setTimeout(() => { if (ep === epoch) showActions(3); }, RM ? 100 : cards.length * 160 + 1100);
  }

  const lb = $("#lightbox");
  let lbTimer = 0;
  function openLightbox(card) {
    clearTimeout(lbTimer);
    const src = $(".pic", card);
    $("#lbPic").replaceChildren(...Array.from(src.childNodes).map((n) => n.cloneNode(true)));
    $("#lbCap").textContent = $(".cap", card).textContent;
    lb.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add("show")));
    Sound.sfx.pop();
  }
  function closeLightbox() {
    if (lb.hidden) return;
    lb.classList.remove("show");
    lbTimer = setTimeout(() => { lb.hidden = true; }, 300);
  }
  lb.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  /* =========================================================
     PAGE 4 — cake, candles & real blow detection 🌬️
     ========================================================= */
  const cake = {
    done: false, trickUsed: false, relighting: false, nagT: 0,
    listening: false, stream: null, src: null, an: null, buf: null, raf: 0,
    level: 0, floor: 0, floorN: 0, thr: 0, t0: 0, last: 0, acc: 0,
  };
  const blowBtn = $("#blowBtn");
  const cakeStatus = $("#cakeStatus");
  const meter = $("#meter");
  const meterFill = $("#meterFill");

  function drips(x0, x1, y, pattern) {
    const w = (x1 - x0) / pattern.length;
    let d = "";
    pattern.forEach((dep, i) => {
      const xa = x1 - i * w, xb = xa - w, yk = (y + dep / 0.75).toFixed(1);
      d += ` C${(xa - w * 0.08).toFixed(1)} ${yk} ${(xb + w * 0.08).toFixed(1)} ${yk} ${xb.toFixed(1)} ${y}`;
    });
    return d;
  }
  const frosting = (x0, x1, top, base, r, pattern, color) =>
    `<path d="M${x0} ${base} V${top + r} Q${x0} ${top} ${x0 + r} ${top} H${x1 - r} Q${x1} ${top} ${x1} ${top + r} V${base}${drips(x0, x1, base, pattern)} Z" fill="${color}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  function cakeSVG() {
    let s = "";
    s += `<ellipse cx="130" cy="188" rx="124" ry="11" fill="#dfe9ff" stroke="${INK}" stroke-width="3"/>`;
    s += `<ellipse cx="130" cy="183" rx="124" ry="10" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
    s += `<rect x="24" y="112" width="212" height="72" rx="14" fill="#ffb3c8" stroke="${INK}" stroke-width="3"/>`;
    for (let x = 42; x <= 220; x += 22) s += `<circle cx="${x}" cy="164" r="4.2" fill="#fff" opacity=".9"/>`;
    s += frosting(24, 236, 112, 128, 14, [4, 13, 5, 17, 4, 11, 6, 15], "#fff6ec");
    s += `<rect x="56" y="62" width="148" height="56" rx="12" fill="#cdb8ff" stroke="${INK}" stroke-width="3"/>`;
    const spr = [[72, 97, 20], [90, 106, -30], [110, 95, 60], [128, 107, 10], [146, 96, -50], [166, 105, 35], [186, 97, -15], [100, 112, 80], [158, 112, -70]];
    spr.forEach(([x, y, r], i) => {
      s += `<rect x="${x - 4.5}" y="${y - 1.6}" width="9" height="3.2" rx="1.6" fill="${COLORS[i % COLORS.length]}" transform="rotate(${r} ${x} ${y})"/>`;
    });
    s += frosting(56, 204, 62, 76, 12, [3, 10, 4, 13, 3, 9], "#ffd6e4");
    return s;
  }

  function buildCake() {
    $("#cakeSvg").innerHTML = cakeSVG();
    const wrap = $("#candles");
    wrap.innerHTML = "";
    const n = clamp(Math.round(Number(C.candles) || 5), 1, 9);
    for (let i = 0; i < n; i++) {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "candle";
      c.setAttribute("aria-label", `Blow out candle ${i + 1}`);
      c.style.setProperty("--c", COLORS[i % COLORS.length]);
      c.innerHTML = '<span class="wick"></span><span class="flame-holder"><span class="flame"></span></span>';
      c.addEventListener("click", () => { Sound.autoStart(); blowOut(c); });
      wrap.appendChild(c);
    }
    updateGlow();
  }

  const litCandles = () => $$("#candles .candle:not(.out)");
  function updateGlow() {
    const all = $$("#candles .candle").length || 1;
    $("#cakeStage").style.setProperty("--glow", (litCandles().length / all).toFixed(2));
  }

  function smoke(candle) {
    for (let i = 0; i < 3; i++) {
      const s = document.createElement("span");
      s.className = "smoke";
      s.style.setProperty("--sx", rand(-16, 16).toFixed(0) + "px");
      s.style.setProperty("--sd", i * 0.15 + "s");
      candle.appendChild(s);
      setTimeout(() => s.remove(), 2200);
    }
  }

  function enterCake() {
    cakeStatus.textContent = "or just tap the candles 👆";
  }

  function blowOut(candle) {
    if (cake.done || cake.relighting || !candle || candle.classList.contains("out")) return;
    candle.classList.remove("relight");
    candle.classList.add("out");
    candle.setAttribute("aria-label", "Candle blown out");
    $(".flame-holder", candle).style.transform = "";
    smoke(candle);
    Sound.sfx.puff();
    updateGlow();
    clearTimeout(cake.nagT);
    if (!litCandles().length) { allOut(); return; }
    const ep = epoch;
    cake.nagT = setTimeout(() => {
      if (ep === epoch && !cake.done && litCandles().length) say(4, C.mochi.cakeNag, true);
    }, 6000);
  }

  async function allOut() {
    const ep = epoch;
    if (C.trickCandle !== false && !cake.trickUsed) {
      // 😈 the classic trick candle
      cake.trickUsed = true;
      cake.relighting = true;
      await wait(900);
      if (ep !== epoch) return;
      const c = pick($$("#candles .candle"));
      c.classList.remove("out");
      void c.offsetWidth;
      c.classList.add("relight");
      c.setAttribute("aria-label", "Trick candle! Blow it out");
      updateGlow();
      Sound.sfx.sparkle();
      say(4, C.mochi.trick, true);
      await wait(1200); // grace period so a long blow doesn't instantly kill it
      if (ep !== epoch) return;
      cake.acc = 0;
      cake.relighting = false;
      return;
    }

    cake.done = true;
    clearTimeout(cake.nagT);
    stopListening();
    blowBtn.hidden = true;
    meter.hidden = true;
    cakeStatus.textContent = "…";
    const p4 = $("#p4");
    p4.classList.add("dim");
    await wait(1300);
    if (ep !== epoch) return;
    p4.classList.remove("dim");
    const [x, y] = centerOf($("#cakeStage"), 0.3);
    Confetti.burst(x, y, 170, 1.35);
    setTimeout(() => Confetti.rain(120), 250);
    Sound.release();
    Sound.sfx.tada();
    cakeStatus.textContent = "🎉 Yaaay! Your wish is official! 🎉";
    say(4, C.mochi.cakeDone, true);
    await wait(1300);
    if (ep === epoch) showActions(4);
  }

  function micFallback() {
    blowBtn.hidden = true;
    meter.hidden = true;
    cakeStatus.textContent = fill(C.mochi.micFallback || "Tap each candle to blow it out! 👆");
  }

  async function startListening() {
    if (cake.listening || cake.done) return;
    Sound.autoStart();
    const ctx = Sound.unlock();
    if (!ctx || !window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micFallback();
      return;
    }
    const ep = epoch;
    blowBtn.disabled = true;
    blowBtn.textContent = "Asking for the mic… 🎤";
    cakeStatus.textContent = "Allow the microphone so I can hear you blow!";
    Sound.hold();

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch (err) {
      Sound.release();
      blowBtn.disabled = false;
      micFallback();
      return;
    }
    if (ep !== epoch || cake.done || cur !== 4) {
      stream.getTracks().forEach((t) => t.stop());
      Sound.release();
      return;
    }
    try { await ctx.resume(); } catch (e) { /* ignore */ }

    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    an.smoothingTimeConstant = 0.2;
    src.connect(an);
    Object.assign(cake, {
      listening: true, stream, src, an,
      buf: an.getFloatTimeDomainData ? new Float32Array(an.fftSize) : new Uint8Array(an.fftSize),
      level: 0, floor: 0, floorN: 0, thr: 0, acc: 0,
      t0: performance.now(), last: performance.now(),
    });
    blowBtn.hidden = true;
    meter.hidden = false;
    cakeStatus.textContent = "Shhh… listening 🤫";
    cake.raf = requestAnimationFrame(listenLoop);
  }

  function readRms() {
    const { an, buf } = cake;
    let sum = 0;
    if (buf instanceof Float32Array) {
      an.getFloatTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    } else {
      an.getByteTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
    }
    return Math.sqrt(sum / buf.length);
  }

  function listenLoop(now) {
    if (!cake.listening) return;
    const rms = readRms();
    const dt = Math.min(0.1, (now - cake.last) / 1000);
    cake.last = now;
    cake.level = cake.level * 0.7 + rms * 0.3;

    if (now - cake.t0 < 600) {
      // measure the room's background noise first
      cake.floor += rms;
      cake.floorN++;
    } else {
      if (!cake.thr) {
        const f = cake.floor / Math.max(1, cake.floorN);
        cake.thr = clamp(f * 3.5 + 0.04, 0.08, 0.25);
        cakeStatus.textContent = "Now BLOW! 🌬️💨";
      }
      const ratio = cake.level / cake.thr;
      meterFill.style.width = Math.min(100, (ratio / 1.6) * 100) + "%";

      // flames lean & shrink with your breath
      const lean = clamp((ratio - 0.3) * 24, 0, 40);
      litCandles().forEach((c) => {
        $(".flame-holder", c).style.transform = lean > 0
          ? `rotate(${-(lean + rand(-4, 4)).toFixed(1)}deg) scale(${(1 - lean / 130).toFixed(2)}, ${(1 - lean / 90).toFixed(2)})`
          : "";
      });

      if (!cake.relighting) {
        if (ratio >= 1) cake.acc += dt * Math.min(ratio, 3);
        else cake.acc = Math.max(0, cake.acc - dt * 1.2);
        if (cake.acc > 0.35) {
          const lit = litCandles();
          if (lit.length) blowOut(pick(lit));
          cake.acc = 0.12;
        }
      }
    }
    cake.raf = requestAnimationFrame(listenLoop);
  }

  function stopListening() {
    cake.listening = false;
    cancelAnimationFrame(cake.raf);
    if (cake.stream) cake.stream.getTracks().forEach((t) => t.stop());
    try { if (cake.src) cake.src.disconnect(); } catch (e) { /* ignore */ }
    cake.stream = cake.src = cake.an = null;
    cake.thr = 0;
    $$("#candles .flame-holder").forEach((h) => { h.style.transform = ""; });
  }

  blowBtn.addEventListener("click", startListening);

  function resetCake() {
    stopListening();
    clearTimeout(cake.nagT);
    Object.assign(cake, { done: false, trickUsed: false, relighting: false, acc: 0 });
    buildCake();
    blowBtn.hidden = false;
    blowBtn.disabled = false;
    blowBtn.textContent = "I'm ready to blow 🌬️";
    meter.hidden = true;
    meterFill.style.width = "0";
    cakeStatus.textContent = "";
    $("#p4").classList.remove("dim");
  }

  /* =========================================================
     PAGE 5 — envelope, typewriter letter & balloons
     ========================================================= */
  const envelope = $("#envelope");
  const letter = $("#letter");
  const skipHint = $("#skipHint");
  let envOpened = false, letterSkip = false;

  envelope.addEventListener("click", openEnvelope);
  letter.addEventListener("click", () => { letterSkip = true; });

  async function openEnvelope() {
    if (envOpened) return;
    envOpened = true;
    const ep = epoch;
    Sound.autoStart();
    Sound.sfx.pop();
    envelope.classList.add("open");
    await wait(RM ? 0 : 650);
    if (ep !== epoch) return;
    envelope.classList.add("out");
    Sound.sfx.sparkle();
    await wait(RM ? 0 : 1000);
    if (ep !== epoch) return;
    $("#envStage").classList.add("gone");
    await wait(RM ? 0 : 450);
    if (ep !== epoch) return;
    $("#envStage").hidden = true;
    letter.classList.add("show");
    skipHint.hidden = false;
    await typeLetter(ep);
    if (ep !== epoch) return;
    skipHint.hidden = true;
    say(5, C.mochi.letterDone, true);
    Confetti.rain(170);
    Sound.sfx.tada();
    startBalloons(ep);
    showActions(5);
  }

  async function typeLetter(ep) {
    const body = $("#letterBody");
    body.innerHTML = "";
    letterSkip = false;
    const L = C.letter;
    const parts = [
      ["greet", L.greeting],
      ...(L.paragraphs || []).map((p) => ["", p]),
      ["closing", L.signoff],
      ["sign", L.sign],
      ["ps", L.ps],
    ].filter(([, t]) => t);

    const caret = document.createElement("span");
    caret.className = "caret";
    const page = $("#p5");
    let n = 0;

    for (const [cls, text] of parts) {
      const p = document.createElement("p");
      if (cls) p.className = cls;
      const tn = document.createTextNode("");
      p.append(tn, caret);
      body.appendChild(p);
      const chars = Array.from(fill(text));
      for (let i = 0; i < chars.length; i++) {
        if (ep !== epoch) return;
        if (letterSkip || RM) { tn.data = chars.join(""); break; }
        tn.data += chars[i];
        const ch = chars[i];
        if (++n % 12 === 0) keepVisible(caret, page);
        await wait(/[.!?]/.test(ch) ? 230 : /[,;:—]/.test(ch) ? 110 : 24);
      }
      keepVisible(caret, page);
      await wait(letterSkip || RM ? 0 : 280);
    }
    caret.remove();
  }

  function keepVisible(el, scroller) {
    const r = el.getBoundingClientRect();
    const over = r.bottom - (window.innerHeight - 90);
    if (over > 0) scroller.scrollBy({ top: over, behavior: RM ? "auto" : "smooth" });
  }

  let balloonTimer = 0, pops = 0;
  function startBalloons(ep) {
    if (RM) return;
    stopBalloons();
    pops = 0;
    const tick = () => {
      if (ep !== epoch) return;
      if ($$(".balloon-wrap").length < 9) spawnBalloon();
      balloonTimer = setTimeout(tick, rand(500, 1150));
    };
    tick();
  }
  function stopBalloons() { clearTimeout(balloonTimer); }

  function spawnBalloon() {
    const wrap = document.createElement("div");
    wrap.className = "balloon-wrap";
    wrap.style.left = rand(3, 86).toFixed(1) + "%";
    wrap.style.setProperty("--t", rand(7, 11).toFixed(1) + "s");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "balloon";
    b.setAttribute("aria-label", "Pop the balloon");
    b.style.setProperty("--c", pick(COLORS));
    const pop = (e) => {
      if (e) e.preventDefault();
      if (b.classList.contains("popped")) return;
      b.classList.add("popped");
      const [x, y] = centerOf(b);
      Confetti.burst(x, y, 26, 0.7);
      Sound.sfx.pop();
      pops++;
      if (pops === 5 && C.mochi.balloons) say(5, C.mochi.balloons, true);
      setTimeout(() => wrap.remove(), 220);
    };
    b.addEventListener("pointerdown", pop);
    b.addEventListener("click", () => pop());
    wrap.appendChild(b);
    wrap.addEventListener("animationend", (e) => { if (e.target === wrap) wrap.remove(); });
    $("#balloons").appendChild(wrap);
  }

  function resetLetter() {
    envOpened = false;
    letterSkip = false;
    envelope.classList.remove("open", "out");
    const stage = $("#envStage");
    stage.hidden = false;
    stage.classList.remove("gone");
    letter.classList.remove("show");
    $("#letterBody").innerHTML = "";
    skipHint.hidden = true;
  }

  /* =========================================================
     REPLAY
     ========================================================= */
  function replay() {
    epoch++;
    stopListening();
    Sound.release();
    stopBalloons();
    $("#balloons").innerHTML = "";
    Confetti.clear();
    closeLightbox();

    giftTaps = 0;
    giftOpen = false;
    gift.classList.remove("open", "wiggle", "wiggle2");
    gift.setAttribute("aria-label", "Open the gift");
    $("#p1").classList.remove("opened");
    giftHint.textContent = "tap the box 👆";

    buildReport();
    $("#stamp").classList.remove("slam");
    $("#clipboard").classList.remove("thud");

    $$(".polaroid").forEach((p) => p.classList.remove("drop", "landed"));
    resetCake();
    resetLetter();

    $$(".actions").forEach((a) => a.classList.remove("show"));
    initBubbles();
    go(ORDER[0]);
  }
  $$("[data-replay]").forEach((b) => b.addEventListener("click", replay));

  /* =========================================================
     FLOATING BACKGROUND + INIT
     ========================================================= */
  function buildFloaties() {
    if (RM) return;
    const box = $("#floaties");
    const glyphs = ["♥", "✦", "✿", "★", "♥", "●"];
    const n = window.innerWidth < 600 ? 10 : 18;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "floaty";
      s.textContent = pick(glyphs);
      s.style.setProperty("--x", rand(0, 96).toFixed(1) + "%");
      s.style.setProperty("--s", rand(12, 28).toFixed(0) + "px");
      s.style.setProperty("--c", pick(COLORS));
      s.style.setProperty("--o", rand(0.35, 0.7).toFixed(2));
      const t = rand(14, 26);
      s.style.setProperty("--t", t.toFixed(1) + "s");
      s.style.setProperty("--d", (-rand(0, t)).toFixed(1) + "s");
      box.appendChild(s);
    }
  }

  document.title = `Happy Birthday, ${NAME}! 🎂`;
  $$(".js-name").forEach((el) => { el.textContent = NAME; });
  $$(".mochi").forEach((el) => {
    el.innerHTML = MOCHI_SVG;
    el.addEventListener("animationend", (e) => { if (e.animationName === "mochiJump") el.classList.remove("jump"); });
  });
  buildWavy();
  buildReport();
  buildGarland();
  buildPolaroids();
  buildCake();
  buildFloaties();
  renderDots();
  initBubbles();
  document.body.dataset.page = cur;
})();
