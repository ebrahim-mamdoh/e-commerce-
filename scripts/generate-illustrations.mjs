#!/usr/bin/env node
// Generates the original vector product illustrations used by the demo catalog.
// These are stylised, brand-neutral renders (no manufacturer logos) that keep
// the storefront visually consistent until real product photography is
// uploaded from the admin dashboard (Supabase Storage).
//   node scripts/generate-illustrations.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { buildProducts } from "./catalog/enrich.mjs";

const OUT = new URL("../public/catalog/", import.meta.url);
mkdirSync(OUT, { recursive: true });

// ------------------------------------------------------------------ finishes
const FIN = {
  white: { a: "#ffffff", m: "#f4f4f1", b: "#dcdcd6", edge: "#c3c3bc" },
  silver: { a: "#f3f5f7", m: "#dfe3e7", b: "#b3bac3", edge: "#98a0aa" },
  inox: { a: "#f0f2f4", m: "#d5d9de", b: "#9fa6b0", edge: "#8c939d", brushed: true },
  black: { a: "#4a4d55", m: "#2b2e34", b: "#15171b", edge: "#0c0d10" },
  glass: { a: "#454952", m: "#23262c", b: "#0d0f12", edge: "#08090b", gloss: true },
  red: { a: "#f0565b", m: "#d3222d", b: "#9b151d", edge: "#7d1016" },
  navy: { a: "#4a68a6", m: "#284789", b: "#132a55", edge: "#0f2142" },
  cream: { a: "#fffaf0", m: "#f2e9d8", b: "#d9cbb0", edge: "#c4b393" },
  gold: { a: "#f7e5b5", m: "#d8b878", b: "#a47a35", edge: "#8e6b2e" },
  wood: { a: "#e2b47c", m: "#c48f57", b: "#8e5f34", edge: "#6f4a27" },
  gray: { a: "#c9ced5", m: "#a3aab3", b: "#6f7680", edge: "#5d636c" },
};

let uid = 0;
const mk = (finish) => ({ ...FIN[finish], name: finish, k: `f${uid++}` });
const u = (P, id) => `url(#${P.k}${id})`;

function finishDefs(P) {
  return `
  <linearGradient id="${P.k}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.m}"/><stop offset=".28" stop-color="${P.a}"/><stop offset=".72" stop-color="${P.m}"/><stop offset="1" stop-color="${P.b}"/></linearGradient>
  <linearGradient id="${P.k}bv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.a}"/><stop offset="1" stop-color="${P.b}"/></linearGradient>
  ${P.brushed ? `<pattern id="${P.k}br" width="4" height="40" patternUnits="userSpaceOnUse"><rect width="1" height="40" fill="#ffffff" opacity=".18"/><rect x="2" width=".6" height="40" fill="#000" opacity=".05"/></pattern>` : ""}`;
}

const SHARED = `
  <linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="#a8afb8"/><stop offset=".7" stop-color="#e7eaed"/><stop offset="1" stop-color="#8b929c"/></linearGradient>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4350"/><stop offset=".55" stop-color="#161a20"/><stop offset="1" stop-color="#07080a"/></linearGradient>
  <linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14254a"/><stop offset=".55" stop-color="#c8735a"/><stop offset=".78" stop-color="#e8b86a"/><stop offset="1" stop-color="#3a2a35"/></linearGradient>
  <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd08a"/><stop offset=".6" stop-color="#ff8a3d"/><stop offset="1" stop-color="#b8361d"/></radialGradient>
  <linearGradient id="led" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8b04a"/><stop offset=".5" stop-color="#d3222d"/><stop offset="1" stop-color="#6b5cff"/></linearGradient>
  <radialGradient id="studio" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f4ef"/><stop offset="1" stop-color="#ece8e0"/></radialGradient>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1ebe1"/><stop offset="1" stop-color="#e2d7c6"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a47c"/><stop offset="1" stop-color="#a98158"/></linearGradient>
  <linearGradient id="marble" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6f4f1"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#ebe8e3"/></linearGradient>
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>`;

