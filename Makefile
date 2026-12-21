.PHONY: help build fiche ville serve test dossier clean
.DEFAULT_GOAL := help

help:
	@echo ""
	@echo "  make build     src/ -> dist/ (un fichier par page)"
	@echo "  make fiche     dist/fiche.html, l'aide-memoire imprimable"
	@echo "  make ville     regenere la ville de demonstration de La Console"
	@echo "  make serve     http://localhost:8000/dist/"
	@echo "  make test      bout en bout + regenere tests/fixtures/dossier.txt"
	@echo "  make dossier   affiche le dossier Patient Zero a coller dans le Grimoire"
	@echo ""
	@echo "  Pour animer une seance : make fiche puis ouvrir dist/parcours.html"
	@echo "  Pour jouer sans rien construire : ouvrir src/city/index.html"
	@echo "  ou src/grimoire/index.html directement dans un navigateur."
	@echo ""

build:
	@python3 tools/build.py

ville: build
	@node tools/ville.js
	@python3 tools/build.py >/dev/null

fiche: build
	@node tools/fiche.js
	@python3 tools/build.py >/dev/null

serve: fiche
	@python3 tools/serve.py

test: build
	@node tests/e2e.js

dossier:
	@test -f tests/fixtures/dossier.txt || (echo "Aucune fixture. Lancez: make test"; exit 1)
	@echo ""
	@python3 -c "import json;m=json.load(open('tests/fixtures/dossier.meta.json'));\
print('  Dossier genere le',m['genere_le'],'- ville au',m['ville']['date'],'-',m['ville']['pop'],'assures');\
print('  Patient Zero :',m['patient']['BEN_NIR_PSA'],'rang',m['patient']['BEN_RNG_GEM'],\
'- ne en',m['patient']['BEN_NAI_ANN'],'- departement',m['patient']['BEN_RES_DPT']);\
print('  Ville :',m['agregats']['prs'][0],'prestations,',m['agregats']['mco'][0],'sejours MCO,',m['agregats']['dcd'],'deces')"
	@echo ""
	@echo "  --- a coller dans Le Cabinet d'Analyse ---"
	@echo ""
	@cat tests/fixtures/dossier.txt
	@echo ""

clean:
	@rm -rf dist
	@echo "dist/ supprime"
