# Suivi de reprise — Muse Concert Companion

Mis à jour le 2 décembre 2026. Pour reprendre : lire `AGENTS.md` et `PROJECT_SPEC.md`, vérifier `git status` et la présence des données privées. Les commandes Docker sont dans `README.md` ; l'historique des essais est dans `docs/plan.md` et les détails de collecte dans `reports/coverage.md`.

## Décisions et état

- Priorité : continuer l'application à partir des données disponibles, sans attendre la collecte complète ni la validation exhaustive. L'application est statique, sans backend permanent, et vise GitHub Pages avec sous-chemin. Les paroles sont téléchargées depuis un fichier statique préparé en développement, sans import manuel par l'utilisateur.
- `data/tour.json` contient 29 titres provisoires non ordonnés ; aucun ordre complet de concert ni fréquence n'est vérifié. Ne pas inventer de setlist ou de statistiques.
- L'interface React/Vite permet la recherche dans ces titres, le téléchargement et la suppression locale des paroles, la lecture horodatée, le swipe, la reprise de session, la recherche depuis le lecteur avec retour à la position précédente et des réglages persistants. Le concert utilise la liste provisoire et conserve sa session ; la révision trie les titres par ordre alphabétique sans modifier cette session. Le maintien de l'écran allumé est réservé au concert. Le minuteur ne contrôle ni audio ni vidéo.
- Sur cette machine, `data/private/lyrics/` contient 29 sélections synchronisées **provisoires et non vérifiées**. Dix nécessitent une attention particulière après sélection sur métadonnées ; le contenu et la synchronisation des 29 restent à contrôler. Les candidats originaux sont dans `data/private/lrclib/` ; les résultats et incertitudes sont résumés dans `reports/coverage.md`.
- Le catalogue privé `data/private/catalog.json` regroupe 325 entrées candidates, dont 47 groupes de titres ambigus : ce ne sont pas des chansons uniques vérifiées. Les collectes complémentaires, éditions et rapprochements restent incomplets ; ne pas choisir une édition standard pour elle-même. Faces B, raretés et reprises restent dans le périmètre, en distinguant autant que possible les versions live et les pistes non musicales.
- Le catalogue complémentaire peut être préparé séparément et téléchargé dans IndexedDB : la recherche du lecteur donne priorité aux titres de tournée, puis propose les candidats avec leur provenance ; la révision les affiche aussi. Les doublons et versions restent signalés comme non vérifiés, sans paroles complémentaires. Sur cette machine le paquet contient 296 candidats hors tournée ; ce n'est pas un nombre de chansons uniques.

## Données privées et publication

`data/private/`, `reports/private/`, `.env`, `public/data/`, `dist/` et `node_modules/` sont ignorés par Git ; ils ne suivront pas un clone. Les données sources et les rapports privés persistent localement, mais leur présence et les accès doivent être revérifiés sur une autre machine.

`docker compose run --rm tools npm run data:pack-lyrics` valide les sélections et produit `public/data/lyrics-tour.json` ; le build le copie dans `dist/data/` s'il existe. Ces deux copies sont présentes localement et contiennent des paroles protégées. **Toute personne pouvant accéder au serveur ou à l'artefact peut les télécharger** : les garder privés et ne pas les publier tant que les droits ne sont pas établis. La génération des données est indépendante du build ; sans paquet, le téléchargement échoue explicitement. Les données setlist.fm et les références YouTube ont également des conditions à vérifier avant publication.

`docker compose run --rm tools npm run data:pack-catalog` produit `public/data/catalog-private.json`, également copié dans `dist/data/` et ignoré par Git. Ces copies locales contiennent des métadonnées candidates MusicBrainz, sans paroles ; ne pas les publier avant vérification des conditions applicables. Le paquet est validé avant remplacement ; son téléchargement est indépendant de celui des paroles.

## Prochaines étapes, par priorité

1. Continuer les modes concert et révision : gérer les textes simples, les langues et la vidéo, puis améliorer le rapprochement et l'affichage des versions du catalogue. Ne pas bloquer ce travail sur la collecte ou la vérification exhaustive. Vérifier dans un navigateur le téléchargement et la suppression du catalogue, le stockage IndexedDB, la recherche hors ligne et le retour à la session concert ; vérifier aussi la distinction des parcours et le swipe.
2. Pérenniser les tests navigateur du téléchargement, du stockage IndexedDB, du lecteur et de la suppression. Vérifier sur mobile le Wake Lock, puis l'installation, le redémarrage hors ligne et le scope du Service Worker sur le vrai sous-chemin GitHub Pages. Compléter lint, typecheck, CI et le volume Docker dédié aux dépendances.
3. Vérifier progressivement les sélections de paroles et rapprocher les candidats complémentaires. Reprendre ensuite la collecte des variantes et l'enrichissement du catalogue ; documenter les ambiguïtés et la provenance. Pour MusicBrainz : backoff 5xx plafonné à deux minutes et durée globale de session inférieure à dix minutes. Le service a déjà renvoyé des erreurs 503/TLS ; reprendre plus tard en cas d'échec.
4. Réunir des relevés de concerts complets et sourcés avant de calculer configurations ou fréquences ; examiner les références vidéo, leurs versions, droits et expirations.

## Dernières vérifications

Le 2 décembre 2026 : `docker compose run --rm tools npm run data:pack-catalog`, `docker compose run --rm tools npm test` — 26 tests réussis — et `docker compose run --rm tools npm run build` réussis. Le plugin Browser et Playwright/Chromium ne sont pas disponibles dans l'environnement Docker actuel : les nouveaux parcours n'ont pas été vérifiés dans un navigateur. Un test ponctuel Chromium mobile antérieur avec paroles fictives ne couvre pas ces changements, l'installation PWA, le hors-ligne réel ni les appareils physiques. `docs/HANDOFF.md` comporte une modification préexistante non intégrée à ces changements.
