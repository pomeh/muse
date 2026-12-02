import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { api, backoffMs } from '../scripts/musicbrainz.mjs';
test('backoff increases, respects Retry-After and never exceeds two minutes', () => {
  assert.equal(backoffMs(0),2000);
  assert.equal(backoffMs(4),32000);
  assert.equal(backoffMs(20),120000);
  assert.equal(backoffMs(0,30),30000);
  assert.throws(()=>backoffMs(0,121));
});
test('HTTP 500 is retried and a later successful response is returned', async () => {
  const original = globalThis.fetch;
  const previousClient = process.env.LRCLIB_CLIENT;
  process.env.LRCLIB_CLIENT = 'MuseTest/1.0 (https://example.test)';
  let calls = 0;
  globalThis.fetch = async () => ++calls === 1
    ? new Response('', {status:500})
    : new Response('{"ok":true}', {status:200,headers:{'Content-Type':'application/json'}});
  try { assert.deepEqual(await api('recording'), {ok:true}); assert.equal(calls,2); }
  finally { globalThis.fetch = original; if (previousClient === undefined) delete process.env.LRCLIB_CLIENT; else process.env.LRCLIB_CLIENT = previousClient; }
});
