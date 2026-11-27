gdjs.level_321Code = {};
gdjs.level_321Code.localVariables = [];
gdjs.level_321Code.idToCallbackMap = new Map();
gdjs.level_321Code.GDsoallevel1Objects1= [];
gdjs.level_321Code.GDuiquestObjects1= [];
gdjs.level_321Code.GDstoryObjects1= [];
gdjs.level_321Code.GDjudulalurObjects1= [];
gdjs.level_321Code.GDMulaiObjects1= [];
gdjs.level_321Code.GDcharacterObjects1= [];
gdjs.level_321Code.GDtilesetObjects1= [];
gdjs.level_321Code.GDtileset2Objects1= [];
gdjs.level_321Code.GDtileset3Objects1= [];
gdjs.level_321Code.GDgateObjects1= [];
gdjs.level_321Code.GDterminalObjects1= [];
gdjs.level_321Code.GDbg1Objects1= [];
gdjs.level_321Code.GDcardObjects1= [];
gdjs.level_321Code.GDgrey_9595buttonObjects1= [];
gdjs.level_321Code.GDbg2Objects1= [];
gdjs.level_321Code.GDui1Objects1= [];
gdjs.level_321Code.GDcardaccessObjects1= [];
gdjs.level_321Code.GDxbuttonObjects1= [];
gdjs.level_321Code.GDxObjects1= [];
gdjs.level_321Code.GDuibuatjawabanObjects1= [];
gdjs.level_321Code.GDsystemlockedObjects1= [];
gdjs.level_321Code.GDsoallevel2Objects1= [];
gdjs.level_321Code.GDjawabanObjects1= [];
gdjs.level_321Code.GDSmallGreyButtonObjects1= [];
gdjs.level_321Code.GDfeedbacktextObjects1= [];
gdjs.level_321Code.GDinputjawabObjects1= [];
gdjs.level_321Code.GDbg3Objects1= [];
gdjs.level_321Code.GDhealthbarObjects1= [];
gdjs.level_321Code.GDcoinObjects1= [];
gdjs.level_321Code.GDcoinCounterObjects1= [];
gdjs.level_321Code.GDplayagainObjects1= [];
gdjs.level_321Code.GDboosterObjects1= [];
gdjs.level_321Code.GDboosteruiObjects1= [];
gdjs.level_321Code.GDcurrencymenuObjects1= [];
gdjs.level_321Code.GDExchange_9595Booster_9595Objects1= [];
gdjs.level_321Code.GDexchangebuttonObjects1= [];
gdjs.level_321Code.GD_95951nyawaObjects1= [];
gdjs.level_321Code.GD_959550_9595boosterObjects1= [];
gdjs.level_321Code.GDkointakcukupObjects1= [];
gdjs.level_321Code.GDenemyObjects1= [];
gdjs.level_321Code.GDenemybulletObjects1= [];


gdjs.level_321Code.userFunc0x28ec0a0 = function GDJSInlineCode(runtimeScene) {
"use strict";

(function () {
  const sc = runtimeScene, g = sc.getGame();
  const isLevel = /^level\s*\d/i.test(sc.getName());
  let names = [];
  try { sc.getAllLayerNames(names); } catch (e) { names = [""]; }
  names.forEach((nm) => {
    if (isLevel && !/^ui/i.test(nm)) return;   // layer dunia di level diatur oleh kamera ikut-karakter
    const l = sc.getLayer(nm);
    if (l) { l.setCameraX(640); l.setCameraY(360); }
  });
  if (isLevel) return;
  
  const s = Math.max(1, g.getGameResolutionWidth() / 1280, g.getGameResolutionHeight() / 720);
  ["bg", "bg1", "bg2", "bg3"].forEach((n) => (sc.getObjects(n) || []).forEach((o) => {
    if (!o.__ztoBg) o.__ztoBg = { x: o.getX(), y: o.getY(), w: o.getWidth(), h: o.getHeight() };
    const b = o.__ztoBg;
    o.setWidth(b.w * s); o.setHeight(b.h * s);
    o.setPosition(640 + (b.x - 640) * s, 360 + (b.y - 360) * s);
  }));
})();

const scene = runtimeScene;
const game = scene.getGame();
const im = game.getInputManager();
const O = (n) => scene.getObjects(n) || [];

if (!game.__ztoAudio) {
    game.__ztoAudio = (() => {
        const MUSIC_VOL = 0.5, SFX_VOL = 0.9;
        const A = { ctx: null, muted: false, track: null, cur: "", timer: null };
        const AC = window.AudioContext || window.webkitAudioContext;
        const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

        const ensure = () => {
            if (!AC) return false;
            try {
                if (!A.ctx) {
                    const c = (A.ctx = new AC());
                    A.master = c.createGain(); A.master.gain.value = A.muted ? 0 : 0.8; A.master.connect(c.destination);
                    A.mus = c.createGain(); A.mus.gain.value = MUSIC_VOL; A.mus.connect(A.master);
                    A.sfxBus = c.createGain(); A.sfxBus.gain.value = SFX_VOL; A.sfxBus.connect(A.master);
                    const len = c.sampleRate, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
                    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
                    A.noise = buf;
                }
                if (A.ctx.state === "suspended") A.ctx.resume().catch(() => { });
                return true;
            } catch (e) { console.error("[ZTO] audio gagal:", e); return false; }
        };

        const tone = (t, f, dur, type, vol, dest, o) => {
            o = o || {};
            const c = A.ctx, osc = c.createOscillator(), g = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(f, t);
            if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.slide), t + dur);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + (o.attack || 0.006));
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            let out = g;
            osc.connect(g);
            if (o.lp) { const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = o.lp; g.connect(lp); out = lp; }
            out.connect(dest);
            osc.start(t); osc.stop(t + dur + 0.03);
        };
        const noise = (t, dur, vol, dest, hp) => {
            const c = A.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
            s.buffer = A.noise; f.type = "highpass"; f.frequency.value = hp;
            g.gain.setValueAtTime(Math.max(0.0002, vol), t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            s.connect(f); f.connect(g); g.connect(dest);
            s.start(t); s.stop(t + dur + 0.03);
        };
        const kick = (t, vol, dest) => tone(t, 150, 0.14, "sine", vol, dest, { slide: 42 });

        // ----- musik -----
        const MIN = [0, 3, 5, 7, 10], MAJ = [0, 2, 4, 7, 9];
        const TRACKS = {
            opening: { bpm: 84, roots: [45, 41, 48, 43], q: "mMMM", pad: 1, bass: "calm", arp: 2, drums: "none", lead: 0, seed: 3, loop: true },
            bgm1: { bpm: 112, roots: [40, 36, 43, 38], q: "mMMM", pad: 1, bass: "calm", arp: 2, drums: "soft", lead: 1, seed: 11, loop: true },
            bgm2: { bpm: 124, roots: [38, 34, 41, 36], q: "mMMM", pad: 0, bass: "drive", arp: 1, drums: "drive", lead: 1, seed: 23, loop: true },
            bgm3: { bpm: 136, roots: [36, 32, 39, 34], q: "mMMM", pad: 0, bass: "drive", arp: 1, drums: "drive+", lead: 1, seed: 37, loop: true },
            victory: {
                bpm: 104, roots: [48, 55, 45, 41], q: "MMmM", pad: 1, bass: "calm", arp: 2, drums: "soft", lead: 1, seed: 5, loop: true, major: true, leadBase: 72,
                introLen: 2.6, introType: "square", introVol: 0.13,
                intro: [[0, 72, .15], [.17, 76, .15], [.34, 79, .15], [.51, 84, .55], [1.15, 79, .15], [1.32, 84, .15], [1.49, 88, .9]]
            },
            gameover: {
                bpm: 60, roots: [], q: "", loop: false, introLen: 0, introType: "sawtooth", introVol: 0.12, introLp: 900,
                intro: [[0, 69, .55], [.6, 67, .55], [1.2, 65, .55], [1.8, 64, 1.8], [0, 33, 3.6, "sine", .2], [0, 45, 3.6, "triangle", .08]]
            },
        };
        const buildLead = (S) => {
            const lead = {};
            if (!S.lead) return lead;
            let seed = S.seed;
            const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
            const scale = S.major ? MAJ : MIN;
            const base = S.leadBase || S.roots[0] + 36;
            const note = (i) => base + scale[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
            const motif = (start) => {
                let idx = start; const m = [];
                for (let k = 0; k < 8; k++) {
                    if (rnd() < 0.28) { m.push(null); continue; }
                    idx += [-2, -1, 0, 1, 2][Math.floor(rnd() * 5)];
                    idx = Math.max(-2, Math.min(7, idx));
                    m.push(idx);
                }
                return m;
            };
            const m1 = motif(2), m2 = motif(4), m3 = m1.slice(0, 5).concat(motif(3).slice(5));
            [m1, m1, m2, m3].forEach((m, bar) => m.forEach((n, k) => { if (n !== null) lead[bar * 16 + k * 2] = note(n); }));
            return lead;
        };
        const stepOf = (T, s, t) => {
            const S = T.spec, spb = 60 / S.bpm / 4, d = T.gain;
            const bar = Math.floor(s / 16) % S.roots.length, pos = s % 16;
            const root = S.roots[bar], third = S.q[bar] === "m" ? 3 : 4, chord = [0, third, 7, 12];
            if (S.pad && pos === 0) [0, third, 7].forEach((iv) => tone(t, mtof(root + 24 + iv), spb * 15, "triangle", 0.05, d, { attack: 0.5 }));
            if (S.bass === "calm") {
                if (pos === 0 || pos === 8) tone(t, mtof(root), spb * 7, "triangle", 0.28, d);
            } else if ([0, 3, 6, 8, 11, 14].indexOf(pos) >= 0) {
                tone(t, mtof(root + (pos === 6 || pos === 14 ? 12 : 0)), spb * 2.2, "sawtooth", 0.11, d, { lp: 700 });
            }
            if (S.arp && pos % S.arp === 0) {
                const n = root + 24 + chord[Math.floor(s / S.arp) % 4];
                tone(t, mtof(n), spb * S.arp * 0.9, "square", 0.04, d);
            }
            const ld = T.lead[s % (16 * S.roots.length)];
            if (ld !== undefined) tone(t, mtof(ld), spb * 1.9, "square", 0.06, d, { attack: 0.01 });
            const dr = S.drums;
            if (dr === "soft") {
                if (pos === 0 || pos === 8) kick(t, 0.45, d);
                if (pos % 4 === 2) noise(t, 0.04, 0.05, d, 7000);
            } else if (dr === "drive" || dr === "drive+") {
                if (pos % 4 === 0 || (dr === "drive+" && pos === 10)) kick(t, 0.5, d);
                if (pos === 4 || pos === 12) { noise(t, 0.12, 0.22, d, 1500); tone(t, 190, 0.08, "triangle", 0.15, d); }
                if (pos % 2 === 0 || (dr === "drive+" && bar === 3)) noise(t, 0.035, pos % 4 === 2 ? 0.06 : 0.03, d, 8000);
            }
        };
        const tick = () => {
            const T = A.track;
            if (!A.ctx || !T || T.stopped || A.ctx.state !== "running") return;
            const spb = 60 / T.spec.bpm / 4, until = A.ctx.currentTime + 0.2;
            while (T.body && T.nextT < until) {
                stepOf(T, T.step, T.nextT);
                T.nextT += spb; T.step++;
                if (!T.spec.loop && T.step >= 16 * T.spec.roots.length) { T.body = false; }
            }
        };
        A._tick = tick;
        const fadeOut = (T, sec) => {
            if (!T || T.stopped) return;
            T.stopped = true;
            try {
                const now = A.ctx.currentTime;
                T.gain.gain.cancelScheduledValues(now);
                T.gain.gain.setTargetAtTime(0.0001, now, sec / 3);
                setTimeout(() => { try { T.gain.disconnect(); } catch (e) { } }, sec * 1000 + 500);
            } catch (e) { }
        };
        A.music = (name) => {
            if (A.cur === name && A.track && !A.track.stopped) return;
            A.cur = name;
            if (!ensure()) return;
            const S = TRACKS[name];
            if (!S) { console.warn("[ZTO] musik tidak ada:", name); return; }
            fadeOut(A.track, 0.5);
            const c = A.ctx, now = c.currentTime + 0.05;
            const gain = c.createGain();
            gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(1, now + 0.2);
            gain.connect(A.mus);
            const T = (A.track = { spec: S, gain, lead: buildLead(S), step: 0, nextT: now + (S.introLen || 0), body: S.roots.length > 0, stopped: false });
            (S.intro || []).forEach((e) => tone(now + e[0], mtof(e[1]), e[2], e[3] || S.introType, e[4] || S.introVol, gain, { lp: S.introLp }));
            if (!A.timer) A.timer = setInterval(tick, 30);
        };
        A.stopMusic = (sec) => { A.cur = ""; if (A.ctx) fadeOut(A.track, sec || 0.5); };

        // ----- efek suara -----
        const SFX = {
            card: (t, d) => [784, 988, 1319, 1568].forEach((f, i) => tone(t + i * 0.07, f, 0.14, "square", 0.16, d)),
            terminal: (t, d) => { tone(t, 660, 0.07, "square", 0.16, d); tone(t + 0.09, 880, 0.07, "square", 0.16, d); tone(t + 0.18, 1320, 0.14, "square", 0.14, d); noise(t, 0.03, 0.1, d, 4000); },
            denied: (t, d) => { tone(t, 150, 0.28, "sawtooth", 0.2, d, { slide: 90, lp: 800 }); },
            wrong: (t, d) => { tone(t, 220, 0.14, "square", 0.18, d, { slide: 160 }); tone(t + 0.16, 160, 0.26, "square", 0.18, d, { slide: 90 }); },
            correct: (t, d) => [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.08, f, 0.2, "square", 0.15, d)),
            hurt: (t, d) => { tone(t, 320, 0.4, "sawtooth", 0.2, d, { slide: 55, lp: 1200 }); noise(t, 0.25, 0.18, d, 500); },
            gate: (t, d) => {
                tone(t, 90, 0.9, "sawtooth", 0.16, d, { slide: 360, lp: 900, attack: 0.1 });
                noise(t, 0.9, 0.12, d, 250);
                tone(t + 0.9, 110, 0.18, "sine", 0.4, d, { slide: 60 });
                tone(t + 0.95, 880, 0.3, "square", 0.12, d); tone(t + 1.05, 1318, 0.5, "square", 0.12, d);
            },
            select: (t, d) => { tone(t, 880, 0.06, "square", 0.14, d); tone(t + 0.07, 1320, 0.1, "square", 0.14, d); },
        };
        A.sfx = (name, delay) => {
            if (!ensure() || !SFX[name]) return;
            try { SFX[name](A.ctx.currentTime + (delay || 0) + 0.01, A.sfxBus); } catch (e) { console.error("[ZTO] sfx gagal:", name, e); }
        };

        // bangunkan audio saat pemain pertama kali klik / menekan tombol; M = mute
        const wake = () => { if (A.ctx && A.ctx.state === "suspended") A.ctx.resume().catch(() => { }); else if (!A.ctx && A.cur) ensure(); };
        ["pointerdown", "keydown", "touchstart"].forEach((ev) => window.addEventListener(ev, wake, true));
        window.addEventListener("keydown", (e) => {
            const tg = e.target && e.target.tagName;
            if ((e.key === "m" || e.key === "M") && !(tg === "INPUT" || tg === "TEXTAREA")) {
                A.muted = !A.muted;
                if (A.master) A.master.gain.value = A.muted ? 0 : 0.8;
            }
        });
        return A;
    })();
}
const ZA = game.__ztoAudio;

