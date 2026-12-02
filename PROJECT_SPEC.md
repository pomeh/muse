# Muse Concert Companion — Spécifications du projet

## 1. Contexte et objectifs

Créer une application web simple permettant de consulter et réviser les paroles des chansons de Muse, particulièrement celles jouées durant la tournée **The Wow! Signal Tour 2026**.

Deux usages principaux :

- Avant le concert : écouter les chansons, réviser et mémoriser les paroles.
- Pendant le concert : disposer d'un pense-bête permettant de consulter rapidement les paroles, dans l'ordre habituel des concerts, même sans connexion Internet.

L'application doit également permettre de retrouver des chansons de Muse qui ne font pas partie de la tournée actuelle, ainsi que des morceaux d'autres artistes, notamment si Muse joue une reprise inattendue.

Nom de travail : `Muse Concert Companion`. Ce nom n'est pas définitif.

## 2. Principes et contraintes

- Application PWA installable.
- Mobile-first : smartphone comme cible prioritaire.
- Compatible également avec les navigateurs desktop.
- Pas d'application native Android ou iOS.
- Utilisation mono-utilisateur.
- Aucun compte utilisateur.
- Aucune authentification.
- Aucune publicité propre à l'application.
- Aucune fonctionnalité sociale.
- Aucun backend applicatif permanent, sauf nécessité technique démontrée.
- Fonctionnement hors ligne après téléchargement préalable des données.
- Interface simple, rapide et peu encombrée.
- Préconstitution maximale des données pour éviter les appels répétitifs aux API tierces.
- Séparation entre l'application et les scripts de collecte des données.
- Sources, crédits et provenance des données systématiquement conservés.
- Ne pas surdimensionner l'architecture.

## 3. Internationalisation

Langues de l'interface :

- Français : `fr`
- Anglais : `en`
- Espagnol : `es`
- Allemand : `de`
- Italien : `it`

Détection automatique de la langue selon les préférences du navigateur, via `navigator.languages`.

Ordre de priorité :

1. Langue explicitement sélectionnée par l'utilisateur.
2. Première langue compatible parmi les préférences du navigateur.
3. Anglais comme langue de secours.

Permettre de modifier la langue dans les paramètres et de revenir à la détection automatique.

Toutes les traductions doivent être embarquées dans l'application et disponibles hors ligne.

Les paroles restent dans leur langue originale. Pas de traduction des paroles dans le MVP.

Technologie proposée : `react-i18next`.

Note : `Accept-Language` indique les préférences linguistiques du client, tandis que `Content-Language` décrit la langue du contenu retourné. Dans une PWA statique, privilégier `navigator.languages`.

## 4. Thème et ergonomie

- Thème sombre par défaut sur l'ensemble de l'application, y compris le mode révision.
- Thème clair disponible.
- Préférence globale, non spécifique à chaque mode.
- Changement de thème facilement accessible.
- Préférence persistante localement.
- Interface adaptée à une utilisation à une main sur smartphone.
- Maximiser la surface disponible pour les paroles.
- Commandes visuellement discrètes, mais avec des surfaces tactiles suffisamment grandes.
- Éviter les animations et éléments décoratifs inutiles.
- Respecter les zones de sécurité des écrans mobiles.

## 5. Écran d'accueil

L'écran d'accueil propose quatre accès principaux :

1. Mode concert.
2. Mode révision.
3. Recherche de chansons.
4. Gestion des données hors ligne.

Prévoir également :

- Accès aux paramètres.
- Changement de thème.
- Indication synthétique de disponibilité des données hors ligne.
- Indication des mises à jour disponibles.
- Accès à la page « À propos, sources et crédits ».

## 6. Mode concert

### 6.1. Sélection de la setlist

Proposer :

- Les configurations de setlists les plus fréquentes de la tournée.
- Leur fréquence et les concerts de référence.
- La setlist du dernier concert connu.
- La liste complète des morceaux joués durant la tournée.
- Éventuellement une setlist personnalisée.

Les configurations doivent correspondre à des ordres réellement joués. Ne pas inventer un ordre moyen artificiel.

Sélectionner une configuration permet d'accéder au premier morceau.

### 6.2. Affichage d'une chanson

Afficher principalement :

- Titre.
- Artiste.
- Album, si connu.
- Position dans la setlist.
- Paroles.
- Commandes de défilement.
- Accès à la setlist complète.
- Accès à la recherche.
- Accès aux paramètres de lecture.

Les informations secondaires ne doivent pas encombrer l'écran.

### 6.3. Navigation

- Swipe horizontal vers le morceau suivant ou précédent.
- Défilement vertical manuel des paroles.
- Possibilité de sélectionner directement un morceau dans la setlist.
- Possibilité de changer de configuration pendant le concert.
- Possibilité de rechercher une chanson inattendue sans perdre sa position dans la setlist.
- Possibilité de revenir au morceau précédemment consulté.
- Restaurer la session de concert après fermeture ou rechargement de l'application.
- Maintenir l'écran allumé via la Screen Wake Lock API lorsque disponible.
- Réacquérir le Wake Lock lorsque nécessaire, notamment après un retour au premier plan.

Le changement de morceau est toujours manuel. L'application ne doit jamais passer automatiquement au morceau suivant à la fin du défilement.

## 7. Défilement automatique des paroles

L'objectif est de proposer une expérience proche d'un karaoké ou des paroles synchronisées de Deezer.

En concert, il n'y a pas de reconnaissance audio ni de synchronisation avec la musique réellement jouée. L'utilisateur contrôle le défilement et peut le recaler à tout moment.

### 7.1. Sources de synchronisation

Deux modes :

**Paroles horodatées :**

- Privilégier les paroles au format LRC lorsqu'elles sont disponibles.
- Exploiter les timestamps pour déterminer la ligne active.
- Faire défiler automatiquement les paroles.
- Mettre en évidence la ligne active.
- Tenir compte des passages instrumentaux et des silences.

**Paroles simples :**

- Utiliser un défilement approximatif basé sur la durée du morceau et la répartition des paroles.
- Permettre le recalage manuel.
- Indiquer que la synchronisation est estimée.
- Si la durée est inconnue, prévoir un défilement manuel ou une vitesse configurable.

### 7.2. Commandes principales

Barre de commandes compacte et discrète :

- Play / Pause.
- Reculer de 5 secondes.
- Avancer de 5 secondes.
- Accès aux paramètres supplémentaires.
- Barre de progression temporelle compacte, si pertinente.

Les commandes Play/Pause et ±5 secondes doivent rester directement accessibles.

### 7.3. Paramètres supplémentaires

Accessibles depuis un panneau inférieur de type bottom sheet, sans quitter les paroles.

