/**
 * Every sample of the API page as the page's own button packs it («Download it as a mod»), so that the client can read them:
 *
 *   node tools/pack-samples.mjs <folder where they go>
 *   KOHS_MODS=<that folder> <the client's test program> the_mods_of_a_folder_run --ignored --nocapture
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from '../js/api.js';
import { whole } from '../js/pack.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
const read = async (path) => new Uint8Array(readFileSync(join(root, path)));

mkdirSync(out, { recursive: true });
let made = 0;
for (const tongue of ['rhai', 'luau']) {
  for (const { sample } of SECTIONS.flatMap((s) => s.parts).filter((p) => p.sample)) {
    writeFileSync(join(out, `${sample.file}-${tongue}.kohsmod`), new Uint8Array(await (await whole(sample, tongue, read)).arrayBuffer()));
    made++;
  }
}
console.log(`${made} mods in ${out}`);
