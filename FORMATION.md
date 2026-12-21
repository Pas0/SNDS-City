# Animer une séance

Ce dépôt sert de support de formation au SNDS. Il contient deux jeux, un parcours minuté et
un aide-mémoire imprimable. Ce fichier est pour la personne qui anime.

## Mise en place

```bash
make fiche      # construit dist/ et régénère l'aide-mémoire
make serve      # http://localhost:8000/dist/
```

La page d'accueil met en avant **le parcours**. Ouvrez-la ; tout part de là.
Pour une salle sans réseau, les quatre fichiers de `dist/` sont autonomes : copiez le dossier
sur une clé, ouvrez `index.html`. Aucune installation, aucun compte, aucune donnée ne sort du poste.

| Fichier | À qui |
|---|---|
| `dist/parcours.html` | vous, projeté ou sur votre écran |
| `dist/city.html` | les participants |
| `dist/grimoire.html` | les participants |
| `dist/sql.html` | les participants, si le groupe écrit du SQL |
| `dist/fiche.html` | imprimé, un par personne |

## Public et prérequis

Aucun prérequis technique. Un participant qui n'a jamais écrit de SQL suit le parcours entier :
le jeu ne demande jamais d'écrire une requête, il demande de **choisir les bons filtres**.

Le parcours fonctionne à partir de deux personnes et jusqu'à une trentaine. Au-delà de dix,
faites jouer par binômes : celui qui tient la souris explique à voix haute ce qu'il fait.

## Déroulé

Le minutage est dans `dist/parcours.html`, avec un chronomètre. En résumé : trois minutes pour
bâtir la ville, trois pour ouvrir les tables, trois sur le panneau de l'analyste, deux pour sortir
un dossier, cinq au Cabinet d'Analyse, quatre sur un niveau du donjon.

Les vingt minutes sont tenables si vous ne laissez personne finir le donjon pendant la séance.
C'est voulu : la carte reste ouverte, ils y reviennent seuls.

## Les erreurs que vous allez voir

**« J'ai filtré et il reste deux lignes. »** C'est le niveau 1, et c'est le bon moment : les deux
lignes partagent le même pseudo-NIR. L'une est l'assuré, l'autre un ayant droit. La clé d'un
bénéficiaire est le couple `BEN_NIR_PSA` + `BEN_RNG_GEM`. Le jeu révèle le sixième indice à ce
moment-là — laissez-les buter dessus d'abord.

**« Un seul critère a suffi. »** Au Cabinet, sur une petite ville, l'année de naissance isole
souvent le patient. Ne corrigez pas : c'est la leçon. Demandez ce que vaut l'anonymat dans un
échantillon de trente personnes, et faites rejouer sur une ville plus peuplée.

**« Les deux chiffres ne sont pas les mêmes. »** Dans le panneau de l'analyste, brut et filtré
diffèrent partout. Si quelqu'un demande lequel est le bon : aucun des deux dans l'absolu, cela
dépend de la question posée. C'est le point le plus important de la séance.

**« Où est la colonne qui dit que ça se chevauche ? »** Il n'y en a pas. Les journées
d'hospitalisation en double se calculent en croisant les dates du MCO et de l'HAD et en
fusionnant les intervalles. Beaucoup d'analyses publiées ne le font pas.

**« Pourquoi mon niveau SMR n'apparaît pas au Cabinet ? »** Parce que personne n'a construit de
SMR dans la ville. Les données disponibles décident des questions qu'on peut poser : c'est la
contrainte d'un vrai protocole, pas un bug.

## La Console SQL

Pour un public qui écrit des requêtes, ajoutez vingt minutes et `dist/sql.html`. Huit exercices
gradués, un vrai SQLite, et un diagnostic qui dit *combien* de lignes sont en trop plutôt que
« faux ». Deux choses à savoir avant la séance :

- Collez le code produit par **exporter la ville** dans SiNDS City, pas le dossier du Patient Zéro.
  Le dossier décrit une personne : on n'y apprend pas à écrire un `GROUP BY`, et la console le dit.
- Un exercice dont le piège donne la même réponse que la bonne requête est signalé **sans objet**
  et refuse d'être validé. Sur une ville jeune, où personne n'est encore ayant droit, l'exercice 1
  peut tomber dans ce cas : laissez tourner la ville plus longtemps.

L'exercice 4 est celui qui marque le plus : joindre `ER_PHA_F` à `ER_PRS_F` sur le seul
bénéficiaire donne un nombre plausible, et faux d'un facteur dix. C'est le produit cartésien, et
c'est la façon la plus courante de publier un chiffre qui n'existe pas.

## Ce que le support n'est pas

Les données sont simulées. Les identifiants, les codes CIP, CCAM et NABM sont factices.
Les noms de variables et les filtres ont été recoupés sur la documentation officielle, mais la
nomenclature change d'une année sur l'autre : la fiche porte l'avertissement, redites-le à l'oral.

Ces jeux n'apprennent pas à accéder au SNDS. L'accès passe par un protocole, un avis du CESREES
et une autorisation de la CNIL — ou par un référentiel ou une méthodologie de référence quand le
projet y entre. Si la question vient, c'est le bon moment pour la poser au groupe plutôt que d'y
répondre : le niveau 6 du donjon la traite.

## Faire évoluer le contenu

L'aide-mémoire est **généré** depuis les données du Grimoire (`make fiche` lit `LEVELS`).
Ne le modifiez pas à la main : corrigez le `loot` du niveau concerné dans
`src/grimoire/index.html`, puis relancez. `make test` vérifie que les deux jeux se parlent
toujours avant une séance.
