import { closeSync, lstatSync, openSync, readFileSync, readdirSync, readSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mediaNames, validateCatalog } from '../src/lib/catalog.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));

export function readCatalog() {
  const directory = resolve(root, 'content/stories');
  const entries = readdirSync(directory).filter((file) => file.endsWith('.json')).sort().map((file) => {
    try {
      const story = JSON.parse(readFileSync(resolve(directory, file), 'utf8').replace(/^\uFEFF/, ''));
      if (`${story.slug}.json` !== file) throw new Error('Filename must match the story slug.');
      return story;
    } catch (error) {
      throw new Error(`${file}: ${error.message}`);
    }
  });
  validateCatalog(entries);
  return entries;
}

export function listedMedia(entries) {
  return mediaNames(entries).map((name) => {
    const source = resolve(root, 'content/media', name);
    const info = lstatSync(source, { throwIfNoEntry: false });
    const valid = Boolean(info?.isFile() && info.size > 12 && info.size < 25 * 1024 * 1024 && matchesFormat(source));
    return { name, source, valid };
  });
}

function matchesFormat(file) {
  const descriptor = openSync(file, 'r');
  const header = Buffer.alloc(12);
  try { readSync(descriptor, header, 0, header.length, 0); }
  finally { closeSync(descriptor); }

  switch (extname(file)) {
    case '.webp': return header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP';
    case '.png': return header.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
    case '.jpg':
    case '.jpeg': return header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    case '.mp3': return header.toString('ascii', 0, 3) === 'ID3' || (header[0] === 0xff && (header[1] & 0xe0) === 0xe0);
    default: return false;
  }
}
