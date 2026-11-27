gdjs.levelselectCode = {};
gdjs.levelselectCode.localVariables = [];
gdjs.levelselectCode.idToCallbackMap = new Map();
gdjs.levelselectCode.GDselectObjects1= [];
gdjs.levelselectCode.GDlevel1Objects1= [];
gdjs.levelselectCode.GDlevel2Objects1= [];
gdjs.levelselectCode.GDlevel3Objects1= [];
gdjs.levelselectCode.GDcharacterObjects1= [];
gdjs.levelselectCode.GDtilesetObjects1= [];
gdjs.levelselectCode.GDtileset2Objects1= [];
gdjs.levelselectCode.GDtileset3Objects1= [];
gdjs.levelselectCode.GDgateObjects1= [];
gdjs.levelselectCode.GDterminalObjects1= [];
gdjs.levelselectCode.GDbg1Objects1= [];
gdjs.levelselectCode.GDcardObjects1= [];
gdjs.levelselectCode.GDgrey_9595buttonObjects1= [];
gdjs.levelselectCode.GDbg2Objects1= [];
gdjs.levelselectCode.GDui1Objects1= [];
gdjs.levelselectCode.GDcardaccessObjects1= [];
gdjs.levelselectCode.GDxbuttonObjects1= [];
gdjs.levelselectCode.GDxObjects1= [];
gdjs.levelselectCode.GDuibuatjawabanObjects1= [];
gdjs.levelselectCode.GDsystemlockedObjects1= [];
gdjs.levelselectCode.GDsoallevel2Objects1= [];
gdjs.levelselectCode.GDjawabanObjects1= [];
gdjs.levelselectCode.GDSmallGreyButtonObjects1= [];
gdjs.levelselectCode.GDfeedbacktextObjects1= [];
gdjs.levelselectCode.GDinputjawabObjects1= [];
gdjs.levelselectCode.GDbg3Objects1= [];
gdjs.levelselectCode.GDhealthbarObjects1= [];
gdjs.levelselectCode.GDcoinObjects1= [];
gdjs.levelselectCode.GDcoinCounterObjects1= [];
gdjs.levelselectCode.GDplayagainObjects1= [];
gdjs.levelselectCode.GDboosterObjects1= [];
gdjs.levelselectCode.GDboosteruiObjects1= [];
gdjs.levelselectCode.GDcurrencymenuObjects1= [];
gdjs.levelselectCode.GDExchange_9595Booster_9595Objects1= [];
gdjs.levelselectCode.GDexchangebuttonObjects1= [];
gdjs.levelselectCode.GD_95951nyawaObjects1= [];
gdjs.levelselectCode.GD_959550_9595boosterObjects1= [];
gdjs.levelselectCode.GDkointakcukupObjects1= [];
gdjs.levelselectCode.GDenemyObjects1= [];
gdjs.levelselectCode.GDenemybulletObjects1= [];


gdjs.levelselectCode.userFunc0x28ec0a0 = function GDJSInlineCode(runtimeScene) {
"use strict";
// ===== LAYAR PENUH: area desain 1280x720 selalu di tengah, sisa layar diisi =====
// Pengaturan project: resolusi 1280x720, resize mode "Extend width or height to fill screen",
// dan "Update resolution during the game" DICENTANG.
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
  // background menu/ending diperbesar proporsional (tanpa gepeng) sampai menutupi seluruh layar
  const s = Math.max(1, g.getGameResolutionWidth() / 1280, g.getGameResolutionHeight() / 720);
  ["bg", "bg1", "bg2", "bg3"].forEach((n) => (sc.getObjects(n) || []).forEach((o) => {
    if (!o.__ztoBg) o.__ztoBg = { x: o.getX(), y: o.getY(), w: o.getWidth(), h: o.getHeight() };
    const b = o.__ztoBg;
    o.setWidth(b.w * s); o.setHeight(b.h * s);
    o.setPosition(640 + (b.x - 640) * s, 360 + (b.y - 360) * s);
  }));
})();

