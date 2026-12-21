/* Test de bout en bout des deux jeux, dans un vrai navigateur.
 *
 *   node tests/e2e.js            vérifie tout et régénère la fixture
 *   node tests/e2e.js --keep     garde le navigateur ouvert (debug, non headless)
 *
 * Ce que ça vérifie :
 *   1. SiNDS City démarre, simule, et produit un dossier Patient Zéro valide
 *   2. le dossier se décode et bâtit des épreuves dans Le Cabinet d'Analyse
 *   3. une épreuve s'ouvre et se résout
 *   4. aucune erreur console nulle part
 * Et ça écrit tests/fixtures/dossier.txt, à coller directement dans le Grimoire.
 */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");

const ROOT = path.dirname(__dirname);
const url = f => "file://" + path.join(ROOT, "dist", f);
const KEEP = process.argv.includes("--keep");

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log("  ✗ " + m); } else console.log("  ✓ " + m); };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function watch(page, label, sink) {
  page.on("console", m => { if (m.type() === "error") sink.push(`[${label}] ${m.text()}`); });
  page.on("pageerror", e => sink.push(`[${label}] ${e.message}`));
}

(async () => {
  const errors = [];
  const browser = await chromium.launch({ headless: !KEEP });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  ctx.setDefaultTimeout(20000);

  /* ---------------- 1. SiNDS City ---------------- */
  console.log("\nSiNDS City");
  const city = await ctx.newPage();
  await watch(city, "city", errors);
  await city.goto(url("city.html"), { waitUntil: "domcontentloaded" });
  await city.waitForSelector("#cv");

  ok(await city.evaluate(() => G.build.length === 4), "ville de départ : 4 bâtiments");
  ok(await city.evaluate(() => Object.keys(G.tables).length === 12), "12 tables déclarées");

  /* Une mission peut s'accomplir des la premiere seconde et ouvrir sa fiche par-dessus les
     commandes : on referme ce qui traine avant de cliquer. */
  const ferme = async pg => pg.evaluate(() => {
    const sh = document.getElementById("sheet"); if (sh) sh.hidden = true; });
  await ferme(city);
  await city.evaluate(() => {
    ["cstart", "cfast", "cfast"].forEach(id => document.getElementById(id).click()); // vitesse ×4
    /* On construit toute la palette : la fixture sert aussi de ville de demonstration a
       La Console, et un dossier sans SMR ni HAD ne permet d'y poser aucune question. */
    G.budget = 9e7;
    ["LAB", "SMR", "HAD", "IMG", "DEN", "VAC", "MAT"].forEach((t, i) => build(i + 4, t));
    document.getElementById("sheet").hidden = true;
  });
  ok(await city.evaluate(() => G.running === true), "simulation lancée");

  const t0 = Date.now();
  let n = 0;
  while (Date.now() - t0 < 150000) {
    n = await city.evaluate(() => G.tables.ER_PRS_F.length);
    if (n >= 320) break;
    await wait(500);
  }
  console.log(`  ${n} prestations en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  ok(n >= 90, "au moins 90 prestations générées");

  const etat = await city.evaluate(() => ({
    pop: G.people.length,
    mco: G.tables.T_MCOaaB.length,
    pha: G.tables.ER_PHA_F.length,
    imb: G.tables.IR_IMB_R.length,
    dcd: G.tables.KI_CCI_R.length,
    budget: Math.round(G.budget),
  }));
  console.log("  état :", JSON.stringify(etat));
  ok(etat.mco > 0, "des séjours MCO");
  ok(etat.pha > 0, "des lignes ER_PHA_F");

  await city.click("#cdoss");
  await city.waitForSelector("#csvout");
  const code = await city.inputValue("#csvout");
  ok(code.startsWith("SNDS1:"), "le dossier porte le préfixe SNDS1:");
  ok(code.length > 2000, `dossier de ${(code.length / 1024).toFixed(1)} ko`);

  const dec = await city.evaluate(c => {
    try { return JSON.parse(decodeURIComponent(escape(atob(c.slice(6))))); }
    catch (e) { return null; }
  }, code);
  ok(dec && dec.v === 1, "le dossier se décode");
  ok(dec && dec.pz && dec.pz.ben && dec.pz.ben.BEN_NIR_PSA, "il contient un bénéficiaire");
  ok(dec && dec.pool.length >= 5, `et ${dec ? dec.pool.length : 0} lignes de référentiel autour`);

  fs.mkdirSync(path.join(ROOT, "tests", "fixtures"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "tests", "fixtures", "dossier.txt"), code + "\n");
  fs.writeFileSync(path.join(ROOT, "tests", "fixtures", "dossier.meta.json"),
    JSON.stringify({ genere_le: new Date().toISOString().slice(0, 10), ville: dec && dec.meta,
                     patient: dec && dec.pz.ben, agregats: dec && dec.agg }, null, 2) + "\n");
  console.log("  → tests/fixtures/dossier.txt réécrit");

  /* ---------------- 2. Le Grimoire ---------------- */
  console.log("\nLe Grimoire Tabulaire");
  const gr = await ctx.newPage();
  await watch(gr, "grimoire", errors);
  await gr.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  await gr.goto(url("grimoire.html"), { waitUntil: "domcontentloaded" });
  await gr.waitForSelector(".node");

  const nodes = await gr.$$(".node");
  ok(nodes.length === 13, `${nodes.length} cases sur la carte (11 niveaux + secret + pont)`);
  ok(await gr.evaluate(() => LEVELS.filter(l => l.import).length === 1), "une case « pont »");
  ok(await gr.evaluate(() => Object.keys(ART).every(k => ART[k].length > 100)),
     "les 12 illustrations sont bien embarquées");

  await gr.click('.node:has-text("Cabinet d\'Analyse")');
  await gr.waitForSelector("#impin");
  ok(true, "l'écran d'import s'ouvre");

  await gr.fill("#impin", "n'importe quoi");
  await gr.click('button:has-text("ANALYSER LE DOSSIER")');
  ok(await gr.isVisible(".fb.ko"), "un code invalide est refusé proprement");

  await gr.fill("#impin", code);
  await gr.click('button:has-text("ANALYSER LE DOSSIER")');
  await gr.waitForSelector("#dun");
  const ents = await gr.evaluate(() => DUN.ents.length);
  console.log(`  ${ents} épreuves bâties sur le dossier`);
  ok(ents >= 4 && ents <= 6, "entre 4 et 6 épreuves");

  /* Le « qui est-ce ? » doit resister a un critere unique : c'est tout l'interet de
     l'epreuve en seance. Le pool exporte par City est construit pour ca. */
  const qui = await gr.evaluate(c => {
    const F = cabFiltre(cabDecode(c));
    if (!F) return null;
    const vrais = F.filters.filter(f => F.need.includes(f.id));
    return { n: F.need.length, rows: F.rows.length,
             seul: vrais.some(f => F.rows.filter(r => filMatch(f, r)).length === 1),
             annee: vrais.find(f => f.k === "BEN_NAI_ANN") };
  }, code);
  ok(qui !== null, "le dossier produit un « qui est-ce ? »");
  console.log(`  ${qui.n} critères nécessaires sur ${qui.rows} lignes`);
  ok(qui.n >= 2, "au moins deux critères nécessaires");
  ok(qui.seul === false, "aucun critère ne suffit seul");
  ok(qui.rows >= 12, "au moins 12 lignes à départager");
  ok(!qui.annee || qui.annee.band === true,
     "l'année de naissance n'est offerte que par tranche de dix ans");
  ok(await gr.isVisible("#dossier"), "le panneau dossier est affiché");

  const tabs = await gr.evaluate(() => {
    const t = cabTables();
    return Object.keys(t).filter(k => t[k].length).length;
  });
  ok(tabs >= 5, `${tabs} tables non vides dans le dossier`);

  await gr.click('.dli[data-i="0"]');
  await gr.waitForSelector("#step .q");
  const t1 = await gr.evaluate(() => CUR.L.steps[0].type);
  ok(t1 === "filtre", `première épreuve : ${t1}`);
  const clues = await gr.$$(".clue");
  ok(clues.length >= 1, `${clues.length} indice(s) généré(s)`);
  if (clues.length < 2)
    console.log("  i un seul critère suffit sur cette ville : le jeu bascule sur la leçon des petits effectifs");

  // on résout le « qui est-ce ? » en cochant exactement les filtres de la solution
  const solved = await gr.evaluate(() => {
    const st = CUR.L.steps[0];
    const chips = [...document.querySelectorAll("#step .chip")];
    st.need.forEach(id => {
      const f = st.filters.find(x => x.id === id);
      const c = chips.find(x => x.textContent === f.sql);
      if (c) c.click();
    });
    const vb = [...document.querySelectorAll("#step .btn")]
      .find(b => b.textContent.includes("VALIDER"));
    if (vb) vb.click();
    return !!document.querySelector("#step .fb.ok");
  });
  ok(solved, "le « qui est-ce ? » se résout avec les indices donnés");
  const lecon = await gr.evaluate(() => {
    const st = CUR.L.steps[0], w = document.querySelector("#step .fb.ok");
    return st.need.length >= 2 || (w && /petits effectifs/.test(w.textContent));
  });
  ok(lecon, "un critère unique déclenche bien la leçon sur les petits effectifs");

  const done = await gr.evaluate(() => {
    const b = [...document.querySelectorAll("#step .btn")].find(x => x.dataset.primary === "1");
    if (b) b.click();
    return DUN.ents.filter(e => e.cleared).length;
  });
  ok(done === 1, "l'épreuve est marquée franchie");

  /* ---------------- 3. erreurs console ---------------- */
  console.log("\nConsole");
  const reels = errors.filter(e => !/fonts\.googleapis|net::ERR|Failed to load resource/i.test(e));
  if (reels.length) reels.slice(0, 8).forEach(e => console.log("  ! " + e));
  ok(reels.length === 0, "aucune erreur JavaScript");

  if (!KEEP) await browser.close();
  console.log(`\n${checks - fails}/${checks} vérifications passées`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("\nÉCHEC :", e.message); process.exit(1); });