// ---------- KONTROL SENTUH (HP): joystick + tombol, muncul hanya di perangkat layar sentuh ----------
// Joystick kiri = jalan (geser atas = lompat). Tombol kanan: LOMPAT, SERANG (A), TERMINAL (Q), TUKAR (W).
// Dipakai bersama semua level; tombol disembunyikan saat panel (terminal / tukar koin / story) terbuka.
if (!game.__ztoTouch) {
  game.__ztoTouch = (() => {
    const T = { keys: {}, taps: {}, stickUp: false, ready: false, enabled: false, wantShow: false, panelHidden: false };
    let root = null, knob = null;
    const coarse = () => { try { return window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0; } catch (e) { return false; } };
    T.consume = (c) => { if (T.taps[c]) { T.taps[c] = false; return true; } return false; };
    T.release = () => {
      [37, 38, 39, 65, 81, 87].forEach((c) => { T.keys[c] = false; T.taps[c] = false; });
      T.stickUp = false;
      if (knob) knob.style.transform = "";
      if (root) root.querySelectorAll(".zt-btn.on").forEach((b) => b.classList.remove("on"));
    };
    const build = () => {
      if (T.ready || typeof document === "undefined" || !document.body) return;
      T.ready = true;
      const st = document.createElement("style");
      st.textContent =
        "#zto-touch{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:99999;display:none;" +
        "font-family:monospace;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none;--s:min(17vmin,88px)}" +
        "#zto-touch .zt-ctl{pointer-events:auto;touch-action:none}" +
        "#zto-touch.zt-hide .zt-ctl{display:none}" +
        "#zto-touch .zt-stick{position:absolute;left:4vmin;bottom:4vmin;width:min(30vmin,150px);height:min(30vmin,150px);border-radius:50%;" +
        "background:rgba(0,170,255,.18);border:3px solid rgba(0,200,255,.55)}" +
        "#zto-touch .zt-knob{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23% 0 0 -23%;border-radius:50%;" +
        "background:rgba(0,220,255,.55);border:2px solid rgba(255,255,255,.7)}" +
        "#zto-touch .zt-btn{position:absolute;width:var(--s);height:var(--s);border-radius:50%;display:flex;align-items:center;justify-content:center;" +
        "text-align:center;font-weight:bold;font-size:calc(var(--s)*.17);line-height:1.1;color:#fff;background:rgba(0,40,90,.55);border:3px solid rgba(0,200,255,.7)}" +
        "#zto-touch .zt-btn.on{background:rgba(255,160,0,.75);border-color:#ffd27a}" +
        "#zto-touch .zt-jump{right:3vmin;bottom:3vmin}" +
        "#zto-touch .zt-atk{right:calc(5vmin + var(--s));bottom:6vmin}" +
        "#zto-touch .zt-q{right:3vmin;bottom:calc(5vmin + var(--s))}" +
        "#zto-touch .zt-w{right:calc(5vmin + var(--s));bottom:calc(8vmin + var(--s))}" +
        "#zto-touch .zt-rotate{display:none;position:absolute;left:0;right:0;top:40%;text-align:center;color:#fff;background:rgba(0,0,0,.7);padding:14px;font-size:18px}" +
        "@media (orientation:portrait){#zto-touch .zt-rotate{display:block}}";
      document.head.appendChild(st);
      root = document.createElement("div");
      root.id = "zto-touch";
      root.innerHTML =
        '<div class="zt-rotate">Putar HP ke mode landscape untuk bermain</div>' +
        '<div class="zt-ctl zt-stick"><div class="zt-knob"></div></div>' +
        '<div class="zt-ctl zt-btn zt-jump" data-k="38">LOMPAT</div>' +
        '<div class="zt-ctl zt-btn zt-atk" data-k="65">SERANG</div>' +
        '<div class="zt-ctl zt-btn zt-q" data-k="81">TERMINAL</div>' +
        '<div class="zt-ctl zt-btn zt-w" data-k="87">TUKAR KOIN</div>';
      document.body.appendChild(root);
      root.addEventListener("contextmenu", (e) => e.preventDefault());
      // tombol biasa (tahan = key aktif; sekali ketuk tetap terhitung 1 kali tekan)
      root.querySelectorAll(".zt-btn").forEach((el) => {
        const code = +el.getAttribute("data-k");
        el.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          try { el.setPointerCapture(e.pointerId); } catch (err) {}
          T.keys[code] = true; T.taps[code] = true; el.classList.add("on");
        });
        const up = () => { T.keys[code] = false; el.classList.remove("on"); };
        ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => el.addEventListener(ev, up));
      });
      // joystick
      const base = root.querySelector(".zt-stick");
      knob = root.querySelector(".zt-knob");
      let pid = null, bx = 0, by = 0, R = 1;
      const setFrom = (e) => {
        let dx = (e.clientX - bx) / R, dy = (e.clientY - by) / R;
        const m = Math.hypot(dx, dy);
        if (m > 1) { dx /= m; dy /= m; }
        knob.style.transform = "translate(" + dx * R * 0.55 + "px," + dy * R * 0.55 + "px)";
        T.keys[37] = dx < -0.3; T.keys[39] = dx > 0.3; T.stickUp = dy < -0.65;
      };
      base.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const r = base.getBoundingClientRect();
        bx = r.left + r.width / 2; by = r.top + r.height / 2; R = r.width / 2;
        pid = e.pointerId;
        try { base.setPointerCapture(pid); } catch (err) {}
        setFrom(e);
      });
      base.addEventListener("pointermove", (e) => { if (e.pointerId === pid) setFrom(e); });
      const end = (e) => {
        if (e.pointerId !== pid) return;
        pid = null; knob.style.transform = "";
        T.keys[37] = false; T.keys[39] = false; T.stickUp = false;
      };
      ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => base.addEventListener(ev, end));
      if (T.panelHidden) root.classList.add("zt-hide");
    };
    T.apply = () => {
      if (T.enabled && T.wantShow) build();
      if (root) root.style.display = T.enabled && T.wantShow ? "block" : "none";
    };
    T.show = (v) => {
      T.wantShow = !!v;
      if (v && coarse()) T.enabled = true;
      if (!v) T.release();
      T.apply();
    };
    T.panel = (hide) => {
      hide = !!hide;
      if (T.panelHidden === hide) return;
      T.panelHidden = hide;
      if (hide) T.release();
      if (root) root.classList.toggle("zt-hide", hide);
    };
    // layar sentuh terdeteksi saat pertama kali disentuh (untuk perangkat yang tidak terdeteksi di awal)
    window.addEventListener("touchstart", () => { if (!T.enabled) { T.enabled = true; T.apply(); } }, { passive: true, capture: true });
    return T;
  })();
}
const ZT = game.__ztoTouch;