// =====================================================================
// ZERO TO ONE - scene level select  (level 1/2/3, tombol X -> kembali ke menu awal)
// Paste ke event "JavaScript code" di scene "level select" saja
// (event tanpa kondisi, jalan tiap frame).
// =====================================================================
const scene = runtimeScene;
const game = scene.getGame();
const im = game.getInputManager();
const O = (n) => scene.getObjects(n) || [];
// ---------- AUDIO: musik & sfx dibuat langsung dari kode (tanpa file audio) ----------
// Tekan tombol M untuk mute / unmute. Mesin audio dipakai bersama semua scene.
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
        if (A.ctx.state === "suspended") A.ctx.resume().catch(() => {});
        return true;
      } catch (e) { console.error("[ZTO] audio gagal:", e); return false; }
    };

    // ----- suara dasar -----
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
      opening:  { bpm: 84,  roots: [45, 41, 48, 43], q: "mMMM", pad: 1, bass: "calm",  arp: 2, drums: "none",  lead: 0, seed: 3,  loop: true },
      bgm1:     { bpm: 112, roots: [40, 36, 43, 38], q: "mMMM", pad: 1, bass: "calm",  arp: 2, drums: "soft",  lead: 1, seed: 11, loop: true },
      bgm2:     { bpm: 124, roots: [38, 34, 41, 36], q: "mMMM", pad: 0, bass: "drive", arp: 1, drums: "drive", lead: 1, seed: 23, loop: true },
      bgm3:     { bpm: 136, roots: [36, 32, 39, 34], q: "mMMM", pad: 0, bass: "drive", arp: 1, drums: "drive+", lead: 1, seed: 37, loop: true },
      victory:  { bpm: 104, roots: [48, 55, 45, 41], q: "MMmM", pad: 1, bass: "calm",  arp: 2, drums: "soft",  lead: 1, seed: 5,  loop: true, major: true, leadBase: 72,
                  introLen: 2.6, introType: "square", introVol: 0.13,
                  intro: [[0, 72, .15], [.17, 76, .15], [.34, 79, .15], [.51, 84, .55], [1.15, 79, .15], [1.32, 84, .15], [1.49, 88, .9]] },
      gameover: { bpm: 60, roots: [], q: "", loop: false, introLen: 0, introType: "sawtooth", introVol: 0.12, introLp: 900,
                  intro: [[0, 69, .55], [.6, 67, .55], [1.2, 65, .55], [1.8, 64, 1.8], [0, 33, 3.6, "sine", .2], [0, 45, 3.6, "triangle", .08]] },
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
        setTimeout(() => { try { T.gain.disconnect(); } catch (e) {} }, sec * 1000 + 500);
      } catch (e) {}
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
    const wake = () => { if (A.ctx && A.ctx.state === "suspended") A.ctx.resume().catch(() => {}); else if (!A.ctx && A.cur) ensure(); };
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

// ---------- PENGATURAN ----------
const MUSIC = "opening";                 // musik menu sama di opening / about / levelselect
// Tombol besar (objek "xbutton"), diurutkan dari ATAS ke BAWAH -> nama scene tujuan
const BUTTONS = ["level 1", "level 2", "level 3"];
// Tombol keyboard -> scene tujuan
const KEYS = { 49: "level 1", 50: "level 2", 51: "level 3", 97: "level 1", 98: "level 2", 99: "level 3" };
// Tombol X kecil / Esc -> scene tujuan (null = tidak ada tombol X)
const CLOSE_GO = "opening";
const IGNORE_CLICK_MS = 300;             // abaikan klik sesaat setelah scene muncul

const now = scene.getTimeManager().getTimeFromStart(); // ms

// ---------- INISIALISASI (sekali per scene) ----------
if (!scene.__zto) {
  scene.__zto = { leaving: false, prevKey: {}, prevDown: im.isMouseButtonPressed(0), lastX: -9999, lastY: -9999 };
  game.__ztoLivesReady = false;          // nyawa kembali penuh saat level dimulai
  ZA.music(MUSIC);
  console.log("[ZTO] scene '" + scene.getName() + "' siap | xbutton:", O("xbutton").length);
}
const S = scene.__zto;
if (S.leaving) return;

// ---------- pindah scene ----------
const go = (name) => {
  S.leaving = true;
  ZA.sfx("select");
  console.log("[ZTO] '" + scene.getName() + "' -> '" + name + "'");
  try {
    gdjs.evtTools.runtimeScene.replaceScene(scene, name, false);
  } catch (e) {
    console.error("[ZTO] gagal pindah scene:", name, e);
    S.leaving = false;
  }
};

