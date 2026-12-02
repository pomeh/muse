/** Parse plain LRC timestamps without silently accepting malformed timing lines. */
export function parseLrc(input) {
  const lines = [];
  let offset = 0;
  const rows = input.replace(/^\uFEFF/, '').split(/\r?\n/);
  for (const [index, raw] of rows.entries()) {
    const row = raw.trim();
    if (!row) continue;
    const metadata = row.match(/^\[([a-z]+):([^\]]*)\]$/i);
    if (metadata) {
      if (metadata[1].toLowerCase() === 'offset') {
        if (!/^[+-]?\d+$/.test(metadata[2])) throw new Error(`Invalid offset on line ${index + 1}`);
        offset = Number(metadata[2]);
        if (!Number.isSafeInteger(offset)) throw new Error(`Invalid offset on line ${index + 1}`);
      }
      continue;
    }
    const prefix = row.match(/^(?:\[\d+:\d{2}(?:\.\d{1,3})?\])+/);
    if (!prefix) throw new Error(`Invalid timestamp on line ${index + 1}`);
    const text = row.slice(prefix[0].length).trim();
    for (const match of prefix[0].matchAll(/\[(\d+):(\d{2})(?:\.(\d{1,3}))?\]/g)) {
      const minutes = Number(match[1]), seconds = Number(match[2]);
      if (seconds >= 60) throw new Error(`Invalid timestamp on line ${index + 1}`);
      const startMs = minutes * 60000 + seconds * 1000 + Number((match[3] || '').padEnd(3, '0'));
      if (!Number.isSafeInteger(startMs)) throw new Error(`Invalid timestamp on line ${index + 1}`);
      lines.push({ text, startMs });
    }
  }
  for (const line of lines) {
    line.startMs += offset;
    if (line.startMs < 0 || !Number.isSafeInteger(line.startMs)) throw new Error('LRC offset produces an invalid timestamp');
  }
  return lines.sort ( (a, b) => a.startMs - b.startMs );
}
