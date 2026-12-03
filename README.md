# Muse Concert Companion — préparation des données

Projet non officiel. Une première interface PWA et un catalogue provisoire de la tournée sont disponibles pour le développement local. Lire [le suivi courant](docs/SUIVI.md), [l'analyse des sources](docs/data-sources.md), [les modèles](docs/data-models.md), [le plan](docs/plan.md) et [la couverture](reports/coverage.md).

Docker et Docker Compose sont les seules dépendances de développement sur l'hôte. L'image, les tests, la validation et la génération du catalogue ont été exécutés avec Docker Compose le 2 décembre 2026.

Les tests navigateur utilisent un Compose séparé avec deux conteneurs : un site compilé et un testeur Playwright/Chromium. Le site de test n'embarque que les fixtures fictives de `tests/browser/fixtures/`, jamais les données privées locales. Aucun port n'est publié sur l'hôte.

```sh
docker compose -f compose.test.yaml up --build --abort-on-container-exit --exit-code-from tester
docker compose -f compose.test.yaml down
```

La première construction télécharge l'image Playwright et les dépendances. Les tests simulent un smartphone et le passage hors ligne dans Chromium ; ils ne remplacent pas les vérifications d'installation PWA et de Wake Lock sur des appareils réels ni sur l'URL GitHub Pages définitive.

### Préparer GitHub Pages

```sh
docker compose run --build --rm pages
```

Cette commande exécute les tests et la validation dans Docker, puis construit un artefact statique isolé dans `.pages-output/`, ignoré par Git. Elle refuse de remplacer un répertoire de sortie non vide ; vider ou déplacer volontairement l'ancien artefact avant une nouvelle génération. Le build inclut et valide les paquets suivis `public/data/lyrics-tour.json` et `public/data/catalog-lyrics.json`. Il exclut les réponses privées.

Dans les paramètres Pages du dépôt, sélectionner **GitHub Actions** comme source. Le workflow **Prepare and deploy GitHub Pages** se déclenche à chaque push sur `main`, y compris après une fusion, et peut aussi être lancé manuellement depuis l'onglet Actions. Il teste le site sur `/muse/`, reconstruit l'artefact isolé et utilise les actions officielles Pages. Aucun déploiement n'est effectué par les commandes locales. Voir la [documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Après publication, vérifier l'installation PWA, le Service Worker et le redémarrage hors ligne sur l'URL réelle, notamment son sous-chemin, puis sur Android et iOS. Le manifest actuel ne contient qu'une icône SVG : prévoir des icônes PNG adaptées et vérifier l'installation sur les navigateurs cibles.

Le paquet de tournée est inclus directement depuis le dépôt, sans secret GitHub Actions. Il est public après déploiement. Sa génération reste indépendante du build ; le contrôle Pages refuse un paquet invalide ou incomplet.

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

Le rapport `reports/private/lyrics-coverage.json` persiste sur l'hôte et est ignoré par Git. La collecte ne conserve aucun texte, s'arrête à la première erreur et recommence actuellement depuis le début à la relance ; les correspondances ambiguës et les versions ne sont pas validées. Ne pas interpréter une erreur comme une absence. La génération complète des packs et la publication restent à implémenter. Sous Linux, définir `LOCAL_UID` et `LOCAL_GID` dans `.env` si nécessaire pour les permissions ; sur Docker Desktop, le partage de fichiers gère habituellement la correspondance.

Pour conserver localement les candidats de paroles de la tournée :

```sh
docker compose run --rm tools npm run data:collect-lyrics
```

Chaque recherche terminée est enregistrée dans `data/private/lrclib/<songId>.json`, hors Git et hors génération publique, avec ses textes, les métadonnées et la date de recherche. Les titres et artistes doivent correspondre exactement après normalisation ; tous les résultats correspondants sont conservés, y compris les versions alternatives. Aucun n'est sélectionné ni validé automatiquement, même si l'album correspond. Un résultat vide signifie seulement qu'aucun résultat exact n'a été trouvé. La commande saute les fichiers existants, s'arrête à la première erreur et peut être relancée ; pour refaire volontairement une recherche, déplacer son fichier privé au préalable. Les imports dans `data/private/lyrics/` ne sont pas modifiés. Les droits de publication restent à établir.

La collecte complémentaire parcourt les titres distincts du catalogue privé, en excluant les titres de tournée déjà recherchés et les titres portant explicitement une mention live. Ce regroupement réduit les requêtes sans affirmer que des enregistrements de même titre sont identiques ; le catalogue reste incomplet.

```sh
docker compose run --rm tools npm run data:collect-lyrics -- --scope=catalog
```

Pour rapprocher les candidats de tournée des durées MusicBrainz et sélectionner les cas uniques à titre provisoire :

```sh
docker compose run --rm tools npm run data:review-tour-lyrics
docker compose run --rm tools npm run data:select-tour-lyrics
```

Le rapport privé `reports/private/lyrics-tour-review.json` ne contient pas les textes : il classe les candidats selon album puis écart de durée, avec des empreintes pour comparer les textes simples identiques. La sélection automatique exige un seul candidat avec album exact et durée à deux secondes près. Pour sélectionner explicitement un autre candidat du rapport :

```sh
docker compose run --rm tools npm run data:select-lyrics -- SONG_ID LRCLIB_ID
```

Les sélections sont enregistrées dans `data/private/lyrics/`, avec leur source et le statut de version non vérifiée. Elles ne remplacent jamais un fichier existant. Leur synchronisation et leur contenu restent à contrôler ; le rapprochement de métadonnées ne prouve pas l'exactitude des paroles.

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

Importer localement des paroles TXT ou LRC dont vous êtes autorisé à disposer : placer le fichier sous `data/private/` (monté dans le conteneur), puis exécuter par exemple :

```sh
docker compose run --rm tools npm run data:import-lyrics -- --file data/private/exemple.lrc --song muse-hysteria --source "Source réelle" --permission-note "Justification réelle de l'utilisation locale"
```

L'import échoue si une version existe déjà ; déplacer ou supprimer volontairement l'ancien fichier local avant de recommencer. Les notes de permission sont déclaratives, pas une preuve de droit de publication. Les fichiers restent dans `data/private/`, hors Git et hors génération publique.

Importer des relevés indépendants ou explicitement autorisés (JSON, hors Git) :

```sh
docker compose run --rm tools npm run data:concerts -- data/private/releves.json
```

Le JSON est un tableau de concerts. Chaque concert contient `id`, `tourId` (celui de `data/tour.json`), `date` ISO, `city`, `source` (`provider` et URL HTTP), et `entries`, dans l'ordre réel. Chaque entrée contient `songId`, `type` (`full`, `snippet`, `intro`, `instrumental`) et `encore` (booléen). Tous les identifiants doivent exister dans le catalogue. Le résultat privé `data/private/concerts.json` inclut les configurations identiques et les occurrences des morceaux complets. L'import refuse d'écraser un résultat existant ; il ne publie rien et ne valide pas les droits de la source.

Collecter une base de discographie depuis MusicBrainz :

```sh
docker compose run --rm tools npm run data:discography
```

La commande utilise l'identité et le contact configurés dans `LRCLIB_CLIENT` pour identifier également le client MusicBrainz. Elle recherche les albums figurant dans le catalogue de tournée, puis choisit pour chacun une édition officielle datée au titre exact et en récupère les pistes. Elle limite les appels et conserve localement `data/private/studio-albums.json`. L'édition la plus ancienne retenue est provisoire : elle n'est pas nécessairement standard et peut contenir des bonus ou des pistes non musicales. Les titres sont rapprochés de la tournée uniquement si titre et album correspondent ; les autres reçoivent un identifiant provisoire basé sur l'enregistrement MusicBrainz. Les reprises, singles et faces B hors albums ne sont pas encore couverts. Une collecte interrompue ne remplace pas le dernier résultat complet.

Pour élargir progressivement aux albums, compilations, singles et EP officiels :

```sh
docker compose run --rm tools npm run data:releases
docker compose run --rm tools npm run data:catalog
```

La première commande conserve chaque sortie collectée séparément dans `data/private/releases/` et reprend sans retélécharger celles déjà présentes. Elle privilégie les éditions officielles britanniques au titre exact sans marqueur deluxe, puis la date ; ce classement est une hypothèse à vérifier, pas une preuve d'édition standard. Le catalogue privé `data/private/catalog.json` regroupe les enregistrements identiques, conserve les liens vers les sorties, et signale les titres identiques associés à des enregistrements distincts sans les fusionner automatiquement. Le nombre de candidats n'est pas un nombre de chansons uniques. La collecte est incomplète tant que toutes les sorties n'ont pas été examinées : plusieurs éditions de singles peuvent contenir des faces B différentes ; des raretés, reprises de concert et sorties non officielles nécessitent d'autres sources. Les données privées ne sont pas publiées par `data:build`.

Pour examiner aussi les autres éditions officielles de singles et EP, afin d'identifier leurs faces B :

```sh
docker compose run --rm tools npm run data:variants
docker compose run --rm tools npm run data:catalog
```

Cette collecte nécessite `data/private/release-index.json`, créé par `data:releases`. Elle est reprenable et peut nécessiter un grand nombre d'appels ; chaque édition est conservée séparément. Les pistes ainsi trouvées restent des candidats à dédoublonner et ne prouvent pas à elles seules l'exhaustivité des raretés ou reprises.

Les collecteurs `data:releases` et `data:variants` appliquent un délai exponentiel aux erreurs HTTP 5xx, 429 et réseau, plafonné à deux minutes. Si `Retry-After` dépasse ce plafond, ils s'arrêtent plutôt que de reprendre trop tôt. Pour limiter une session (valeur en millisecondes), par exemple huit minutes :

```sh
MUSICBRAINZ_MAX_RUNTIME_MS=480000 docker compose run --rm tools npm run data:releases
```

La limite s'applique à la session de collecte ; les sorties terminées restent disponibles pour une reprise ultérieure.

Les sorties dont aucune édition automatique ne convenait restent signalées lors des reprises. Pour réessayer aussi ces cas après modification des données ou des critères :

```sh
docker compose run --rm tools npm run data:releases -- --retry-issues
```

Les imports locaux de paroles et de concerts acceptent les identifiants de `data/tour.json` ainsi que ceux du catalogue privé `data/private/catalog.json` lorsqu'il existe. Les identifiants issus de MusicBrainz restent provisoires tant que les rapprochements ne sont pas validés.

### Première interface locale

```bash
docker compose run --rm tools npm ci
docker compose up dev
# http://localhost:5173

docker compose run --rm tools npm run build
docker compose up preview
# http://localhost:4173
```

Pour préparer le téléchargement des paroles en local, exécuter d’abord :

```bash
docker compose run --rm tools npm run data:pack-lyrics
```

Pour préparer séparément le catalogue complémentaire et les paroles candidates déjà collectées :

```bash
docker compose run --rm tools npm run data:pack-catalog-lyrics
```

Cette commande produit `public/data/catalog-lyrics.json`, suivi par Git avec l'autorisation de l'utilisateur. Elle ne modifie pas les réponses privées. Elle retient des correspondances exactes de titre et de parution, privilégie les paroles horodatées et indique que la version est non vérifiée. Les entrées sans correspondance restent sans paroles ; le catalogue lui-même n'est pas exhaustif. Dans l'application, « Télécharger le catalogue » charge aussi les paroles disponibles pour leur consultation hors ligne. Le build Docker inclut et valide ce paquet.

Cette commande valide les 29 sélections de `data/private/lyrics/` et crée `public/data/lyrics-tour.json`, suivi par Git. Depuis le site, « Télécharger les paroles » récupère ce fichier statique et les enregistre dans IndexedDB sur l’appareil. Les sélections et la liste sont provisoires ; la liste n’est pas une setlist ordonnée. Le lecteur est un minuteur manuel sans synchronisation audio. Les données du navigateur peuvent être supprimées par celui-ci.

L'utilisateur a autorisé la publication du paquet de tournée dans le dépôt. Tout build le copie dans `dist/data/lyrics-tour.json` ; la génération des données reste indépendante du build. L’installation et le fonctionnement hors ligne restent à vérifier sur mobile et sur l'URL GitHub Pages après déploiement.

Le bouton « Reprendre » retrouve la dernière chanson et sa position en pause. En concert, « Ajouter après » recherche une chanson, l'insère après le morceau courant et l'ouvre immédiatement ; le morceau initial reste dans la liste. Les ajouts sont conservés sur l'appareil pour chaque variante de concert ; les titres du catalogue complémentaire doivent rester téléchargés pour être retrouvés. Les boutons précédent et suivant indiquent leurs destinations. Dans le lecteur, les réglages permettent de modifier la vitesse, la taille du texte, l'auto-lecture après un balayage et le maintien de l'écran allumé lorsque le navigateur le permet. Les paroles téléchargées peuvent être supprimées de l'appareil depuis l'accueil. Les titres sont présentés dans le répertoire provisoire, pas dans un ordre de concert validé.

Depuis une chanson, « Recherche » permet d'ouvrir un autre titre puis de revenir à la chanson précédente et à sa position. La consultation temporaire ne remplace pas la session de concert enregistrée.

Le mode concert conserve la dernière position et propose la liste provisoire sans prétendre reproduire une setlist. Le mode révision présente les titres par ordre alphabétique sans modifier la session de concert. Le lecteur vidéo reste à réaliser.

Pour rendre recherchables localement les candidats du catalogue privé :

```sh
docker compose run --rm tools npm run data:pack-catalog
```

Cette commande prépare l'ancien paquet local de métadonnées seules `public/data/catalog-private.json`, ignoré par Git. L'application l'utilise comme solution de repli quand le nouveau paquet avec paroles est absent. Les titres de tournée restent prioritaires dans la recherche ; les autres entrées représentent des enregistrements candidats incomplets et non vérifiés, avec leur provenance MusicBrainz. Le build Pages accepte uniquement le nouveau paquet complémentaire décrit ci-dessus.

La page autonome du TIFO est accessible à `tifo/` sous le chemin du site (par exemple `/muse/tifo/`). Elle est intégrée au build statique et son QR code pointe vers son adresse courante. Le contenu concerne le concert de Montpellier du 3 décembre ; les consignes proviennent des publications Muse France référencées dans `docs/TIFO.md`.

La page TIFO est disponible en français, anglais, espagnol, italien, allemand (Allemagne et Autriche), portugais et néerlandais de Belgique. Le sélecteur conserve le choix sur l'appareil ; « Auto » reprend les langues du navigateur, avec l'anglais comme solution de repli. L'adresse partagée et le QR code pointent toujours vers `tifo/`, sans paramètres de langue.
