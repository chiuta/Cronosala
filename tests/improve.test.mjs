// CRONOSALA — istoric paginat (60 + „Arată mai multe”) și import totul-sau-nimic (rollback la eșec de stocare).
// Rulare: node tests/improve.test.mjs   (cere playwright; PW_ROOT / CHROMIUM_PATH opționale)
import path from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
const require = createRequire(process.env.PW_ROOT || import.meta.url);
const {chromium} = require("playwright");
const FILE = "file://" + path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "index.html");
let ok = 0, bad = 0;
const check = (n, c, x) => { if (c) { ok++; console.log("  ok   " + n); } else { bad++; console.log("  FAIL " + n + (x !== undefined ? "  -> " + JSON.stringify(x) : "")); } };
const b = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--no-sandbox"]});
const ctx = await b.newContext({viewport: {width: 420, height: 900}, serviceWorkers: "block"});
const hist = Array.from({length: 150}, (_, i) => ({type: "Tabata", t: Date.now() - i * 1000, sec: 60, done: true, cnt: 3}));
await ctx.addInitScript((h) => { if (!localStorage.getItem("cronosala.hist")) localStorage.setItem("cronosala.hist", JSON.stringify(h)); const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(k).indexOf("poison") >= 0 && window.__poison) throw new Error("quota"); return o.call(this, k, v); }; }, hist);
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
const net = []; await ctx.route(/^https?:/, (r) => { net.push(r.request().url()); r.abort(); });
await p.goto(FILE);
await p.evaluate(() => renderHist());
check("istoric: 60 de rânduri + buton", await p.evaluate(() => document.querySelectorAll("#hList .hrow").length) === 60 && await p.evaluate(() => !!document.getElementById("hMore")));
await p.evaluate(() => document.getElementById("hMore").click());
check("după „mai multe”: 120", await p.evaluate(() => document.querySelectorAll("#hList .hrow").length) === 120);
await p.evaluate(() => document.getElementById("hMore").click());
check("la capăt: 150 și fără buton", await p.evaluate(() => document.querySelectorAll("#hList .hrow").length === 150 && !document.getElementById("hMore")));
// import eșuat: datele vechi rămân
await p.evaluate(() => { localStorage.setItem("cronosala.keep", "\"vechi\""); window.__poison = true; });
const bad1 = JSON.stringify({app: "cronosala", v: 3, data: {"cronosala.aaa": "1", "cronosala.poison": "2"}});
await p.setInputFiles("#sFile", {name: "b.json", mimeType: "application/json", buffer: Buffer.from(bad1)});
await p.waitForSelector("#dlg:not([hidden])"); await p.click("#dlgOk"); await p.waitForTimeout(500);
const st = await p.evaluate(() => ({keep: localStorage.getItem("cronosala.keep"), h: (JSON.parse(localStorage.getItem("cronosala.hist") || "[]")).length, aaa: localStorage.getItem("cronosala.aaa")}));
check("import eșuat: datele vechi restabilite", st.keep === "\"vechi\"" && st.h === 150, st);
check("0 erori / 0 rețea", errs.length === 0 && net.length === 0, [errs, net]);
await b.close(); console.log(`\n${ok} ok, ${bad} eșuate`); process.exit(bad ? 1 : 0);
