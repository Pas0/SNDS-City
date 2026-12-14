# Suite

## Où on en est

| | |
|---|---|
| SiNDS City | 12 parcelles constructibles, budget, 4 leviers de politique, 4 événements, 11 tables générées avec leur bruit, panneau brut/filtré, explorateur de distributions, visionneur + CSV, campagne de 11 missions, export d'un dossier Patient Zéro |
| Le Grimoire | 11 niveaux + 1 niveau secret + Le Cabinet d'Analyse, 49 épreuves écrites + 4 à 6 épreuves calculées, 6 moteurs d'épreuve, donjon jouable au clavier et au tactile, grimoire de 63 variables exportable, 13 trophées, son 8-bit |
| Le pont | City → code base64 → Le Cabinet d'Analyse |
| Tests | `make test` : bout en bout dans Chromium, 25 vérifications, régénère la fixture |

## À faire, par ordre de valeur

### 1. Faire relire les deux zones non vérifiées — *petit effort, gros risque*
Tout le contenu a été recoupé avec la documentation collaborative du SNDS, **sauf deux zones**
où j'ai raisonné sur les concepts plutôt que de nommer des variables dont je n'étais pas sûr :

- les variables fines du **SMR** et de l'**HAD** (`T_SSRaaB`, `T_HADaaB`) ;
- les codes **`PRS_NAT_REF`** autres que 1111.

Les codes CIP, CCAM et NABM du jeu sont **volontairement factices** et signalés comme tels.
Une relecture par quelqu'un qui requête ces champs au quotidien lèverait le doute en une heure.

### 2. Un vrai moteur SQL — *la montée en gamme*
SQL.js (SQLite WASM, chargeable depuis cdnjs) sur les tables que City a déjà générées.
Les niveaux avancés deviendraient « écrivez la requête », évaluée sur le **résultat** et sur le **coût**.
C'est ce qui débloquerait le pilier « optimisation » du score, aujourd'hui absent :
le jeu enseigne à lire et à filtrer, pas encore à dimensionner une étude.
C'est aussi ce qui rendrait le Cabinet d'Analyse illimité, au lieu de 6 épreuves câblées.

### 3. Étoffer le Cabinet d'Analyse — *moyen effort, forte continuité*
Les épreuves calculées couvrent aujourd'hui : qui est-ce, filtres sur les prestations, jointure de flux,
lecture d'un séjour, frise des ALD, fusion d'intervalles, décès hors hôpital.
Manquent, et les données exportées les permettent déjà :

- la géographie : `BDI_DEP` du PMSI contre `BEN_RES_DPT` du SNIIRAM, sur son propre dossier ;
- le niveau de sévérité lu dans le 6ᵉ caractère de son `GRG_GHM` ;
- le chaînage : retrouver ses séjours à partir de son identifiant, et constater que le PMSI
  n'a pas `BEN_NIR_PSA` (il faudrait que City exporte une table de chaînage factice) ;
- une synthèse finale : « voici le parcours que vous venez de reconstituer », en frise.

### 4. Équilibrage — *petit effort*
- Le « qui est-ce ? » ne demande qu'**un seul critère** quand la ville est petite : l'année de naissance
  suffit souvent à isoler quelqu'un parmi 40 habitants. Le jeu bascule alors sur la leçon des petits
  effectifs, ce qui est juste, mais il faudrait qu'une ville de 100+ habitants donne 3 critères.
  Piste : faire naître les habitants selon une pyramide des âges réaliste plutôt qu'uniformément.
- La mortalité a été ramenée de 30 morts sur 40 habitants à un niveau tenable, et les emménagements
  compensent les départs. À revérifier sur une partie longue (plusieurs années simulées).
- Le budget est trop facile à tenir : les dotations de mission couvrent largement le fonctionnement.

### 5. Données synthétiques officielles — *moyen effort, forte crédibilité*
Le Health Data Hub publie sur data.gouv.fr un jeu de données synthétiques du SNDS avec les vraies
structures de tables. Les brancher en alternative au générateur rendrait les niveaux authentiques
plutôt qu'illustratifs.

### 6. Mode formateur — *si le jeu sert en formation*
Une URL qui ouvre un sous-ensemble de niveaux, et un relevé des erreurs les plus fréquentes
sur une promo. Suppose un stockage partagé, donc un vrai back-end ou une capability d'artifact.

### 7. Accessibilité du donjon — *petit effort*
La salle est un canvas : invisible au lecteur d'écran. La liste des épreuves à côté de la croix
directionnelle sert déjà de solution de repli complète, mais il faudrait l'annoncer
(`aria-live` sur l'état de la salle, et un libellé explicite sur le canvas).

## Choses à ne pas refaire

- **Tetris, Pipe Mania, tower defense, Paperboy** : le concept d'origine prévoyait un gameplay
  différent par niveau. Ramenés à 6 moteurs réutilisables, les niveaux tiennent debout et
  s'étendent sans écrire de code. Y revenir coûterait dix fois plus pour la même leçon.
- **Publier les illustrations en pleine résolution** : 3,9 Mo contre 765 ko, pour un rendu
  identique à l'écran.
- **Proposer un téléchargement** : inerte dans une page hébergée comme artifact. Copie seulement.