| Paramètre | Valeur par défaut |
|---|---|
| Vitesse | 1× |
| Plage de vitesse | 0,5× à 2× |
| Auto-play au changement de morceau | Désactivé |
| Taille des paroles | 18 px |
| Maintenir l'écran allumé | Activé en concert |
| Privilégier les paroles horodatées | Oui |
| Synchronisation YouTube | Activée en révision |
| Décalage de synchronisation | 0 seconde |

Les préférences sont persistantes.

### 7.4. Recalage en cliquant sur les paroles

L'utilisateur peut appuyer sur n'importe quelle ligne pour indiquer que cette ligne correspond à l'instant présent.

Comportement similaire aux paroles synchronisées de Deezer.

- Avec des paroles LRC : repositionner le moteur temporel au timestamp de la ligne.
- Avec des paroles simples : utiliser le timestamp estimé.
- Recentrer l'affichage sur la ligne sélectionnée.
- Conserver l'état Play/Pause.
- Conserver la vitesse configurée.

En mode concert, cela repositionne uniquement le moteur local de défilement.

En mode révision, si la synchronisation YouTube est activée, repositionner également la vidéo.

### 7.5. Comportement de l'auto-play

L'auto-play signifie démarrer automatiquement le défilement après un changement manuel de morceau. Il ne signifie jamais passer automatiquement au morceau suivant.

| Événement | Auto-play OFF | Auto-play ON |
|---|---|---|
| Ouverture du premier morceau | Pause | Pause |
| Swipe vers le morceau suivant | Pause | Lecture |
| Swipe vers le morceau précédent | Pause | Lecture |
| Fin du défilement | Arrêt | Arrêt |
| Appui sur une ligne | Recalage | Recalage |
| Ouverture depuis la recherche | Pause | Pause |

En mode révision, lorsque YouTube pilote la synchronisation, respecter les restrictions de lecture automatique du navigateur.

## 8. Mode révision

Permettre de consulter et apprendre les chansons.

Fonctionnalités :

- Liste des chansons de la tournée.
- Accès à toute la discographie de Muse.
- Tri alphabétique, par album ou par fréquence de passage en concert.
- Recherche de chansons.
- Affichage des paroles.
- Défilement automatique.
- Lecteur YouTube intégré.
- Synchronisation des paroles avec la vidéo.
- Navigation entre les chansons.

Le lecteur vidéo peut rester visible pendant le défilement des paroles, avec une possibilité de le réduire.

### 8.1. Intégration YouTube

Utiliser la YouTube IFrame Player API.

Documentation :

https://developers.google.com/youtube/iframe_api_reference

Lorsque la synchronisation est activée :

- Le lancement de la vidéo démarre le défilement.
- La pause suspend le défilement.
- Le buffering suspend la progression synchronisée.
- La reprise de lecture resynchronise les paroles.
- Un changement de position dans la vidéo repositionne les paroles.
- Un appui sur une ligne repositionne la vidéo.
- La ligne correspondant à la position de lecture est mise en évidence.

La position réelle de la vidéo doit être la source de vérité lorsque la synchronisation est activée.

Prévoir un décalage temporel configurable par chanson et par vidéo pour corriger les différences entre le clip et l'enregistrement de référence.

Si une vidéo est indisponible, supprimée, bloquée ou non intégrable, les paroles doivent rester accessibles.

Les vidéos YouTube ne sont jamais téléchargées pour une lecture hors ligne.

Le mode révision reste utilisable sans Internet pour les paroles téléchargées, mais sans vidéo.

L'application n'intègre aucune publicité propre. Le lecteur YouTube peut néanmoins afficher ses propres publicités.

## 9. Recherche de chansons

La recherche fonctionne avec et sans connexion.

Ordre de priorité :

1. Chansons de la tournée actuelle.
2. Autres chansons de Muse.
3. Chansons supplémentaires déjà enregistrées localement.
4. Recherche en ligne via une API tierce.

### 9.1. Recherche locale

Rechercher dans le catalogue connu.

Permettre la recherche par :

- Titre.
- Artiste.
- Album.
- Variantes de titre et alias connus.

La recherche doit être insensible à la casse et tolérante aux accents.

Si les paroles sont téléchargées, elles sont immédiatement disponibles hors ligne.

Si le titre est connu mais que les paroles ne sont pas téléchargées, afficher clairement leur indisponibilité hors ligne.

### 9.2. Recherche en ligne

Permettre une recherche explicite sur Internet.

Ne pas limiter cette recherche à Muse : elle doit notamment permettre de retrouver les paroles d'une reprise inattendue.

Utiliser une API tierce telle que LRCLIB.

Si les paroles existent déjà sur le serveur statique de notre application, ne pas interroger inutilement l'API tierce.

Une chanson trouvée en ligne peut être conservée localement si les conditions d'exploitation le permettent.

Toute chanson ouverte depuis la recherche commence en pause, indépendamment du paramètre auto-play.

## 10. Architecture des données : deux circuits

### 10.1. Circuit statique

Les chansons de la discographie de Muse sont connues.

Constituer en amont :

- Catalogue des chansons.
- Métadonnées.
- Albums.
- Durées.
- Références externes.
- Paroles texte et horodatées lorsque leur exploitation est autorisée.
- Références des vidéos YouTube.
- Concerts.
- Setlists types.
- Fréquences de passage.

Les scripts de préparation interrogent les fournisseurs externes.

Les données résultantes sont publiées sous forme de fichiers JSON statiques sur l'hébergement de l'application.

L'utilisateur ne doit pas interroger à nouveau les API externes pour télécharger les données déjà préparées.

Privilégier des fichiers de données indépendants du bundle JavaScript, afin de pouvoir les actualiser sans reconstruire le frontend.

### 10.2. Circuit dynamique

Pour une chanson inconnue, une reprise ou un morceau absent du catalogue :

- Recherche locale en priorité.
- Recherche dans les données statiques disponibles.
- Recherche en ligne via l'API tierce si nécessaire.
- Normalisation du résultat dans le modèle de données commun.
- Affichage des paroles.
- Conservation locale si autorisée.

En l'absence de réseau, afficher clairement que la recherche externe est indisponible.

## 11. Gestion des données hors ligne

### 11.1. Ensembles téléchargeables

Prévoir trois catégories :

**Tournée actuelle :**

- Setlists.
- Métadonnées.
- Paroles disponibles des chansons de la tournée.

**Discographie complète de Muse :**

- Catalogue complet.
- Métadonnées.
- Paroles disponibles de toutes les chansons.

**Chansons supplémentaires :**

- Morceaux téléchargés ou importés individuellement.
- Éventuelles reprises.
- Chansons d'autres artistes.

Les métadonnées légères du catalogue peuvent être embarquées indépendamment des packs de paroles.

### 11.2. Actions utilisateur

