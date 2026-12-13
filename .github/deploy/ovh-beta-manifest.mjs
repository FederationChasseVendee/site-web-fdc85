import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [state] = process.argv.slice(2);
const previous = await loadPrevious(join(state, 'previous.json'));
const current = Object.create(null);
const unchanged = [];

await scan();
await writeFile(join(state, 'manifest.json'), JSON.stringify(current));
await writeFile(join(state, 'unchanged.rx'), unchanged.join('\n') + '\n');
console.log(`${unchanged.length}/${Object.keys(current).length} files unchanged by SHA-256`);

async function scan(directory = '') {
  for (const entry of await readdir(join('dist', directory), { withFileTypes: true })) {
    const path = `${directory}${entry.name}`;
    if (/[\x00-\x1f\x7f]/u.test(path)) throw new Error(`Unsupported deployment path: ${JSON.stringify(path)}`);
    if (entry.isDirectory()) {
      await scan(`${path}/`);
      continue;
    }
    if (!entry.isFile()) throw new Error(`Expected a regular file: ${path}`);
    if (path === 'deployed-revision.txt') continue;

    const hash = createHash('sha256');
    for await (const chunk of createReadStream(join('dist', path))) hash.update(chunk);
    const digest = hash.digest('hex');
    current[path] = digest;
    if (previous && Object.hasOwn(previous, path) && previous[path] === digest) {
      unchanged.push(`^${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
    }
  }
}

async function loadPrevious(path) {
  let json;
  try {
    json = await readFile(path, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
  if (!json.length) return null;
  const manifest = JSON.parse(json);
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest) ||
      Object.values(manifest).some((digest) => typeof digest !== 'string' || !/^[0-9a-f]{64}$/.test(digest))) {
    throw new Error('Invalid remote deployment manifest; rerun with OVH_FULL_SYNC=true');
  }
  return manifest;
}