// ---------- kumpulkan tombol (diukur dari ukuran: kecil = X, besar = tombol menu) ----------
const big = [], small = [];
O("xbutton").forEach((o) => {
  try { if (o.isVisible && !o.isVisible()) return; } catch (e) {}
  (o.getWidth() <= 70 && o.getHeight() <= 70 ? small : big).push(o);
});
big.sort((a, b) => a.getY() - b.getY());

// ---------- INPUT ----------
const justPressed = (code) => {
  const down = im.isKeyPressed(code);
  const was = S.prevKey[code] === true;
  S.prevKey[code] = down;
  return down && !was;
};
const down = im.isMouseButtonPressed(0);
const cx = im.getCursorX(), cy = im.getCursorY();
if (down) { S.lastX = cx; S.lastY = cy; }
// klik = tombol mouse/sentuhan baru saja dilepas (dua cara dicek supaya pasti kena)
const clicked = now > IGNORE_CLICK_MS && ((S.prevDown && !down) || im.isMouseButtonReleased(0));
S.prevDown = down;

// uji apakah titik layar (px,py) ada di dalam objek o (sudah memperhitungkan layer / kamera)
const hit = (o, px, py) => {
  let x = px, y = py;
  try { const p = scene.getLayer(o.getLayer()).convertCoords(px, py, 0); x = p[0]; y = p[1]; } catch (e) {}
  return x >= o.getX() && x <= o.getX() + o.getWidth() && y >= o.getY() && y <= o.getY() + o.getHeight();
};
const tapped = (o) => clicked && (hit(o, cx, cy) || hit(o, S.lastX, S.lastY));

let keyTarget = null;
Object.keys(KEYS).forEach((k) => { if (justPressed(parseInt(k, 10)) && !keyTarget) keyTarget = KEYS[k]; });
const esc = justPressed(27);

// ---------- AKSI ----------
let target = keyTarget;
if (!target) {
  for (let i = 0; i < BUTTONS.length && i < big.length; i++) {
    if (tapped(big[i])) { target = BUTTONS[i]; break; }
  }
}
if (!target && CLOSE_GO && (esc || small.some(tapped))) target = CLOSE_GO;
if (clicked && !target) console.log("[ZTO] klik tidak kena tombol | kursor:", cx, cy, "| tombol besar:", big.length, "kecil:", small.length);
if (target) go(target);
};
gdjs.levelselectCode.eventsList0 = function(runtimeScene) {

{


gdjs.levelselectCode.userFunc0x28ec0a0(runtimeScene);

}


};

gdjs.levelselectCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs.levelselectCode.GDselectObjects1.length = 0;
gdjs.levelselectCode.GDlevel1Objects1.length = 0;
gdjs.levelselectCode.GDlevel2Objects1.length = 0;
gdjs.levelselectCode.GDlevel3Objects1.length = 0;
gdjs.levelselectCode.GDcharacterObjects1.length = 0;
gdjs.levelselectCode.GDtilesetObjects1.length = 0;
gdjs.levelselectCode.GDtileset2Objects1.length = 0;
gdjs.levelselectCode.GDtileset3Objects1.length = 0;
gdjs.levelselectCode.GDgateObjects1.length = 0;
gdjs.levelselectCode.GDterminalObjects1.length = 0;
gdjs.levelselectCode.GDbg1Objects1.length = 0;
gdjs.levelselectCode.GDcardObjects1.length = 0;
gdjs.levelselectCode.GDgrey_9595buttonObjects1.length = 0;
gdjs.levelselectCode.GDbg2Objects1.length = 0;
gdjs.levelselectCode.GDui1Objects1.length = 0;
gdjs.levelselectCode.GDcardaccessObjects1.length = 0;
gdjs.levelselectCode.GDxbuttonObjects1.length = 0;
gdjs.levelselectCode.GDxObjects1.length = 0;
gdjs.levelselectCode.GDuibuatjawabanObjects1.length = 0;
gdjs.levelselectCode.GDsystemlockedObjects1.length = 0;
gdjs.levelselectCode.GDsoallevel2Objects1.length = 0;
gdjs.levelselectCode.GDjawabanObjects1.length = 0;
gdjs.levelselectCode.GDSmallGreyButtonObjects1.length = 0;
gdjs.levelselectCode.GDfeedbacktextObjects1.length = 0;
gdjs.levelselectCode.GDinputjawabObjects1.length = 0;
gdjs.levelselectCode.GDbg3Objects1.length = 0;
gdjs.levelselectCode.GDhealthbarObjects1.length = 0;
gdjs.levelselectCode.GDcoinObjects1.length = 0;
gdjs.levelselectCode.GDcoinCounterObjects1.length = 0;
gdjs.levelselectCode.GDplayagainObjects1.length = 0;
gdjs.levelselectCode.GDboosterObjects1.length = 0;
gdjs.levelselectCode.GDboosteruiObjects1.length = 0;
gdjs.levelselectCode.GDcurrencymenuObjects1.length = 0;
gdjs.levelselectCode.GDExchange_9595Booster_9595Objects1.length = 0;
gdjs.levelselectCode.GDexchangebuttonObjects1.length = 0;
gdjs.levelselectCode.GD_95951nyawaObjects1.length = 0;
gdjs.levelselectCode.GD_959550_9595boosterObjects1.length = 0;
gdjs.levelselectCode.GDkointakcukupObjects1.length = 0;
gdjs.levelselectCode.GDenemyObjects1.length = 0;
gdjs.levelselectCode.GDenemybulletObjects1.length = 0;