const lives = () => ({
    getAsNumber: () => (typeof game.__ztoLives === "number" ? game.__ztoLives : 0),
    setNumber: (n) => { game.__ztoLives = n; },
});

// ---------- PENGATURAN ----------
const LEVELS = {
    "level 1": { number: 22, next: "level 2" }, // soal: ubah 22 ke biner -> jawaban 10110
};
const GAMEOVER_SCENES = ["gameover", "game over"]; // dicoba berurutan; kalau tidak ada, level diulang
const MAX_LIVES = 4;                     // 4 nyawa = 5 frame healthbar (penuh -> kosong). Kalau frame-nya ditambah, naikkan angka ini
const GAMEOVER_DELAY_MS = 700;           // jeda setelah nyawa habis sebelum ke scene gameover
const HEALTHBAR_FRAME_0_IS_FULL = true;  // frame pertama healthbar = penuh, frame terakhir = kosong

// ---------- KAMERA (zoom + mengikuti karakter) ----------
const CAMERA_ZOOM = 1.6;                 // 1 = tanpa zoom; makin besar = makin dekat
const CAMERA_SMOOTH = 8;                 // makin besar = kamera makin cepat menyusul
const CAMERA_LOOK_UP = 40;               // kamera sedikit di atas karakter (px)
const WORLD = { x: 0, y: 0, w: 1280, h: 720 }; // batas level; kamera tidak keluar dari area ini
const NEAR_TERMINAL = 70;
const ATTACK_MS = 400;
const FEEDBACK_MS = 1500;
const CARD_GONE_ANIM = "dissappear";
const COIN_SOUND = "db697220b0d8e5a160d7bb4376feb30edafb48fff8c406736eebcd4911edc6d2_Coins 4.aac";
const INPUT_TEXT_COLOR = "255;255;255"; // warna angka yang diketik (putih)

// objek teks soal: tiap level boleh punya objek sendiri (soallevel1 / soallevel2 / soallevel3 / soal)
const SOAL_NAMES = ["soallevel1", "soal1", "soal"]; // dicari berurutan, yang pertama ada dipakai
const ALL_SOAL = ["soal", "soal1", "soal2", "soal3", "soallevel1", "soallevel2", "soallevel3"];
const safe = (label, fn) => {
    try { fn(); } catch (e) { console.error("[ZTO] error di bagian " + label + ":", e); }
};

const cfg = LEVELS[scene.getName()];
if (cfg) { cfg.answer = cfg.number.toString(2); cfg.question = "Ubah " + cfg.number + " ke biner!"; }
if (!cfg) {
    console.error("[ZTO] scene '" + scene.getName() + "' tidak ada di tabel LEVELS");
    return;
}

const characters = O("character");
const screenW = game.getGameResolutionWidth();
const player = characters.find((c) => c.getX() >= 0 && c.getX() < screenW) || characters[0];
if (!player) { console.error("[ZTO] objek 'character' tidak ada di scene"); return; }
if (characters.length > 1) {
    if (!scene.__ztoWarned) {
        scene.__ztoWarned = true;
        console.warn("[ZTO] ada " + characters.length + " instance 'character'; yang di luar layar dihapus otomatis.");
    }
    characters.forEach((c) => { if (c !== player) c.deleteFromScene(scene); });
}
const beh = player.getBehavior("PlatformerObject");
if (!beh) { console.error("[ZTO] character tidak punya behavior 'PlatformerObject'"); return; }

const now = scene.getTimeManager().getTimeFromStart(); // ms
const cx = (o) => o.getX() + o.getWidth() / 2;
const cy = (o) => o.getY() + o.getHeight() / 2;

// ---------- KOIN + COIN COUNTER ----------
const COIN_SPIN = true;       // koin berputar terus (animasi di-loop manual). false = diam
const COIN_SPIN_FPS = 12;     // kecepatan putar koin
const COIN_VALUE = 1;         // nilai tiap koin
const smallBtn = (o) => o.getWidth() <= 70 && o.getHeight() <= 70; // tombol X kecil (beda dengan tombol "Mulai!" yang besar)

// panggil fungsi pertama yang ada di objek (nama fungsi objek custom bisa beda antar versi GDevelop)
const callFirst = (o, names, ...args) => {
  for (const n of names) {
    if (typeof o[n] === "function") {
      try { o[n](...args); return n; } catch (e) { console.error("[ZTO] " + n + " gagal:", e); }
    }
  }
  return null;
};
const setCoinCounter = (n) => safe("coinCounter", () => {
  const c = O("coinCounter")[0];
  if (!c) return;
  if (callFirst(c, ["SetScore", "setScore"], n)) return;
  if (!scene.__ztoWarnCC) {
    scene.__ztoWarnCC = true;
    const found = [];
    for (let p = c; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
      Object.getOwnPropertyNames(p).forEach((k) => { if (/score|counter/i.test(k) && found.indexOf(k) < 0) found.push(k); });
    }
    console.warn("[ZTO] fungsi SetScore tidak ditemukan di coinCounter. Nama yang ada:", found.join(", ") || "(kosong)");
  }
});
const coinDing = () => safe("ding koin", () => {
  if (!ZA.ctx || !ZA.sfxBus || ZA.ctx.state !== "running") return;
  const c = ZA.ctx, t = c.currentTime + 0.005;
  [[988, 0], [1319, 0.06]].forEach(([f, dt]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "square"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + dt);
    g.gain.exponentialRampToValueAtTime(0.1, t + dt + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.12);
    o.connect(g); g.connect(ZA.sfxBus);
    o.start(t + dt); o.stop(t + dt + 0.15);
  });
});
const initCoins = () => {
  if (typeof game.__ztoCoins !== "number") game.__ztoCoins = 0;
  setCoinCounter(game.__ztoCoins);
  O("coin").forEach((c) => safe("koin init", () => { if (c.pauseAnimation) c.pauseAnimation(); }));
  console.log("[ZTO] koin di level ini:", O("coin").length, "| total terkumpul:", game.__ztoCoins, "| coinCounter:", O("coinCounter").length);
};
// putar koin + ambil koin kalau disentuh karakter
const coinStep = (collect) => {
  const coins = O("coin").slice();
  if (COIN_SPIN) {
    coins.forEach((c, i) => {
      const n = c.getAnimationFrameCount ? c.getAnimationFrameCount() : 1;
      if (n > 1) c.setAnimationFrame((Math.floor((now / 1000) * COIN_SPIN_FPS) + i * 2) % n);
    });
  }
  if (!collect) return;
  for (const c of coins) {
    if (gdjs.RuntimeObject.collisionTest(player, c, true)) {
      c.deleteFromScene(scene);
      game.__ztoCoins = (game.__ztoCoins || 0) + COIN_VALUE;
      setCoinCounter(game.__ztoCoins);
      coinDing();
    }
  }
};

