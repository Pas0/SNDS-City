/* Génère tests/fixtures/ville.txt — la ville de démonstration de La Console SNDS.
   On fait tourner SiNDS City pour de bon, puis on exporte au format SNDS2.
   Usage : node tools/ville.js   (après make build) */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const CIBLE = Number(process.argv[2] || 400);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  await p.goto("file://" + path.join(ROOT, "dist/city.html"));
  await p.waitForSelector("#cv");
  await p.evaluate(() => {
    document.getElementById("sheet").hidden = true;
    ["cstart", "cfast", "cfast"].forEach(id => document.getElementById(id).click());
    G.budget = 9e7;
    ["LAB", "SMR", "HAD", "IMG", "DEN", "VAC", "MAT"].forEach((t, i) => build(i + 4, t));
    document.getElementById("sheet").hidden = true;
  });
  const t0 = Date.now();
  let n = 0;
  while (Date.now() - t0 < 180000) {
    n = await p.evaluate(() => G.tables.ER_PRS_F.length);
    if (n >= CIBLE) break;
    await new Promise(r => setTimeout(r, 500));
  }
  const v = await p.evaluate(() => exportVille());
  const meta = await p.evaluate(() => ({
    date: FD(G.date), pop: G.people.length,
    tables: Object.fromEntries(Object.entries(G.tables).map(([k, r]) => [k, r.length]))
  }));
  await b.close();
  const dir = path.join(ROOT, "tests/fixtures");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "ville.txt"), v.code);
  fs.writeFileSync(path.join(dir, "ville.meta.json"),
    JSON.stringify({ genere_le: new Date().toISOString().slice(0, 10), ...meta,
                     lignes: v.lignes, ko: Math.round(v.compresse / 1024) }, null, 1));
  console.log(`  tests/fixtures/ville.txt   ${v.lignes} lignes · ` +
    `${Math.round(v.brut / 1024)} ko → ${Math.round(v.compresse / 1024)} ko · ville de ${meta.pop} assurés`);
})();