// ------------------------------------------------------------------ primitives
const R = (x, y, w, h, r, fill, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${o}/>`;
const C = (cx, cy, r, fill, o = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${o}/>`;
const E = (cx, cy, rx, ry, fill, o = "") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${o}/>`;
const Pt = (d, fill, o = "") => `<path d="${d}" fill="${fill}" ${o}/>`;
const Ln = (x1, y1, x2, y2, stroke, w = 2, o = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const st = (P, w = 1.5) => `stroke="${P.edge}" stroke-width="${w}"`;
const shadow = (cx, cy, rx, ry = 14, op = 0.28) => E(cx, cy, rx, ry, "#000", `opacity="${op}" filter="url(#blur)"`);
const hl = (x, y, w, h, r) => R(x, y, w, h, r, "#fff", 'opacity=".28"');
const depth = (x, y, w, h, r) => R(x, y, w, h, r, "url(#sh)");
const surface = (P, x, y, w, h, r) =>
  R(x, y, w, h, r, u(P, "b"), st(P)) +
  (P.brushed ? R(x, y, w, h, r, u(P, "br")) : "") +
  (P.gloss ? Pt(`M${x + 8} ${y + 8} L${x + w * 0.55} ${y + 8} L${x + 8} ${y + h * 0.45} Z`, "#fff", 'opacity=".07"') : "") +
  depth(x + w * 0.72, y + 2, w * 0.28 - 2, h - 4, r);
const knob = (cx, cy, r = 12) => C(cx, cy, r + 2, "#00000022") + C(cx, cy, r, "url(#c)") + Ln(cx, cy - r + 3, cx, cy - 2, "#3a3d44", 2.5);
const display = (x, y, w, h, color = "#7fd3ff") => R(x, y, w, h, 5, "#15181d") + R(x + 7, y + h / 2 - 4, w * 0.35, 3, 1.5, color) + R(x + 7, y + h / 2 + 2, w * 0.55, 3, 1.5, color, 'opacity=".55"');
const feet = (x1, x2, y) => R(x1, y, 24, 7, 2, "#24262b") + R(x2, y, 24, 7, 2, "#24262b");

// ------------------------------------------------------------------ kinds
// placement: floor | counter | wall
const K = {};
const kind = (name, placement, draw) => (K[name] = { placement, draw });

kind("fridge", "floor", (P) =>
  shadow(300, 524, 130) + surface(P, 190, 60, 220, 462, 16) + Ln(194, 205, 406, 205, P.edge, 2.5) +
  R(370, 108, 10, 74, 5, "url(#c)") + R(370, 236, 10, 120, 5, "url(#c)") + display(218, 140, 50, 28) +
  hl(202, 70, 12, 440, 6) + feet(206, 372, 520));

kind("fridge-sbs", "floor", (P) =>
  shadow(300, 524, 170) + surface(P, 148, 60, 304, 462, 16) + Ln(300, 64, 300, 518, P.edge, 2.5) +
  R(282, 150, 9, 190, 4.5, "url(#c)") + R(309, 150, 9, 190, 4.5, "url(#c)") +
  R(184, 150, 72, 120, 10, "#191b20") + R(194, 162, 52, 22, 4, "#2b3037") + R(210, 196, 20, 56, 6, "#0c0d10") + R(216, 230, 8, 10, 2, "#9aa0aa") +
  hl(158, 70, 12, 440, 6) + feet(166, 410, 520));

kind("freezer", "floor", (P) =>
  shadow(300, 524, 118) + surface(P, 200, 78, 200, 444, 16) + R(370, 150, 10, 150, 5, "url(#c)") + display(222, 104, 46, 26) +
  Ln(204, 140, 396, 140, P.edge, 1.5, 'opacity=".6"') + hl(210, 86, 12, 420, 6) + feet(214, 362, 520));

kind("freezer-chest", "floor", (P) =>
  shadow(300, 524, 220, 16) + Pt("M100 302 L132 262 L468 262 L500 302 Z", u(P, "bv"), st(P)) +
  surface(P, 100, 300, 400, 222, 14) + R(250, 314, 100, 12, 6, "#00000026") + R(418, 468, 60, 30, 5, "#15181d") +
  C(432, 483, 4, "#4ade80") + C(447, 483, 4, "#facc15") + C(462, 483, 4, "#ef4444") + R(100, 504, 400, 16, 8, "#00000012") + hl(110, 312, 10, 180, 5));

function washer(P, dryer = false) {
  return shadow(300, 524, 145) + surface(P, 163, 138, 274, 384, 18) + Ln(168, 214, 432, 214, P.edge, 2) +
    R(182, 156, 80, 38, 6, "#00000010", st(P, 1)) + display(284, 160, 70, 32) + knob(394, 177, 19) +
    C(300, 366, 114, "url(#c)") + C(300, 366, 99, P.name === "black" ? "#2b2e34" : "#d9dde2") +
    C(300, 366, 86, dryer ? "#5d6672" : "url(#g)") + C(300, 366, 86, "none", 'stroke="#ffffff" stroke-opacity=".25" stroke-width="2"') +
    Pt("M236 330 A 74 74 0 0 1 322 290 L316 304 A 60 60 0 0 0 248 336 Z", "#fff", 'opacity=".22"') +
    (dryer ? [0, 1, 2, 3, 4].map((i) => R(190 + i * 46, 490, 34, 6, 3, "#00000022")).join("") : R(163, 496, 274, 26, 0, "#00000010")) +
    hl(172, 148, 10, 360, 5);
}
kind("washer", "floor", (P) => washer(P));
kind("dryer", "floor", (P) => washer(P, true));

kind("washer-top", "floor", (P) =>
  shadow(300, 524, 135) + Pt("M180 178 L206 140 L394 140 L420 178 Z", u(P, "bv"), st(P)) + E(300, 160, 72, 12, "url(#g)") +
  R(206, 122, 188, 20, 8, "#15181d") + C(230, 132, 4, "#7fd3ff") + C(246, 132, 4, "#7fd3ff") + R(300, 128, 70, 8, 4, "#2b3037") +
  surface(P, 180, 176, 240, 346, 18) + R(200, 200, 200, 8, 4, "#00000014") + R(180, 498, 240, 24, 0, "#00000010") + hl(190, 186, 10, 300, 5));

kind("washer-twin", "floor", (P) =>
  shadow(300, 524, 180) + R(150, 168, 300, 26, 10, u(P, "bv"), st(P)) + knob(190, 181, 9) + knob(260, 181, 9) + knob(410, 181, 9) +
  Pt("M130 222 L150 192 L450 192 L470 222 Z", u(P, "bv"), st(P)) +
  Pt("M150 216 L166 198 L292 198 L292 216 Z", "#3b6fb6", 'opacity=".55"') + Pt("M308 216 L308 198 L434 198 L450 216 Z", "#3b6fb6", 'opacity=".55"') +
  surface(P, 130, 220, 340, 302, 18) + R(150, 246, 140, 250, 14, "#00000008", st(P, 1)) + R(310, 246, 140, 250, 14, "#00000008", st(P, 1)) + hl(140, 230, 10, 270, 5));

kind("dishwasher", "floor", (P) =>
  shadow(300, 524, 132) + surface(P, 175, 138, 250, 384, 14) + R(175, 138, 250, 46, 14, "#1a1c21") + R(175, 162, 250, 22, 0, "#1a1c21") +
  R(195, 154, 54, 16, 4, "#2b3037") + R(203, 160, 26, 3, 1.5, "#7fd3ff") + [0, 1, 2, 3, 4].map((i) => C(290 + i * 24, 161, 5, "#3a3d44")).join("") +
  R(212, 200, 176, 11, 5.5, "url(#c)") + R(186, 500, 228, 22, 4, "#00000026") + hl(184, 196, 10, 290, 5));

kind("cooker", "floor", (P) =>
  shadow(300, 524, 150) + Pt("M160 168 L182 140 L418 140 L440 168 Z", "#26282d") +
  E(228, 150, 22, 6, "#0c0d10") + E(300, 147, 26, 6, "#0c0d10") + E(372, 150, 22, 6, "#0c0d10") + E(262, 160, 18, 5, "#0c0d10") + E(338, 160, 18, 5, "#0c0d10") +
  Ln(186, 155, 414, 155, "#3a3d44", 2) + Ln(176, 165, 424, 165, "#3a3d44", 2) +
  surface(P, 160, 166, 280, 356, 10) + R(160, 166, 280, 48, 0, u(P, "bv")) + [0, 1, 2, 3, 4].map((i) => knob(196 + i * 52, 190, 11)).join("") +
  R(180, 228, 240, 212, 10, "url(#g)") + R(204, 262, 192, 150, 8, "#ffb877", 'opacity=".09" stroke="#ffffff" stroke-opacity=".15"') +
  R(190, 236, 220, 10, 5, "url(#c)") + R(180, 452, 240, 54, 8, u(P, "b"), st(P, 1)) + R(270, 470, 60, 6, 3, "url(#c)") + feet(176, 400, 520));

kind("oven-builtin", "floor", (P) =>
  shadow(300, 524, 170, 12, 0.18) + R(130, 120, 340, 402, 6, "#c19364") + R(130, 120, 340, 402, 6, "url(#sh)") + Ln(130, 452, 470, 452, "#9b7148", 2) +
  R(272, 482, 56, 7, 3, "#5b4026") + surface(P, 156, 140, 288, 296, 10) + R(156, 140, 288, 50, 0, u(P, "bv")) +
  knob(196, 165, 12) + knob(404, 165, 12) + display(262, 152, 76, 26, "#ffb877") + R(170, 204, 260, 220, 8, "url(#g)") +
  R(184, 214, 232, 9, 4.5, "url(#c)") + R(198, 244, 204, 160, 6, "#ffb877", 'opacity=".08"'));

kind("hob-gas", "counter", (P) =>
  shadow(300, 350, 210, 12, 0.2) + Pt("M88 334 L452 334 L452 348 L88 348 Z", "#00000040") +
  Pt("M88 334 L150 262 L512 262 L452 334 Z", P.name === "black" ? "url(#g)" : u(P, "bv"), st(P)) +
  [[205, 282], [345, 282], [175, 314], [315, 314]].map(([x, y], i) => E(x, y, i < 2 ? 34 : 30, 10, "#111215") + E(x, y - 2, i < 2 ? 20 : 17, 6, "#3a3d44") + Ln(x - 40, y, x + 40, y, "#2a2c31", 4) + Ln(x, y - 12, x, y + 12, "#2a2c31", 4)).join("") +
  E(420, 300, 9, 4, "url(#c)") + E(445, 318, 9, 4, "url(#c)"));

kind("hob-induction", "counter", () =>
  shadow(300, 350, 210, 12, 0.2) + Pt("M88 334 L452 334 L452 344 L88 344 Z", "#00000055") + Pt("M88 334 L150 262 L512 262 L452 334 Z", "url(#g)") +
  E(220, 285, 46, 13, "none", 'stroke="#9aa0aa" stroke-width="2" opacity=".7"') + E(370, 285, 38, 11, "none", 'stroke="#9aa0aa" stroke-width="2" opacity=".7"') +
  E(200, 314, 36, 10, "none", 'stroke="#9aa0aa" stroke-width="2" opacity=".5"') + E(340, 314, 40, 11, "none", 'stroke="#9aa0aa" stroke-width="2" opacity=".5"') +
  Pt("M200 326 L420 326 L426 320 L206 320 Z", "#e33f2b", 'opacity=".6"') + Pt("M150 262 L250 262 L120 320 Z", "#fff", 'opacity=".05"'));

kind("hood", "wall", (P) =>
  shadow(300, 370, 170, 10, 0.16) + surface(P, 262, 40, 76, 236, 4) + Pt("M146 342 L262 268 L338 268 L454 342 Z", u(P, "bv"), st(P)) +
  surface(P, 146, 340, 308, 24, 4) + C(380, 352, 4, "#2a2c31") + C(396, 352, 4, "#2a2c31") + C(412, 352, 4, "#7fd3ff") +
  Pt("M176 366 L424 366 L470 470 L130 470 Z", "#ffe7b0", 'opacity=".22"'));

kind("microwave", "counter", (P) =>
  shadow(300, 488, 190, 10) + surface(P, 118, 262, 364, 220, 16) + R(130, 276, 254, 192, 10, "url(#g)") + R(150, 296, 214, 152, 8, "#1b1e23", 'opacity=".9"') +
  E(257, 440, 70, 8, "#ffffff", 'opacity=".06"') + R(392, 282, 78, 182, 8, "#00000012") + display(402, 294, 58, 24) +
  [0, 1, 2].map((r) => [0, 1, 2].map((c) => R(404 + c * 19, 330 + r * 18, 14, 10, 3, "#2b2e34", 'opacity=".75"')).join("")).join("") + knob(431, 422, 17) + feet(140, 436, 480));

kind("oven-electric", "counter", (P) =>
  shadow(300, 488, 190, 10) + surface(P, 118, 276, 364, 206, 14) + R(130, 292, 254, 176, 8, "url(#g)") +
  Ln(150, 318, 364, 318, "#ff8a3d", 4, 'opacity=".9"') + Ln(150, 444, 364, 444, "#ff8a3d", 4, 'opacity=".9"') + R(150, 330, 214, 104, 6, "#ff8a3d", 'opacity=".12"') +
  R(140, 300, 234, 8, 4, "url(#c)") + knob(432, 320, 15) + knob(432, 372, 15) + knob(432, 424, 15) + feet(140, 436, 480));

kind("airfryer", "counter", (P) =>
  shadow(300, 516, 115, 10) + surface(P, 205, 168, 190, 352, 54) + C(300, 222, 30, "#14161a") + C(300, 222, 30, "none", 'stroke="#e8c27a" stroke-width="2" opacity=".8"') +
  R(286, 216, 28, 4, 2, "#e8c27a") + [0, 1, 2, 3].map((i) => R(262 + i * 22, 180, 12, 4, 2, "#00000033")).join("") +
  R(219, 292, 162, 176, 32, u(P, "bv"), st(P, 1)) + R(268, 362, 64, 40, 12, "#121418") + hl(214, 190, 10, 280, 5));

kind("blender", "counter", (P) =>
  shadow(300, 520, 100, 10) + Pt("M236 148 L364 148 L344 396 L256 396 Z", "#d8e6f0", 'opacity=".55" stroke="#9fb3c3" stroke-width="2"') +
  Pt("M250 290 L350 290 L344 396 L256 396 Z", "#f2a35e", 'opacity=".85"') + Pt("M250 160 L262 160 L270 380 L262 380 Z", "#fff", 'opacity=".5"') +
  Pt("M362 182 C 418 192 414 330 350 340", "none", 'stroke="#b5c7d5" stroke-width="12" stroke-linecap="round"') + R(228, 134, 144, 20, 8, "#24262b") +
  Pt("M244 400 L356 400 L372 520 L228 520 Z", u(P, "bv"), st(P)) + knob(300, 466, 16));

kind("handblender", "counter", (P) =>
  shadow(300, 520, 110, 10) + Pt("M368 380 L452 380 L446 520 L374 520 Z", "#d8e6f0", 'opacity=".6" stroke="#9fb3c3" stroke-width="2"') +
  Pt("M372 430 L448 430 L446 520 L374 520 Z", "#e9d7b0", 'opacity=".8"') + surface(P, 270, 104, 60, 216, 28) + R(288, 148, 24, 46, 10, "#e8c27a") +
  R(286, 312, 28, 150, 6, "url(#c)") + Pt("M264 462 L336 462 L346 504 L254 504 Z", "url(#c)") + hl(278, 116, 8, 180, 4));

kind("foodprocessor", "counter", (P) =>
  shadow(300, 520, 120, 10) + Pt("M210 246 L390 246 L380 392 L220 392 Z", "#d8e6f0", 'opacity=".55" stroke="#9fb3c3" stroke-width="2"') +
  E(300, 332, 74, 9, "#c9ced4") + R(206, 232, 188, 18, 7, "#c4d2dc") + R(318, 168, 44, 70, 6, "#c4d2dc", 'opacity=".9"') + R(324, 146, 32, 30, 5, "#eef1f4") +
  surface(P, 198, 390, 204, 130, 26) + knob(300, 455, 17));

kind("standmixer", "counter", (P) =>
  shadow(300, 524, 160, 10) + surface(P, 160, 480, 290, 42, 14) + surface(P, 358, 246, 74, 246, 26) +
  Pt("M240 378 L372 378 L356 470 L256 470 Z", "url(#c)") + Ln(300, 288, 300, 360, "#9aa0a8", 7) + E(300, 368, 18, 26, "none", 'stroke="#9aa0a8" stroke-width="3"') +
  surface(P, 168, 198, 276, 92, 46) + knob(400, 262, 9) + hl(186, 210, 220, 10, 5));

kind("grinder", "counter", (P) =>
  shadow(300, 524, 150, 10) + R(300, 250, 150, 62, 22, "url(#c)") + C(446, 281, 32, "url(#c)") + C(446, 281, 20, "#8b929c") +
  [0, 1, 2, 3, 4].map((i) => C(436 + (i % 3) * 10, 274 + Math.floor(i / 3) * 12, 3, "#3a3d44")).join("") +
  R(318, 214, 26, 40, 4, "url(#c)") + Pt("M262 214 L404 214 L380 236 L286 236 Z", "url(#c)") +
  surface(P, 150, 318, 196, 204, 32) + R(214, 380, 46, 22, 8, "#2a2c31") + hl(160, 330, 10, 170, 5));

kind("espresso", "counter", (P) =>
  shadow(300, 524, 150, 10) + surface(P, 180, 138, 240, 384, 22) + R(196, 150, 208, 10, 5, "#00000020") + knob(300, 196, 20) +
  C(244, 196, 7, "#e8c27a") + C(356, 196, 7, "#2a2c31") + R(256, 248, 88, 28, 8, "url(#c)") + R(262, 276, 76, 18, 6, "url(#c)") +
  R(136, 280, 130, 15, 7, "#17191d") + Ln(396, 258, 416, 400, "#c0c5cc", 6) + R(272, 392, 56, 44, 10, "#fff", 'stroke="#d0d4d8"') +
  E(300, 392, 24, 5, "#5a3725") + R(196, 440, 208, 42, 8, "#24262b") + [0, 1, 2, 3, 4, 5].map((i) => R(208 + i * 32, 452, 20, 4, 2, "#3a3d44")).join(""));

kind("coffee-drip", "counter", (P) =>
  shadow(300, 524, 150, 10) + surface(P, 322, 138, 110, 384, 20) + surface(P, 168, 138, 264, 84, 26) + surface(P, 168, 470, 264, 52, 16) +
  Pt("M198 292 L302 292 L312 462 L188 462 Z", "#d8e6f0", 'opacity=".55" stroke="#9fb3c3" stroke-width="2"') + Pt("M192 380 L308 380 L312 462 L188 462 Z", "#5a3725", 'opacity=".9"') +
  Pt("M305 320 C 336 322 336 410 308 412", "none", 'stroke="#24262b" stroke-width="10"') + display(346, 260, 62, 24) + C(377, 320, 8, "#e8c27a"));

kind("kettle", "counter", (P) =>
  shadow(300, 520, 110, 10) + Pt("M212 238 L168 204 L180 196 L222 224 Z", P.gloss || P.name === "black" ? "#2b2e34" : u(P, "bv"), st(P, 1)) +
  Pt("M218 220 Q 204 470 232 482 L368 482 Q 396 470 382 220 Z", P.name === "black" ? "url(#g)" : u(P, "b"), st(P)) +
  (P.name === "black" ? Pt("M232 300 Q 226 460 244 470 L356 470 Q 374 460 368 300 Z", "#4cb8ff", 'opacity=".35"') : R(288, 270, 24, 150, 10, "#b9d9ef", 'opacity=".6"')) +
  Pt("M384 232 C 452 232 452 452 384 452", "none", `stroke="${P.name === "black" ? "#1d1f24" : P.b}" stroke-width="20" stroke-linecap="round"`) +
  E(300, 220, 84, 14, "#1d1f24") + R(282, 198, 36, 14, 6, "#1d1f24") + Pt("M212 482 L388 482 L398 516 L202 516 Z", "#1d1f24"));

