# AIgestionFramework — site portfolio

Site one-page statique (HTML / CSS / JS vanilla) présentant AIgestionFramework sous forme d’**expérience narrative** en deux actes.

## Orchestration

1. **Hero** — brand + CTA « Commencer l’expérience »
2. **Acte I — Voir** — 4 scènes split (texte sticky / media) : Constat → Cerveau Observer → Live RAG → WorkspaceAssistant
3. **Seuil** — plein écran « 1 GPU / local » + compteurs
4. **Acte II — Comprendre** — mémoire (3 propriétés), agents, CLI/Python, philosophie
5. **Roadmap** — bêta, assistant RAG, multimodalité native (*en développement*)

## Principes

- Léger : pas de framework front, pas d’analytics
- Interactivités démonstratives (morph captures, toggle RAG, mini-graphe, chapitres vidéo)
- Assets optimisés (WebP, vidéos compressées)
- Multimodalité annoncée uniquement en feuille de route (pas encore livrée)

## Lancer en local

```bash
cd /home/spectreproject/.cursor/portfolio
python3 -m http.server 8080
```

Ouvrir [http://localhost:8080](http://localhost:8080).

Les modules ES (`type="module"`) nécessitent un serveur HTTP (pas d’ouverture `file://`).

## Rebuild des assets

```bash
chmod +x scripts/optimize-assets.sh
./scripts/optimize-assets.sh
```

## Structure

```
index.html          Expérience one-page
css/styles.css      Scènes split, seuil, Acte II
js/main.js          Progression scènes + interactions
js/mini-graph.js    Mini-graphe SVG (Acte II)
assets/             Images WebP + vidéos
scripts/            Pipeline d’optimisation
```

## Footer

Placeholders dépôt / contact dans `index.html` (`#link-repo`, `#link-contact`).