- Télécharger un ensemble.
- Actualiser un ensemble.
- Actualiser tous les ensembles.
- Supprimer un ensemble.
- Télécharger une chanson individuellement.
- Supprimer une chanson supplémentaire.
- Reprendre un téléchargement interrompu.
- Consulter les données manquantes.

### 11.3. Informations affichées

Pour chaque ensemble :

- Statut de téléchargement.
- Nombre de chansons disponibles.
- Nombre de paroles disponibles et manquantes.
- Taille réelle des données.
- Version disponible.
- Version installée.
- Date de publication des données.
- Date de téléchargement ou de dernière actualisation locale.
- Date de dernière vérification.
- Disponibilité d'une mise à jour.

Ne pas afficher « disponible hors ligne » si le téléchargement n'est pas complet ou vérifié.

### 11.4. Règles de stockage

- Ne pas stocker plusieurs fois les paroles d'une même chanson.
- Si un morceau appartient à plusieurs packs, mutualiser son stockage.
- La suppression d'un pack ne supprime pas les données encore nécessaires à un autre pack.
- Une mise à jour échouée ne doit pas détruire les anciennes données.
- Les mises à jour doivent être validées avant de remplacer les données existantes.
- Ne jamais interrompre le mode concert pour effectuer une mise à jour.
- Vérifier les mises à jour disponibles au lancement si une connexion est disponible.
- Ne pas imposer automatiquement leur installation.
- Demander un stockage persistant au navigateur lorsque possible.
- Prévoir l'export et la réimportation des données locales autorisées.

Le stockage navigateur peut être supprimé par le système ou l'utilisateur. Ne pas garantir une conservation permanente.

## 12. Sources de données

### 12.1. Discographie

Sources retenues :

- MuseWiki : https://musewiki.org/Muse
- MuseWiki Song Anthology : https://musewiki.org/Song_anthology
- MuseWiki Discography : https://musewiki.org/Discography
- Wikipedia : https://en.wikipedia.org/wiki/List_of_songs_recorded_by_Muse
- MusicBrainz : https://musicbrainz.org/
- Site officiel : https://www.muse.mu/

Stratégie :

- MuseWiki pour définir le périmètre le plus exhaustif possible.
- MusicBrainz pour les identifiants, durées et métadonnées structurées.
- Wikipedia et site officiel pour la vérification croisée.
- Corrections manuelles lorsque les sources divergent.

Inclure :

- Albums studio.
- Singles hors albums.
- Faces B.
- Bonus.
- EP.
- Reprises enregistrées.
- Reprises jouées en concert.
- Morceaux inédits connus.
- Instrumentaux.
- Raretés.

Les remixes, versions acoustiques et versions live sont des variantes d'une chanson, sauf lorsqu'elles nécessitent une distinction particulière.

Ne pas inclure les projets solo des membres, sauf morceaux interprétés par Muse.

Éviter les doublons dus aux rééditions, compilations et différents albums contenant une même chanson.

### 12.2. Paroles

Source technique principale envisagée : LRCLIB.

- Site : https://lrclib.net/
- Documentation : https://lrclib.net/docs

Endpoints à étudier et vérifier :

- `/api/get`
- `/api/search`
- `/api/get/{id}`

Exemple :

`GET https://lrclib.net/api/search?artist_name=Muse&track_name=Hysteria`

Privilégier :

1. Correspondance exacte de l'artiste et du titre.
2. Bonne version de la chanson.
3. Album correspondant.
4. Durée cohérente.
5. Paroles horodatées.
6. Paroles simples si les paroles horodatées sont indisponibles.

Sources complémentaires possibles :

- MuseWiki.
- Genius.
- Musixmatch, selon les conditions de licence.
- Import manuel TXT ou LRC.

Ne pas sélectionner aveuglément le premier résultat d'une recherche.

Normaliser les paroles LRC vers un modèle commun exploitable par l'application.

La couverture réelle de LRCLIB pour Muse, particulièrement pour The Wow! Signal, reste à mesurer.

### 12.3. Droits, sources et crédits

L'utilisateur souhaite une attribution systématique des sources.

Prévoir :

- Source des paroles par chanson.
- URL originale.
- Source des métadonnées.
- Source des setlists.
- Référence de la vidéo.
- Date de récupération et de vérification.
- Informations de licence lorsqu'elles sont disponibles.
- Page générale « À propos, sources et crédits ».
- Mention indiquant que le projet est non officiel.

L'accessibilité publique d'une API ou d'un site ne garantit pas une autorisation de redistribution.

Les droits de stockage et de redistribution des paroles restent à vérifier.

Ne pas considérer les crédits comme une autorisation suffisante.

Séparer le code source des données protégées. Ne pas publier automatiquement les paroles dans un dépôt public ou un endpoint statique tant que les autorisations nécessaires ne sont pas établies.

Prévoir une solution d'import local de données autorisées pour permettre le développement et l'utilisation sans dépendre de la résolution immédiate de ce point.

### 12.4. Vidéos YouTube

Chaîne officielle prioritaire :

https://www.youtube.com/@muse

API :

https://developers.google.com/youtube/v3

Ordre de priorité :

1. Clip officiel studio sur la chaîne Muse.
2. Vidéo officielle de paroles sur la chaîne Muse.
3. Audio studio officiel sur la chaîne Muse.
4. Version studio sur une autre chaîne officielle : label, distributeur, etc.
5. Version live sur la chaîne Muse.
6. Version live sur une autre chaîne officielle.
7. Version studio communautaire.
8. Version live communautaire.

Méthode :

- Récupérer l'inventaire des vidéos de la chaîne officielle.
- Associer localement les vidéos aux chansons.
- Effectuer des recherches complémentaires uniquement pour les morceaux manquants.
- Vérifier la correspondance des titres et des durées.
- Vérifier que les vidéos sont intégrables.
- Conserver une vidéo principale et éventuellement une alternative.
- Permettre une correction manuelle persistante.
- Conserver un décalage temporel de synchronisation si nécessaire.

Ne pas effectuer de recherche YouTube à chaque consultation d'une chanson.

Vérifier les conditions de conservation et de rafraîchissement des données obtenues via l'API YouTube.

Fréquence de vérification proposée : tous les 15 jours.

Documentation complémentaire :

https://developers.google.com/youtube/terms/api-services-terms-of-service

### 12.5. Setlists

Source envisagée : setlist.fm.

- Site : https://www.setlist.fm/
- Conditions : https://www.setlist.fm/help/terms

Une partie de l'analyse de la tournée a déjà été réalisée. Voir la section suivante.

Les conditions de conservation durable des données setlist.fm doivent être vérifiées. Prévoir un mécanisme d'import de relevés indépendants ou autorisés si nécessaire.

## 13. Données déjà recensées — The Wow! Signal Tour 2026