// ---------- BOOSTER (perisai: tiap booster +50, tiap kena -50; 1 booster = tahan 1x, 2 booster = tahan 2x) ----------
const BOOST_PER_ITEM = 50;    // tiap booster menambah 50 (2 booster = penuh = 100)
const BOOST_MAX = 100;
const BOOST_COST = 50;        // tiap serangan yang ditahan perisai = bar turun 50
const BOOST_PICKUP_ANIM = "dissappear fx";
const BOOST_SPIN_FPS = 8;
const BOOST_TINT = "255;225;110";  // warna karakter saat perisai aktif (putih = "255;255;255")

const boostVal = () => (typeof game.__ztoBoost === "number" ? game.__ztoBoost : 0);
const synth = (notes) => safe("synth", () => {
  if (!ZA.ctx || !ZA.sfxBus || ZA.ctx.state !== "running") return;
  const c = ZA.ctx, t0 = c.currentTime + 0.005;
  notes.forEach(([f, dt, dur, type, vol, to]) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(f, t0 + dt);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dt + dur);
    g.gain.setValueAtTime(0.0001, t0 + dt);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + dt + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + dur);
    o.connect(g); g.connect(ZA.sfxBus);
    o.start(t0 + dt); o.stop(t0 + dt + dur + 0.03);
  });
});
// isi bar booster (objek custom: fungsi SetValue mungkin butuh argumen tambahan, jadi dicoba beberapa bentuk lalu dicek hasilnya)
const setBoostBar = (v) => safe("boosterui", () => {
  const bar = O("boosterui")[0];
  if (!bar) return;
  const read = () => { try { return typeof bar.Value === "function" ? bar.Value() : NaN; } catch (e) { return NaN; } };
  for (const a of [[v], ["Tween", v], [v, "Tween"]]) {
    try { bar.SetValue(...a); } catch (e) { continue; }
    const r = read();
    if (isNaN(r) || Math.abs(r - v) < 0.5) return;
  }
  if (!scene.__ztoWarnBar) {
    scene.__ztoWarnBar = true;
    const found = [];
    for (let p = bar; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
      Object.getOwnPropertyNames(p).forEach((k) => { if (/value|bar/i.test(k) && found.indexOf(k) < 0) found.push(k); });
    }
    console.warn("[ZTO] gagal mengisi boosterui lewat SetValue. Nama fungsi yang ada:", found.join(", ") || "(kosong)");
  }
});
const applyTint = () => safe("tint", () => {
  const want = game.__ztoShield ? BOOST_TINT : "255;255;255";
  if (scene.__ztoTint !== want && player.setColor) { player.setColor(want); scene.__ztoTint = want; }
});
const initBoost = () => {
  if (typeof game.__ztoBoost !== "number") { game.__ztoBoost = 0; game.__ztoShield = false; }
  setBoostBar(boostVal());
  O("booster").forEach((b) => safe("booster init", () => { if (b.pauseAnimation) b.pauseAnimation(); }));
  console.log("[ZTO] booster di level ini:", O("booster").length, "| bar:", boostVal(), "| perisai:", !!game.__ztoShield, "| boosterui:", O("boosterui").length);
};
// dipanggil saat pemain akan kehilangan nyawa: true = serangan diserap perisai (nyawa aman)
const absorbHit = () => {
  if (!game.__ztoShield || boostVal() <= 0) return false;
  game.__ztoBoost = Math.max(0, boostVal() - BOOST_COST);   // tiap kena = bar turun 50
  if (game.__ztoBoost <= 0) game.__ztoShield = false;   // habis: efek hilang
  setBoostBar(game.__ztoBoost);
  applyTint();
  synth([[1400, 0, 0.12, "triangle", 0.14, 500], [1000, 0.08, 0.2, "square", 0.08, 300]]);
  console.log("[ZTO] perisai menyerap 1 kali | sisa bar:", game.__ztoBoost, "| perisai aktif:", !!game.__ztoShield);
  return true;
};
const boosterStep = (collect) => {
  const list = O("booster").slice();
  list.forEach((b, i) => {
    if (b.__taken) return;
    const n = b.getAnimationFrameCount ? b.getAnimationFrameCount() : 1;
    if (n > 1) b.setAnimationFrame((Math.floor((now / 1000) * BOOST_SPIN_FPS) + i) % n);
  });
  if (collect && boostVal() < BOOST_MAX) {
    for (const b of list) {
      if (b.__taken) continue;
      if (gdjs.RuntimeObject.collisionTest(player, b, true)) {
        b.__taken = true; b.__takenAt = now;
        b.setAnimationName(BOOST_PICKUP_ANIM);
        if (b.playAnimation) b.playAnimation();
        game.__ztoBoost = Math.min(BOOST_MAX, boostVal() + BOOST_PER_ITEM);
        game.__ztoShield = game.__ztoBoost > 0;   // ada booster (50 atau 100) -> perisai aktif
        setBoostBar(game.__ztoBoost);
        applyTint();
        synth([[660, 0, 0.08, "square", 0.12], [990, 0.07, 0.08, "square", 0.12], [1480, 0.14, 0.18, "square", 0.12]]);
        console.log("[ZTO] booster diambil | bar:", game.__ztoBoost, game.__ztoShield ? "| PERISAI AKTIF" : "| tanpa perisai");
        if (boostVal() >= BOOST_MAX) break;   // bar penuh: sisa booster dibiarkan
      }
    }
  }
  list.forEach((b) => { if (b.__taken && (b.hasAnimationEnded() || now > b.__takenAt + 1100)) b.deleteFromScene(scene); });
  applyTint();
};

// ---------- TUKAR KOIN (ekonomi: koin -> nyawa / booster) ----------
const EXCHANGE_COST = 10;   // harga tiap penukaran (koin)
const exchangeMsg = (text, ok) => safe("pesan tukar", () => {
  O("kointakcukup").forEach((t) => {
    if (t.setText) t.setText(text);
    if (t.setColor) t.setColor(ok ? "120;255;140" : "255;60;60");
    t.hide(false);
  });
  scene.__zto.exUntil = now + 1600;
});
const buyLife = () => {
  if ((game.__ztoCoins || 0) < EXCHANGE_COST) { ZA.sfx("wrong"); return exchangeMsg("Koin tidak cukup!", false); }
  if (lives().getAsNumber() >= MAX_LIVES) { ZA.sfx("denied"); return exchangeMsg("Nyawa sudah penuh!", false); }
  game.__ztoCoins -= EXCHANGE_COST;
  setCoinCounter(game.__ztoCoins);
  lives().setNumber(lives().getAsNumber() + 1);
  updateBar();
  ZA.sfx("correct");
  exchangeMsg("+1 nyawa!", true);
  console.log("[ZTO] tukar koin -> +1 nyawa | koin:", game.__ztoCoins, "| nyawa:", lives().getAsNumber());
};
const buyBoost = () => {
  if ((game.__ztoCoins || 0) < EXCHANGE_COST) { ZA.sfx("wrong"); return exchangeMsg("Koin tidak cukup!", false); }
  if (boostVal() >= BOOST_MAX) { ZA.sfx("denied"); return exchangeMsg("Booster sudah penuh!", false); }
  game.__ztoCoins -= EXCHANGE_COST;
  setCoinCounter(game.__ztoCoins);
  game.__ztoBoost = Math.min(BOOST_MAX, boostVal() + BOOST_PER_ITEM);
  game.__ztoShield = game.__ztoBoost > 0;   // ada booster (50 atau 100) -> perisai aktif
  setBoostBar(game.__ztoBoost);
  applyTint();
  ZA.sfx("correct");
  exchangeMsg(boostVal() >= BOOST_MAX ? "Perisai penuh!" : "Perisai aktif!", true);
  console.log("[ZTO] tukar koin -> +50 booster | koin:", game.__ztoCoins, "| bar:", game.__ztoBoost);
};

// ---------- MUSUH (patroli + tembak berjeda; dikalahkan dengan serangan karakter) ----------
const EN_SPEED = 45;          // kecepatan patroli (px/detik)
const EN_RANGE = 70;          // jarak patroli ke kiri & kanan dari posisi awal (px). Per musuh bisa diganti lewat variabel instance "range"
const EN_SIGHT_X = 480;       // jarak pandang mendatar: dalam jarak ini musuh mulai menembak
const EN_SIGHT_Y = 130;       // selisih tinggi maksimal antara musuh dan karakter
const EN_WINDUP = 600;        // aba-aba (animasi "shoot") sebelum peluru keluar (ms)
const EN_RECOVER = 500;       // diam sebentar setelah menembak (ms)
const EN_COOLDOWN = 3200;     // jeda antar tembakan (ms): waktu untuk mendekat dan menyerang
const EN_FIRST_DELAY = 1200;  // jeda sebelum tembakan pertama sejak level dimulai (ms)
const BULLET_SPEED = 200;     // kecepatan peluru (px/detik), cukup pelan untuk dihindari dengan lompat
const BULLET_LIFE = 2600;     // peluru hilang setelah sekian ms
const BULLET_SCALE = 1.6;     // pembesar ukuran peluru (gambar aslinya kecil)
const BULLET_HIT = 10;        // radius tabrakan peluru (px). Dihitung dari titik tengah peluru, bukan dari kotak gambar yang besar
const HIT_REACH = 115;        // jangkauan serangan karakter ke depan (px)
const HIT_Y = 120;            // toleransi selisih tinggi saat menyerang (px)
const HURT_COOLDOWN = 1000;   // kebal sebentar setelah kena peluru (ms)
const HURT_ANIM_MS = 500;     // lama animasi "hurt" setelah kena peluru (ms); sesudahnya kembali ke idle / walk