gdjs.levelselectCode.eventsList0(runtimeScene);
gdjs.levelselectCode.GDselectObjects1.length = 0;
gdjs.levelselectCode.GDlevel1Objects1.length = 0;
gdjs.levelselectCode.GDlevel2Objects1.length = 0;
gdjs.levelselectCode.GDlevel3Objects1.length = 0;
gdjs.levelselectCode.GDcharacterObjects1.length = 0;
gdjs.levelselectCode.GDtilesetObjects1.length = 0;
gdjs.levelselectCode.GDtileset2Objects1.length = 0;
gdjs.levelselectCode.GDtileset3Objects1.length = 0;
gdjs.levelselectCode.GDgateObjects1.length = 0;
gdjs.levelselectCode.GDterminalObjects1.length = 0;
gdjs.levelselectCode.GDbg1Objects1.length = 0;
gdjs.levelselectCode.GDcardObjects1.length = 0;
gdjs.levelselectCode.GDgrey_9595buttonObjects1.length = 0;
gdjs.levelselectCode.GDbg2Objects1.length = 0;
gdjs.levelselectCode.GDui1Objects1.length = 0;
gdjs.levelselectCode.GDcardaccessObjects1.length = 0;
gdjs.levelselectCode.GDxbuttonObjects1.length = 0;
gdjs.levelselectCode.GDxObjects1.length = 0;
gdjs.levelselectCode.GDuibuatjawabanObjects1.length = 0;
gdjs.levelselectCode.GDsystemlockedObjects1.length = 0;
gdjs.levelselectCode.GDsoallevel2Objects1.length = 0;
gdjs.levelselectCode.GDjawabanObjects1.length = 0;
gdjs.levelselectCode.GDSmallGreyButtonObjects1.length = 0;
gdjs.levelselectCode.GDfeedbacktextObjects1.length = 0;
gdjs.levelselectCode.GDinputjawabObjects1.length = 0;
gdjs.levelselectCode.GDbg3Objects1.length = 0;
gdjs.levelselectCode.GDhealthbarObjects1.length = 0;
gdjs.levelselectCode.GDcoinObjects1.length = 0;
gdjs.levelselectCode.GDcoinCounterObjects1.length = 0;
gdjs.levelselectCode.GDplayagainObjects1.length = 0;
gdjs.levelselectCode.GDboosterObjects1.length = 0;
gdjs.levelselectCode.GDboosteruiObjects1.length = 0;
gdjs.levelselectCode.GDcurrencymenuObjects1.length = 0;
gdjs.levelselectCode.GDExchange_9595Booster_9595Objects1.length = 0;
gdjs.levelselectCode.GDexchangebuttonObjects1.length = 0;
gdjs.levelselectCode.GD_95951nyawaObjects1.length = 0;
gdjs.levelselectCode.GD_959550_9595boosterObjects1.length = 0;
gdjs.levelselectCode.GDkointakcukupObjects1.length = 0;
gdjs.levelselectCode.GDenemyObjects1.length = 0;
gdjs.levelselectCode.GDenemybulletObjects1.length = 0;


return;

}

gdjs['levelselectCode'] = gdjs.levelselectCode;
