// The page. DATA comes from data.js, which index.html loads first.
{
const C = DATA.champions, NAMES = Object.keys(C).sort((a, b) => a.localeCompare(b));
const $ = (s) => document.querySelector(s), norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
const KEYS = "PQWER";
let st = { me: "Varus", foes: ["Ahri"], max: false, showMe: true, allCd: false };
try { const s = JSON.parse(localStorage.getItem("matchup")); if (s && C[s.me]) st = { me: s.me, foes: (Array.isArray(s.foes) ? s.foes : []).filter((f) => C[f]).slice(0, 5), max: !!s.max, showMe: s.showMe !== false, allCd: !!s.allCd }; } catch (e) {}
let open = null;

/* ---------- icons: one set, drawn on a 16 x 16 grid ---------- */
const G = {
  stun: '<path d="M8 .8l1.9 4.6 5 .4-3.800 3.200 1.200 4.800L8 11.200l-4.300 2.600 1.200-4.800L1.100 5.800l5-.4z"/>',
  root: '<path d="M5.300 2.200h5.400v3.300H8.900v1.700h1.800a2.800 2.800 0 0 1 0 5.600H5.300a2.800 2.800 0 0 1 0-5.600h1.800V5.500H5.300zM5.300 9a1 1 0 0 0 0 2h5.400a1 1 0 0 0 0-2z" fill-rule="evenodd"/>',
  slow: '<path d="M2 2.500l6 4.500 6-4.500v3.400L8 10.300 2 5.900zM2 8l6 4.500L14 8v3.200L8 15.500l-6-4.300z"/>',
  knockup: '<path d="M8 .8l5 5.700H9.900v4.700H6.100V6.500H3zM2 13h12v2.200H2z"/>',
  knockback: '<path d="M15.200 8l-5.700 5V9.900H4.800V6.100h4.700V3zM.8 2H3v12H.8z"/>',
  pull: '<path d="M.8 8l5.700-5v3.100h4.700v3.800H6.500V13zM13 2h2.200v12H13z"/>',
  fear: '<path d="M8 1a5.500 5.500 0 0 0-5.500 5.500V15l2.200-1.700L6.300 15 8 13.300 9.700 15l1.600-1.700 2.200 1.700V6.500A5.500 5.500 0 0 0 8 1zM5.800 5a1.200 1.500 0 1 1 0 3 1.200 1.500 0 0 1 0-3zm4.400 0a1.200 1.500 0 1 1 0 3 1.200 1.500 0 0 1 0-3z" fill-rule="evenodd"/>',
  charm: '<path d="M8 14.500L2 8.500a3.700 3.700 0 0 1 0-5.300 3.700 3.700 0 0 1 5.200 0l.8.8.8-.8a3.700 3.700 0 0 1 5.200 5.300z"/>',
  silence: '<path d="M1.500 2h13v9H8.200L4.500 14.500V11h-3zM5 4.400L3.900 5.500 6.900 6.500 3.900 7.600 5 8.600l3-1.200 3 1.200 1.100-1L9.100 6.500l3-1L11 4.400 8 5.600z" fill-rule="evenodd"/>',
  suppress: '<path d="M4.200 7V4.800a3.800 3.800 0 0 1 7.600 0V7h1.400v8H2.800V7zm2.200 0h3.200V4.800a1.600 1.600 0 0 0-3.200 0z" fill-rule="evenodd"/>',
  sleep: '<path d="M1.500 5h7v1.900L4.700 11.800h3.800V14h-7v-1.900l3.800-4.900H1.500zM9.500 1.500h5v1.500L12.200 6h2.300v1.700h-5V6.200l2.300-3H9.500z"/>',
  taunt: '<path d="M6.300 1h3.400l-.6 8.700H6.900zM8 11a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
  blind: '<path d="M8 3C4.500 3 2 5.300.8 8c.5 1.100 1.200 2.100 2.100 2.900L1.500 12.300 3 13.800 14.500 2.300 13 .8l-2.600 2.600A7.600 7.600 0 0 0 8 3zm5.300 2.300L7 13h1c3.500 0 6-2.300 7.200-5-.4-1-1.100-1.900-1.900-2.700z"/>',
  ground: '<path d="M6.100 1h3.800v5.500H13L8 12 3 6.500h3.100zM2 13h12v2.200H2z"/>',
  stasis: '<path d="M3 1h10v2l-3.600 5 3.600 5v2H3v-2l3.600-5L3 3z"/>',
  cc: '<path d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zM3.700 8c0 .8.200 1.600.6 2.200l6-6A4.300 4.300 0 0 0 3.700 8zm2.100 3.700a4.300 4.300 0 0 0 6-6z" fill-rule="evenodd"/>',
  dash: '<path d="M8.500 2.500L15.200 8l-6.700 5.500V9.900H5V6.100h3.500zM.8 4.500h4v1.700h-4zm0 5.300h4v1.700h-4zM0 7.200h3.500v1.600H0z"/>',
  blink: '<path d="M10.500 1l1.300 3.700L15.500 6l-3.700 1.300L10.500 11 9.200 7.300 5.500 6l3.700-1.300zM4 8.500l.9 2.600 2.600.9-2.600.9L4 15.500l-.9-2.600L.5 12l2.600-.9z"/>',
  speed: '<path d="M1 2.500h3.300L8.500 8l-4.200 5.500H1L5 8zM7.500 2.500h3.300L15 8l-4.200 5.500H7.500l4-5.500z"/>',
  burst: '<path d="M8 .5l1.500 3.900L13.300 2.700l-1.700 3.800 3.900 1.500-3.900 1.500 1.700 3.800-3.800-1.700L8 15.500l-1.500-3.900-3.800 1.700 1.700-3.800L.5 8l3.900-1.500-1.700-3.800 3.800 1.700z"/>',
  poke: '<path d="M14.800 1.200L13 8.200 11 6.200 5.700 11.500l.8 2.100-1.300 1.200-1.400-2.600L1.200 10.800l1.200-1.300 2.100.8L9.800 5 7.800 3z"/>',
  execute: '<path d="M8 1a6 6 0 0 0-6 6c0 2 .9 3.400 2.300 4.300V15h1.900v-1.800h1V15h1.600v-1.800h1V15h1.900v-3.700C13.100 10.400 14 9 14 7a6 6 0 0 0-6-6zM5.500 6a1.600 1.600 0 1 1 0 3.200 1.600 1.600 0 0 1 0-3.200zm5 0a1.600 1.600 0 1 1 0 3.200 1.600 1.600 0 0 1 0-3.200z" fill-rule="evenodd"/>',
  hp: '<path d="M8 .8c2.800 3.600 5 6 5 9A5 5 0 0 1 3 9.800c0-3 2.200-5.400 5-9z"/>',
  dot: '<path d="M8.600.8c.5 2.600 4.700 4.200 4.700 8.600A5.300 5.300 0 0 1 8 15a5.300 5.300 0 0 1-5.300-5.400c0-2.200 1.200-3.500 2-4.600.4 1 .8 1.600 1.600 2C6 4.600 6.800 2.500 8.600.8z"/>',
  onhit: '<path d="M2 1l7 5.700L7.700 8 2 1zm12 0L6.600 9.800l1.300 1.300-1.400 1.400-1-1L3 14l-1.500-1.500L4 10 3 9l1.400-1.400L5.500 8.600z"/><path d="M10 9.500L11.300 8.200 13 9.700l-1 1 2.500 2.300L13 14.500l-2.500-2.400-1 1-1.400-1.500z"/>',
  shield: '<path d="M8 .8l6 2.200v4.500c0 3.700-2.500 6.400-6 7.700-3.500-1.300-6-4-6-7.700V3z"/>',
  heal: '<path d="M6 1.500h4V6h4.500v4H10v4.500H6V10H1.500V6H6z"/>',
  untarget: '<path d="M8 1a7 7 0 0 1 3.500.9l-1 1.800A5 5 0 0 0 8 3zm5 2.200A7 7 0 0 1 15 7.500h-2.100a5 5 0 0 0-1.400-2.900zM15 9a7 7 0 0 1-2.200 4l-1.400-1.500A5 5 0 0 0 12.900 9zm-4 5.300A7 7 0 0 1 6.500 15l.4-2.100a5 5 0 0 0 3.100-.4zM5 14.300a7 7 0 0 1-3.400-3.700l2-.8a5 5 0 0 0 2.300 2.600zM1 9a7 7 0 0 1 .9-4.500l1.800 1A5 5 0 0 0 3.100 8.800zm2-5.900A7 7 0 0 1 6.500 1.200L7 3.200a5 5 0 0 0-2.500 1.300zM8 5.700a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z"/>',
  atkspd: '<path d="M1 8.500L8 2l7 6.500h-3.200L8 5l-3.800 3.500zM1 14l7-6.500 7 6.500h-3.200L8 10.500 4.200 14z"/>',
  armor: '<path d="M8 .8l6 2.200v4.500c0 3.700-2.500 6.400-6 7.700-3.500-1.300-6-4-6-7.700V3zm0 2.300v9.700c2.300-1.100 4-2.900 4-5.300V4.500z" fill-rule="evenodd"/>',
  eye: '<path d="M8 3c3.500 0 6 2.300 7.200 5C14 10.700 11.500 13 8 13S2 10.700.8 8C2 5.300 4.500 3 8 3zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 1.600a1.400 1.400 0 1 1 0 2.800 1.400 1.400 0 0 1 0-2.800z" fill-rule="evenodd"/>',
  revive: '<path d="M8 1.500V0l4.500 3.200L8 6.500V4.600a4 4 0 1 0 4 4h2.900A6.900 6.900 0 1 1 8 1.500z"/>',
  cleanse: '<path d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm3.300 3.700L6.900 9.100 4.900 7.100 3.500 8.500l3.400 3.400 5.800-5.800z" fill-rule="evenodd"/>',
  buff: '<path d="M8 1l6.500 7H10v7H6V8H1.500z"/>',
  pet: '<path d="M8 7.500c2 0 4.300 2.700 4.300 4.800 0 1.500-1 2.200-2.200 2.200-.9 0-1.300-.4-2.100-.4s-1.200.4-2.100.4c-1.200 0-2.200-.7-2.200-2.200 0-2.100 2.300-4.800 4.300-4.800zM3 5.500a1.500 2 0 1 1 0 4 1.500 2 0 0 1 0-4zm10 0a1.500 2 0 1 1 0 4 1.500 2 0 0 1 0-4zM6 1.500a1.600 2.100 0 1 1 0 4.200 1.600 2.100 0 0 1 0-4.200zm4 0a1.600 2.100 0 1 1 0 4.200 1.600 2.100 0 0 1 0-4.200z"/>',
  shred: '<path d="M7.200 1.100L2 3v4.500c0 3.500 2.200 6.100 5.300 7.400L6 11.200l2.200-2.700L5.700 6zM9.300 1.300L14 3v4.500c0 3.700-2.500 6.400-5.700 7.600L7.800 11.500l2.600-3.200-2.500-2.600z"/>',
  noheal: '<path d="M6 1.500h4V6h4.500v4H10v4.500H6V10H1.500V6H6z" opacity=".55"/><path d="M1 13.200L13.200 1 15 2.800 2.800 15z"/>',
  down: '<path d="M8 15L1.500 8H6V1h4v7h4.500z"/>',
  /* how it lands */
  line: '<path d="M10 3l5.500 5L10 13V9.300H1V6.700h9z"/>',
  target: '<path d="M7 1h2v2.100A5 5 0 0 1 12.900 7H15v2h-2.100A5 5 0 0 1 9 12.900V15H7v-2.100A5 5 0 0 1 3.100 9H1V7h2.100A5 5 0 0 1 7 3.100zm1 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" fill-rule="evenodd"/>',
  area: '<path d="M8 2a6 6 0 1 1 0 12A6 6 0 0 1 8 2zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
  around: '<path d="M8 2a6 6 0 1 1 0 12A6 6 0 0 1 8 2zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2.200a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z" fill-rule="evenodd"/>',
  cone: '<path d="M1 8L13 2c1.600 3.600 1.600 8.400 0 12z"/>',
  clock: '<path d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm0 2a5 5 0 1 0 0 10A5 5 0 0 0 8 3zm-1 1.500h2V7.600l2.200 1.300-1 1.700L7 8.700z" fill-rule="evenodd"/>',
};
const svg = (k) => `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${G[k]}</svg>`;

/* ---------- a tag label such as "Stun 1.5s" becomes an icon and a number ---------- */
const RULES = {
  cc: [[/knock[- ]?(up|aside)|airborne|toss|launch/i, "knockup", "Knock-up"], [/knock[- ]?back|push/i, "knockback", "Knockback"], [/pull|hook|drag|yank/i, "pull", "Pull"], [/stun/i, "stun", "Stun"], [/root|snare|trap/i, "root", "Root"], [/charm/i, "charm", "Charm"], [/fear|flee|terrif/i, "fear", "Fear"], [/taunt|berserk/i, "taunt", "Taunt"], [/suppress/i, "suppress", "Suppression"], [/sleep|drows/i, "sleep", "Sleep"], [/stasis/i, "stasis", "Stasis"], [/silence|polymorph/i, "silence", "Silence"], [/blind|nearsight/i, "blind", "Blind"], [/ground/i, "ground", "Ground"], [/cripple/i, "atkspd", "Cripple"], [/slow/i, "slow", "Slow"], [/wall|zone|ring/i, "cc", "Blocks path"], [/./, "cc", "Crowd control"]],
  move: [[/blink|teleport|swap|portal|tp\b/i, "blink", "Blink"], [/speed|faster|haste|ghost/i, "speed", "Move speed"], [/./, "dash", "Dash"]],
  hit: [[/execut/i, "execute", "Execute"], [/%.*(hp|health)|missing health/i, "hp", "% health"], [/burn|bleed|poison|over time|fire|drain|\bdot\b/i, "dot", "Damage over time"], [/on-?hit|empower|attack|hits?\b/i, "onhit", "On-hit"], [/poke|quick|bolt/i, "poke", "Poke"], [/burst|damage(?! over)|blast|shot/i, "burst", "Burst"], [/./, "burst", "Burst"]],
  def: [[/revive|zombie|can't die|rewind/i, "revive", "Cheats death"], [/untarget|invulner|stasis/i, "untarget", "Untargetable"], [/camou/i, "blind", "Camouflage"], [/invis|stealth|hidden/i, "blind", "Invisible"], [/cleans|immune|ignore|unstop/i, "cleanse", "Crowd control immune"], [/spell shield|blocks? |dodge/i, "armor", "Blocks"], [/shield/i, "shield", "Shield"], [/heal|regen|lifesteal|vamp/i, "heal", "Heal"], [/attack speed|\bas\b/i, "atkspd", "Attack speed"], [/armor|\bmr\b|resist|damage cut|cuts damage|less|tank/i, "armor", "Tankier"], [/reveal|vision|marks? you/i, "eye", "Vision"], [/pet|clone|turret|minion|spider|wolf|soldier|effigy/i, "pet", "Summon"], [/./, "buff", "Buff"]],
};
const FILL = /\b(up to|big|huge|light|quick|global|true|damage|explosion|bonus|s|max|health|hp|and|the|of|to|target|burst|poke|movement|move|with|a)\b/gi;
const WEAKEN = [[/anti-?heal|grievous( wounds)?/i, "noheal", "Cuts healing"], [/(armor )?shreds?|armor -|breaks shields|steals resists/i, "shred", "Cuts resists"], [/cuts your/i, "down", "Weakens you"]];
function rule(t) { const all = RULES[t.c], s = t.t; const weak = /def|hit/.test(t.c) && WEAKEN.find((r) => r[0].test(s)); if (weak) return weak; if (/execut/i.test(s) && t.c === "hit") return all[0]; let best = null, at = 1e9; for (const r of all.slice(0, -1)) { const m = r[0].exec(s); if (m && m.index < at && r[1] !== "cc") { best = r; at = m.index; } } return best || all.find((r) => r[0].test(s)); }
function fx(t, a, alt) {
  const s = (st.max && t.tm) || t.t, r = rule(t), [, icon, word] = r, N = "\\d+(?:\\.\\d+)?";
  const nums = [...s.matchAll(new RegExp(`(${N})(?: to (${N}))?(?:\\/${N})*(\\+)?(%|s\\b)?(\\+)?`, "g"))].filter((m) => m[4] || +m[1] >= 25);
  let val = nums.slice(0, t.c === "hit" ? 1 : 2).map((m) => m[1] + (m[2] ? "–" + m[2] : "") + (m[4] || "") + (m[3] || m[5] || "")).join(" ");
  const x = / x(\d)/.exec(s) || /^(\d) dashes/.exec(s); if (x) val = (val ? val + " " : "") + "×" + x[1];
  if (/up to/i.test(s) && val) val = "≤" + val;
  if (icon === "hp" && !/%/.test(val)) val = "%";
  const left = s.replace(r[0], "").replace(FILL, "").replace(/[\d.%+/×,&-]/g, "").trim();
  const ty = /shred|noheal|down/.test(icon) ? "cc" : t.c === "hit" ? (a.sym.find((x) => /phys|magic|true/.test(x)) || "plain") : icon === "heal" ? "heal" : t.c;
  return { icon, word, val, s: !!t.s, ty, c: t.c, full: s, d: t.d, more: left.length > 2, cond: t.c !== "hit" && /\b(if|wall|on|parry|far|recast|again|ally|allies|team|gate|from|roots?|stun)\b/i.test(left), when: alt ? a.when : "" };
}
const list = (a, alt) => a.tags.map((t) => fx(t, a, alt));
/* The hover title uses the icon's standard word, so the same effect always reads the same; the detail is in d. */
const title = (f) => f.word + (f.val && f.val !== "%" ? " " + f.val : "");
const tile = (f, bare) => `<span class="fx ty-${f.ty}${f.s ? " s" : ""}" data-tip="${esc(`<b>${title(f)}</b><br>${f.d}`)}"><i>${svg(f.icon)}</i>${f.val ? `<em>${f.val}</em>` : ""}${f.cond && bare !== true ? `<b class="if">…</b>` : ""}<span class="sr">${title(f)}: ${f.d}</span></span>`;

/* ---------- pictures: portraits from Data Dragon, ability icons from CommunityDragon ---------- */
const face = (n, s) => `<span class="face" style="width:${s}px;height:${s}px">${esc(n[0])}<img alt="" loading="lazy" src="https://ddragon.leagueoflegends.com/cdn/${DATA.dd}/img/champion/${C[n].id}.png" onerror="this.remove()"></span>`;
const ab = (n, k, s) => { const a = C[n].abilities.find((x) => x.k === k), on = open === n + k;
  return `<button type="button" class="ab${a.key ? " key" : ""}${on ? " on" : ""}" data-open="${esc(n + k)}" aria-expanded="${on}" aria-label="${esc(n)} ${k}, ${esc(a.n)}" data-tip="${esc(`<b>${a.n}</b><br>${a.sum}`)}" style="width:${s}px;height:${s}px"><span>${k}<img alt="" loading="lazy" src="https://cdn.communitydragon.org/latest/champion/${C[n].id}/ability-icon/${k.toLowerCase()}" onerror="this.remove()"></span><kbd>${k}</kbd></button>`; };

/* ---------- how far and how often ---------- */
const HOW = { line: ["line", "Skillshot"], lineArea: ["line", "Skillshot that ends in a circle"], beam: ["line", "Hits everything in a line at once"], pull: ["line", "Skillshot"], target: ["target", "Targeted, can't be dodged"], area: ["area", "Placed on the ground"], wall: ["area", "Wall placed on the ground"], around: ["around", "Circle around the champion"], cone: ["cone", "Cone"], dash: ["dash", "Moves the champion"] };
function reach(a) { const s = a.shape; if (s.t === "global") return { r: 9999, t: "Global", i: "line", tip: "Reaches the whole map" }; const h = HOW[s.t]; if (!h || !s.r) return null; const dodge = s.t === "target" && !a.sym.includes("target");
  return { r: s.r, t: String(s.r), i: h[0], tip: (dodge ? "Cast on a target or spot" : h[1]) + ", range " + (s.min ? s.min + " to " : "") + s.r + (s.w ? ", width " + s.w : "") + (s.rad ? ", radius " + s.rad : "") }; }
const reachHtml = (a) => { const r = reach(a); return r ? `<span class="reach" data-tip="${esc(r.tip)}">${svg(r.i)}${r.t}</span>` : ""; };
const cdList = (c, lv) => c.length > 8 || lv ? `${c[0]}s at level 1 to ${c.at(-1)}s at level 18` : c.length > 1 ? c.join(" / ") + "s by rank" : c[0] + "s";
function cd(a) { const c = a.cd || []; if (!c.length) return a.cdText && a.k !== "P" ? `<span class="cd word">${esc(a.cdText)}</span>` : "";
  const big = `<span class="cd" data-tip="${esc(`<b>Cooldown</b><br>${cdList(c, a.cdBy)}${a.star ? "<br>* " + a.star : ""}`)}">${c[st.max ? c.length - 1 : 0]}${a.star ? "<sup>*</sup>" : ""}</span>`;
  return big; }
/* With "All ranks" on: every rank's cooldown in small print, the shown one in bold. */
function cdAll(a) { const c = a.cd || []; if (!st.allCd || c.length < 2) return ""; const at = st.max ? c.length - 1 : 0;
  return `<small class="cdl">${c.length > 8 || a.cdBy ? `${c[0]} to ${c.at(-1)} by level` : c.map((v, i) => (i === at ? `<b>${v}</b>` : v)).join("/<wbr>")}</small>`; }

function detail(n, k) {
  const a = C[n].abilities.find((x) => x.k === k);
  return `<div class="detail" id="detail">${[a, ...(a.alts || [])].map((x) => { const r = reach(x), c = x.cd || [];
    return `<div><h4>${k} · ${x.n}${x.when ? `<small>${x.when}</small>` : ""}</h4><p class="nums">${c.length ? `<span>${svg("clock")}${cdList(c, x.cdBy)}</span>` : x.cdText ? `<span>${svg("clock")}${x.cdText}</span>` : ""}${r ? `<span>${svg(r.i)}${r.tip}</span>` : ""}</p><p>${x.sum}</p>${x.star ? `<p class="catch">* ${x.star}</p>` : ""}<ul>${x.tags.map((t) => { const f = fx(t, x); return `<li class="ty-${f.ty}"><i>${svg(f.icon)}</i><span>${t.d}</span></li>`; }).join("")}${(x.facts || []).map((f) => `<li><i></i><span>${f}</span></li>`).join("")}</ul></div>`; }).join("")}</div>`;
}
function stat(n, me) {
  const c = C[n], o = me ? null : C[st.me], d = o ? c.range - o.range : 0, m = o ? c.ms - o.ms : 0;
  const diff = (v) => v ? `<u class="${v > 0 ? "bad" : "good"}">${v > 0 ? "+" : "−"}${Math.abs(v)}</u>` : "";
  const say = (v, more, less) => (v ? `${Math.abs(v)} ${v > 0 ? more : less} yours` : "Same as yours");
  return `<div class="stat"><span tabindex="0" data-tip="${esc(`<b>Attack range ${c.range}</b>${o ? "<br>" + say(d, "longer than", "shorter than") : ""}${c.rangeNote ? "<br>" + c.rangeNote : ""}`)}">${svg("target")}${c.range}${c.rangeNote ? "<sup>*</sup>" : ""}${diff(d)}</span><span tabindex="0" data-tip="${esc(`<b>Move speed ${c.ms}</b>${o ? "<br>" + say(m, "faster than", "slower than") : ""}`)}">${svg("speed")}${c.ms}${diff(m)}</span></div>`;
}

/* ---------- damage type: a bar over the ability icon, split by rough share for mixed damage ---------- */
const DT = { phys: "physical", magic: "magic", true: "true" };
function mix(a) {
  const all = [a, ...(a.alts || [])], types = Object.keys(DT).filter((t) => all.some((x) => x.sym.includes(t)));
  if (types.length < 2) return types.map((t) => [t, 100]);
  if (a.mix) return types.map((t) => [t, a.mix[t] || 0]).filter((x) => x[1]);
  const w = {}, re = /(\d+(?:\.\d+)?)(?:(?:\/| to )(\d+(?:\.\d+)?))*(?:(?!\b(?:physical|magic|true)\b)[^.;])*?\b(physical|magic|true)\b/g;
  for (const x of all) for (const s of [...x.tags.filter((t) => t.c === "hit").map((t) => t.d), x.sum]) for (const m of s.matchAll(re)) { const t = { physical: "phys", magic: "magic", true: "true" }[m[3]]; if (types.includes(t)) w[t] = (w[t] || 0) + +(m[2] || m[1]); }
  const known = types.filter((t) => w[t]), avg = known.length ? known.reduce((s, t) => s + w[t], 0) / known.length : 1;
  types.forEach((t) => (w[t] ||= avg)); const sum = types.reduce((s, t) => s + w[t], 0);
  let left = 100; return types.map((t, i) => { const p = i === types.length - 1 ? left : Math.max(15, Math.min(85, Math.round((w[t] / sum) * 100 / 5) * 5)); left -= p; return [t, p]; });
}
function bar(a) {
  const m = mix(a); if (!m.length) return '<span class="dmg none"></span>';
  let at = 0; const stops = m.map(([t, p]) => { const s = `var(--${t}) ${at}% ${at + p}%`; at += p; return s; }).join(", ");
  const tipText = m.length === 1 ? `${DT[m[0][0]][0].toUpperCase() + DT[m[0][0]].slice(1)} damage` : `Mixed damage, roughly ${m.map(([t, p]) => `${p}% ${DT[t]}`).join(", ")}`;
  return `<span class="dmg" style="--mix:linear-gradient(115deg, ${stops})" data-tip="${esc(tipText)}"><span class="sr">${tipText}</span></span>`;
}

/* ---------- one champion = one row ---------- */
function row(n, me) {
  const c = C[n], cell = (a) => { const f = list(a), dup = a.shape.t === "dash" && f.some((x) => x.val.startsWith(String(a.shape.r)));
    return `<div class="cell" data-cell="${esc(n + a.k)}"><div class="top"><div class="abw">${bar(a)}${ab(n, a.k, 46)}</div>${cd(a)}</div>${cdAll(a)}<div class="fxs">${f.map((x) => tile(x)).join("")}${(a.alts || []).filter((x) => x.key).map((x) => `<span class="alt" data-tip="${esc(`<b>${x.when}: ${x.n}</b>`)}">${list(x, 1).slice(0, 2).map((y) => tile(y)).join("")}</span>`).join("")}</div>${dup ? "" : reachHtml(a)}</div>`; };
  return `<section class="row${me ? " me" : ""}" aria-label="${esc(n)}${me ? ", you" : ""}"><div class="who">${face(n, 56)}<div><h2>${n}${me ? '<small class="you">You</small>' : ""}</h2>${stat(n, me)}</div></div><div class="cells">${c.abilities.map(cell).join("")}</div>${open && open.slice(0, -1) === n ? detail(n, open.at(-1)) : ""}</section>`;
}

function draw() {
  hide();
  $("#foes").innerHTML = st.foes.map((n) => `<span class="foe">${face(n, 26)}${n}<button type="button" data-rm="${esc(n)}" aria-label="Remove ${esc(n)}">×</button></span>`).join("");
  $("#foeBox").hidden = st.foes.length >= 5; $("#foeIn").placeholder = st.foes.length ? "Add another" : "Type a name"; $("#meIn").value = st.me; $("#showMe").checked = st.showMe; $("#allCd").checked = st.allCd;
  document.querySelectorAll("[data-rank]").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.rank === "max") === st.max));
  $("#stage").innerHTML = (st.foes.map((n) => row(n)).join("") || '<p class="empty">Type an enemy champion above to see their abilities.</p>') + (st.showMe ? row(st.me, true) : "");
  try { localStorage.setItem("matchup", JSON.stringify(st)); } catch (e) {}
}
function picker(box, id, label, choose, names) {
  box.innerHTML = `<input id="${id}" aria-labelledby="${label}" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="${id}L"><div class="pop" id="${id}L" role="listbox" hidden></div>`;
  const inp = box.firstChild, pop = box.lastChild; let items = [], at = 0;
  const paint = () => { pop.innerHTML = items.length ? items.map((n, i) => `<div role="option" aria-selected="${i === at}" data-n="${esc(n)}">${face(n, 28)}${n}</div>`).join("") : "<p>No champion by that name</p>"; };
  const show = (q) => { q = norm(q); const l = names(); items = l.filter((n) => norm(n).startsWith(q)).concat(l.filter((n) => !norm(n).startsWith(q) && norm(n).includes(q))); at = 0; paint(); pop.hidden = false; inp.setAttribute("aria-expanded", "true"); };
  const close = () => { pop.hidden = true; inp.setAttribute("aria-expanded", "false"); };
  const take = (n) => { close(); inp.value = ""; choose(n); inp.blur(); };
  inp.onfocus = () => { inp.select(); show(""); }; inp.oninput = () => show(inp.value); inp.onblur = () => { close(); if (id === "meIn") inp.value = st.me; };
  inp.onkeydown = (e) => { if (/^Arrow(Up|Down)$/.test(e.key) && items.length) { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; paint(); pop.children[at].scrollIntoView({ block: "nearest" }); } else if (e.key === "Enter" && items[at] && !pop.hidden) { e.preventDefault(); take(items[at]); } else if (e.key === "Escape") close(); };
  pop.onmousedown = (e) => { e.preventDefault(); const o = e.target.closest("[data-n]"); if (o) take(o.dataset.n); };
}
picker($("#meBox"), "meIn", "meLab", (n) => { st.me = n; draw(); }, () => NAMES);
picker($("#foeBox"), "foeIn", "foeLab", (n) => { if (!st.foes.includes(n)) st.foes.push(n); draw(); }, () => NAMES.filter((n) => !st.foes.includes(n)));

