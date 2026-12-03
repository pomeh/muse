# Suivi de reprise — Muse Concert Companion

Mis à jour le 3 décembre 2026. Pour reprendre : lire `AGENTS.md` et `PROJECT_SPEC.md`, vérifier `git status` et la présence des données privées. Les commandes Docker sont dans `README.md` ; l'historique des essais est dans `docs/plan.md` et les détails de collecte dans `reports/coverage.md`.

## Décisions et état

- Priorité : continuer l'application à partir des données disponibles, sans attendre la collecte complète ni la validation exhaustive. L'application est statique, sans backend permanent, et vise GitHub Pages avec sous-chemin. Les paroles sont téléchargées depuis un fichier statique préparé en développement, sans import manuel par l'utilisateur.
- `data/tour.json` contient 29 titres provisoires non ordonnés ; aucun ordre complet de concert ni fréquence n'est vérifié. Ne pas inventer de setlist ou de statistiques.
- L'interface adopte une palette noire, claire et rouge inspirée de The Wow! Signal, avec thème sombre par défaut et choix clair persistant. Les paroles de tournée manquantes sont téléchargées automatiquement à l'ouverture, avec reprise manuelle en cas d'échec ; le catalogue reste à la demande. La suppression des paroles est effective pendant la session, mais un rechargement relance leur téléchargement si une connexion est disponible.
- Le mode concert présente une base provisoire de playlist moyenne « The Wow! Signal Tour ». Le choix A/B mémorisé filtre uniquement les variantes rapportées dans `data/tour.json` et peut être changé dans le lecteur ; il ne constitue pas deux setlists complètes ou ordonnées. Reconstituer et vérifier les séquences et les correspondances entre variantes à partir de relevés sourcés avant de proposer une navigation par morceau de concert fiable.
- L'interface React/Vite permet la recherche dans ces titres, le téléchargement et la suppression locale des paroles, la lecture horodatée, le swipe, la reprise de session, la recherche depuis le lecteur avec retour à la position précédente et des réglages persistants. Le concert utilise la liste provisoire et conserve sa session ; la révision trie les titres par ordre alphabétique sans modifier cette session. Le maintien de l'écran allumé est réservé au concert. Le minuteur ne contrôle ni audio ni vidéo.
- Sur cette machine, `data/private/lyrics/` contient 29 sélections synchronisées **provisoires et non vérifiées**. Dix nécessitent une attention particulière après sélection sur métadonnées ; le contenu et la synchronisation des 29 restent à contrôler. Les candidats originaux sont dans `data/private/lrclib/` ; les résultats et incertitudes sont résumés dans `reports/coverage.md`.
- Le catalogue privé `data/private/catalog.json` regroupe 325 entrées candidates, dont 47 groupes de titres ambigus : ce ne sont pas des chansons uniques vérifiées. Les collectes complémentaires, éditions et rapprochements restent incomplets ; ne pas choisir une édition standard pour elle-même. Faces B, raretés et reprises restent dans le périmètre, en distinguant autant que possible les versions live et les pistes non musicales.
- Le catalogue complémentaire peut être préparé séparément et téléchargé dans IndexedDB : la recherche du lecteur donne priorité aux titres de tournée, puis propose les candidats avec leur provenance ; la révision les affiche aussi. Les doublons et versions restent signalés comme non vérifiés, sans paroles complémentaires. Sur cette machine le paquet contient 296 candidats hors tournée ; ce n'est pas un nombre de chansons uniques.
- Le site `https://pomeh.github.io/muse/` a été déployé temporairement avec les 29 paroles ; le catalogue complémentaire reste absent. L'utilisateur a confirmé les droits et autorisé explicitement le suivi du paquet de paroles de tournée dans le dépôt. Les changements locaux ne sont pas encore déployés.
- Le workflow Pages se déclenche sur les push vers `main`, y compris les fusions, et reste déclenchable manuellement. La source Pages doit être configurée sur GitHub Actions ; le premier déploiement automatique reste à vérifier après publication de ce changement.

## Données privées et publication