kind("toaster", "counter", (P) =>
  shadow(300, 516, 150, 10) + R(208, 248, 60, 62, 18, "#e2ad74", 'stroke="#b97d40" stroke-width="3"') + R(330, 254, 60, 56, 18, "#e2ad74", 'stroke="#b97d40" stroke-width="3"') +
  surface(P, 160, 296, 280, 216, 42) + R(204, 296, 72, 11, 5, "#1c1e22") + R(324, 296, 72, 11, 5, "#1c1e22") + R(432, 340, 16, 46, 7, "#2a2c31") + knob(300, 440, 13) + hl(172, 312, 10, 170, 5));

kind("sandwich", "counter", (P) =>
  shadow(300, 516, 160, 10) + surface(P, 150, 410, 300, 104, 26) + Pt("M150 414 Q 150 330 300 326 Q 450 330 450 414 Z", u(P, "bv"), st(P)) +
  R(284, 398, 32, 44, 10, "#24262b") + C(340, 470, 5, "#4ade80") + C(358, 470, 5, "#f87171") + hl(170, 360, 220, 8, 4));

kind("ricecooker", "counter", (P) =>
  shadow(300, 518, 130, 10) + surface(P, 182, 284, 236, 234, 74) + Pt("M184 306 Q 300 196 416 306 Z", u(P, "bv"), st(P)) + R(272, 222, 56, 18, 9, "#24262b") +
  R(250, 382, 100, 74, 12, "#17191d") + R(262, 394, 50, 18, 4, "#2b3037") + R(270, 400, 26, 4, 2, "#ffb877") + C(276, 434, 6, "#e8c27a") + C(300, 434, 6, "#3a3d44") + C(324, 434, 6, "#3a3d44"));

