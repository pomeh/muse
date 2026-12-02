# Muse Concert Companion — préparation des données

Projet non officiel. Cette première étape contient le catalogue provisoire de la tournée et un début d'outillage ; aucune interface ni application PWA n'est encore livrée. Lire [l'analyse des sources](docs/data-sources.md), [les modèles](docs/data-models.md), [le plan](docs/plan.md) et [la couverture](reports/coverage.md).

Docker et Docker Compose sont les seules dépendances de développement sur l'hôte. L'image, les tests, la validation et la génération du catalogue ont été exécutés avec Docker Compose le 2 décembre 2026.

```sh
docker compose build
docker compose run --rm tools npm test
docker compose run --rm tools npm run data:validate
docker compose run --rm tools npm run data:report
```

Pour mesurer les candidats LRCLIB, copier `.env.example` vers `.env` et renseigner `LRCLIB_CLIENT` avec un nom/version et un véritable contact ou URL de projet, puis :

```sh
docker compose run --rm tools npm run data:lyrics
docker compose run --rm tools npm run data:report
```

Le rapport `reports/private/lyrics-coverage.json` persiste sur l'hôte et est ignoré par Git. La collecte ne conserve aucun texte, s'arrête à la première erreur et recommence actuellement depuis le début à la relance ; les correspondances ambiguës et les versions ne sont pas validées. Ne pas interpréter une erreur comme une absence. La collecte vidéo, l'import autorisé, la génération des packs et la publication ne sont pas encore implémentés. Sous Linux, définir `LOCAL_UID` et `LOCAL_GID` dans `.env` si nécessaire pour les permissions ; sur Docker Desktop, le partage de fichiers gère habituellement la correspondance.

Construire un catalogue statique **provisoire, limité aux métadonnées** :

```sh
docker compose run --rm tools npm run data:build
```

La sortie ignorée par Git est `public/data/manifest.json` et un répertoire immuable identifié par SHA-256. Le manifeste ne bascule qu'après validation et écriture complète du catalogue. Ce n'est pas encore un pack téléchargeable, ni la discographie complète ; aucun texte de paroles ni setlist n'est publié. Le lien du manifeste est relatif au répertoire de données pour permettre un déploiement sous sous-chemin.

Pour inventorier les vidéos de la chaîne officielle, activer YouTube Data API et renseigner `YOUTUBE_API_KEY` dans `.env`, puis :

```sh
docker compose run --rm tools npm run data:videos
```

La collecte pagine la playlist des uploads et vérifie les candidats avec `videos.list`. Le rapport local privé contient les identifiants et restrictions ; une erreur préserve le dernier rapport complet et aucun candidat n'est sélectionné automatiquement. Cette première mesure ne couvre pas les autres chaînes et ne prouve ni la bonne version ni la lecture effective. Les données YouTube doivent être actualisées ou supprimées conformément à leurs conditions ; le rapport n'est pas publié. Les corrections manuelles, les recherches complémentaires et la reprise de collecte restent à implémenter.

La chaîne officielle du groupe est actuellement `@Museband` ; le collecteur utilise son identifiant de chaîne vérifié, car `@muse` désigne un autre compte. Les rapports de couverture sont provisoires : plusieurs versions peuvent correspondre à un titre et une vidéo déclarée intégrable peut être indisponible dans certains contextes.