const toggle = (id) => { open = open === id ? null : id; draw(); const b = document.querySelector(`[data-open="${CSS.escape(id)}"]`); if (b) b.focus({ preventScroll: true }); };
document.addEventListener("click", (e) => {
  const t = (s) => e.target.closest(s); let b;
  if ((b = t("[data-rm]"))) { st.foes = st.foes.filter((f) => f !== b.dataset.rm); if (open && open.slice(0, -1) === b.dataset.rm) open = null; draw(); }
  else if ((b = t("[data-rank]"))) { st.max = b.dataset.rank === "max"; draw(); }
  else if ((b = t("[data-open]")) || (b = t("[data-cell]"))) toggle(b.dataset.open || b.dataset.cell);
});
$("#showMe").onchange = (e) => { st.showMe = e.target.checked; draw(); };
$("#allCd").onchange = (e) => { st.allCd = e.target.checked; draw(); };

/* ---------- hover and focus details ---------- */
const tip = $("#tip"); let cur = null;
function hide() { tip.hidden = true; cur = null; }
function showTip(el) {
  if (el === cur) return; cur = el; tip.innerHTML = el.dataset.tip; tip.hidden = false;
  const r = el.getBoundingClientRect(), b = tip.getBoundingClientRect();
  tip.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)) + "px";
  tip.style.top = (r.bottom + b.height + 12 > innerHeight && r.top > b.height + 12 ? r.top - b.height - 8 : r.bottom + 8) + "px";
}
document.addEventListener("pointerover", (e) => { if (e.pointerType === "touch") return; const el = e.target.closest("[data-tip]"); el ? showTip(el) : hide(); });
document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); el && e.target.matches(":focus-visible") ? showTip(el) : hide(); });
document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (!tip.hidden) hide(); else if (open) toggle(open); });
addEventListener("scroll", hide, { passive: true });