// uji apakah kotak (x,y,w,h) menabrak tile solid (tileset / tileset2 / tileset3)
const solidAt = (x, y, w, h) => {
  try {
    const poly = gdjs.Polygon.createRectangle(w, h);
    poly.move(x + w / 2, y + h / 2);
    const maps = [].concat(O("tileset"), O("tileset2"), O("tileset3"));
    for (const t of maps) {
      const boxes = t.getHitBoxesAround ? t.getHitBoxesAround(x, y, x + w, y + h) : t.getHitBoxes();
      for (const hb of boxes) if (gdjs.Polygon.collisionTest(poly, hb, true).collision) return true;
    }
  } catch (err) {
    if (!scene.__ztoWarnSolid) { scene.__ztoWarnSolid = true; console.warn("[ZTO] deteksi tile untuk musuh gagal:", err); }
  }
  return false;
};
const enemyInit = (e) => {
  if (e.__s) return e.__s;
  let range = EN_RANGE;
  try { const v = e.getVariables(); if (v.has("range")) range = v.get("range").getAsNumber(); } catch (err) {}
  const lo = Math.max(WORLD.x, e.getX() - range), hi = Math.min(WORLD.x + WORLD.w - e.getWidth(), e.getX() + range);
  e.__s = { lo, hi, dir: -1, mode: "patrol", until: 0, nextShot: now + EN_FIRST_DELAY, anim: "" };
  return e.__s;
};
const enemyAnim = (e, name) => {
  const s = e.__s;
  if (s.anim === name) return;
  s.anim = name;
  e.setAnimationName(name);
  if (e.playAnimation) e.playAnimation();
};
const hurtPlayer = () => {
  if (now < (scene.__zto.hurtUntil || 0)) return;
  scene.__zto.hurtUntil = now + HURT_COOLDOWN;
  scene.__zto.hurtAnimUntil = now + HURT_ANIM_MS;   // mulai animasi hurt
  scene.__zto.attackUntil = 0;                      // serangan yang sedang jalan dibatalkan
  safe("anim hurt", () => player.setAnimationName("hurt"));
  ZA.sfx("hurt");
  loseLife();   // sama seperti jatuh / salah jawab, jadi perisai booster ikut berlaku
};
// apakah musuh harus berbalik arah (ada tembok di depan, atau ujung platform di depan)
const enemyBlocked = (e, dir) => {
  const x = e.getX(), y = e.getY(), w = e.getWidth(), h = e.getHeight();
  const frontX = dir < 0 ? x - 4 : x + w + 1;
  if (solidAt(frontX, y + 6, 3, Math.max(6, h - 16))) return true;                       // tembok
  const hasGround = solidAt(x + w / 2 - 2, y + h - 4, 4, 40);                              // ada lantai di bawah musuh?
  if (hasGround && !solidAt(dir < 0 ? x - 6 : x + w + 3, y + h - 4, 3, 40)) return true;  // ujung platform
  return false;
};
const enemyStep = () => {
  const dt = Math.min(0.05, scene.getTimeManager().getElapsedTime() / 1000);
  const pcx = cx(player), pcy = cy(player);
  const attacking = now < scene.__zto.attackUntil;
  const facingRight = !(player.isFlippedX && player.isFlippedX());
  O("enemy").slice().forEach((e) => {
    const s = enemyInit(e);
    if (s.mode === "dying") {
      if (e.hasAnimationEnded() || now > s.until) e.deleteFromScene(scene);
      return;
    }
    const ecx = cx(e), ecy = cy(e), dx = pcx - ecx, dy = pcy - ecy;
    // kena serangan karakter?
    if (attacking) {
      const front = facingRight ? -dx : dx;   // jarak musuh di depan karakter
      if (front > -20 && front < HIT_REACH && Math.abs(dy) < HIT_Y) {
        s.mode = "dying"; s.until = now + 700;
        enemyAnim(e, "death");
        synth([[600, 0, 0.18, "sawtooth", 0.1, 120]]);
        console.log("[ZTO] musuh dikalahkan");
        return;
      }
    }
    if (s.mode === "patrol") {
      const step = s.dir * EN_SPEED * dt;
      if (enemyBlocked(e, s.dir)) s.dir = -s.dir;                 // tembok / ujung platform: balik arah
      else e.setX(e.getX() + step);
      if (e.getX() <= s.lo) s.dir = 1; else if (e.getX() >= s.hi) s.dir = -1;
      e.flipX(s.dir > 0);   // gambar aslinya menghadap kiri
      enemyAnim(e, "run");
      if (now >= s.nextShot && Math.abs(dx) < EN_SIGHT_X && Math.abs(dy) < EN_SIGHT_Y) {
        console.log("[ZTO] musuh bersiap menembak");
        s.mode = "windup"; s.until = now + EN_WINDUP;
        s.dir = dx < 0 ? -1 : 1; e.flipX(s.dir > 0);
        enemyAnim(e, "shoot");
      }
    } else if (s.mode === "windup") {
      if (now >= s.until) {
        const b = scene.createObject("enemybullet");
        if (b) {
          b.setLayer(e.getLayer());
          b.setWidth(b.getWidth() * BULLET_SCALE); b.setHeight(b.getHeight() * BULLET_SCALE);
          b.setZOrder(e.getZOrder() + 1);   // di depan tile dan background
          // titik tengah peluru = moncong (mata) robot. Gambar peluru punya ruang transparan yang besar, jadi dipusatkan
          const mx = e.getX() + e.getWidth() * (s.dir < 0 ? 0.30 : 0.70), my = e.getY() + e.getHeight() * 0.45;
          b.setPosition(mx - b.getWidth() / 2, my - b.getHeight() / 2);
          b.flipX(s.dir > 0);
          b.__vx = s.dir * BULLET_SPEED; b.__born = now;
          synth([[900, 0, 0.1, "square", 0.08, 300]]);
          console.log("[ZTO] musuh menembak | peluru:", Math.round(b.getWidth()) + "x" + Math.round(b.getHeight()), "di", Math.round(b.getX()), Math.round(b.getY()));
        } else {
          console.warn("[ZTO] objek 'enemybullet' tidak bisa dibuat (cek nama objek)");
        }
        s.mode = "recover"; s.until = now + EN_RECOVER; s.nextShot = now + EN_COOLDOWN;
        enemyAnim(e, "idle");
      }
    } else if (s.mode === "recover") {
      if (now >= s.until) s.mode = "patrol";
    }
  });
  O("enemybullet").slice().forEach((b) => {
    if (b.__vx === undefined) { b.deleteFromScene(scene); return; }   // peluru contoh yang kebetulan ada di editor
    b.setX(b.getX() + b.__vx * dt);
    if (now - b.__born > BULLET_LIFE || b.getX() < -100 || b.getX() > WORLD.x + WORLD.w + 100) { b.deleteFromScene(scene); return; }
    const bx = b.getX() + b.getWidth() / 2, by = b.getY() + b.getHeight() / 2;   // titik tengah peluru
    if (now - b.__born > 250 && solidAt(bx + (b.__vx < 0 ? -8 : 4), by - 3, 4, 6)) {   // 250 ms pertama kebal supaya tidak langsung hilang dekat tembok
      console.log("[ZTO] peluru kena tembok"); b.deleteFromScene(scene); return;
    }
    if (Math.abs(bx - pcx) < player.getWidth() * 0.35 + BULLET_HIT && Math.abs(by - pcy) < player.getHeight() * 0.45 + BULLET_HIT) {
      b.deleteFromScene(scene); hurtPlayer();
    }
  });
};

// ---------- STORY / QUEST (panel di awal level; hanya aktif kalau scene punya objek "uiquest") ----------
const storyObjs = () => ["uiquest", "story", "judulalur", "Mulai"].flatMap((n) => O(n)).concat(O("xbutton").filter((o) => !smallBtn(o)));
const initStory = () => {
  if (O("uiquest").length === 0) return;
  const st = scene.__zto;
  st.story = true;
  st.storyAt = now;
  storyObjs().forEach((o) => o.hide(false));
  safe("freeze story", () => beh.activate(false));
  console.log("[ZTO] panel story tampil di " + scene.getName());
};

// cari nama scene yang benar (boleh daftar kandidat, tidak peduli huruf besar/kecil)
const resolveScene = (cands) => {
    const list = [].concat(cands);
    let all = [];
    try { all = game.getGameData().layouts.map((l) => l.name); } catch (e) { }
    if (all.length === 0) return list[0];
    for (const w of list) {
        const hit = all.find((n) => n === w) ||
            all.find((n) => n.trim().toLowerCase() === String(w).trim().toLowerCase());
        if (hit) return hit;
    }
    console.error("[ZTO] scene tujuan tidak ditemukan:", list.join(" / "), "| scene yang ada:", all.join(" | "));
    return null;
};
// pindah scene; return true kalau berhasil diminta
const goScene = (cands) => {
    const name = resolveScene(cands);
    if (!name) return false;
    try {
        gdjs.evtTools.runtimeScene.replaceScene(scene, name, false);
        return true;
    } catch (e) {
        console.error("[ZTO] replaceScene gagal, coba requestChange:", e);
        try {
            const R = gdjs.SceneChangeRequest || gdjs.SceneChangeCommand || gdjs.RuntimeScene;
            scene.requestChange(R.REPLACE_SCENE, name);
            return true;
        } catch (e2) { console.error("[ZTO] requestChange juga gagal:", e2); return false; }
    }
};
// healthbar: kalau gambarnya punya beberapa frame -> pilih frame sesuai sisa nyawa
// (frame 0 = kosong ... frame terakhir = penuh). Kalau cuma 1 gambar -> bar dipendekkan.
const updateBar = () => {
    const n = Math.max(0, Math.min(MAX_LIVES, lives().getAsNumber()));
    const lost = MAX_LIVES - n; // nyawa yang sudah hilang
    O("healthbar").forEach((b) => safe("healthbar", () => {
        if (typeof b.pauseAnimation === "function") b.pauseAnimation(); // jangan biarkan animasi jalan sendiri
        const frames = typeof b.getAnimationFrameCount === "function" ? b.getAnimationFrameCount() : 1;
        if (frames > 1) {
            // tiap nyawa hilang = maju 1 frame (kalau frame lebih sedikit dari nyawa, dibagi rata)
            const step = frames > MAX_LIVES ? lost : Math.round((lost / MAX_LIVES) * (frames - 1));
            const idx = Math.max(0, Math.min(frames - 1, step));
            b.setAnimationFrame(HEALTHBAR_FRAME_0_IS_FULL ? idx : frames - 1 - idx);
        } else {
            // hanya 1 gambar: bar dipendekkan sesuai sisa nyawa
            if (b.__baseW === undefined) b.__baseW = b.getWidth();
            b.setWidth(Math.max(1, (b.__baseW * n) / MAX_LIVES));
        }
    }));
};