État de référence du travail précédent au 2 décembre 2026.

Playlist Deezer constituée :

https://www.deezer.com/fr/playlist/16019149143

### 13.1. Liste des 29 morceaux recensés

Cette liste est une base de travail, pas une setlist ordonnée.

| Album | Chanson |
|---|---|
| The Wow! Signal | Be With You |
| The Wow! Signal | Cryogen |
| The Wow! Signal | Hexagons |
| The Wow! Signal | Hush |
| The Wow! Signal | Nightshift Superstar |
| The Wow! Signal | The Dark Forest |
| The Wow! Signal | The Sickness in You & I |
| The Wow! Signal | Unravelling |
| Black Holes and Revelations | Knights of Cydonia |
| Black Holes and Revelations | Map of the Problematique |
| Black Holes and Revelations | Starlight |
| Black Holes and Revelations | Supermassive Black Hole |
| Black Holes and Revelations | Take a Bow |
| Absolution | Hysteria |
| Absolution | Stockholm Syndrome |
| Absolution | Time Is Running Out |
| Origin of Symmetry | New Born |
| Origin of Symmetry | Plug In Baby |
| The Resistance | Resistance |
| The Resistance | Undisclosed Desires |
| The Resistance | United States of Eurasia (+Collateral Damage) |
| The Resistance | Uprising |
| The 2nd Law | Madness |
| Drones | Psycho |
| Simulation Theory | Algorithm |
| Simulation Theory | Thought Contagion |
| Will of the People | Kill or Be Killed |
| Will of the People | Won't Stand Down |
| Showbiz | Unintended |

### 13.2. Configurations identifiées

Deux configurations ont été identifiées lors de l'analyse précédente.

| Configuration | Variante 1 | Variante 2 | Concerts de référence |
|---|---|---|---|
| A | Hush | Time Is Running Out | Paris 27/11/2026, Amsterdam 30/11/2026 |
| B | Unravelling | Map of the Problematique | Amsterdam 29/11/2026 |

Le reste du tronc commun avait été rapporté comme identique.

Extraits facultatifs identifiés :

- Citizen Erased.
- Shimmering Scars.

Ces extraits ne font pas partie des 29 titres principaux.

### 13.3. Limites des données actuelles

Les données ci-dessus proviennent d'un travail précédent et doivent être considérées comme une base initiale à consolider.

Ne pas supposer que :

- Les 29 titres constituent une liste définitivement exhaustive.
- Les configurations A et B sont les seules configurations possibles.
- La configuration A est nécessairement la plus fréquente sur toute la tournée.
- L'ordre du tableau des chansons correspond à l'ordre des concerts.
- Les ordres exacts des configurations sont déjà disponibles.

Il reste à récupérer ou reconstituer les setlists intégrales ordonnées, puis à calculer leurs fréquences réelles.

### 13.4. Analyse des setlists

Le traitement doit :

1. Recenser les concerts de la tournée.
2. Conserver l'ordre exact des morceaux.
3. Identifier les rappels.
4. Distinguer morceaux complets, extraits, introductions et instrumentaux.
5. Regrouper les setlists identiques.
6. Calculer le nombre d'occurrences de chaque configuration.
7. Identifier les variantes proches.
8. Calculer la fréquence de passage de chaque chanson.
9. Identifier les nouveaux morceaux joués.
10. Générer les setlists types.

Les extraits et introductions doivent rester identifiables, sans être comptabilisés automatiquement comme des chansons intégralement jouées.

## 14. Architecture technique proposée

Architecture statique, sans backend permanent.

| Besoin | Technologie |
|---|---|
| Frontend | React |
| Langage | TypeScript |
| Build | Vite |
| CSS | Tailwind CSS |
| PWA | vite-plugin-pwa |
| Stockage structuré | IndexedDB |
| Abstraction IndexedDB | Dexie.js |
| Préférences simples | LocalStorage |
| Internationalisation | react-i18next |
| Lecteur vidéo | YouTube IFrame Player API |
| Maintien de l'écran | Screen Wake Lock API |
| Moteur de défilement | requestAnimationFrame et horloge monotone |
| Scripts de collecte | Node.js + TypeScript |
| Validation des données | Schémas TypeScript et validation runtime |
| Exécution des scripts | Docker |
| Hébergement | Nginx ou hébergement statique HTTPS |

Les choix de bibliothèques restent adaptables si une solution plus simple et maintenable est identifiée.

Ne pas introduire PostgreSQL, MongoDB, Redis, microservices ou API REST interne sans justification.

### 14.1. Service Worker

Responsabilités :

- Mettre en cache l'application : HTML, JavaScript, CSS, icônes et traductions.
- Permettre le lancement de la PWA hors ligne.
- Gérer les mises à jour du frontend.
- Éviter les conflits entre versions du frontend et des données.

Les packs de paroles sont gérés explicitement via IndexedDB, plutôt que par une accumulation incontrôlée dans le cache HTTP.

La suppression des données téléchargées doit également supprimer les éventuelles copies correspondantes dans les caches contrôlés par l'application.

### 14.2. Moteur temporel

Le moteur de défilement doit être indépendant de l'interface et testable.

Prévoir :

- Lecture.
- Pause.
- Repositionnement temporel.
- Avance et recul de 5 secondes.
- Changement de vitesse.
- Calcul de la ligne active.
- Recalage par sélection d'une ligne.
- Fin du morceau.
- Changement de morceau.
- Synchronisation avec une source temporelle externe, notamment YouTube.

Éviter de calculer la progression en additionnant simplement des intervalles fixes, afin de limiter les dérives temporelles.

Utiliser une horloge monotone pour le défilement autonome.

Lorsque YouTube pilote la lecture, utiliser sa position réelle comme source de vérité.

## 15. Organisation du dépôt

Structure indicative :

