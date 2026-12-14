# Journal

## 0.4.0 — dépôt
- Code sorti des artifacts et versionné ; les illustrations deviennent des fichiers
  (source du Grimoire : 1 189 ko → 169 ko) et sont réinjectées au build.
- `make build` / `serve` / `test` / `dossier`.
- Test de bout en bout dans Chromium : 25 vérifications sur les deux jeux et le pont.
- Fixture `tests/fixtures/dossier.txt`, régénérée depuis une vraie partie à chaque test.
- SiNDS City : la ville ne se dépeuple plus (30 morts sur 40 habitants en 1,5 an simulé).
  Noyades 3,5 % → 0,4 %, décès à domicile 0,4 % → 0,12 %, mortalité hospitalière 4,5 % → 2,5 %,
  et emménagements pour compenser les départs.
- Le dossier exporté retient les voisins qui **ressemblent** au Patient Zéro, un par critère,
  au lieu de 11 voisins au hasard.
- Quand un seul critère suffit à l'isoler, le Cabinet d'Analyse bascule sur la leçon
  des petits effectifs au lieu de laisser une énigme vide.

## 0.3.0 — le pont
- SiNDS City exporte un dossier Patient Zéro (code base64).
- Le Grimoire gagne Le Cabinet d'Analyse : 4 à 6 épreuves **calculées** sur le dossier importé,
  moteur de réponse chiffrée, panneau dossier à onglets.

## 0.2.0 — deux jeux séparés
- SiNDS City devient autonome : construction, budget, politiques, événements,
  11 tables, explorateur, campagne de 11 missions.
- Le Grimoire devient un donjon : salle jouable au clavier et au tactile, sortie verrouillée.
- Correction du blocage du niveau 1 : la validation n'était possible qu'à une seule ligne restante,
  ce qui ressemblait à une impasse quand il en restait deux (le jumeau).
- Son 8-bit, sprites, trophées, boss RGPD, 9 épreuves supplémentaires.

## 0.1.0 — première campagne
- 11 niveaux, grimoire exportable, 9 corrections de fond sur le concept d'origine
  (dont `SOR_MOD = 9` pour le décès, `BEN_RNG_GEM`, `DCD_CIM_COD`, `GRG_GHM` ≠ `GRG_GHS_NUM`,
  la géographie PMSI qui n'est pas de l'INSEE).

## 0.5.0 — correctifs de documentation

Vérifications faites sur la documentation du SNDS avant la préparation des supports de
formation. Neuf affirmations du jeu étaient fausses ou inventées.

### Corrigé — nomenclature des prestations
- `PRS_NAT_REF 1211` était présenté comme un soin dentaire : c'est une **visite cotée V**.
- `PRS_NAT_REF 3111` était utilisé pour la biologie : c'est un **acte infirmier (AMI)**.
- Pharmacie : `3311` → **`3313`** (pharmacie à 65 %, PH7).
- `1111` est la **consultation cotée C** ; la consultation de médecine générale est `1110`.
- Ajout de `3122` (kinésithérapie), du référentiel `IR_NAT_V`, et de la subtilité
  `BSE_PRS_NAT` / `CPL_PRS_NAT`.
- Les soins dentaires alimentent désormais `ER_CAM_F` (CCAM dentaire depuis 2014).
- Nouvelle carte **« Nomenclatures employées »** dans City : le jeu indique lui-même quels
  codes sont relevés dans la documentation et lesquels sont illustratifs.

### Corrigé — SMR (ex-SSR)
- `SEM_ANN` était inventé → **`MOI_ANN`**, avec le filtre `RIGHT(MOI_ANN, 4) = annee`.
- Clé du séjour : **`ETA_NUM` + `RHA_NUM`**, semaine numérotée par `RHS_NUM`.
- **Il n'y a pas de diagnostic principal en SMR** : c'est la manifestation morbide
  principale `MOR_PRP`, avec `ETL_AFF` pour l'affection étiologique. Nouvel item de tri.
- `GME_COD` retiré (inventé) ; la CCAM existe aussi en SMR, dans `T_SSRaaA`.

### Corrigé — HAD
- `CHEV_MCO` était une **colonne inventée**. Le chevauchement ne se lit nulle part : il se
  calcule. Nouvelle ligne du panneau de l'analyste, « journées d'hospitalisation », qui
  oppose la somme naïve à l'union des intervalles.
- `HAD_SOI_DTD` / `HAD_SOI_DTF` n'existent pas : les dates sont **`EXE_SOI_DTD` /
  `EXE_SOI_DTF` dans `T_HADaaC`**, la table de chaînage. City génère cette 12ᵉ table.
- Clé HAD : **`ETA_NUM_EPMSI` + `RHAD_NUM`**, pas `ETA_NUM`. `DGN_PAL` existe bien.
- `T_HADaaGRP` retiré (non vérifié).

### Changé
- `pickPZ()` classe les résidents par **couverture** (nombre de tables différentes) avant
  le volume : un dossier exporté permet ainsi de bâtir 4 à 6 épreuves au lieu de 2.

## 0.6.0 — support de formation

### Ajouté
- **`dist/parcours.html`** — conducteur de séance de vingt minutes, minuté : six étapes, ce que
  fait le participant, ce qu'il faut dire, et le piège à faire tomber à chaque étape. Chronomètre
  et cases à cocher. C'est désormais la porte d'entrée de `dist/index.html`.
- **`dist/fiche.html`** — aide-mémoire imprimable des 72 variables, avec leur signification et
  leur piège, **généré depuis le contenu du Grimoire** par `tools/fiche.js` (`make fiche`) : il ne
  peut pas diverger de ce qui est joué.
- **`FORMATION.md`** — guide d'animation : mise en place, public, déroulé, les cinq erreurs que
  les participants font, et ce que le support n'est pas.
- Deux épreuves du Cabinet d'Analyse que tout dossier permet de bâtir — l'écart brut / filtré, et
  le comptage par pseudo-NIR seul contre le couple avec `BEN_RNG_GEM`. Un dossier mince donnait
  deux épreuves ; il en donne maintenant cinq ou six.

### Corrigé
- Libellés résiduels : `T_HADaaGRP` (table non vérifiée) et le code de vaccination `1331`.