// ---------- KOLOM JAWABAN (TextInput) ----------
// Ambil inputjawab; kalau belum ada di scene ini, buat otomatis.
const ensureInput = () => {
    let input = O("inputjawab")[0];
    if (!input) {
        input = scene.createObject("inputjawab");
        if (input) console.log("[ZTO] inputjawab dibuat otomatis di " + scene.getName());
    }
    if (!input) return null;
    if (!input.__ztoStyled) {
        input.__ztoStyled = true;
        safe("style input", () => {
            const call = (fn, ...a) => { if (typeof input[fn] === "function") input[fn](...a); };
            call("setTextColor", INPUT_TEXT_COLOR);   // sebelumnya hitam -> tidak kelihatan
            call("setFillOpacity", 0);                // transparan, kotak "jawaban" di belakang tetap terlihat
            call("setBorderOpacity", 0);
            call("setFontSize", 36);
            call("setTextAlignment", "center");
            call("setPlaceholder", "");
            call("setDisabled", false);
            call("setReadOnly", false);
            if (scene.hasLayer && scene.hasLayer("ui")) call("setLayer", "ui");
            call("setZOrder", 100010);
        });
    }
    // posisikan tepat di atas kotak jawaban (objek "jawaban"), atau di tengah panel
    safe("posisi input", () => {
        const box = O("jawaban")[0];
        const panel = O("uibuatjawaban")[0];
        let x, y, w, h;
        if (box) {
            w = box.getWidth() * 0.8; h = Math.min(box.getHeight() * 0.6, 50);
            x = box.getX() + (box.getWidth() - w) / 2;
            y = box.getY() + (box.getHeight() - h) / 2;
        } else if (panel) {
            w = 200; h = 45;
            x = panel.getX() + (panel.getWidth() - w) / 2;
            y = panel.getY() + panel.getHeight() * 0.65;
        } else return;
        input.setPosition(x, y);
        if (input.setWidth) input.setWidth(w);
        if (input.setHeight) input.setHeight(h);
    });
    return input;
};

// ---------- PANEL UI ----------
const show = (list, v) => list.forEach((o) => o && o.hide(!v));
const named = (names) => names.flatMap((n) => O(n));
// ---------- BUAT UI YANG BELUM ADA DI SCENE INI ----------
// Level 1 & 3 di project belum punya instance panel/soal/tombol; posisi di bawah
// sama dengan yang ada di level 2 (resolusi 1280x720), layer "ui".
const UI_LAYOUT = [
    // [nama, x, y, lebar, tinggi, zOrder]
    ["ui1", 243, 144, 829, 464, 11],
    ["cardaccess", 326, 240, 659, 122, 13],
    ["xbutton", 1009, 168, 40, 39, 14],
    ["x", 1021, 176, 0, 0, 15],
    ["uibuatjawaban", 223, 120, 906, 500, 16],
    ["systemlocked", 484, 152, 394, 69, 17],
    ["soal", 446, 220, 0, 0, 19],
    ["jawaban", 561, 428, 229, 76, 21],
    ["SmallGreyButton", 270, 524, 0, 0, 22],
    ["feedbacktext", 516, 373, 0, 0, 23],
    ["xbutton", 1069, 143, 37, 38, 25],
    ["x", 1080, 152, 0, 0, 26],
    ["healthbar", 70, 18, 250, 76, 28],
];
if (!scene.__ztoUIReady) {
    scene.__ztoUIReady = true;
    safe("buat UI", () => {
        const had = {};
        UI_LAYOUT.forEach(([n]) => { if (had[n] === undefined) had[n] = O(n).length; });
        if (ALL_SOAL.some((n) => O(n).length > 0)) had["soal"] = 1; // sudah ada teks soal di scene ini
        const made = [];
        UI_LAYOUT.forEach(([n, x, y, w, h, z]) => {
            if (had[n] > 0) return; // sudah ada di editor: jangan diubah
            const o = scene.createObject(n);
            if (!o) return;
            o.setPosition(x, y);
            if (w > 0 && o.setWidth) o.setWidth(w);
            if (h > 0 && o.setHeight) o.setHeight(h);
            if (scene.hasLayer && scene.hasLayer("ui") && o.setLayer) o.setLayer("ui");
            if (o.setZOrder) o.setZOrder(z);
            made.push(n);
        });
        if (made.length) console.log("[ZTO] UI dibuat otomatis di " + scene.getName() + ":", made.join(", "));
    });
}
if (!scene.__ztoX) {
    scene.__ztoX = {
        b: O("xbutton").filter(smallBtn).sort((a, b) => a.getZOrder() - b.getZOrder()),
        t: O("x").slice().sort((a, b) => a.getZOrder() - b.getZOrder()),
    };
}
const xbtns = scene.__ztoX.b;
const xtxts = scene.__ztoX.t;
const closeSet = (mode) => {
    const want = mode === "exchange" ? 2 : mode === "quiz" ? 1 : 0;   // urutan z: kartu, kuis, tukar koin
  const i = Math.min(want, xbtns.length - 1);
    return [xbtns[i], xtxts[i]].filter(Boolean);
};
const placeClose = (mode, panelName) => {
    safe("tombol X", () => {
        const panel = O(panelName)[0];
        if (xbtns.length === 0) {
            const b = scene.createObject("xbutton"); if (b) xbtns.push(b);
        }
        if (xtxts.length === 0) {
            const t = scene.createObject("x"); if (t) xtxts.push(t);
        }
        const [b, t] = closeSet(mode);
        if (!b) return;
        if (panel && xbtns.length < 2) {
            b.setPosition(panel.getX() + panel.getWidth() - b.getWidth() - 20, panel.getY() + 20);
        }
        if (b.setLayer) b.setLayer("ui");
        if (b.setZOrder) b.setZOrder(100000);
        if (t) {
            if (t.setLayer) t.setLayer("ui");
            if (t.setZOrder) t.setZOrder(100001);
            t.setPosition(
                b.getX() + (b.getWidth() - t.getWidth()) / 2,
                b.getY() + (b.getHeight() - t.getHeight()) / 2
            );
        }
        b.hide(false); if (t) t.hide(false);
    });
};
const cardPanel = () => [...named(["ui1", "cardaccess"]), ...closeSet("card")];
// hanya teks soal milik level ini yang ditampilkan; teks soal level lain tetap disembunyikan
const activeSoal = () => {
    for (const nm of SOAL_NAMES) { const o = O(nm)[0]; if (o) return [o]; }
    return [];
};
const quizPanel = () => [
    ...named(["uibuatjawaban", "jawaban", "SmallGreyButton", "systemlocked", "inputjawab"]),
    ...activeSoal(),
    ...closeSet("quiz"),
];
const exchangePanel = () => [
  ...named(["currencymenu", "Exchange_Booster_", "_1nyawa", "_50_booster", "exchangebutton"]),
  ...closeSet("exchange"),
];
const allUI = () => [...cardPanel(), ...quizPanel(), ...exchangePanel(), ...named(ALL_SOAL), ...O("feedbacktext"), ...O("kointakcukup")];

// ---------- INISIALISASI (sekali per scene) ----------
if (!scene.__zto) {
    scene.__zto = {
        hasCard: false, puzzleActive: false, puzzleDone: false, mode: null,
        fbUntil: 0, focusNext: false, attackUntil: 0, leaving: false, doneAt: 0,
        enterHit: false, prev: {}, spawnX: player.getX(), spawnY: player.getY(),
    };
    safe("init", () => {
    ZT.show(true);
        ZA.music("bgm1");
        if (!game.__ztoLivesReady) { lives().setNumber(MAX_LIVES); game.__ztoLivesReady = true; game.__ztoCoins = 0; game.__ztoRunStart = scene.getName(); game.__ztoBoost = 0; game.__ztoShield = false; }
        show(allUI(), false);
        O("grey_button").forEach((o) => o.hide(true));
        O("gate").forEach((g) => { g.setAnimationIndex(0); g.setAnimationFrame(0); g.pauseAnimation(); });
        updateBar();
        initCoins();
        initBoost();
        initStory();
        console.log("[ZTO] siap di " + scene.getName() + ". soal:", cfg.question, "| jawaban:", cfg.answer,
            "| terminal:", O("terminal").length, "card:", O("card").length,
            "gate:", O("gate").length, "inputjawab:", O("inputjawab").length, "nyawa:", lives().getAsNumber());
    });
    // Enter lewat event keyboard browser (cadangan, karena saat kolom input fokus
    // GDevelop kadang tidak menerima Enter lewat InputManager)
    safe("listener enter", () => {
        const st = scene.__zto;
        st.onKey = (ev) => {
            if ((ev.key === "Enter" || ev.keyCode === 13) && st.mode === "quiz") st.enterHit = true;
        };
        window.addEventListener("keydown", st.onKey);
    });
}
const S = scene.__zto;
if (S.leaving) return;

