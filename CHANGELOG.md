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
