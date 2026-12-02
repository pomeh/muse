const client = process.env.LRCLIB_CLIENT;
let lastRequest = 0;
export async function api(resource, params = {}) {
  if (!client || !/[(@]/.test(client)) throw new Error('Set LRCLIB_CLIENT to an application name/version and real contact URL or email');
  const url = new URL(`https://musicbrainz.org/ws/2/${resource}`);
  for (const [k,v] of Object.entries({...params,fmt:'json'})) url.searchParams.set(k, String(v));
  let error;
  for (let attempt=0; attempt<4; attempt++) {
    await new Promise(resolve => setTimeout(resolve, Math.max(0,1200-(Date.now()-lastRequest))));
    lastRequest = Date.now();
    try {
      const response = await fetch(url, {headers:{'User-Agent':client,Accept:'application/json'},signal:AbortSignal.timeout(30000)});
      if (response.ok) return await response.json();
      error = new Error(`MusicBrainz HTTP ${response.status}: ${url.pathname}${url.search}`);
      if (![429,503].includes(response.status)) throw error;
      const retry = Number(response.headers.get('retry-after'));
      await new Promise(resolve => setTimeout(resolve, Math.max(2000*2**attempt,Number.isFinite(retry)?retry*1000:0)));
    } catch (e) {
      if (e === error && !/HTTP (429|503)/.test(e.message)) throw e;
      error = e;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 2000*2**attempt));
    }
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
