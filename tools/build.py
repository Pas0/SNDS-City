#!/usr/bin/env python3
"""Assemble les versions distribuables (un seul fichier) dans dist/.

   src/<jeu>/index.html  ->  dist/<jeu>.html
   Les illustrations référencées par chemin relatif sont réinjectées en base64,
   parce qu'un artifact claude.ai doit tenir dans un seul document.
"""
import base64, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, DIST, ASSETS = (os.path.join(ROOT, p) for p in ("src", "dist", "assets"))
LIMITE_MO = 16  # plafond d'un artifact

def inline_art(html, base):
    """Remplace const ART = {clé: "chemin relatif"} par des data: URI."""
    m = re.search(r'const ART = (\{.*?\});\n', html, re.S)
    if not m:
        return html, 0
    art = json.loads(m.group(1))
    if any(v.startswith("data:") for v in art.values()):
        return html, 0                      # déjà embarqué
    out, total = {}, 0
    for k, rel in art.items():
        p = os.path.normpath(os.path.join(base, rel))
        if not os.path.exists(p):
            sys.exit(f"ERREUR  illustration absente : {rel}")
        raw = open(p, "rb").read()
        total += len(raw)
        out[k] = "data:image/png;base64," + base64.b64encode(raw).decode()
    return html[:m.start()] + "const ART = " + json.dumps(out) + ";\n" + html[m.end():], total

def check_js(html, nom):
    """Le script de la page doit au moins parser."""
    m = re.search(r"<script>(.*)</script>", html, re.S)
    if not m:
        return
    if shutil.which("node") is None:
        print(f"  (node absent, syntaxe non vérifiée)")
        return
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
        f.write(m.group(1)); tmp = f.name
    r = subprocess.run(["node", "--check", tmp], capture_output=True, text=True)
    os.unlink(tmp)
    if r.returncode:
        sys.exit(f"ERREUR  {nom} : le script ne parse pas\n{r.stderr}")
    print("  syntaxe JS   ok")

def main():
    os.makedirs(DIST, exist_ok=True)
    for jeu in sorted(os.listdir(SRC)):
        p = os.path.join(SRC, jeu, "index.html")
        if not os.path.exists(p):
            continue
        print(f"\n{jeu}")
        html = open(p, encoding="utf-8").read()
        html, img = inline_art(html, os.path.join(SRC, jeu))
        if img:
            print(f"  illustrations {img // 1024} ko réinjectés")
        for mauvais in ("http://", "https://fonts.gstatic"):
            pass
        distants = re.findall(r'src="(https?://[^"]+)"', html)
        if distants:
            print("  ATTENTION  ressources distantes :", distants)
        check_js(html, jeu)
        out = os.path.join(DIST, jeu + ".html")
        open(out, "w", encoding="utf-8").write(html)
        mo = os.path.getsize(out) / 1048576
        etat = "ok" if mo <= LIMITE_MO else f"DÉPASSE LE PLAFOND DE {LIMITE_MO} Mo"
        print(f"  dist/{jeu}.html  {mo:.2f} Mo  {etat}")
        if mo > LIMITE_MO:
            sys.exit(1)
    # page d'accueil locale
    TITRES = {
        "parcours": ("Parcours de formation", "Vingt minutes, minutees. Commencez ici."),
        "city":     ("SiNDS City", "Batir une ville, la faire tourner, regarder les tables se remplir."),
        "grimoire": ("Le Grimoire Tabulaire", "Onze niveaux, un niveau secret, et le Cabinet d'Analyse."),
        "fiche":    ("Aide-memoire imprimable", "Toutes les variables et leurs pieges."),
    }
    ORDRE = ["parcours", "city", "grimoire", "fiche"]
    pages = [f[:-5] for f in os.listdir(DIST) if f.endswith(".html") and f != "index.html"]
    pages.sort(key=lambda j: (ORDRE.index(j) if j in ORDRE else 99, j))
    def carte(j):
        titre, desc = TITRES.get(j, (j, "dist/" + j + ".html"))
        v = " v" if j == "parcours" else ""
        return '<a class="c' + v + '" href="' + j + '.html"><b>' + titre + '</b><span>' + desc + '</span></a>'
    cartes = "".join(carte(j) for j in pages)
    open(os.path.join(DIST, "index.html"), "w", encoding="utf-8").write(f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SNDS City — build local</title>
<style>
:root{{color-scheme:dark}}
body{{margin:0;padding:40px 24px;background:#0b0d1a;color:#e9ecf8;
 font:16px/1.6 system-ui,sans-serif;display:grid;gap:22px;justify-items:center}}
h1{{font-size:20px;letter-spacing:.04em;margin:0;color:#f7b733}}
p{{margin:0;color:#8f96c0;max-width:60ch;text-align:center}}
.g{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;width:min(640px,100%)}}
.c{{display:grid;gap:4px;padding:18px;background:#171b33;border:3px solid #2f3660;
 text-decoration:none;color:inherit}}
.c:hover{{border-color:#f7b733}}
.c b{{font-size:17px;color:#f7b733}}
.c span{{font-size:13.5px;line-height:1.45;color:#8f96c0}}
.c.v{{border-color:#f7b733;background:#211d12}}
.c.v b::after{{content:" <-";color:#f7b733}}
code{{background:#05070f;padding:2px 6px;font-size:14px;color:#3ad8d2}}
</style></head><body>
<h1>Build local</h1>
<p>Versions distribuables, un fichier chacune. Reconstruites par <code>make build</code>.</p>
<div class="g">{cartes}</div>
<p>Un dossier Patient Zéro prêt à coller se trouve dans <code>tests/fixtures/dossier.txt</code>.</p>
</body></html>""")
    print(f"\ndist/index.html  ({len(pages)} page(s))")

if __name__ == "__main__":
    main()
