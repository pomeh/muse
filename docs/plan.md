# Plan progressif et état

1. **Socle de données** : relevé des 29 titres provisoires, provenance interne, modèles cibles et contrôle structurel initial. Réalisé ici ; vérification indépendante et schémas runtime complets restent à faire.
2. **Sources et couverture** : lancer la mesure LRCLIB, examiner chaque correspondance et les durées ; collecter l'inventaire YouTube avec une clé et vérifier les vidéos avec l'API. Publier seulement les indicateurs dont l'exploitation est autorisée. Aujourd'hui les deux couvertures sont inconnues ; voir `reports/coverage.md`.
3. **Collecte et normalisation** : compléter collecteurs MusicBrainz et YouTube, import de concerts autorisés, parsing LRC, corrections manuelles verrouillées, reprise, limitation et contrôles de version. Les scripts actuels ne couvrent que le catalogue et une première mesure LRCLIB ; ils ne constituent pas encore le pipeline complet.
4. **Génération** : validation runtime complète, concert et références, expiration, rapports, packs autorisés et manifest à checksum ; construire dans un répertoire temporaire puis remplacer atomiquement la version valide. Fournir des fixtures fictives et des tests réseau simulé. Définir les permissions de redistribution avant publication.
5. **Application** : initialiser React/TypeScript/Vite, PWA et stockage IndexedDB, navigation et langues ; développer ensuite concert puis révision et recherche. Le moteur temporel doit être indépendant, YouTube étant source de vérité si synchronisé.
6. **Livraison** : workflows Docker cohérents, construire séparément application et données, assembler l'artefact Pages ; vérifier sous-chemin, installation, service worker, mise à jour et mode avion sur Android et iOS.

Les fréquences des configurations sont calculées uniquement sur les concerts complets recensés et autorisés ; l'échantillon et ses limites doivent être visibles. Les métadonnées et textes manquants ne deviennent jamais des faits inventés. L'import local et les données expirées exigent une politique de stockage explicite avant mise en production.

## Avancement complémentaire

Le module LRC, le regroupement des concerts complets, la validation initiale et une publication atomique de métadonnées provisoires sont préparés. Le collecteur vidéo inventorie la chaîne officielle et vérifie les candidats, mais ne couvre pas les autres chaînes. Le 2 décembre 2026, six tests, la validation et la génération des métadonnées ont réussi dans Docker ; le test de publication vérifie aussi la conservation du manifeste en cas d'entrée invalide. Les collecteurs réseau attendent leur configuration. Les modèles et validations complets, l'import autorisé et les packs de paroles restent à développer.

Import local préparé : TXT/LRC avec source et note de permission, et concerts JSON ordonnés avec validation des références et calcul des configurations. Ces imports restent privés et ne prouvent pas les droits de publication. Le catalogue courant ne permet pas encore d'importer un concert contenant des titres qui n'y figurent pas ; il faut d'abord les ajouter avec une provenance vérifiable.

L'utilisateur a précisé que le projet est à usage privé et que les données setlist.fm peuvent être utilisées localement ; les imports restent locaux. Cette indication ne tranche pas les droits de publication sur GitHub Pages ou dans un dépôt public, qui demeurent séparés. Une collecte MusicBrainz des enregistrements crédités au groupe est en préparation : ses groupes de titres sont des candidats, à compléter et dédoublonner, et ne garantissent pas la discographie exhaustive.

Collecte MusicBrainz tentée le 2 décembre 2026 : échec HTTP 503 répété malgré quatre tentatives espacées et respect de `Retry-After`. Aucune discographie n'a été importée. Relancer `data:discography` lorsque le service répond ; ensuite, rapprocher les titres et compléter avec les œuvres, reprises et sources prévues avant de parler d'exhaustivité.

Nouvel essai : les pages 0 à 900 ont retourné 1 000 enregistrements sur 1 979 annoncés ; la page `offset=1000` a renvoyé quatre erreurs HTTP 503 malgré les délais. Une requête de diagnostic ultérieure a échoué pendant l'établissement TLS (`ECONNRESET`). Ces observations ne permettent pas d'identifier la cause exacte. La collecte incomplète n'a pas été publiée.
