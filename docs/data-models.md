# Modèles de données — version de travail 1

Les identifiants internes sont persistants et distincts des identifiants externes. Le catalogue initial est un relevé de `PROJECT_SPEC.md`, pas une vérification indépendante. Son champ `source` est une référence interne ; il ne prétend pas identifier la source primaire. L'artiste Muse est implicite dans ce fichier initial ; le modèle cible ci-dessous le rend explicite. `instrumental` est inconnu, pas `false` par défaut. Un enregistrement est distinct d'une œuvre ; plusieurs versions peuvent partager une chanson.

```ts
type Source = { provider: string; url: string; externalId?: string; fetchedAt?: string; checkedAt?: string; expiresAt?: string; license?: string };
type Song = { id: string; artist: string; title: string; aliases: string[]; album?: string; instrumental: boolean | null; sources: Source[] };
type Recording = { id: string; songId: string; album?: string; durationSeconds?: number; musicBrainzId?: string; sources: Source[] };
type Lyrics = { songId: string; recordingId?: string; source: Source; permission: 'authorized' | 'unknown' | 'prohibited'; syncType: 'line' | 'estimated' | 'none'; lines: { text: string; startMs: number | null }[] };
type Video = { songId: string; youtubeId: string; channelId?: string; official: boolean | null; type: 'studio' | 'live' | 'unknown'; format: 'clip' | 'lyrics' | 'audio' | 'other'; embeddable: boolean | null; checkedAt: string; expiresAt: string; source: Source };
type Entry = { songId: string; type: 'full' | 'snippet' | 'intro' | 'instrumental'; encore: boolean };
type Concert = { id: string; tourId: string; date: string; city: string; venue?: string; entries: Entry[]; source: Source };
type Setlist = { id: string; tourId: string; entries: Entry[]; concertIds: string[] };
type Pack = { id: string; version: string; schemaVersion: number; publishedAt: string; songIds: string[]; url: string; sizeBytes: number; checksum: string };
```

Les définitions ci-dessus décrivent la cible et ne sont pas encore des schémas runtime exhaustifs. La validation actuelle ne couvre que le catalogue initial. Les paroles autorisées sont séparées des métadonnées et les occurrences LRC répétées restent distinctes. Les setlists ordonnées et fréquences ne sont produites qu'à partir de concerts complets, sourcés et vérifiés. Les packs auront un manifeste distinct du manifeste PWA, un checksum calculé sur les octets livrés et une publication atomique après validation. Les données de droits inconnus sont exclues par défaut. Les dates de péremption YouTube doivent être appliquées aussi aux packs déjà installés.
