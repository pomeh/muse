# Muse Concert Companion — préparation des données

Projet non officiel. Cette première étape contient le catalogue provisoire de la tournée et un début d'outillage ; aucune interface ni application PWA n'est encore livrée. Lire [l'analyse des sources](docs/data-sources.md), [les modèles](docs/data-models.md), [le plan](docs/plan.md) et [la couverture](reports/coverage.md).

Docker et Docker Compose sont les seules dépendances de développement sur l'hôte. Les commandes ci-dessous n'ont pas encore pu être exécutées dans l'environnement de travail initial, faute de Docker accessible.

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