const leave = () => {
    S.leaving = true;
    ZT.show(false);
    safe("lepas listener", () => { if (S.onKey) window.removeEventListener("keydown", S.onKey); });
};

const gameOver = () => {
    leave();
    game.__ztoLivesReady = false;
    if (!goScene(GAMEOVER_SCENES)) goScene(scene.getName());
};
const loseLife = () => {
    if (S.dead) return;
  if (absorbHit()) return;   // perisai booster: nyawa tidak berkurang (kena peluru: perisai langsung hilang)
    lives().setNumber(Math.max(0, lives().getAsNumber() - 1));
    updateBar();
    console.log("[ZTO] nyawa berkurang, sisa:", lives().getAsNumber(), "/", MAX_LIVES);
    if (lives().getAsNumber() <= 0) {
        // nyawa habis: bar kosong ditampilkan sebentar, lalu pindah ke scene gameover
        S.dead = true;
        S.deadAt = now;
        ZA.stopMusic(0.4);
        safe("freeze mati", () => beh.activate(false));
    }
};
// menunggu sebentar setelah nyawa habis, lalu gameover
if (S.dead) {
    if (now - S.deadAt > GAMEOVER_DELAY_MS) gameOver();
    return;
}

// ---------- INPUT ----------
const isDown = (c) => im.isKeyPressed(c) || ZT.keys[c] === true;   // keyboard atau tombol sentuh
const justPressed = (code) => {
    const down = isDown(code);
    const was = S.prev[code] === true;
    S.prev[code] = down;
    const tapped = ZT.consume(code);   // ketukan singkat di layar sentuh tetap terhitung
    return (down && !was) || tapped;
};
const keyA = justPressed(65);   // A = attack
const keyQ = justPressed(81);   // Q = interact dengan terminal
const keyEnter = justPressed(13) || S.enterHit;
S.enterHit = false;
const keyEsc = justPressed(27);
const pointerOn = (o) => {
  try { if (o.cursorOnObject(scene)) return true; } catch (e) {}
  try {
    const p = scene.getLayer(o.getLayer()).convertCoords(im.getCursorX(), im.getCursorY(), 0);
    return p[0] >= o.getX() && p[0] <= o.getX() + o.getWidth() && p[1] >= o.getY() && p[1] <= o.getY() + o.getHeight();
  } catch (e) { return false; }
};
const clickedObj = (o) => !!o && !o.hidden && im.isMouseButtonReleased(0) && pointerOn(o);

const freeze = (f) => beh.activate(!f);
const closePanel = () => {
    show(allUI(), false);
    S.puzzleActive = false;
    S.mode = null;
    S.fbUntil = 0;
    freeze(false);
};

const nearTerminal = O("terminal").some(
    (t) => Math.hypot(cx(player) - cx(t), cy(player) - cy(t)) < NEAR_TERMINAL
);
const attacking = now < S.attackUntil;

// ---------- KAMERA: ikuti karakter ----------
safe("kamera", () => {
    const W = game.getGameResolutionWidth(), H = game.getGameResolutionHeight();
    const halfW = W / CAMERA_ZOOM / 2, halfH = H / CAMERA_ZOOM / 2;
    const clampAxis = (v, min, size, half) => (size <= half * 2 ? min + size / 2 : Math.max(min + half, Math.min(min + size - half, v)));
    const tx = clampAxis(cx(player), WORLD.x, WORLD.w, halfW);
    const ty = clampAxis(cy(player) - CAMERA_LOOK_UP, WORLD.y, WORLD.h, halfH);
    if (S.camX === undefined) { S.camX = tx; S.camY = ty; }
    else {
        const dt = Math.min(0.05, scene.getTimeManager().getElapsedTime() / 1000);
        const k = 1 - Math.exp(-CAMERA_SMOOTH * dt);
        S.camX += (tx - S.camX) * k; S.camY += (ty - S.camY) * k;
    }
    let names = [];
    try { scene.getAllLayerNames(names); } catch (e) { names = ["", "bg"]; }
    names.forEach((nm) => {
        if (/^ui/i.test(nm)) return; // layer UI tetap diam
        const l = scene.getLayer(nm);
        if (!l) return;
        l.setCameraZoom(CAMERA_ZOOM);
        l.setCameraX(S.camX);
        l.setCameraY(S.camY);
    });
});

// ---------- KOIN (berputar + diambil) ----------
safe("koin", () => coinStep(!S.story));
safe("booster", () => boosterStep(!S.story));
safe("sentuh ui", () => ZT.panel(S.puzzleActive || !!S.story));   // sembunyikan tombol saat panel / story terbuka

// ---------- STORY: tunggu pemain menekan "Mulai!" ----------
if (S.story) {
  safe("story", () => {
    const btn = O("xbutton").find((o) => !smallBtn(o));
    const spaceKey = justPressed(32);
    const ready = now - S.storyAt > 400;   // abaikan klik/tombol yang masih terbawa dari scene sebelumnya
    if (ready && (keyEnter || spaceKey || clickedObj(btn))) {
      storyObjs().forEach((o) => o.hide(true));
      S.story = false;
      freeze(false);
      ZA.sfx("select");
      console.log("[ZTO] story ditutup, level dimulai");
    }
  });
  return;
}

// ---------- MUSUH ----------
safe("musuh", () => { if (!S.puzzleActive) enemyStep(); });

// ---------- GERAK DARI KONTROL SENTUH (joystick + tombol lompat) ----------
safe("gerak sentuh", () => {
  if (S.puzzleActive) { ZT.consume(38); return; }
  if (ZT.keys[37] && typeof beh.simulateLeftKey === "function") beh.simulateLeftKey();
  if (ZT.keys[39] && typeof beh.simulateRightKey === "function") beh.simulateRightKey();
  const jump = ZT.keys[38] || ZT.stickUp || ZT.consume(38);
  if (jump && typeof beh.simulateJumpKey === "function") beh.simulateJumpKey();
});

// ---------- ARAH HADAP + ANIMASI ----------
safe("animasi", () => {
    if (S.puzzleActive) { player.setAnimationName("idle"); return; }
    const left = isDown(37), right = isDown(39);
    if (right) player.flipX(false);
    if (left) player.flipX(true);
    if (now < (S.hurtAnimUntil || 0)) { player.setAnimationName("hurt"); return; }   // kena peluru: tampilkan hurt dulu, habis itu idle / walk lagi
    if (attacking) return;
    if (!beh.isOnFloor()) player.setAnimationName("jump");
    else player.setAnimationName(left !== right ? "walk" : "idle");
});

safe("attack", () => {
    if (keyA && !S.puzzleActive && !attacking && now >= (S.hurtAnimUntil || 0)) {
        S.attackUntil = now + ATTACK_MS;
        player.setAnimationName("attack");
    }
});

safe("jatuh", () => {
    if (player.getY() > game.getGameResolutionHeight() + 60) {
        ZA.sfx("hurt");
        loseLife();
        if (S.dead || S.leaving) return;
        player.setPosition(S.spawnX, S.spawnY);
        if (typeof beh.setCurrentFallSpeed === "function") beh.setCurrentFallSpeed(0);
    }
});

safe("card", () => {
    const cards = O("card");
    if (!S.hasCard) {
        for (const c of cards) {
            if (!c.__taken && gdjs.RuntimeObject.collisionTest(player, c, true)) {
                S.hasCard = true;
                c.__taken = true;
                c.__takenAt = now;
                c.setAnimationName(CARD_GONE_ANIM);
                try { gdjs.evtTools.sound.playSound(scene, COIN_SOUND, false, 100, 1); } catch (e) { }
                ZA.sfx("card");
                console.log("[ZTO] card diambil");
                break;
            }
        }
    }
    for (const c of cards) {
        if (c.__taken && (c.hasAnimationEnded() || now > c.__takenAt + 900)) c.deleteFromScene(scene);
    }
});

safe("hint", () => {
    const showHint = nearTerminal && !S.puzzleActive && !S.puzzleDone;
    O("grey_button").forEach((o) => o.hide(!showHint));
});

safe("terminal", () => {
    if (keyQ) console.log("[ZTO] Q ditekan | dekat terminal:", nearTerminal, "| punya card:", S.hasCard, "| panel aktif:", S.puzzleActive);
    if (keyQ && nearTerminal && !S.puzzleActive && !S.puzzleDone) {
        if (!S.hasCard) {
            S.mode = "card";
            ZA.sfx("denied"); 
            S.puzzleActive = true;
            show(cardPanel(), true);
            placeClose("card", "ui1");
            freeze(true);
        } else {
            S.mode = "quiz";
            ZA.sfx("terminal");
            S.puzzleActive = true;
            const input = ensureInput();         
            show(quizPanel(), true);
            placeClose("quiz", "uibuatjawaban");
            freeze(true);
            const soalObj = activeSoal()[0];
            if (soalObj) soalObj.setText(cfg.question);
            if (input) { input.setText(""); }
            S.focusNext = true;
        }
    }

    if (S.mode === "quiz") {
        const input = O("inputjawab")[0];
        if (input && input.focus) {
            if (S.focusNext) { S.focusTries = 8; S.focusNext = false; }
            if (S.focusTries > 0 || clickedObj(input)) {
                try { input.focus(); } catch (e) { }
                S.focusTries = Math.max(0, (S.focusTries || 0) - 1);
            }
        }
    }
});

