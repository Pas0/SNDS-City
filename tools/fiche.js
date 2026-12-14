/* Génère dist/fiche.html — l'aide-mémoire imprimable des variables et des filtres.
   Les données viennent du jeu lui-même : on ouvre dist/grimoire.html et on lit LEVELS.
   Aucune liste n'est recopiée ici, pour qu'elle ne puisse pas diverger du contenu joué.
   Usage : node tools/fiche.js   (après make build) */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/* le contenu du jeu porte déjà du balisage <code>/<b> : on le garde, on neutralise le reste */
const keep = t => String(t).replace(/<(?!\/?(code|b|em|i)\b)[^>]*>/g, "");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("file://" + path.join(ROOT, "dist/grimoire.html"), { waitUntil: "domcontentloaded" });

  const data = await p.evaluate(() => ({
    levels: LEVELS.map(L => ({
      id: L.id, n: L.n, title: L.title, tbl: L.tbl, mech: L.mech, pitch: L.pitch,
      loot: (L.loot || []).map(v => ({ v: v.v, d: v.d, p: v.p || "" })),
      filtres: (L.steps || []).flatMap(s =>
        s.type === "qcm" && /filtre|exclure|requête/i.test(s.q || "")
          ? (s.opts || []).filter(o => o.ok).map(o => o.t) : [])
    })),
    nFiches: LEVELS.reduce((a, L) => a + (L.loot || []).length, 0)
  }));
  await b.close();

  const cols = data.levels.filter(L => L.loot.length);
  const bloc = L => `
 <section class="niv">
  <h2><span class="num">${L.n ? "Niveau " + L.n : "Bonus"}</span> ${esc(L.title)}
      <span class="tbl">${esc(L.tbl)}</span></h2>
  <p class="pitch">${keep(L.pitch)}</p>
  <table>
   <thead><tr><th>Variable</th><th>Ce qu'elle dit</th><th>Le piège</th></tr></thead>
   <tbody>${L.loot.map(v => `<tr>
     <td class="v"><code>${esc(v.v)}</code></td>
     <td>${keep(v.d)}</td>
     <td class="p">${v.p ? keep(v.p) : "—"}</td></tr>`).join("")}</tbody>
  </table>
  ${L.filtres.length ? `<p class="f"><b>Filtres à poser :</b> ${L.filtres.map(keep).join(" · ")}</p>` : ""}
 </section>`;

  const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<title>SNDS — aide-mémoire des variables</title>
<style>
 @page{size:A4;margin:14mm 12mm}
 *{box-sizing:border-box}
 body{font:11px/1.45 "Iowan Old Style",Georgia,serif;color:#15181d;max-width:195mm;margin:0 auto;padding:18px}
 h1{font:600 21px/1.2 system-ui,sans-serif;margin:0 0 2px}
 .sub{color:#5a6472;font-size:11px;margin:0 0 4px}
 .avert{border-left:3px solid #c0392b;background:#fdf3f2;padding:7px 10px;margin:10px 0 16px;font-size:10.5px}
 .niv{break-inside:avoid;page-break-inside:avoid;margin:0 0 14px}
 h2{font:600 13px/1.3 system-ui,sans-serif;margin:14px 0 3px;padding-bottom:3px;border-bottom:1.5px solid #15181d;
    display:flex;align-items:baseline;gap:8px}
 .num{font-size:9.5px;letter-spacing:.09em;text-transform:uppercase;color:#5a6472;white-space:nowrap}
 .tbl{margin-left:auto;font:600 10px ui-monospace,SFMono-Regular,Menlo,monospace;color:#1f6f4a;white-space:nowrap}
 .pitch{margin:0 0 5px;color:#39414d;font-size:10.5px}
 table{width:100%;border-collapse:collapse;font-size:10px}
 th{text-align:left;font:600 9px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;
    color:#5a6472;border-bottom:1px solid #c9cfd8;padding:3px 6px 3px 0}
 td{vertical-align:top;padding:3.5px 6px 3.5px 0;border-bottom:1px solid #eceff3}
 td.v{white-space:nowrap;width:118px}
 code{font:600 9.5px ui-monospace,SFMono-Regular,Menlo,monospace;background:#f0f2f5;padding:.5px 3px;border-radius:2px}
 .p{color:#8a4b12;width:36%}
 .f{margin:5px 0 0;font-size:9.5px;color:#39414d;background:#f6f8fa;padding:5px 7px;border-radius:3px}
 footer{margin-top:18px;border-top:1px solid #c9cfd8;padding-top:7px;font-size:9.5px;color:#5a6472}
 .noprint{margin:14px 0;font-size:11px}
 button{font:600 11px system-ui,sans-serif;padding:7px 14px;border:1px solid #15181d;background:#15181d;color:#fff;
   border-radius:4px;cursor:pointer}
 @media print{.noprint{display:none}body{padding:0}}
</style></head><body>

<h1>SNDS — aide-mémoire des variables</h1>
<p class="sub">${cols.length} tables · ${data.nFiches} variables · généré depuis le contenu du Grimoire, le ${new Date().toLocaleDateString("fr-FR")}</p>

<div class="avert"><b>À lire avant de s'en servir.</b> Cette fiche est un support de formation, pas une
documentation. Les noms de variables et les filtres ont été recoupés sur la documentation officielle du
SNDS, mais la nomenclature change d'une année sur l'autre : avant d'écrire une requête,
vérifiez sur <i>documentation-snds.health-data-hub.fr</i> pour le millésime qui vous concerne. Les codes
CIP, CCAM, NABM et les identifiants affichés par les jeux sont tous factices.</div>

<div class="noprint"><button onclick="window.print()">Imprimer cette fiche</button></div>

${cols.map(bloc).join("")}

<footer>Jeu SNDS — dépôt <code>Pas0/SNDS-City</code>. Fiche régénérée par <code>make fiche</code> :
ne la modifiez pas à la main, modifiez le contenu du jeu.</footer>
</body></html>`;

  fs.writeFileSync(path.join(ROOT, "dist/fiche.html"), html);
  console.log(`  dist/fiche.html   ${cols.length} tables, ${data.nFiches} variables, ${(html.length / 1024).toFixed(0)} ko`);
})();
