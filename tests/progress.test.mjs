// Test: graficul local de progres pe exerciții (Istoric). Date SINTETICE, generate aici; nimic nu iese din pagină.
// Rulare: node tests/progress.test.mjs   (cere playwright; PW_ROOT / CHROMIUM_PATH opționale)
import path from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
const require = createRequire(process.env.PW_ROOT || import.meta.url);
const {chromium} = require("playwright");
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = "file://" + path.join(DIR, "index.html");
let ok = 0, bad = 0;
const check = (n, c, x) => { if (c) { ok++; console.log("  ok   " + n); } else { bad++; console.log("  FAIL " + n + (x !== undefined ? "  -> " + JSON.stringify(x) : "")); } };
const b = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--no-sandbox"]});
const DAY = 864e5, now = Date.now();
// sintetic: „Genuflexiuni” în 5 zile (greutate crescătoare, 2 serii pe zi), „Împins la piept” într-o singură zi
const wlog = [];
[40, 45, 45, 50, 55].forEach((kg, i) => { const t = now - (5 - i) * DAY; wlog.push({t, ex: "Genuflexiuni", kg, reps: 8, set: 1}, {t: t + 1000, ex: "Genuflexiuni", kg: kg - 10, reps: 10 + i * i, set: 2}); });
wlog.push({t: now - 1000, ex: "Împins la piept", kg: 30, reps: 10, set: 1});
const errs = [], net = [];
async function open(lang, data) {
  const ctx = await b.newContext({viewport: {width: 420, height: 900}, serviceWorkers: "block"});
  await ctx.route(/^https?:/, (r) => { net.push(r.request().url()); r.abort(); });
  await ctx.addInitScript(([l, d]) => { try { localStorage.setItem("cronosala.lang", JSON.stringify(l)); if (d) localStorage.setItem("cronosala.wlog", JSON.stringify(d)); } catch (e) {} }, [lang, data]);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(FILE); await p.waitForTimeout(500); await p.click("#bHist"); await p.waitForTimeout(300);
  return [ctx, p];
}
{
  const [ctx, p] = await open("ro", wlog);
  check("select cu ambele exerciții", (await p.locator("#pgEx option").count()) === 2);
  check("exercițiul cu cele mai multe serii e ales implicit", (await p.inputValue("#pgEx")) === "Genuflexiuni");
  check("grafic SVG cu 5 puncte (o zi = un punct)", (await p.locator("svg.pgchart circle").count()) === 5);
  const d1 = await p.getAttribute("svg.pgchart path", "d");
  check("tabel cu 5 rânduri, cel mai nou primul, greutatea maximă pe zi", (await p.locator(".pgtab tbody tr").count()) === 5 && (await p.locator(".pgtab tbody tr td").nth(1).textContent()) === "55");
  check("volumul pe zi = suma kg×rep (55×8 + 45×26 = 1610)", (await p.locator(".pgtab tbody tr td").nth(2).textContent()) === "1610");
  await p.selectOption("#pgMet", "vol");
  check("schimbarea metricii redesenează graficul", (await p.getAttribute("svg.pgchart path", "d")) !== d1 && (await p.inputValue("#pgMet")) === "vol");
  await p.selectOption("#pgEx", "Împins la piept");
  check("o singură zi: mesaj în loc de grafic", (await p.locator("svg.pgchart").count()) === 0 && /minimum 2 zile/.test(await p.locator("#hStats").innerText()));
  await ctx.close();
}
{
  const [ctx, p] = await open("en", wlog);
  const t = await p.locator("#hStats").textContent();
  check("en: titlu și etichete traduse", /Progress by exercise/.test(t) && /Maximum weight \(kg\)/.test(t) && !/Progres pe exerciții|Greutatea maximă/.test(t), t.slice(0, 200));
  check("en: aria-label tradus", (await p.getAttribute("svg.pgchart", "aria-label")) === "Progress chart");
  await ctx.close();
}
{
  const [ctx, p] = await open("hu", null);
  check("fără jurnal: secțiunea de progres nu apare", (await p.locator("#pgEx").count()) === 0);
  await ctx.close();
}
check("fără erori JS", errs.length === 0, errs.slice(0, 3));
check("fără cereri de rețea", net.length === 0, net.slice(0, 3));
await b.close();
console.log(ok + " ok, " + bad + " FAIL");
process.exit(bad ? 1 : 0);