`data/private/`, `reports/private/`, `.env`, les autres fichiers de `public/data/`, `dist/` et `node_modules/` sont ignorés par Git ; ils ne suivront pas un clone. Le paquet `public/data/lyrics-tour.json` est suivi ; les données sources et les rapports privés persistent localement.

`docker compose run --rm tools npm run data:pack-lyrics` valide les sélections et produit `public/data/lyrics-tour.json` ; le build Pages le valide et le copie dans `dist/data/`. La génération est indépendante du build. Les données setlist.fm et les références YouTube ont des conditions à vérifier avant publication.

`docker compose run --rm tools npm run data:pack-catalog` produit `public/data/catalog-private.json`, également copié dans `dist/data/` et ignoré par Git. Ces copies locales contiennent des métadonnées candidates MusicBrainz, sans paroles ; ne pas les publier avant vérification des conditions applicables. Le paquet est validé avant remplacement ; son téléchargement est indépendant de celui des paroles.

Les sélections de paroles restent provisoires et leur exactitude n'est pas vérifiée. Les sources brutes restent privées. Le précédent secret de transfert a été supprimé et le workflow ne l'utilise plus.

## Prochaines étapes, par priorité

1. Continuer les modes concert et révision : gérer les textes simples, les langues et la vidéo, puis améliorer le rapprochement et l'affichage des versions du catalogue. Ne pas bloquer ce travail sur la collecte ou la vérification exhaustive. Compléter les tests navigateur, notamment le swipe et les échecs de téléchargement.
2. Laisser l'utilisateur effectuer son test puis couper le site lorsqu'il le demandera ou le fera lui-même ; le secret et les copies locales temporaires ont déjà été supprimés. Vérifier l'installation, le redémarrage hors ligne et le scope du Service Worker sur la vraie URL et les appareils mobiles. Prévoir des icônes PNG en plus du SVG actuel. Vérifier le Wake Lock sur mobile. Étendre les tests navigateur et les intégrer à la CI ordinaire ; compléter lint, typecheck et le volume Docker dédié aux dépendances.
3. Vérifier progressivement les sélections de paroles et rapprocher les candidats complémentaires. Reprendre ensuite la collecte des variantes et l'enrichissement du catalogue ; documenter les ambiguïtés et la provenance. Pour MusicBrainz : backoff 5xx plafonné à deux minutes et durée globale de session inférieure à dix minutes. Le service a déjà renvoyé des erreurs 503/TLS ; reprendre plus tard en cas d'échec.
4. Réunir des relevés de concerts complets et sourcés avant de calculer configurations ou fréquences ; examiner les références vidéo, leurs versions, droits et expirations.

## Dernières vérifications

Le 3 décembre 2026 : `docker compose build pages` a réussi les 27 tests, la validation des données, le build et la validation du paquet statique ; les tests Chromium mobiles sous Docker Compose ont vérifié le téléchargement automatique, les variantes, le catalogue, la reprise et le hors-ligne sous `/muse/` avec des données de test. Le workflow GitHub Actions 46960661857 a réussi avant ces modifications ; les essais précédents sur l'URL réelle ne valident pas l'installation PWA ni le Wake Lock sur appareil physique. `docs/HANDOFF.md` et la durée de conservation de l'artefact du workflow comportent des modifications préexistantes non intégrées à ce changement.

## Page TIFO Montpellier

Une page autonome `tifo/` présente les consignes Muse France pour le concert de Montpellier du 3 décembre, les liens App Store et Google Play, un QR code généré localement et le partage natif quand disponible. Les publications sources ont été fournies dans `docs/TIFO.md`, fichier utilisateur non suivi par Git ; la page renvoie aussi à la vidéo Muse France. La page est reliée au pied de page de l'application et inversement. Vérifier la page et son QR code sur l'URL de production après un futur déploiement autorisé ; aucun déploiement n'a été effectué pour ce changement.

Vérification : `docker compose build pages` réussit les 27 tests et valide l'artefact ; les 3 tests Chromium de `compose.test.yaml` réussissent sous `/muse/`, dont les liens et le rendu du QR code de la page TIFO. Les consignes précisent la préparation avant le concert et le lancement pendant celui-ci ; le cadre du QR code est vérifié sur mobile et sur ordinateur. La lecture physique du QR code et la publication réelle restent à vérifier.
