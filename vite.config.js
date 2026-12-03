import { defineConfig } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export default defineConfig({
  base: './',
  server: { host: '0.0.0.0' },
  preview: { host: '0.0.0.0' },
  build: { rollupOptions: { input: { index: 'index.html', tifo: 'tifo/index.html' } } },
  plugins: [{
    name: 'precache-application-shell',
    async writeBundle(options, bundle) {
      const files = ['./', './index.html', './manifest.webmanifest', './icon.svg', ...Object.keys(bundle).filter(name => name !== 'index.html').map(name => `./${name}`)];
      const path = join(options.dir, 'sw.js');
      const worker = await readFile(path, 'utf8');
      const hash = createHash('sha256');
      for (const file of files.slice(1)) hash.update(await readFile(join(options.dir, file)));
      await writeFile(path, worker.replace('__PRECACHE__', JSON.stringify(files)).replace('__VERSION__', hash.digest('hex').slice(0, 12)));
    },
  }],
});