kind("juicer", "counter", (P) =>
  shadow(300, 520, 150, 10) + R(214, 250, 172, 150, 22, "#d8e6f0", 'opacity=".55" stroke="#9fb3c3" stroke-width="2"') + surface(P, 296, 166, 56, 96, 12) +
  surface(P, 198, 392, 204, 130, 30) + R(392, 412, 42, 14, 6, "#2a2c31") + Pt("M418 432 L482 432 L476 520 L424 520 Z", "#f9a03f", 'opacity=".85"') +
  Pt("M418 432 L482 432 L476 520 L424 520 Z", "none", 'stroke="#9fb3c3" stroke-width="2"') + knob(300, 458, 15));

kind("dispenser", "floor", (P) =>
  shadow(300, 524, 105) + R(244, 34, 112, 122, 34, "#8ccbf0", 'opacity=".45" stroke="#7ab3d6" stroke-width="2"') + R(284, 150, 32, 14, 4, "#7ab3d6") +
  surface(P, 220, 160, 160, 362, 20) + R(240, 228, 120, 96, 12, "#00000018") + R(258, 246, 16, 26, 4, "#d3222d") + R(292, 246, 16, 26, 4, "#3a7bd5") + R(326, 246, 16, 26, 4, "#e9e9e9") +
  R(246, 308, 108, 10, 4, "#24262b") + R(240, 350, 120, 150, 10, "#00000008", st(P, 1)) + hl(230, 172, 8, 330, 4));

