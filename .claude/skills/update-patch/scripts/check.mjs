// Checks data.js: node .claude/skills/update-patch/scripts/check.mjs
// The page inserts card text as HTML, so this also rejects anything that could be markup.
import { readData } from "./data.mjs";

const errors = [];
let text, data;
try { ({ text, data } = readData()); } catch (e) { console.error("data.js: " + e.message); process.exit(1); }

const CHAMP = ["id", "role", "range", "ms", "rangeNote", "abilities"];
const ABILITY = ["k", "n", "when", "key", "cd", "cdBy", "cdText", "star", "sym", "mix", "shape", "tags", "sum", "facts", "alts"];
const TAG = ["c", "s", "t", "tm", "d", "ok"];
const ROLES = ["Top", "Jungle", "Mid", "Bot", "Support"];
const SYMS = ["phys", "magic", "true", "onhit", "proj", "target", "buff"];
const COLORS = ["cc", "move", "hit", "def"];
// Shape type -> the numbers it must have, then the ones it may have.
const SHAPES = {
  self: [[], []], attack: [[], []], global: [[], []], cone: [["r"], []], target: [["r"], []], around: [["r"], []],
  area: [["r"], ["rad"]], dash: [["r"], ["w"]], line: [["r"], ["w", "min"]], beam: [["r", "w"], []],
  pull: [["r", "w"], []], wall: [["r", "w"], []], lineArea: [["r", "w", "rad"], []],
};
const num = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;
const str = (v) => typeof v === "string" && v.trim() !== "";

function strings(v, at) {
  if (typeof v === "string") { if (/[<>]/.test(v)) errors.push(`${at}: "<" and ">" aren't allowed in text`); }
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) strings(x, `${at}.${k}`);
}
function keys(o, allowed, at) { for (const k of Object.keys(o)) if (!allowed.includes(k)) errors.push(`${at}: unknown field "${k}"`); }

function ability(a, at, alt) {
  const bad = (m) => errors.push(`${at}: ${m}`);
  keys(a, ABILITY, at);
  for (const f of alt ? ["n", "when", "sum"] : ["n", "sum"]) if (!str(a[f])) bad(`needs "${f}"`);
  for (const f of ["cdText", "star"]) if (f in a && !str(a[f])) bad(`"${f}" must be text`);
  if ("key" in a && a.key !== 1) bad('"key" must be 1 or left out');
  if (a.cd != null && !(Array.isArray(a.cd) && a.cd.length && a.cd.every(num))) bad('"cd" must be null or a list of seconds');
  if ("cdBy" in a && a.cdBy !== "level") bad('"cdBy" can only be "level"');
  if (a.cdBy && a.cd?.length !== 2) bad('a cooldown by level needs two numbers: level 1 and level 18');
  if (!Array.isArray(a.sym) || a.sym.some((s) => !SYMS.includes(s))) bad(`"sym" must be a list from: ${SYMS.join(", ")}`);
  if ("mix" in a && !(a.mix && typeof a.mix === "object" && Object.keys(a.mix).length > 1 && Object.entries(a.mix).every(([k, v]) => ["phys", "magic", "true"].includes(k) && [a, ...(a.alts || [])].some((x) => Array.isArray(x.sym) && x.sym.includes(k)) && num(v)) && Object.values(a.mix).reduce((s, v) => s + v, 0) === 100)) bad('"mix" must give two or more of the damage types in "sym" or its alts, as percentages adding up to 100');
  if ("facts" in a && !(Array.isArray(a.facts) && a.facts.every(str))) bad('"facts" must be a list of text');
  const s = a.shape, rule = s && Object.hasOwn(SHAPES, s.t) && SHAPES[s.t];
  if (!rule) bad(`"shape.t" must be one of: ${Object.keys(SHAPES).join(", ")}`);
  else {
    const [need, may] = rule;
    for (const k of need) if (!num(s[k])) bad(`shape "${s.t}" needs the number "${k}"`);
    for (const k of may) if (k in s && !num(s[k])) bad(`shape "${k}" must be a number`);
    keys(s, ["t", ...need, ...may, ...(s.t === "self" ? ["label", "note"] : [])], `${at} shape`);
    for (const k of ["label", "note"]) if (k in s && !str(s[k])) bad(`shape "${k}" must be text`);
  }
  if (!Array.isArray(a.tags) || !a.tags.length || a.tags.length > 3) bad("needs 1 to 3 tags");
  else a.tags.forEach((t, i) => {
    const w = `${at} tag ${i + 1}`;
    keys(t, TAG, w);
    if (!COLORS.includes(t.c)) errors.push(`${w}: "c" must be one of: ${COLORS.join(", ")}`);
    if (!str(t.t) || !str(t.d)) errors.push(`${w}: needs "t" and "d"`);
    for (const k of ["t", "tm"]) if (k in t && (!str(t[k]) || t[k].length > 22)) errors.push(`${w}: "${k}" must be text of at most 22 characters`);
    for (const k of ["s", "ok"]) if (k in t && t[k] !== 1) errors.push(`${w}: "${k}" must be 1 or left out`);
  });
  if ("alts" in a) {
    if (alt || !Array.isArray(a.alts)) bad('"alts" must be a list, and only on a main ability');
    else a.alts.forEach((x, i) => ability(x, `${at} alt ${i + 1}`, true));
  }
}

keys(data, ["patch", "dd", "champions"], "data.js");
if (!/^\d\d\.\d\d$/.test(data.patch)) errors.push('"patch" must look like "26.24"');
if (!/^\d+\.\d+\.\d+$/.test(data.dd)) errors.push('"dd" must look like "16.24.1"');
strings(data, "data.js");
const champions = data.champions ?? {}, names = Object.keys(champions), ids = new Set();
for (const [name, c] of Object.entries(champions)) {
  const bad = (m) => errors.push(`${name}: ${m}`);
  keys(c, CHAMP, name);
  if (!/^[A-Za-z]+$/.test(c.id)) bad('"id" must be letters only');
  if (ids.has(c.id)) bad(`"id" ${c.id} is used twice`);
  ids.add(c.id);
  if (!ROLES.includes(c.role)) bad(`"role" must be one of: ${ROLES.join(", ")}`);
  if (!num(c.range) || !num(c.ms)) bad('"range" and "ms" must be numbers');
  if ("rangeNote" in c && !str(c.rangeNote)) bad('"rangeNote" must be text');
  if (!Array.isArray(c.abilities) || c.abilities.map((a) => a.k).join("") !== "PQWER") bad("needs abilities P, Q, W, E and R, in that order");
  else for (const a of c.abilities) ability(a, `${name} ${a.k}`, false);
}
if (names.join() !== [...names].sort().join()) errors.push("Champions must be in alphabetical order");
const lines = text.split("\n").filter((l) => l.startsWith('"'));
if (lines.length !== names.length || lines.some((l, i) => !l.startsWith(JSON.stringify(names[i]) + ":"))) errors.push("Keep each champion on one line of its own");

if (errors.length) {
  console.error(errors.slice(0, 50).join("\n"));
  console.error(`\n${errors.length} problem${errors.length > 1 ? "s" : ""} in data.js.`);
  process.exit(1);
}
console.log(`data.js is fine: ${names.length} champions, patch ${data.patch}.`);
