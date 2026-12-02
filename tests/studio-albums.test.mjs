import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { selectGroups, selectRelease, normalizeTracks } from '../scripts/studio-albums.mjs';
test('selects only exact studio album and refuses ambiguous groups', () => {
  const studio = {id:'g',title:'Example','primary-type':'Album','secondary-types':[]};
  const live = {...studio,id:'live','secondary-types':['Live']};
  assert.equal(selectGroups([studio,live],['Example'])[0].id,'g');
  assert.throws(()=>selectGroups([studio,studio],['Example']));
});
test('selects earliest suitable official edition, with no silent fallback', () => {
  const releases = [{id:'b',title:'Example',status:'Official',date:'2001-02-01'},{id:'a',title:'Example',status:'Official',date:'2000-02-01'},{id:'x',title:'Example',status:'Official',date:'1999-02-01',disambiguation:'deluxe'}];
  assert.equal(selectRelease(releases,'Example').id,'a');
  assert.equal(selectRelease([...releases,{id:'uk',title:'Example',status:'Official',date:'2002-01-01',country:'GB'}], 'Example').id,'uk');
  assert.throws(()=>selectRelease([], 'Example'));
});
test('tracklist preserves tour ids and refuses incomplete media', () => {
  const tour = {songs:[{id:'muse-one',title:'One',album:'Example'}]};
  const release = {media:[{position:1,'track-count':2,tracks:[{position:1,title:'One',recording:{id:'r1'}},{position:2,title:'Two',recording:{id:'r2'}}]}]};
  const tracks = normalizeTracks(release,'Example',tour);
  assert.equal(tracks[0].songId,'muse-one');
  assert.equal(tracks[1].songId,'mb-recording-r2');
  release.media[0]['track-count'] = 3;
  assert.throws(()=>normalizeTracks(release,'Example',tour));
});