kind("ac-split", "wall", (P) =>
  shadow(300, 360, 230, 8, 0.15) + surface(P, 68, 206, 464, 144, 30) + Pt("M98 318 L502 318 L484 346 L116 346 Z", "#00000014") + R(112, 328, 376, 6, 3, "#1c1e22") +
  C(452, 244, 5, "#7fd3ff") + R(424, 256, 50, 4, 2, "#7fd3ff", 'opacity=".5"') + hl(86, 216, 380, 8, 4) +
  [0, 1, 2].map((i) => Pt(`M${140 + i * 20} ${378 + i * 26} Q 300 ${412 + i * 30} ${460 - i * 20} ${378 + i * 26}`, "none", 'stroke="#8fd0f0" stroke-width="3" opacity=".45" stroke-linecap="round"')).join(""));

kind("ac-window", "wall", (P) =>
  shadow(300, 470, 160, 10, 0.18) + surface(P, 150, 196, 300, 268, 14) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => R(170, 226 + i * 15, 196, 6, 3, "#00000018")).join("") +
  R(380, 220, 54, 160, 8, "#00000010") + knob(407, 254, 12) + knob(407, 300, 12) + C(407, 342, 5, "#7fd3ff") + R(170, 400, 196, 44, 8, "#00000012"));

kind("fan-stand", "floor", (P) =>
  shadow(300, 520, 100, 10) + E(300, 508, 92, 16, u(P, "bv"), st(P)) + R(292, 300, 16, 212, 6, "url(#c)") + E(300, 290, 26, 20, u(P, "b")) +
  [0, 120, 240].map((a) => E(300, 162, 26, 82, P.name === "black" ? "#3a3d44" : "#cfd8e0", `transform="rotate(${a} 300 222)" opacity=".85"`)).join("") +
  C(300, 222, 122, "none", 'stroke="#aab1ba" stroke-width="3"') + C(300, 222, 80, "none", 'stroke="#aab1ba" stroke-width="1.5" opacity=".7"') +
  [0, 30, 60, 90, 120, 150].map((a) => Ln(300, 100, 300, 344, "#aab1ba", 1.2, `transform="rotate(${a} 300 222)" opacity=".7"`)).join("") + C(300, 222, 20, u(P, "b"), st(P)));

kind("fan-ceiling", "wall", (P) =>
  R(268, 30, 64, 16, 6, u(P, "b"), st(P)) + R(292, 44, 16, 120, 6, "url(#c)") + shadow(300, 300, 200, 10, 0.08) +
  Pt("M300 210 L70 224 Q 60 236 76 240 L300 226 Z", "#d8c3a0", 'stroke="#b89c70" stroke-width="2"') + Pt("M300 210 L530 224 Q 540 236 524 240 L300 226 Z", "#d8c3a0", 'stroke="#b89c70" stroke-width="2"') +
  Pt("M290 220 L262 360 Q 300 372 338 360 L310 220 Z", "#cdb690", 'stroke="#b89c70" stroke-width="2"') + E(300, 196, 74, 30, u(P, "bv"), st(P)) + E(300, 238, 40, 18, "#fff3da", 'opacity=".9"'));

kind("fan-tower", "floor", (P) =>
  shadow(300, 522, 100, 10) + E(300, 508, 92, 16, u(P, "bv"), st(P)) + surface(P, 250, 86, 100, 420, 40) +
  [0, 1, 2, 3, 4, 5].map((i) => R(268 + i * 12, 150, 4, 300, 2, "#00000035")).join("") + E(300, 100, 38, 9, "#15171b") + C(300, 100, 4, "#7fd3ff"));

kind("heater-oil", "floor", (P) =>
  shadow(300, 520, 150, 10) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => R(162 + i * 30, 196, 24, 290, 12, u(P, "b"), st(P, 1))).join("") +
  surface(P, 436, 252, 52, 156, 12) + knob(462, 292, 12) + C(462, 334, 5, "#f97316") + R(186, 484, 240, 10, 4, "#24262b") + C(198, 506, 13, "#24262b") + C(414, 506, 13, "#24262b"));

kind("heater-fan", "counter", (P) =>
  shadow(300, 516, 120, 10) + surface(P, 200, 246, 200, 270, 32) + C(300, 352, 72, "#17191d") + C(300, 352, 60, "url(#glow)", 'opacity=".9"') +
  [0, 1, 2, 3, 4].map((i) => Ln(246, 316 + i * 18, 354, 316 + i * 18, "#17191d", 3)).join("") + knob(300, 460, 14) + R(262, 260, 76, 12, 6, "#00000028"));

kind("waterheater", "wall", (P) =>
  shadow(300, 500, 90, 8, 0.15) + surface(P, 218, 56, 164, 424, 82) + R(254, 290, 92, 98, 14, "#00000010") + knob(300, 326, 18) + C(300, 368, 5, "#ef4444") +
  R(256, 478, 12, 52, 4, "url(#c)") + R(332, 478, 12, 52, 4, "url(#c)") + C(262, 514, 8, "#d3222d") + C(338, 514, 8, "#3a7bd5") + hl(232, 110, 10, 320, 5));

