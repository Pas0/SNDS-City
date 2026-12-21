# SNDS City

Deux jeux pédagogiques sur le **Système national des données de santé**, et le pont entre les deux.

| | | |
|---|---|---|
| **SiNDS City** | `src/city/` | On construit un système de soins et on regarde les onze tables qu'il produit, avec leur bruit. Budget, politiques de santé, événements, explorateur de distributions, campagne de 11 missions. |
| **Le Grimoire Tabulaire** | `src/grimoire/` | Un donjon en 13 salles où l'on apprend à *lire* ces tables. 49 épreuves, un grimoire de variables exportable en CSV, 13 trophées. |
| **Le pont** | — | City exporte le dossier d'un habitant ; le Grimoire bâtit ses épreuves **sur ces données-là**. |

Les données sont entièrement fictives. Les noms de tables, variables, modalités et filtres viennent de la
[documentation collaborative du SNDS](https://documentation-snds.health-data-hub.fr/)
(Health Data Hub / CNAM / DREES / ATIH, licence MPL-2.0).

## Tester

```sh
make            # construit dist/ et ouvre la marche à suivre
make build      # src/ -> dist/ (un fichier par jeu, illustrations embarquées)
make serve      # http://localhost:8000/dist/
make test       # bout en bout dans un vrai navigateur + régénère la fixture
make dossier    # affiche le dossier Patient Zéro prêt à coller
```

Pas de dépendance à installer pour jouer : `src/city/index.html` et `src/grimoire/index.html`
s'ouvrent en double-clic. Seul `make test` a besoin de Playwright (`npm i -D playwright`).

### Tester le pont en 30 secondes

Le chemin long, c'est de jouer SiNDS City jusqu'à ce qu'un habitant ait un vrai parcours.
Le chemin court :

```sh
make dossier          # copie le contenu de tests/fixtures/dossier.txt
```

puis, dans Le Grimoire → **Le Cabinet d'Analyse** → coller → **Analyser le dossier**.
`tests/fixtures/dossier.meta.json` dit de quelle ville il vient et qui est son Patient Zéro.

La fixture est régénérée à chaque `make test`, depuis une vraie partie jouée par le navigateur.

## Organisation

```
src/city/index.html        SiNDS City — un seul fichier, autonome
src/grimoire/index.html    Le Grimoire — illustrations par chemin relatif
assets/niveaux/            illustrations d'origine (3,9 Mo)
assets/niveaux-min/        quantifiées 128 couleurs, ce qui est embarqué (765 ko)
tools/build.py             src/ -> dist/ : réinjecte les images, vérifie la syntaxe et le plafond 16 Mo
tools/serve.py             serveur local
tests/e2e.js               test de bout en bout (Playwright)
tests/fixtures/            dossier Patient Zéro prêt à coller
dist/                      build — non versionné
```

`dist/*.html` est ce qui se publie : un seul document, sous les 16 Mo, sans ressource distante
hors Google Fonts.

## Deux choses à savoir avant de toucher au code

**Le plafond de 16 Mo.** Les illustrations sont réinjectées en base64 au build.
Le Grimoire pèse 1,16 Mo une fois construit. Ajouter des illustrations en pleine résolution
le ferait exploser : passer par `assets/niveaux-min/`.

**Les téléchargements ne marchent pas** dans une page hébergée comme artifact :
`<a download>` et les sauvegardes par script sont inertes, `window.print()` et `alert()` aussi.
D'où les exports par **copie dans le presse-papiers** plutôt que par téléchargement.

## Pour animer une formation

```bash
make fiche      # construit dist/ et l'aide-memoire imprimable
make serve      # http://localhost:8000/dist/  -> commencez par « Parcours de formation »
```

`dist/sql.html` — **La Console SNDS** — charge un vrai moteur SQLite (sql.js, compile en asm.js :
aucun reseau, aucun serveur) avec les donnees d'une partie, et pose huit exercices gradues. Dans
SiNDS City, le panneau de sortie a deux boutons : le **dossier du Patient Zero** (format `SNDS1:`,
ce que lit Le Grimoire) et **exporter la ville** (format `SNDS2:`, gzip + base64, ~35 ko pour
1 500 lignes), qui est ce qu'il faut coller dans la console.

`dist/parcours.html` est un conducteur de seance de vingt minutes, minute, avec ce qu'il faut
dire a chaque etape et les pieges a faire tomber. `dist/fiche.html` est l'aide-memoire imprimable
des 72 variables, **genere depuis le contenu du jeu** : on ne le modifie pas a la main.
Le detail de l'animation est dans [FORMATION.md](FORMATION.md).