```text
muse-concert-companion/
├── src/
│   ├── components/
│   │   ├── LyricsViewer/
│   │   ├── PlaybackControls/
│   │   ├── PlaybackSettings/
│   │   ├── SongList/
│   │   ├── SetlistSelector/
│   │   └── YouTubePlayer/
│   ├── pages/
│   │   ├── Home/
│   │   ├── Concert/
│   │   ├── Rehearsal/
│   │   ├── Search/
│   │   ├── Downloads/
│   │   ├── Settings/
│   │   └── About/
│   ├── services/
│   │   ├── catalog/
│   │   ├── lyrics/
│   │   ├── setlists/
│   │   ├── downloads/
│   │   ├── playback/
│   │   ├── youtube/
│   │   └── search/
│   ├── storage/
│   ├── hooks/
│   ├── types/
│   └── i18n/
│       ├── index.ts
│       └── locales/
│           ├── fr.json
│           ├── en.json
│           ├── es.json
│           ├── de.json
│           └── it.json
├── scripts/
│   ├── fetch-discography.ts
│   ├── fetch-lyrics.ts
│   ├── fetch-videos.ts
│   ├── fetch-setlists.ts
│   ├── build-catalog.ts
│   ├── build-packs.ts
│   ├── validate-data.ts
│   ├── generate-report.ts
│   └── lib/
│       ├── musicbrainz.ts
│       ├── lrclib.ts
│       ├── youtube.ts
│       ├── setlistfm.ts
│       ├── matching.ts
│       └── http.ts
├── data/
│   ├── raw/
│   ├── normalized/
│   └── overrides/
│       ├── songs.json
│       ├── lyrics.json
│       ├── videos.json
│       └── setlists.json
├── public/
│   └── data/
│       ├── manifest.json
│       ├── catalog.json
│       ├── concerts.json
│       ├── setlists.json
│       ├── videos.json
│       ├── lyrics/
│       └── packs/
│           ├── tour.json
│           └── discography.json
├── reports/
├── tests/
├── docs/
├── PROJECT_SPEC.md
├── AGENTS.md
├── README.md
├── Dockerfile
├── package.json
└── vite.config.ts
```

Cette structure est indicative. Éviter de créer prématurément des répertoires ou abstractions inutilisés.

Les données protégées et les réponses brutes des fournisseurs ne doivent pas être automatiquement versionnées dans Git.

## 16. Modèles de données

Les modèles suivants constituent une base à consolider avant l'implémentation.

### 16.1. Chanson

```typescript
interface Song {
  id: string;
  artist: string;
  title: string;
  aliases?: string[];
  album?: string;
  year?: number;
  durationSeconds?: number;
  instrumental: boolean;
  musicBrainzId?: string;
  sources: SourceReference[];
}
```

Utiliser des identifiants internes uniques et stables.

Ne pas utiliser uniquement le titre comme identifiant.

Prévoir une distinction entre chanson et version d'enregistrement lorsque nécessaire.

### 16.2. Provenance

```typescript
interface SourceReference {
  provider: string;
  externalId?: string;
  url: string;
  fetchedAt: string;
  lastCheckedAt?: string;
  expiresAt?: string;
  license?: string;
}
```

Les informations de licence inconnues ne doivent pas être inventées.

### 16.3. Paroles

```typescript
interface LyricsLine {
  text: string;
  startMs: number | null;
}

interface Lyrics {
  songId: string;
  recordingId?: string;
  source: SourceReference;
  durationMs?: number;
  syncType: "line" | "estimated" | "none";
  lines: LyricsLine[];
}
```

Les paroles sont stockées séparément des métadonnées du catalogue.

Une ligne répétée plusieurs fois doit conserver chacune de ses occurrences et ses timestamps propres.

### 16.4. Vidéo

```typescript
interface SongVideo {
  songId: string;
  youtubeId: string;
  channelId?: string;
  official: boolean;
  type: "studio" | "live" | "unknown";
  format: "clip" | "lyrics" | "audio" | "other";
  preferred: boolean;
  durationSeconds?: number;
  lyricsOffsetMs?: number;
  source: SourceReference;
}
```

### 16.5. Concert et setlist

```typescript
interface SetlistEntry {
  songId: string;
  type: "full" | "snippet" | "intro" | "instrumental";
  encore: boolean;
}

interface Concert {
  id: string;
  tourId: string;
  date: string;
  city: string;
  venue: string;
  entries: SetlistEntry[];
  source: SourceReference;
}

interface SetlistTemplate {
  id: string;
  name: string;
  tourId: string;
  entries: SetlistEntry[];
  concertIds: string[];
}
```

Les fréquences sont dérivées des concerts recensés.

Ne pas maintenir manuellement plusieurs compteurs susceptibles de diverger.

### 16.6. Packs de données

```typescript
interface DataPack {
  id: string;
  name: string;
  version: string;
  publishedAt: string;
  songIds: string[];
  sizeBytes: number;
  url: string;
  checksum: string;
}

interface DownloadedPack {
  packId: string;
  version: string;
  downloadedAt: string;
  lastCheckedAt?: string;
}
```

Prévoir une version du schéma de données et les éventuelles migrations.

### 16.7. Préférences

```typescript
type Language = "fr" | "en" | "es" | "de" | "it";
type Theme = "light" | "dark";

interface Preferences {
  language: Language | "auto";
  theme: Theme;

  lyrics: {
    fontSize: number;
    scrollSpeed: number;
    autoPlayOnSongChange: boolean;
    preferSyncedLyrics: boolean;
  };

  concert: {
    keepScreenAwake: boolean;
  };

  rehearsal: {
    syncWithYouTube: boolean;
  };
}

const DEFAULT_PREFERENCES: Preferences = {
  language: "auto",
  theme: "dark",

  lyrics: {
    fontSize: 18,
    scrollSpeed: 1,
    autoPlayOnSongChange: false,
    preferSyncedLyrics: true,
  },

  concert: {
    keepScreenAwake: true,
  },

  rehearsal: {
    syncWithYouTube: true,
  },
};
```

Les décalages de synchronisation propres à une chanson ou une vidéo sont conservés séparément.

## 17. Scripts de collecte et de génération

Les scripts doivent être indépendants de la PWA.

### 17.1. Responsabilités

| Script | Responsabilité |
|---|---|
| `fetch-discography.ts` | Constituer et actualiser la discographie |
| `fetch-lyrics.ts` | Rechercher et associer les paroles autorisées |
| `fetch-videos.ts` | Identifier les meilleures vidéos YouTube |
| `fetch-setlists.ts` | Récupérer ou importer les concerts |
| `build-catalog.ts` | Fusionner et normaliser les données |
| `build-packs.ts` | Générer les ensembles téléchargeables |
| `validate-data.ts` | Vérifier la cohérence des données |
| `generate-report.ts` | Produire les rapports de couverture et de qualité |

### 17.2. Commandes

```bash
npm run data:discography
npm run data:lyrics
npm run data:videos
npm run data:setlists

npm run data:update
npm run data:build
npm run data:validate
npm run data:report
```

Options proposées selon le script :

```bash
npm run data:lyrics -- --scope=tour
npm run data:lyrics -- --scope=all
npm run data:lyrics -- --song=hysteria
npm run data:lyrics -- --missing-only
npm run data:lyrics -- --force
npm run data:update -- --dry-run
```

### 17.3. Collecte incrémentale

Par défaut :

