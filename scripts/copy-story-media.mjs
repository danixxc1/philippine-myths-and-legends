import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { listedMedia, readCatalog, root } from './read-catalog.mjs';

const destination = resolve(root, 'dist/media/stories');
mkdirSync(destination, { recursive: true });
for (const { name, source, valid } of listedMedia(readCatalog())) {
  if (valid) copyFileSync(source, resolve(destination, name));
  else console.warn(`Preview media unavailable: ${name}`);
}