const K = [["cc", 1, "stun", "Stun"], ["cc", 1, "root", "Root"], ["cc", 1, "knockup", "Knock-up"], ["cc", 1, "knockback", "Knockback"], ["cc", 1, "pull", "Pull"], ["cc", 1, "charm", "Charm"], ["cc", 1, "fear", "Fear"], ["cc", 1, "suppress", "Suppression"], ["cc", 0, "silence", "Silence"], ["cc", 0, "slow", "Slow"], ["cc", 0, "atkspd", "Cripple"], ["move", 1, "dash", "Dash"], ["move", 1, "blink", "Blink"], ["move", 0, "speed", "Move speed"],
  ["plain", 1, "burst", "Burst"], ["plain", 0, "poke", "Poke"], ["plain", 0, "onhit", "On-hit"], ["plain", 0, "hp", "% health"], ["plain", 0, "dot", "Damage over time"], ["plain", 1, "execute", "Execute"],
  ["heal", 0, "heal", "Heal"], ["def", 0, "shield", "Shield"], ["def", 0, "armor", "Tankier"], ["def", 1, "untarget", "Untargetable"], ["def", 1, "blind", "Invisible or camouflage"], ["def", 0, "revive", "Cheats death"], ["def", 0, "cleanse", "Crowd control immune"], ["def", 0, "pet", "Summon"], ["def", 0, "eye", "Vision"], ["def", 0, "buff", "Buff"], ["cc", 0, "shred", "Cuts resists"], ["cc", 0, "noheal", "Cuts healing"], ["cc", 0, "down", "Weakens you"]];
$("#legend").innerHTML = [["phys", "Physical"], ["magic", "Magic"], ["true", "True"]].map(([t, w]) => `<span><span class="dmg" style="--mix:linear-gradient(var(--${t}),var(--${t}))"></span>${w} damage</span>`).join("") + `<span><span class="dmg" style="--mix:linear-gradient(115deg, var(--phys) 0 60%, var(--magic) 60% 100%)"></span>Mixed damage</span>` + K.map(([y, s, i, t]) => `<span><span class="fx ty-${y}${s ? " s" : ""}"><i>${svg(i)}</i></span>${t}</span>`).join("") +
  [["line", "Skillshot"], ["target", "Targeted"], ["area", "On the ground"], ["around", "Around them"], ["cone", "Cone"]].map(([i, t]) => `<span><span class="reach">${svg(i)}</span>${t}</span>`).join("");
$("#src").innerHTML = `Patch ${DATA.patch}. Numbers are from the <a href="https://wiki.leagueoflegends.com" target="_blank" rel="noopener">League of Legends Wiki</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>), before ability haste.`;
draw();
}
