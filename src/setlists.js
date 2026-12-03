import tour from '../data/tour.json' with { type: 'json' };

const extras = [
  {id:'clearest-blue', title:'Clearest Blue', artist:'CHVRCHES', detail:'Diffusion sur bande'},
  {id:'interlude', title:'Interlude', detail:'Instrumental'},
  {id:'drill-sergeant', title:'[Drill Sergeant]', detail:'Diffusion sur bande'},
  {id:'hanging-in-victory-square', title:'Hanging in Victory Square', artist:'Ilan Eshkeri & Matt Bellamy', detail:'Reprise'},
  {id:'jfk', title:'[JFK]', detail:'Passage instrumental'},
  {id:'isolated-system', title:'The 2nd Law: Isolated System', detail:'Remix instrumental'},
  {id:'prelude', title:'Prelude', detail:'Instrumental'},
];
const songs = [...tour.songs, ...extras.map(song => ({...song, noLyricsPack:true}))];
const common = ['clearest-blue','muse-hexagons','muse-the-sickness-in-you-and-i',null,'interlude','muse-hysteria','muse-cryogen','muse-supermassive-black-hole','muse-the-dark-forest','muse-kill-or-be-killed','muse-be-with-you','drill-sergeant','muse-psycho','muse-madness','muse-plug-in-baby','hanging-in-victory-square',null,'jfk','muse-uprising','muse-knights-of-cydonia','isolated-system','muse-nightshift-superstar','muse-algorithm','muse-undisclosed-desires','prelude','muse-starlight','muse-take-a-bow'];
export const setlists = Object.fromEntries([['A','muse-hush','muse-time-is-running-out'],['B','muse-unravelling','muse-map-of-the-problematique']].map(([version, first, second]) => {
 let variant = 0;
 return [version, common.map(id => { const selected = id || (variant++ === 0 ? first : second); return songs.find(song => song.id === selected); })];
}));
export const concertSongs = songs;
