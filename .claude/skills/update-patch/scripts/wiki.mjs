// Reads the League of Legends Wiki and Riot's Data Dragon. It changes nothing. Needs Node 18 or later.
//   node .claude/skills/update-patch/scripts/wiki.mjs patches          patches that are newer than data.js
//   node .claude/skills/update-patch/scripts/wiki.mjs changes 26.25    champion changes and hotfixes in a patch
//   node .claude/skills/update-patch/scripts/wiki.mjs stats            range, speed and roster differences
//   node .claude/skills/update-patch/scripts/wiki.mjs champion "Ahri"  stats and ability data of a champion
import { readData } from "./data.mjs";

const API = "https://wiki.leagueoflegends.com/en-us/api.php";
async function getJson(url, body) {
  const r = await fetch(url, { method: body ? "POST" : "GET", body, headers: { "User-Agent": "champion-quick-matchup-updater" } });
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
}
/** The wikitext of some pages, by the title asked for. Follows redirects. A missing page is null. */
async function pages(titles) {
  const { query: q } = await getJson(API, new URLSearchParams({ action: "query", format: "json", formatversion: "2", redirects: "1", prop: "revisions", rvprop: "content", rvslots: "main", titles: titles.join("|") }));
  const move = new Map([...(q.normalized ?? []), ...(q.redirects ?? [])].map((r) => [r.from, r.to]));
  const text = new Map(q.pages.map((p) => [p.title, p.revisions?.[0].slots.main.content ?? null]));
  return titles.map((t) => { let n = t; for (let i = 0; i < 5 && move.has(n); i++) n = move.get(n); return [t, text.get(n) ?? null, n]; });
}
const versions = () => getJson("https://ddragon.leagueoflegends.com/api/versions.json");
/** Data Dragon's 16.24.1 is patch 26.24. */
const patchOf = (v) => { const [a, b] = v.split("."); return `${+a + 10}.${b.padStart(2, "0")}`; };
const order = (p) => { const [a, b] = p.split("."); return a * 1000 + +b; };

async function wikiChampions() {
  const [[, lua]] = await pages(["Module:ChampionData/data"]);
  if (!lua) throw new Error("The wiki's champion data module is missing. Has it moved?");
  const starts = [...lua.matchAll(/^ {2}\["(.+?)"\]\s*=\s*\{\s*$/gm)], out = new Map();
  starts.forEach((m, i) => {
    const t = lua.slice(m.index, starts[i + 1]?.index), n = (k) => Number(new RegExp(`\\["${k}"\\]\\s*=\\s*([\\d.]+)`).exec(t)?.[1]);
    const skills = {};
    for (const s of t.matchAll(/\["skill_([iqwer])"\]\s*=\s*\{([\s\S]*?)\}/g)) skills[s[1].toUpperCase()] = [...s[2].matchAll(/=\s*"(.*?)"/g)].map((x) => x[1]);
    out.set(m[1], { id: /\["apiname"\]\s*=\s*"(.+?)"/.exec(t)?.[1], range: n("range"), ms: n("ms"), changes: /\["changes"\]\s*=\s*"(.+?)"/.exec(t)?.[1], skills });
  });
  return out;
}

const commands = {
  async patches() {
    const { data } = readData(), vs = await versions(), seen = new Map();
    for (const v of vs) if (/^\d+\.\d+\.\d+$/.test(v) && !seen.has(patchOf(v))) seen.set(patchOf(v), v);
    const newer = [...seen].filter(([p]) => order(p) > order(data.patch)).sort((a, b) => order(a[0]) - order(b[0]));
    console.log(`data.js covers patch ${data.patch} (Data Dragon ${data.dd}).`);
    if (!newer.length) console.log("That is the newest patch. It may still have had hotfixes since the last update.");
    for (const [p, v] of newer) console.log(`Newer: patch ${p} (Data Dragon ${v})`);
  },
  async changes(patch) {
    if (!/^\d\d\.\d\d$/.test(patch ?? "")) throw new Error("Name a patch, such as 26.25.");
    const [[, text]] = await pages([`V${patch}`]);
    if (!text) throw new Error(`The wiki has no page for patch ${patch} yet.`);
    // Keep "Champions" and everything under "Hotfixes"; leave out items, other modes and cosmetics.
    let on = false, hot = false;
    const kept = text.split("\n").filter((line) => {
      const h = /^(={2,4})\s*(.*?)\s*\1\s*$/.exec(line);
      if (h && h[1].length === 2) on = hot = /hotfix/i.test(h[2]);
      else if (h && h[1].length === 3) on = hot || /^champions$/i.test(h[2]);
      return on;
    });
    if (!kept.length) throw new Error(`No champion section found. Read https://wiki.leagueoflegends.com/en-us/V${patch} instead.`);
    console.log(`Patch ${patch}, champion changes and hotfixes\n\n${kept.join("\n").trim()}`);
  },
  async stats() {
    const { data } = readData(), wiki = await wikiChampions(), dd = (await versions())[0];
    const roster = Object.values((await getJson(`https://ddragon.leagueoflegends.com/cdn/${dd}/data/en_US/champion.json`)).data);
    const have = new Set(Object.values(data.champions).map((c) => c.id.toLowerCase()));
    let n = 0;
    const say = (s) => { n++; console.log(s); };
    for (const c of roster) if (!have.has(c.id.toLowerCase())) say(`${c.name}: new champion, no card yet (id ${c.id})`);
    for (const [name, c] of Object.entries(data.champions)) {
      const w = wiki.get(name);
      if (!w) { say(`${name}: not found on the wiki under this name`); continue; }
      for (const k of ["range", "ms"]) if (w[k] !== c[k]) say(`${name}: ${k} is ${c[k]} here and ${w[k]} on the wiki`);
    }
    console.log(n ? "\nGnar and Kled always show up: their cards use Mini Gnar and mounted Kled, with the other form in the text." : "No differences.");
  },
  async champion(name) {
    const w = (await wikiChampions()).get(name);
    if (!w) throw new Error(`The wiki has no champion called "${name}". Use the in-game name, such as "Kai'Sa".`);
    console.log(`${name}: id ${w.id}, range ${w.range}, move speed ${w.ms}, last changed in ${w.changes}`);
    const wanted = Object.entries(w.skills).flatMap(([slot, list]) => list.map((s) => [slot === "I" ? "P" : slot, `Template:Data ${name}/${s}`]));
    const found = await pages([...new Set(wanted.map(([, t]) => t))]), by = new Map(found.map(([t, text, real]) => [t, { text, real }])), shown = new Set();
    for (const [slot, t] of wanted) {
      const { text, real } = by.get(t);
      if (shown.has(real)) continue;
      shown.add(real);
      console.log(`\n===== ${slot}: ${real.replace(/^Template:Data /, "")} =====`);
      console.log(text ? text.replace(/<!-- Blurb -->\n?/g, "").replace(/^\|blurb\s*=.*\n?/gm, "").trim() : "(no page)");
    }
  },
};

const [cmd, ...rest] = process.argv.slice(2);
if (!Object.hasOwn(commands, cmd ?? "")) { console.error(`Use one of: ${Object.keys(commands).join(", ")}`); process.exit(1); }
try { await commands[cmd](rest.join(" ") || undefined); } catch (e) { console.error(e.message); process.exitCode = 1; }