- Ne pas télécharger à nouveau les données déjà présentes, valides et dont la conservation est autorisée.
- Rechercher en priorité les données manquantes.
- Respecter les limites des API.
- Respecter les conditions de conservation des fournisseurs.
- Gérer les timeouts et erreurs réseau.
- Respecter `Retry-After` lorsque fourni.
- Prévoir des tentatives supplémentaires bornées avec backoff.
- Permettre la reprise d'une collecte interrompue.
- Produire des logs structurés et exploitables.
- Ne pas écraser les données valides à cause d'une erreur temporaire.
- Rendre les scripts idempotents autant que possible.
- Générer des résultats déterministes à partir des mêmes données d'entrée.

Vérifier les règles actuelles de chaque API avant l'implémentation.

Les éventuelles clés API sont injectées uniquement dans l'environnement des scripts de collecte. Ne jamais exposer de clé privée dans le frontend ou dans Git.

### 17.4. Corrections manuelles

Prévoir des fichiers `data/overrides/` permettant de corriger :

- Une association entre chansons.
- Une durée.
- Une version d'enregistrement.
- Une référence de paroles.
- Une vidéo sélectionnée.
- Un décalage temporel.
- Une setlist.

Exemple :

```json
{
  "hysteria": {
    "youtubeId": "ID_A_VALIDER",
    "lyricsOffsetMs": 0,
    "locked": true
  }
}
```

Ne jamais remplacer silencieusement une association validée manuellement.

Ne pas modifier directement les fichiers générés.

### 17.5. Fréquences d'actualisation proposées

| Données | Fréquence |
|---|---|
| Discographie | Mensuelle |
| Setlists | Quotidienne pendant la tournée |
| Paroles manquantes | Hebdomadaire |
| Paroles existantes | Sur demande ou selon expiration |
| Références YouTube | Tous les 15 jours |
| Catalogue final | Après modification |
| Rapport de validation | Après génération |

Ces fréquences sont configurables et doivent respecter les règles des fournisseurs.

## 18. Fichiers statiques générés

| Fichier | Contenu |
|---|---|
| `manifest.json` | Versions, dates, tailles, checksums et version du schéma |
| `catalog.json` | Catalogue complet des chansons |
| `concerts.json` | Concerts de référence |
| `setlists.json` | Configurations types |
| `videos.json` | Références vidéo |
| `lyrics/{songId}.json` | Paroles individuelles autorisées |
| `packs/tour.json` | Ensemble des données de la tournée |
| `packs/discography.json` | Ensemble des données de la discographie |

Le manifest de données est distinct du manifest Web App de la PWA.

Les packs peuvent être compressés ou découpés si nécessaire, mais privilégier initialement une solution simple.

Les fichiers statiques doivent pouvoir être actualisés indépendamment du frontend.

## 19. Rapports de qualité

Les scripts doivent générer des rapports lisibles, idéalement en JSON et Markdown.

Informations attendues :

- Nombre total de chansons uniques.
- Nombre de chansons de la tournée.
- Nombre de chansons par album.
- Nombre de concerts recensés.
- Nombre de configurations de setlists.
- Fréquence de chaque configuration.
- Fréquence de passage de chaque chanson.
- Nombre de paroles horodatées.
- Nombre de paroles simples.
- Nombre de paroles manquantes.
- Nombre d'instrumentaux.
- Nombre de vidéos officielles.
- Nombre de vidéos communautaires.
- Nombre de vidéos manquantes.
- Associations ambiguës.
- Données expirées.
- Sources manquantes.
- Incohérences entre fournisseurs.
- Corrections manuelles nécessaires.

Calculer la couverture des paroles séparément pour la tournée et la discographie complète.

Ne pas inventer de chiffres pour les données non encore collectées.

## 20. Validation automatique

Vérifier avant publication :

- Identifiants uniques et stables.
- Intégrité des références entre fichiers.
- Présence de toutes les chansons référencées dans les setlists.
- Ordre correct des entrées de setlist.
- Distinction entre extraits et morceaux complets.
- Validité des timestamps LRC.
- Cohérence des durées.
- Absence de doublons injustifiés.
- Validité des références vidéo.
- Présence des sources et crédits.
- Validité des versions et checksums.
- Respect des dates d'expiration.
- Cohérence des packs téléchargeables.
- Compatibilité des schémas avec le frontend.

Une donnée manquante non essentielle génère un avertissement.

Une incohérence structurelle empêche la publication.

Ne pas remplacer une version valide des données par une version invalide.

## 21. CI/CD et déploiement

Prévoir deux workflows indépendants.

### Build application

- Installation des dépendances.
- Lint.
- Vérification TypeScript.
- Tests.
- Build Vite.
- Déploiement statique.

### Update data

- Collecte incrémentale.
- Normalisation.
- Application des corrections manuelles.
- Validation.
- Génération des rapports.
- Génération des packs.
- Publication des données autorisées.

L'actualisation des setlists ou du catalogue ne doit pas nécessiter de reconstruire le frontend.

Prévoir un Dockerfile multi-stage pour compiler et servir la PWA via Nginx si ce mode de déploiement est retenu.

Prévoir également une manière d'exécuter les scripts de collecte dans Docker, sans imposer l'installation locale de Node.js.

L'hébergement doit être accessible en HTTPS pour bénéficier des fonctionnalités PWA et des API navigateur nécessitant un contexte sécurisé.

## 22. Tests et critères d'acceptation

### 22.1. Tests unitaires

Tester particulièrement :

- Normalisation des titres.
- Dédoublonnage des chansons.
- Rapprochement des résultats des API.
- Parsing LRC.
- Calcul de la ligne active.
- Défilement temporel.
- Lecture et pause.
- Repositionnement ±5 secondes.
- Recalage par sélection d'une ligne.
- Changement de vitesse.
- Comportement de l'auto-play.
- Calcul des fréquences des setlists.
- Mutualisation des données entre packs.
- Suppression des packs.
- Détection de mises à jour.
- Validation des données.

Les tests ne doivent pas dépendre de véritables appels réseau. Utiliser des fixtures et mocks, avec des paroles fictives ou libres de droits.

### 22.2. Scénarios fonctionnels

| Scénario | Résultat attendu |
|---|---|
| Télécharger la tournée puis activer le mode avion | Les données téléchargées restent accessibles |
| Fermer puis relancer la PWA hors ligne | L'application démarre normalement |
| Consulter une chanson hors ligne | Les paroles téléchargées s'affichent |
| Rechercher un morceau inattendu de Muse | Recherche locale dans le catalogue |
| Rechercher une reprise inconnue en ligne | Interrogation de l'API externe |
| Rechercher une reprise inconnue hors ligne | Message explicite d'indisponibilité |
| Consulter un autre morceau pendant un concert | Possibilité de revenir à la setlist |
| Swiper avec auto-play désactivé | Nouveau morceau en pause |
| Swiper avec auto-play activé | Défilement démarré |
| Ouvrir un morceau depuis la recherche | Toujours en pause |
| Atteindre la fin du défilement | Aucun changement automatique de morceau |
| Appuyer sur une ligne | Recalage immédiat |
| Modifier la vitesse | Défilement adapté sans saut injustifié |
| Mettre YouTube en pause | Défilement synchronisé suspendu |
| Repositionner la vidéo | Paroles resynchronisées |
| Vidéo YouTube indisponible | Paroles toujours accessibles |
| Interrompre un téléchargement | Reprise possible |
| Échec d'une mise à jour | Anciennes données conservées |
| Supprimer la discographie téléchargée | Données encore nécessaires à la tournée conservées |
| Changer de thème | Préférence globale persistante |
| Changer de langue | Interface traduite, y compris hors ligne |
| Navigateur dans une langue non supportée | Anglais |
| Fermer puis rouvrir pendant un concert | Session restaurée |