safe("tutup", () => {
    if (!S.puzzleActive) return;
    if (keyEsc || clickedObj(closeSet(S.mode)[0])) closePanel();
});


// ---------- TUKAR KOIN: buka (tombol W / klik coin counter), beli, tutup ----------
safe("tukar", () => {
  if (S.exUntil && now > S.exUntil) { O("kointakcukup").forEach((o) => o.hide(true)); S.exUntil = 0; }
  const keyE = justPressed(87);
  if (S.mode === "exchange") {
    if (keyE) { closePanel(); return; }   // W lagi = tutup
    const key1 = justPressed(49) || justPressed(97), key2 = justPressed(50) || justPressed(98);
    const btns = O("exchangebutton").slice().sort((a, b) => a.getY() - b.getY());   // atas = nyawa, bawah = booster
    if (key1 || clickedObj(btns[0])) buyLife();
    else if (key2 || clickedObj(btns[1])) buyBoost();
    return;
  }
  const ctr = O("coinCounter")[0];
  if (!S.puzzleActive && (keyE || (ctr && clickedObj(ctr)))) {
    S.mode = "exchange";
    S.puzzleActive = true;
    ZA.sfx("terminal");
    show(exchangePanel(), true);
    O("kointakcukup").forEach((o) => o.hide(true));
    placeClose("exchange", "currencymenu");
    freeze(true);
  }
});

safe("jawaban", () => {
    if (S.mode !== "quiz") return;
    const input = O("inputjawab")[0];
    if (!input) return;
    const submitted = typeof input.isSubmitted === "function" && input.isSubmitted();
    if (!(keyEnter || submitted || O("SmallGreyButton").some((b) => clickedObj(b)))) return;

    const text = input.getText().trim();
    if (text === "") return;
    const bin = text.replace(/\s+/g, "").replace(/^0+(?=[01])/, "");
    if (/^[01]+$/.test(bin) && bin === cfg.answer) {
        S.puzzleDone = true;
        S.doneAt = now;
        closePanel();
        O("gate").forEach((g) => { g.setAnimationFrame(0); g.playAnimation(); });
        console.log("[ZTO] jawaban benar, gate dibuka");
        ZA.sfx("correct");
        ZA.sfx("gate", 0.35);
    } else {
        const fb = O("feedbacktext")[0];
        if (fb) fb.hide(false);
        input.setText("");
        S.fbUntil = now + FEEDBACK_MS;
        ZA.sfx("wrong");
        S.focusTries = 8; 
        loseLife();
    }
});

safe("feedback", () => {
    if (S.fbUntil && now > S.fbUntil) {
        O("feedbacktext").forEach((o) => o.hide(true));
        S.fbUntil = 0;
    }
});

// ---------- MASUK GATE ----------
safe("gate", () => {
    if (S.leaving) return;
    for (const g of O("gate")) {
        if (!S.puzzleDone) {
            let guard = 0;
            while (guard++ < 40 && gdjs.RuntimeObject.collisionTest(player, g, true)) {
                player.setX(player.getX() + (cx(player) < cx(g) ? -2 : 2));
            }
        } else {
            const open = g.hasAnimationEnded() || now > S.doneAt + 900;
            if (open && gdjs.RuntimeObject.collisionTest(player, g, false)) {
                console.log("[ZTO] masuk gate, pindah ke scene:", [].concat(cfg.next).join(" / "));
                if (goScene(cfg.next)) leave();
                break;
            }
        }
    }
});
};
gdjs.level_321Code.eventsList0 = function(runtimeScene) {

{


gdjs.level_321Code.userFunc0x28ec0a0(runtimeScene);

}


};

gdjs.level_321Code.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs.level_321Code.GDsoallevel1Objects1.length = 0;
gdjs.level_321Code.GDuiquestObjects1.length = 0;
gdjs.level_321Code.GDstoryObjects1.length = 0;
gdjs.level_321Code.GDjudulalurObjects1.length = 0;
gdjs.level_321Code.GDMulaiObjects1.length = 0;
gdjs.level_321Code.GDcharacterObjects1.length = 0;
gdjs.level_321Code.GDtilesetObjects1.length = 0;
gdjs.level_321Code.GDtileset2Objects1.length = 0;
gdjs.level_321Code.GDtileset3Objects1.length = 0;
gdjs.level_321Code.GDgateObjects1.length = 0;
gdjs.level_321Code.GDterminalObjects1.length = 0;
gdjs.level_321Code.GDbg1Objects1.length = 0;
gdjs.level_321Code.GDcardObjects1.length = 0;
gdjs.level_321Code.GDgrey_9595buttonObjects1.length = 0;
gdjs.level_321Code.GDbg2Objects1.length = 0;
gdjs.level_321Code.GDui1Objects1.length = 0;
gdjs.level_321Code.GDcardaccessObjects1.length = 0;
gdjs.level_321Code.GDxbuttonObjects1.length = 0;
gdjs.level_321Code.GDxObjects1.length = 0;
gdjs.level_321Code.GDuibuatjawabanObjects1.length = 0;
gdjs.level_321Code.GDsystemlockedObjects1.length = 0;
gdjs.level_321Code.GDsoallevel2Objects1.length = 0;
gdjs.level_321Code.GDjawabanObjects1.length = 0;
gdjs.level_321Code.GDSmallGreyButtonObjects1.length = 0;
gdjs.level_321Code.GDfeedbacktextObjects1.length = 0;
gdjs.level_321Code.GDinputjawabObjects1.length = 0;
gdjs.level_321Code.GDbg3Objects1.length = 0;
gdjs.level_321Code.GDhealthbarObjects1.length = 0;
gdjs.level_321Code.GDcoinObjects1.length = 0;
gdjs.level_321Code.GDcoinCounterObjects1.length = 0;
gdjs.level_321Code.GDplayagainObjects1.length = 0;
gdjs.level_321Code.GDboosterObjects1.length = 0;
gdjs.level_321Code.GDboosteruiObjects1.length = 0;
gdjs.level_321Code.GDcurrencymenuObjects1.length = 0;
gdjs.level_321Code.GDExchange_9595Booster_9595Objects1.length = 0;
gdjs.level_321Code.GDexchangebuttonObjects1.length = 0;
gdjs.level_321Code.GD_95951nyawaObjects1.length = 0;
gdjs.level_321Code.GD_959550_9595boosterObjects1.length = 0;
gdjs.level_321Code.GDkointakcukupObjects1.length = 0;
gdjs.level_321Code.GDenemyObjects1.length = 0;
gdjs.level_321Code.GDenemybulletObjects1.length = 0;

gdjs.level_321Code.eventsList0(runtimeScene);
gdjs.level_321Code.GDsoallevel1Objects1.length = 0;
gdjs.level_321Code.GDuiquestObjects1.length = 0;
gdjs.level_321Code.GDstoryObjects1.length = 0;
gdjs.level_321Code.GDjudulalurObjects1.length = 0;
gdjs.level_321Code.GDMulaiObjects1.length = 0;
gdjs.level_321Code.GDcharacterObjects1.length = 0;
gdjs.level_321Code.GDtilesetObjects1.length = 0;
gdjs.level_321Code.GDtileset2Objects1.length = 0;
gdjs.level_321Code.GDtileset3Objects1.length = 0;
gdjs.level_321Code.GDgateObjects1.length = 0;
gdjs.level_321Code.GDterminalObjects1.length = 0;
gdjs.level_321Code.GDbg1Objects1.length = 0;
gdjs.level_321Code.GDcardObjects1.length = 0;
gdjs.level_321Code.GDgrey_9595buttonObjects1.length = 0;
gdjs.level_321Code.GDbg2Objects1.length = 0;
gdjs.level_321Code.GDui1Objects1.length = 0;
gdjs.level_321Code.GDcardaccessObjects1.length = 0;
gdjs.level_321Code.GDxbuttonObjects1.length = 0;
gdjs.level_321Code.GDxObjects1.length = 0;
gdjs.level_321Code.GDuibuatjawabanObjects1.length = 0;
gdjs.level_321Code.GDsystemlockedObjects1.length = 0;
gdjs.level_321Code.GDsoallevel2Objects1.length = 0;
gdjs.level_321Code.GDjawabanObjects1.length = 0;
gdjs.level_321Code.GDSmallGreyButtonObjects1.length = 0;
gdjs.level_321Code.GDfeedbacktextObjects1.length = 0;
gdjs.level_321Code.GDinputjawabObjects1.length = 0;
gdjs.level_321Code.GDbg3Objects1.length = 0;
gdjs.level_321Code.GDhealthbarObjects1.length = 0;
gdjs.level_321Code.GDcoinObjects1.length = 0;
gdjs.level_321Code.GDcoinCounterObjects1.length = 0;
gdjs.level_321Code.GDplayagainObjects1.length = 0;
gdjs.level_321Code.GDboosterObjects1.length = 0;
gdjs.level_321Code.GDboosteruiObjects1.length = 0;
gdjs.level_321Code.GDcurrencymenuObjects1.length = 0;
gdjs.level_321Code.GDExchange_9595Booster_9595Objects1.length = 0;
gdjs.level_321Code.GDexchangebuttonObjects1.length = 0;
gdjs.level_321Code.GD_95951nyawaObjects1.length = 0;
gdjs.level_321Code.GD_959550_9595boosterObjects1.length = 0;
gdjs.level_321Code.GDkointakcukupObjects1.length = 0;
gdjs.level_321Code.GDenemyObjects1.length = 0;
gdjs.level_321Code.GDenemybulletObjects1.length = 0;


return;

}

gdjs['level_321Code'] = gdjs.level_321Code;
