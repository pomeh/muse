# Suivi de reprise — Muse Concert Companion

Dernière mise à jour : 2 décembre 2026. Ce fichier décrit l'état courant ; `PROJECT_SPEC.md` reste la référence fonctionnelle et `docs/plan.md` contient aussi l'historique des essais. Avant de reprendre, vérifier `git status`, lire `AGENTS.md` et ce fichier, puis contrôler la présence des données privées : elles ne sont pas dans Git.

## Objectif et décisions déjà prises

Application PWA statique pour GitHub Pages, compatible sous-chemin, sans backend permanent. Priorité actuelle : préparer un catalogue aussi complet que possible avant l'interface : tous les albums de Muse, compilations, singles, EP, faces B, raretés et reprises. Privilégier pour la présentation une édition officielle grand public aussi standard que possible ; examiner d'autres éditions pour leurs titres supplémentaires. Une piste ou un enregistrement n'est pas nécessairement une chanson unique.

L'utilisateur indique que l'application et l'utilisation des données setlist.fm et des paroles sont privées. Il faut toujours distinguer cet usage local de la publication sur une page ou dans un dépôt public, et conserver les droits et sources ; ne pas publier automatiquement de paroles ou de données tierces dont la redistribution n'est pas établie. Ne pas redemander les décisions déjà prises. Ne pas inventer paroles, identifiants, ordres de concert ni statistiques.

Docker Compose est obligatoire pour les dépendances, collectes, tests, builds et autres commandes de développement. Pour les collectes MusicBrainz, respecter un backoff sur 5xx plafonné à deux minutes et arrêter la session globale dans les dix minutes ; informer l'utilisateur de la progression. Les scripts utilisent `LRCLIB_CLIENT` pour identifier le client MusicBrainz ; `YOUTUBE_API_KEY` est utilisé uniquement côté collecte. Ne jamais afficher leurs valeurs ni versionner `.env`.

## État vérifié

- Dernier commit de travail avant ce suivi : `41118b2`. Le catalogue de tournée versionné `data/tour.json` contient 29 titres provisoires non ordonnés. Aucun ordre complet de setlist ni fréquence réelle n'a été validé.
- Au 2 décembre 2026, sur cette machine : `data/private/studio-albums.json` contient 10 albums ; `data/private/release-index.json` recense 110 groupes de sorties, dont 32 sans édition automatiquement retenue ; `data/private/releases/` contient 78 éditions principales ; `data/private/variants/` contient 7 éditions alternatives de « Bliss ».
- `data/private/catalog.json` contient 311 **entrées candidates** et 43 groupes de titres ambigus. Ces chiffres ne sont pas un nombre de chansons uniques. Le rapprochement des différentes versions, les éditions grand public et l'exhaustivité restent à vérifier. Les 29 titres de tournée ont été rapprochés par titre et album, sans validation exhaustive des enregistrements.
- Ces fichiers `data/private/`, les rapports `reports/private/`, `.env` et `public/data/` sont ignorés par Git. Ils persistent localement par montage Docker, mais ne suivront pas un nouveau clone ou une autre machine. Ne pas les ajouter au dépôt sans revue des droits ; si absents, reconfigurer les accès et régénérer les données. Ne pas supposer que les accès ou les fichiers locaux existent dans un autre environnement.
- Collectes LRCLIB et YouTube effectuées : voir `reports/coverage.md`. Leurs résultats sont des candidats, pas des versions confirmées ni une autorisation de publication. La chaîne officielle du groupe est `@Museband` ; `@muse` désigne un autre compte.
- Imports locaux TXT/LRC et concerts implémentés ; catalogue privé utilisable pour les identifiants. Le build statique actuel publie seulement les métadonnées provisoires de la tournée, pas le catalogue étendu. Aucune interface, PWA, gestion IndexedDB, CI/CD ou génération complète des packs n'est encore livrée.
- Dernière validation connue : 14 tests réussis dans Docker. Réexécuter les tests après modification ; ne pas interpréter ce constat comme une validation de toutes les données collectées.

## Reprise recommandée, par priorité

1. Vérifier les fichiers privés et l'état Git, puis reprendre la collecte des éditions alternatives de singles et EP avec `MUSICBRAINZ_MAX_RUNTIME_MS=480000 docker compose run --rm tools npm run data:variants` ; respecter la limite globale de dix minutes, backoff compris. Ensuite exécuter `docker compose run --rm tools npm run data:catalog`. Les fichiers existants sont réutilisés ; les groupes à qualifier figurent dans `data/private/release-index.json` et les erreurs d'éditions dans `data/private/variant-issues.json`.
2. Examiner les 32 groupes non sélectionnés : distinguer données incomplètes, sources non officielles et sorties réellement pertinentes. `data:releases -- --retry-issues` réessaie les cas connus, mais ne remplace pas une vérification des éditions ni l'autorisation de sources. Les reprises et raretés absentes des sorties officielles nécessitent aussi un recoupement MuseWiki, MusicBrainz et sources indépendantes.
3. Vérifier les éditions principales, notamment celles comportant un nombre élevé de pistes ; le tri actuel favorise une édition officielle britannique non marquée deluxe, sans garantir une édition standard. Conserver les éditions alternatives et leur provenance, sans effacer silencieusement les corrections manuelles.
4. Concevoir puis valider le rapprochement chanson/enregistrements : fusionner seulement avec des preuves suffisantes, garder les ambiguïtés et identifiants stables, séparer interludes, instrumentaux, extraits et chansons. Ajouter les corrections manuelles verrouillées, schémas runtime et tests réalistes. Ne pas annoncer la couverture ou le total des chansons comme définitifs avant cette étape.
5. Compléter l'inventaire des concerts et leurs ordres réels à partir de données utilisables localement ; calculer configurations et fréquences uniquement sur des relevés complets et sourcés. Revoir les candidats LRCLIB et YouTube, leurs versions et durées, puis leurs droits et dates d'expiration.
6. Compléter génération validée des données et packs autorisés, puis application PWA, stockage et synchronisation, tests hors ligne réels et déploiement Pages selon `PROJECT_SPEC.md`. Vérifier le scope du Service Worker, le manifest et l'installation sur le sous-chemin réel. Garder build application et actualisation des données indépendants.

## Blocages et choix

- MusicBrainz a été intermittent (503, parfois TLS) ; le backoff et la reprise limitent l'impact mais ne garantissent pas la disponibilité. Pas de décision utilisateur requise : reprendre plus tard si nécessaire.
- Une édition standard par single ne contient pas forcément toutes les faces B ; la collecte des autres éditions peut être longue. Elle doit rester incrémentale, et les pistes doivent être dédoublonnées.
- Les conditions de redistribution/publication des paroles et de données setlist.fm restent distinctes de l'usage privé déclaré. Solution provisoire : données sensibles locales et import autorisé ; aucun choix supplémentaire n'est nécessaire tant qu'on ne prépare pas leur publication.
- Signaler à l'utilisateur à chaque étape les blocages et les décisions réellement nécessaires, avec une recommandation concise ; ne pas interrompre le travail pour une décision déjà validée ou une option technique routinière.
