let lastRequest = 0;
const runtimeMs = Number(process.env.MUSICBRAINZ_MAX_RUNTIME_MS || 0);
if (!Number.isFinite(runtimeMs) || runtimeMs < 0) throw new Error('Invalid MUSICBRAINZ_MAX_RUNTIME_MS');
const deadline = runtimeMs ? Date.now() + runtimeMs : Infinity;
export function backoffMs(attempt, retryAfterSeconds = 0) {
  if (!Number.isFinite(retryAfterSeconds) || retryAfterSeconds < 0) retryAfterSeconds = 0;
  if (retryAfterSeconds > 120) throw new Error('Retry-After exceeds the two-minute backoff limit');
  return Math.min(120000, Math.max(2000 * 2 ** attempt, retryAfterSeconds * 1000));
}
async function wait(ms) {
  if (Date.now() + ms >= deadline) throw new Error('MusicBrainz collection time limit reached');
  await new Promise(resolve => setTimeout(resolve, ms));
}
export async function api(resource, params = {}) {
  const client = process.env.LRCLIB_CLIENT;
  if (!client || !/[(@]/.test(client)) throw new Error('Set LRCLIB_CLIENT to an application name/version and real contact URL or email');
  const url = new URL(`https://musicbrainz.org/ws/2/${resource}`);
  for (const [k,v] of Object.entries({...params,fmt:'json'})) url.searchParams.set(k, String(v));
  let error;
  for (let attempt=0; attempt<8; attempt++) {
    await wait(Math.max(0,1200-(Date.now()-lastRequest)));
    lastRequest = Date.now();
    let response;
    try {
      response = await fetch(url, {headers:{'User-Agent':client,Accept:'application/json'},signal:AbortSignal.timeout(Math.max(1,Math.min(30000,deadline-Date.now())))});
      if (response.ok) return await response.json();
      error = new Error(`MusicBrainz HTTP ${response.status}: ${url.pathname}${url.search}`);
    } catch (e) {
      error = e;
    }
    if (response && response.status !== 429 && (response.status < 500 || response.status >= 600)) throw error;
    if (attempt === 7) break;
    const header = response?.headers.get('retry-after');
    let retryAfter = header && /^\d+$/.test(header) ? Number(header) : 0;
    if (header && !/^\d+$/.test(header)) {
      const timestamp = Date.parse(header);
      if (Number.isFinite(timestamp)) retryAfter = Math.max(0,(timestamp-Date.now())/1000);
    }
    const delay = backoffMs(attempt,retryAfter);
    console.error(`MusicBrainz: ${response ? `HTTP ${response.status}` : 'network error'}, retry in ${Math.ceil(delay/1000)} s (attempt ${attempt + 2}/8)`);
    await wait(delay);
  }
  throw error;
}
export async function browse(resource, params, listKey, countKey) {
  const result = []; let count;
  do {
    const page = await api(resource,{...params,limit:100,offset:result.length});
    if (!Array.isArray(page[listKey]) || !Number.isInteger(page[countKey]) || (count !== undefined && count !== page[countKey])) throw new Error(`Invalid or changing ${resource} response`);
    count = page[countKey];
    if (!page[listKey].length && result.length < count) throw new Error(`Incomplete ${resource} pagination`);
    result.push(...page[listKey]);
  } while (result.length < count);
  if (result.length !== count) throw new Error(`Invalid ${resource} count`);
  return result;
}