Tester sur smartphone Android et iOS, avec de vrais scénarios hors ligne et après fermeture complète de la PWA.

## 23. Périmètre hors MVP

Ne pas implémenter initialement :

- Comptes utilisateurs.
- Authentification.
- Synchronisation cloud.
- Applications natives.
- Réseau social.
- Reconnaissance audio.
- Synchronisation automatique avec le son du concert.
- Intelligence artificielle.
- Traduction des paroles.
- Quiz.
- Textes à trous.
- Système avancé de suivi de mémorisation.
- Gestion complète de plusieurs artistes et tournées.
- Téléchargement de vidéos YouTube.
- Backend complexe.

Conserver une architecture permettant des évolutions ultérieures, sans développer prématurément ces fonctionnalités.

## 24. Plan de réalisation

### Phase 1 — Vérification des sources

- Vérifier les sources de discographie.
- Vérifier la documentation et les limites de LRCLIB.
- Vérifier les droits de stockage et redistribution.
- Vérifier les conditions d'utilisation de setlist.fm.
- Vérifier les règles YouTube.
- Identifier les éventuelles clés API nécessaires.
- Documenter les limites et alternatives.

Livrable : `docs/data-sources.md`.

### Phase 2 — Initialisation des données

- Créer le catalogue initial des 29 morceaux recensés.
- Conserver la playlist Deezer de référence.
- Conserver les informations connues sur les configurations A et B.
- Identifier explicitement les données non confirmées.
- Définir les schémas de données.
- Créer des fixtures de test.

Ne pas inventer les ordres complets des setlists.

### Phase 3 — Scripts de collecte

- Implémenter les scripts de discographie.
- Implémenter la recherche et le rapprochement des paroles.
- Implémenter la collecte des références vidéo.
- Implémenter la collecte ou l'import des concerts.
- Implémenter les corrections manuelles.
- Implémenter les rapports de couverture.

Commencer par les 29 morceaux de la tournée, puis étendre à la discographie complète.

### Phase 4 — Génération des données

- Normaliser les résultats.
- Dédupliquer les chansons.
- Consolider les setlists exactes.
- Calculer les fréquences.
- Générer les fichiers statiques.
- Générer les packs.
- Générer le manifest.
- Valider les résultats.

### Phase 5 — Initialisation de la PWA

- React, TypeScript, Vite.
- Tailwind CSS.
- Navigation.
- Thème global.
- Internationalisation.
- IndexedDB.
- Service Worker.
- Manifest PWA.

### Phase 6 — Mode concert

- Sélection des setlists.
- Affichage des paroles.
- Navigation par swipe.
- Défilement automatique.
- Commandes compactes.
- Recalage par ligne.
- Auto-play.
- Maintien de l'écran allumé.
- Restauration de session.

### Phase 7 — Mode révision

- Catalogue et navigation.
- Intégration YouTube.
- Synchronisation temporelle.
- Gestion des décalages.
- Gestion des vidéos indisponibles.

### Phase 8 — Recherche et téléchargements

- Recherche locale.
- Recherche en ligne.
- Téléchargement des packs.
- Actualisation.
- Suppression.
- Mutualisation des données.
- Vérification de disponibilité hors ligne.

### Phase 9 — Validation et déploiement

- Tests unitaires.
- Tests fonctionnels.
- Tests PWA.
- Tests sur smartphone.
- Tests en mode avion.
- Docker.
- CI/CD.
- Documentation utilisateur.

## 25. Points restant à vérifier

Les décisions fonctionnelles principales sont validées.

Les inconnues concernent principalement les données :

- Nombre total réel de chansons uniques de Muse.
- Exhaustivité du catalogue MuseWiki.
- Couverture réelle de LRCLIB pour les 29 chansons.
- Couverture réelle des paroles horodatées.
- Correspondance des paroles avec les bonnes versions studio.
- Disponibilité des vidéos officielles.
- Compatibilité des vidéos avec l'intégration YouTube.
- Ordres exacts des setlists A et B.
- Existence d'autres configurations significatives.
- Fréquences réelles des configurations.
- Exhaustivité de la liste des morceaux de la tournée.
- Conditions de conservation et redistribution des paroles.
- Conditions de conservation des données setlist.fm.
- Conditions de conservation et actualisation des références YouTube.

Ces points ne doivent pas être considérés comme déjà résolus.

## 26. Instructions pour Codex

Reprendre ce document comme spécification de référence.

Avant de développer :

1. Inspecter le dépôt existant, s'il existe.
2. Identifier ce qui est déjà implémenté.
3. Ne pas supprimer ou remplacer inutilement du code existant.
4. Vérifier la documentation actuelle des API et bibliothèques.
5. Identifier les éventuels blocages techniques ou juridiques.
6. Proposer un plan d'implémentation concret et progressif.
7. Identifier les décisions réellement manquantes, sans redemander celles déjà validées.
8. Commencer par les données et les scripts de collecte.
9. Ne pas inventer de paroles, d'identifiants externes, de vidéos ou de setlists.
10. Utiliser des données fictives clairement identifiées uniquement pour les tests.
11. Documenter les commandes permettant de reproduire chaque étape.
12. Maintenir les spécifications et la documentation à jour.

Privilégier un code simple, clair, maintenable, typé et testable.

Éviter les abstractions prématurées et les dépendances inutiles.

Le projet doit pouvoir être développé progressivement, sans attendre que toutes les données externes soient disponibles.

Premier objectif concret : obtenir un catalogue initial validé des 29 morceaux de la tournée, les scripts de préparation des données et un rapport de couverture réel, avant de développer l'intégralité de l'interface.

## 27. Contraintes impératives de développement et de déploiement

### 27.1. Environnement de développement 100 % Docker

Docker est déjà disponible sur le poste de travail.

Ne pas nécessiter l'installation directe sur la machine hôte de :

- Node.js.
- npm, pnpm ou Yarn.
- Python et pip.
- TypeScript.
- Outils de compilation.
- Outils de lint et de formatage.
- Frameworks et outils de test.
- Dépendances nécessaires aux scripts de collecte.