kind("waterheater-gas", "wall", (P) =>
  R(284, 36, 32, 58, 4, "url(#c)") + shadow(300, 460, 90, 8, 0.15) + surface(P, 218, 90, 164, 336, 16) + R(268, 250, 64, 50, 10, "#15171b") +
  Pt("M300 292 C 284 280 292 266 300 258 C 306 270 316 278 300 292 Z", "#ff8a3d") + Pt("M300 292 C 294 286 296 280 300 276 C 304 282 306 286 300 292 Z", "#4cb8ff") +
  display(262, 130, 76, 26, "#ffb877") + knob(262, 352, 13) + knob(338, 352, 13) + R(256, 424, 12, 70, 4, "url(#c)") + R(332, 424, 12, 70, 4, "url(#c)"));

kind("tv", "counter", () =>
  shadow(300, 470, 140, 8, 0.2) + R(56, 112, 488, 300, 10, "#121418") + R(64, 120, 472, 282, 5, "url(#scr)") +
  C(370, 268, 34, "#f6d58e", 'opacity=".9"') + Pt("M64 330 Q 200 270 330 318 T 536 300 L536 402 L64 402 Z", "#1d1a2b", 'opacity=".85"') +
  Pt("M64 360 Q 220 320 380 352 T 536 346 L536 402 L64 402 Z", "#0f0e18") + Pt("M64 120 L300 120 L64 300 Z", "#fff", 'opacity=".06"') +
  R(272, 412, 56, 26, 4, "#1d1f24") + E(300, 444, 90, 9, "#1d1f24"));

kind("soundbar", "counter", (P) =>
  shadow(300, 440, 230, 10, 0.25) + surface(P, 404, 236, 114, 190, 16) + C(461, 330, 40, "#0d0e11") + C(461, 330, 26, "#1d1f24") +
  surface(P, 66, 356, 468, 66, 32) + [...Array(34)].map((_, i) => C(98 + i * 12, 378, 1.6, "#000", 'opacity=".5"') + C(104 + i * 12, 392, 1.6, "#000", 'opacity=".5"')).join("") + C(300, 404, 3, "#fff"));

kind("speaker", "floor", (P) =>
  shadow(300, 524, 120) + surface(P, 198, 78, 204, 444, 26) + R(254, 66, 92, 18, 8, "#24262b") +
  C(300, 204, 76, "url(#led)", 'opacity=".9"') + C(300, 204, 68, "#0d0e11") + C(300, 204, 26, "#24262b") +
  C(300, 384, 84, "url(#led)", 'opacity=".9"') + C(300, 384, 76, "#0d0e11") + C(300, 384, 30, "#24262b") + C(300, 110, 10, "#3a3d44"));

kind("tvbox", "counter", (P) =>
  shadow(300, 470, 150, 8, 0.25) + surface(P, 170, 384, 230, 80, 26) + C(285, 424, 4, "#ffffff", 'opacity=".9"') +
  R(424, 346, 46, 160, 22, "#1d1f24") + C(447, 374, 13, "#3a3d44") + C(447, 374, 5, "#e8c27a") + [0, 1, 2].map((i) => R(437, 404 + i * 22, 20, 10, 5, "#3a3d44")).join(""));

kind("vacuum", "floor", (P) =>
  shadow(380, 524, 150) + R(92, 494, 140, 26, 12, "#24262b") + Ln(166, 494, 244, 250, "#b8bec6", 12) + R(224, 216, 40, 54, 12, "#24262b") +
  Pt("M332 440 C 250 456 236 330 252 270", "none", 'stroke="#2b2e34" stroke-width="14" stroke-linecap="round"') +
  surface(P, 318, 396, 196, 124, 56) + E(416, 404, 84, 30, u(P, "bv"), st(P)) + C(356, 504, 26, "#1c1e22") + C(356, 504, 10, "#5b616b") + C(470, 410, 10, "#e8c27a"));

kind("robot", "floor", (P) =>
  shadow(300, 500, 200, 16) + E(300, 466, 192, 52, u(P, "b"), st(P)) + E(300, 446, 192, 52, u(P, "bv"), st(P)) +
  E(300, 446, 168, 42, "none", `stroke="${P.edge}" stroke-width="1.5" opacity=".6"`) + E(300, 418, 40, 15, u(P, "b"), st(P)) + C(300, 462, 7, "#e8c27a"));

function iron(P) {
  return Pt("M138 446 Q 170 386 262 376 L472 376 Q 484 378 484 398 L484 446 Z", "url(#c)") +
    Pt("M160 378 Q 204 262 332 252 L470 252 Q 494 256 484 304 L484 378 Z", u(P, "b"), st(P)) +
    Pt("M262 254 Q 300 152 444 170 L470 254", "none", `stroke="${P.m}" stroke-width="26" stroke-linejoin="round"`) +
    Pt("M200 360 Q 226 300 290 290 L330 290 L320 360 Z", "#8ccbf0", 'opacity=".45"') + knob(390, 320, 15) + C(452, 214, 6, "#e8c27a");
}
kind("iron", "counter", (P) => shadow(310, 456, 190, 10) + iron(P));

kind("steamgen", "counter", (P) =>
  shadow(300, 524, 190, 10) + surface(P, 120, 420, 360, 100, 32) + R(150, 440, 90, 54, 10, "#8ccbf0", 'opacity=".5"') +
  Pt("M460 440 C 520 420 520 360 470 330", "none", 'stroke="#2b2e34" stroke-width="10" stroke-linecap="round"') + `<g transform="translate(96 112) scale(.68)">${iron(P)}</g>`);

kind("sewing", "counter", (P) =>
  shadow(300, 520, 200, 10) + surface(P, 110, 440, 380, 76, 14) + surface(P, 388, 226, 92, 222, 18) + surface(P, 140, 196, 340, 74, 26) + surface(P, 126, 196, 76, 176, 18) +
  Ln(164, 372, 164, 426, "#9aa0a8", 3) + R(150, 420, 30, 8, 3, "#9aa0a8") + C(486, 250, 34, "url(#c)") + C(486, 250, 14, "#8b929c") + knob(434, 330, 20) +
  R(300, 168, 16, 30, 5, "#d3222d") + R(170, 226, 290, 6, 3, "#c8a15a"));

kind("hairdryer", "counter", (P) =>
  shadow(320, 516, 150, 10) + Pt("M330 290 L402 290 L384 492 Q 344 510 314 486 Z", u(P, "b"), st(P)) + R(344, 330, 24, 44, 8, "#e8c27a") +
  surface(P, 150, 198, 304, 112, 56) + Pt("M152 214 L106 226 L106 284 L152 296 Z", "#24262b") + C(440, 254, 46, "#17191d") + C(440, 254, 30, "#2b2e34") + hl(180, 210, 220, 9, 4));