Tous les outils nécessaires au projet doivent être exécutés dans des conteneurs Docker.

Cette contrainte s'applique à l'ensemble du cycle de développement :

- Installation et mise à jour des dépendances.
- Développement frontend avec hot reload.
- Exécution des scripts de collecte.
- Normalisation et génération des données.
- Lint et formatage.
- Vérification TypeScript.
- Tests unitaires et fonctionnels.
- Compilation de production.
- Prévisualisation du build de production.

Les seules dépendances attendues sur le poste sont Docker, Docker Compose et les outils habituels de gestion du code source, notamment Git.

Ne pas demander à l'utilisateur d'exécuter directement des commandes `npm`, `npx`, `node`, `python` ou `pip` sur la machine hôte.

### 27.2. Configuration Docker

Prévoir :

- Un `Dockerfile` avec plusieurs stages si nécessaire.
- Un fichier `compose.yaml`.
- Un fichier `.dockerignore`.
- Un fichier `.gitignore`.
- Un fichier `.env.example` pour les éventuelles clés API et configurations.
- Des versions explicites des images de base.
- Un volume dédié aux dépendances `node_modules`.
- Un montage du code source pour permettre le développement avec hot reload.
- La persistance des données collectées et générées en dehors des conteneurs.
- Une gestion correcte des permissions des fichiers générés sur la machine hôte.
- Aucun secret intégré aux images Docker.

Privilégier une seule image d'outillage commune au frontend et aux scripts de collecte lorsque cela suffit.

Ne pas multiplier les conteneurs sans nécessité.

### 27.3. Commandes de développement

Toutes les commandes documentées dans le README doivent être exécutables depuis Docker.

Exemples de commandes cibles :

```bash
# Construire l'environnement
docker compose build

# Installer les dépendances
docker compose run --rm tools npm ci

# Démarrer le serveur de développement
docker compose up dev

# Collecter les données
docker compose run --rm tools npm run data:update

# Collecter uniquement les paroles de la tournée
docker compose run --rm tools npm run data:lyrics -- --scope=tour

# Générer les données statiques
docker compose run --rm tools npm run data:build

# Valider les données
docker compose run --rm tools npm run data:validate

# Générer les rapports
docker compose run --rm tools npm run data:report

# Exécuter les tests
docker compose run --rm tools npm test

# Vérifier le code
docker compose run --rm tools npm run lint
docker compose run --rm tools npm run typecheck

# Compiler l'application
docker compose run --rm tools npm run build

# Prévisualiser le build
docker compose up preview
```

Les noms des services et commandes sont indicatifs. Les adapter à l'implémentation réelle et maintenir le README à jour.

### 27.4. Déploiement final sur GitHub Pages

GitHub Pages est la solution d'hébergement retenue.

L'application finale doit être entièrement statique :

- HTML.
- JavaScript.
- CSS.
- Images et icônes.
- Traductions.
- Service Worker.
- Manifest PWA.
- Fichiers JSON.
- Packs de données téléchargeables autorisés.

Aucun conteneur Docker ne sera exécuté sur GitHub Pages.

Docker est utilisé pour construire, tester et préparer l'application. Seuls les fichiers statiques résultants sont publiés.

Ne pas introduire de backend Node.js, Python, PHP ou autre nécessitant un serveur permanent.

La recherche dynamique de paroles doit fonctionner directement depuis le navigateur, via une API compatible avec les appels frontend.

Si une fonctionnalité nécessite un backend ou une clé API secrète côté serveur, identifier explicitement cette incompatibilité avant son implémentation.

### 27.5. Compatibilité avec GitHub Pages

L'application doit fonctionner depuis une URL contenant un sous-chemin, par exemple :

`https://<username>.github.io/<repository>/`

Prendre en compte :

- La configuration `base` de Vite.
- Les chemins des fichiers statiques.
- Les chemins des packs de données.
- Le scope du Service Worker.
- Le `start_url` et le `scope` du manifest PWA.
- Les icônes.
- La navigation interne.
- Le fonctionnement hors ligne depuis le sous-chemin.
- Les mises à jour de la PWA.

Ne pas coder en dur des chemins absolus depuis la racine du domaine.

Privilégier une navigation compatible avec un hébergement statique, par exemple `HashRouter`, afin d'éviter les erreurs 404 lors du rechargement d'une page interne.

Ne pas supposer que GitHub Pages permet de configurer des redirections serveur personnalisées.

### 27.6. GitHub Actions

Prévoir des workflows GitHub Actions pour automatiser la validation, la compilation et le déploiement.

Les opérations de build, de test et de collecte doivent réutiliser autant que possible le même environnement Docker que celui utilisé localement.

Workflows proposés :

**CI :**

- Construction de l'image Docker.
- Installation des dépendances.
- Lint.
- Vérification TypeScript.
- Tests.
- Validation des données.
- Vérification du build de production.

**Actualisation des données :**

- Exécution manuelle ou planifiée.
- Collecte incrémentale.
- Normalisation.
- Application des corrections manuelles.
- Validation.
- Génération des rapports.
- Génération des fichiers statiques et packs autorisés.
- Conservation de la dernière version valide en cas d'échec.

**Déploiement :**

- Compilation de l'application dans Docker.
- Récupération du répertoire `dist/`.
- Assemblage avec les dernières données statiques validées.
- Publication de l'artefact GitHub Pages.
- Déploiement via les actions officielles GitHub Pages.

Utiliser les GitHub Actions officielles adaptées, notamment `configure-pages`, `upload-pages-artifact` et `deploy-pages`.

Les secrets nécessaires aux scripts de collecte doivent être stockés dans GitHub Actions Secrets et ne jamais être inclus dans les fichiers statiques publiés.

L'actualisation des données doit pouvoir être réalisée sans recompiler le frontend. Elle nécessite néanmoins la publication d'un nouvel artefact GitHub Pages contenant l'application et les données actualisées.

### 27.7. Critères d'acceptation supplémentaires

- Un nouveau développeur disposant de Docker, Docker Compose et Git peut démarrer le projet sans installer Node.js ni Python.
- Toutes les commandes du README fonctionnent via Docker.
- Le développement avec hot reload fonctionne.
- Les fichiers générés persistent après suppression des conteneurs.
- Les tests sont exécutables localement via Docker.
- Le build de production est reproductible.
- Le répertoire `dist/` contient une application statique autonome.
- Le déploiement GitHub Pages fonctionne.
- La navigation fonctionne après rechargement.
- L'installation de la PWA fonctionne depuis GitHub Pages.
- Les données téléchargées restent accessibles hors ligne.
- Aucun secret n'est exposé dans les fichiers publiés.
- Aucune infrastructure serveur permanente supplémentaire n'est nécessaire.