kind("straightener", "counter", (P) =>
  shadow(320, 510, 170, 10) + Pt("M168 472 L424 160 L452 182 L204 494 Z", u(P, "b"), st(P)) + Pt("M196 494 L470 214 L492 240 L232 510 Z", u(P, "bv"), st(P)) +
  Pt("M352 248 L424 160 L436 170 L366 260 Z", "#e8c27a") + Pt("M398 290 L470 214 L480 226 L410 302 Z", "#e8c27a") + C(204, 494, 24, "url(#c)") + Pt("M186 512 C 160 540 120 520 100 540", "none", 'stroke="#24262b" stroke-width="7"'));

kind("grooming", "counter", (P) =>
  shadow(300, 520, 90, 10) + Pt("M256 176 L344 176 L364 474 Q 300 522 236 474 Z", u(P, "b"), st(P)) + R(244, 112, 112, 70, 22, "url(#c)") +
  [0, 1, 2, 3, 4, 5, 6].map((i) => Ln(258 + i * 14, 120, 258 + i * 14, 172, "#6f7680", 2)).join("") + C(300, 300, 15, "#e8c27a") + C(300, 352, 4, "#4ade80") + hl(268, 200, 8, 230, 4));

kind("tray", "counter", (P) =>
  shadow(300, 470, 220, 12, 0.2) + [0, 1, 2].map((i) => {
    const y = i * 66, o = i * 34;
    return Pt(`M${108 + o} ${452 - y} L${148 + o} ${388 - y} L${452 - o} ${388 - y} L${492 - o} ${452 - y} Z`, u(P, "bv"), 'stroke="#c8a15a" stroke-width="7" stroke-linejoin="round"') +
      Pt(`M${108 + o} ${452 - y} L${492 - o} ${452 - y} L${492 - o} ${462 - y} L${108 + o} ${462 - y} Z`, "#b08640");
  }).join(""));

kind("nutbowl", "counter", (P) =>
  shadow(300, 470, 200, 12, 0.2) + E(300, 440, 196, 64, u(P, "b"), 'stroke="#8e6b2e" stroke-width="3"') + E(300, 428, 178, 54, u(P, "bv")) +
  Ln(122, 428, 478, 428, "#8e5f34", 4) + Ln(300, 376, 300, 482, "#8e5f34", 4) +
  [[210, 405, "#c8955a"], [390, 405, "#8a5a32"], [210, 452, "#b9c27a"], [390, 452, "#e5c089"]].map(([x, y, c]) => [...Array(9)].map((_, i) => E(x - 40 + (i % 3) * 40, y - 10 + Math.floor(i / 3) * 10, 13, 8, c, `stroke="#00000030"`)).join("")).join("") +
  C(300, 428, 22, "#e6f0f6", 'stroke="#c8a15a" stroke-width="5"') + C(294, 422, 6, "#fff", 'opacity=".8"'));

kind("cups", "counter", (P) =>
  shadow(300, 470, 220, 12, 0.18) + E(300, 448, 220, 34, u(P, "bv"), 'stroke="#8e6b2e" stroke-width="3"') + [150, 300, 450].map((x) =>
    E(x, 430, 62, 13, "#fff", 'stroke="#c8a15a" stroke-width="4"') + Pt(`M${x - 38} 340 L${x + 38} 340 L${x + 30} 424 L${x - 30} 424 Z`, "#fbfaf7", 'stroke="#d8d2c4" stroke-width="2"') +
    E(x, 340, 38, 8, "#5a3725", 'stroke="#c8a15a" stroke-width="4"') + Pt(`M${x + 36} 360 C ${x + 64} 362 ${x + 64} 402 ${x + 32} 404`, "none", 'stroke="#c8a15a" stroke-width="6"')).join(""));

kind("beejar", "counter", (P) =>
  shadow(300, 470, 150, 12, 0.2) + E(250, 236, 76, 36, "#e6f0f6", 'opacity=".75" stroke="#c8a15a" stroke-width="4" transform="rotate(-24 250 236)"') +
  E(352, 236, 76, 36, "#e6f0f6", 'opacity=".75" stroke="#c8a15a" stroke-width="4" transform="rotate(24 352 236)"') +
  E(296, 360, 132, 98, u(P, "b"), st(P, 2)) + [0, 1, 2].map((i) => Pt(`M${222 + i * 52} 272 Q ${236 + i * 52} 360 ${222 + i * 52} 452`, "none", 'stroke="#8e6b2e" stroke-width="10" opacity=".75"')).join("") +
  C(432, 340, 44, u(P, "bv"), st(P, 2)) + C(446, 330, 6, "#3a2a10") + Ln(454, 300, 476, 268, "#8e6b2e", 4) + Ln(440, 298, 448, 262, "#8e6b2e", 4) +
  R(160, 452, 280, 14, 7, "#b08640") + hl(220, 300, 120, 12, 6));

kind("cookware", "counter", (P) =>
  shadow(300, 520, 220, 12) + surface(P, 150, 306, 230, 200, 32) + R(124, 334, 30, 18, 8, "#24262b") + R(376, 334, 30, 18, 8, "#24262b") +
  E(265, 304, 120, 20, "#cfd8df", 'opacity=".75" stroke="#9aa0aa" stroke-width="3"') + R(250, 274, 30, 22, 8, "#24262b") +
  E(452, 478, 110, 28, u(P, "bv"), st(P)) + E(452, 470, 92, 20, "#24262b", 'opacity=".55"') + R(510, 466, 90, 16, 8, "#24262b"));

kind("pan", "counter", (P) =>
  shadow(280, 486, 190, 12) + E(250, 452, 172, 48, u(P, "b"), st(P)) + E(250, 442, 150, 36, "#2b2e34") + E(220, 432, 70, 12, "#fff", 'opacity=".07"') + R(412, 432, 182, 24, 12, "#1d1f24") + C(578, 444, 5, "#5b616b"));

kind("utensils", "counter", (P) =>
  shadow(300, 524, 120, 10) + [[-28, "#8fa3b8"], [-10, "#e8e2d6"], [8, "#8fa3b8"], [26, "#e8e2d6"]].map(([a, c], i) =>
    `<g transform="rotate(${a} 300 470)">${R(292, 150, 16, 240, 8, "#c99a63")}${i % 2 ? R(270, 96, 60, 80, 20, c, 'stroke="#00000020"') : E(300, 120, 30, 42, c, 'stroke="#00000020"')}</g>`).join("") +
  surface(P, 226, 350, 148, 172, 22) + R(226, 350, 148, 14, 7, "#00000020"));

kind("whisks", "counter", (P) =>
  shadow(300, 524, 160, 10) + [180, 250, 330, 410].map((x, i) =>
    E(x, 200 + (i % 2) * 20, 30, 70, "none", 'stroke="#b8bec6" stroke-width="3"') + E(x, 200 + (i % 2) * 20, 14, 70, "none", 'stroke="#b8bec6" stroke-width="3"') +
    R(x - 9, 266 + (i % 2) * 20, 18, 200, 9, u(P, "b"))).join("") + R(150, 468, 300, 52, 14, "#ede6d8", 'stroke="#d3c7b0" stroke-width="2"'));

kind("knives", "counter", () =>
  shadow(300, 524, 140, 10) + [0, 1, 2, 3, 4].map((i) => R(210 + i * 28, 140 + i * 14, 22, 110, 10, "#1d1f24", `transform="rotate(-18 ${220 + i * 28} 250)"`)).join("") +
  Pt("M180 260 L390 220 L440 520 L200 520 Z", "#c48f57", 'stroke="#8e5f34" stroke-width="2"') + Pt("M180 260 L390 220 L398 268 L188 306 Z", "#00000025"));

kind("gift", "counter", () =>
  shadow(300, 524, 170, 12) + R(170, 300, 260, 220, 14, "#d3222d") + R(156, 250, 288, 62, 12, "#e2393f") + R(284, 250, 32, 270, 4, "#e8c27a") + R(156, 270, 288, 22, 0, "#e8c27a", 'opacity=".0"') +
  Pt("M300 250 C 240 170 200 230 296 250 Z", "none", 'stroke="#e8c27a" stroke-width="14"') + Pt("M300 250 C 360 170 400 230 304 250 Z", "none", 'stroke="#e8c27a" stroke-width="14"') + R(170, 300, 260, 16, 0, "#00000022"));

// ------------------------------------------------------------------ scenes
function background(placement, scene) {
  if (!scene) return R(0, 0, 600, 600, 0, "url(#studio)");
  const wall = R(0, 0, 600, 600, 0, "url(#wall)") + C(470, 120, 160, "#fff", 'opacity=".25" filter="url(#blur)"');
  if (placement === "floor")
    return wall + R(0, 515, 600, 85, 0, "url(#floor)") + R(0, 508, 600, 9, 0, "#efe8dc") + [0, 1, 2, 3, 4].map((i) => Ln(i * 140 + 40, 520, i * 140 - 20, 600, "#8f6a45", 1.5, 'opacity=".35"')).join("");
  if (placement === "counter")
    return wall + [...Array(6)].map((_, r) => [...Array(7)].map((__, c) => R(c * 90 - (r % 2) * 45, 130 + r * 62, 88, 60, 2, "#fff", 'opacity=".18"')).join("")).join("") +
      R(0, 505, 600, 30, 0, "url(#marble)") + Pt("M0 515 C 120 512 200 528 340 518 S 520 512 600 522", "none", 'stroke="#d5d0c8" stroke-width="1.5"') + R(0, 535, 600, 65, 0, "#2f3238") + Ln(300, 540, 300, 600, "#24262b", 2);
  return wall + R(0, 560, 600, 40, 0, "#e3d6c2") + R(40, 40, 520, 520, 24, "#fff", 'opacity=".12"');
}

function svg(defs, body, w = 600, h = 600) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><defs>${SHARED}${defs}</defs>${body}</svg>`;
}

function render(kindName, finish, scene) {
  const k = K[kindName];
  if (!k) throw new Error(`Unknown illustration kind ${kindName}`);
  uid = 0;
  const P = mk(finish);
  return svg(finishDefs(P), background(k.placement, scene) + k.draw(P));
}

// ------------------------------------------------------------------ composites
function place(kindName, finish, x, y, s) {
  const P = mk(finish);
  return { defs: finishDefs(P), body: `<g transform="translate(${x} ${y}) scale(${s})">${K[kindName].draw(P)}</g>` };
}
function composite(name, parts, bg = "") {
  uid = 0;
  const placed = parts.map((p) => place(...p));
  const out = svg(placed.map((p) => p.defs).join(""), bg + placed.map((p) => p.body).join(""), 900, 600);
  writeFileSync(new URL(`${name}.svg`, OUT), out);
}

// ------------------------------------------------------------------ run
const combos = new Set(buildProducts().map((p) => `${p.art.kind}:${p.art.finish}`));
["fridge:white", "cooker:inox", "tray:wood", "gift:red", "airfryer:black", "tv:black", "heater-oil:white", "ac-split:white", "fridge:inox"].forEach((c) => combos.add(c));
let n = 0;
for (const c of combos) {
  const [k, f] = c.split(":");
  writeFileSync(new URL(`${k}-${f}.svg`, OUT), render(k, f, false));
  writeFileSync(new URL(`${k}-${f}-scene.svg`, OUT), render(k, f, true));
  n += 2;
}
const confetti = [...Array(40)].map((_, i) => R((i * 137) % 900, (i * 61) % 380, 10, 4, 2, ["#e8c27a", "#ffffff", "#f0565b"][i % 3], `opacity=".7" transform="rotate(${(i * 47) % 180} ${(i * 137) % 900} ${(i * 61) % 380})"`)).join("");
composite("banner-home", [["fridge-sbs", "inox", 20, 40, 0.92], ["washer", "white", 330, 120, 0.8], ["tv", "black", 520, 60, 0.62], ["microwave", "black", 560, 250, 0.55]]);
composite("banner-festival", [["gift", "red", 40, 120, 0.8], ["gift", "red", 330, 40, 1.0], ["gift", "red", 600, 160, 0.72]], confetti);
composite("banner-bridal", [["fridge", "white", 10, 40, 0.9], ["cooker", "inox", 290, 110, 0.78], ["tray", "wood", 560, 220, 0.6], ["beejar", "gold", 640, 70, 0.4]]);
writeFileSync(new URL("placeholder.svg", OUT), svg("", R(0, 0, 600, 600, 0, "url(#studio)") + C(300, 290, 70, "none", 'stroke="#d8b878" stroke-width="6"') + Pt("M270 270 L330 270 L330 330 L270 330 Z", "none", 'stroke="#d8b878" stroke-width="6" stroke-linejoin="round"')));
console.log(`Generated ${n} product illustrations + 3 banners + placeholder in public/catalog`);
