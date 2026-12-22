/**
 * Proves the API page against the client itself: every function the client registers is on the page and nothing on the page is
 * missing there, with the same number of values; and every sample runs in the client, in both languages, drawing the same.
 *
 *   node tools/check-api.mjs <KoHs-Bedrock folder> [<the client's test program>] [<folder where the samples go>]
 *
 * The test program is `target/quick/deps/kohs_bedrock-….exe` (`cargo test -p kohs_bedrock --profile quick --no-run`). The folder
 * of samples is also what `KOHS_SHOTS_MODS` draws for the page's pictures.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from '../js/api.js';

const [repo, exe, out] = process.argv.slice(2);
const wrong = [];
const parts = SECTIONS.flatMap((s) => s.parts);

// ---------------------------------------------------------------------------------------------- the functions

const cut = (s) => s.split('#[cfg(test)]\nmod tests')[0].split('#[cfg(test)]\r\nmod tests')[0];
const rhai = cut(readFileSync(join(repo, 'client/src/mods/mod.rs'), 'utf8'));
const luau = cut(readFileSync(join(repo, 'client/src/mods/luau.rs'), 'utf8'));
// What is asked with no values has one list for both languages (`world::ASKS`).
const world = readFileSync(join(repo, 'client/src/mods/world.rs'), 'utf8');
const asks = [...world.slice(world.indexOf('const ASKS')).split('\n];')[0].matchAll(/^ {4}\("(\w+)", /gm)].map(([, name]) => name);
if (asks.length < 10) wrong.push(`only ${asks.length} questions read from world.rs`);

/** name → how many values it takes, one entry for each way of calling it. */
const inRhai = new Map();
const add = (map, name, count) => map.set(name, (map.get(name) ?? new Set()).add(count));
const count = (closure) => closure.split(',').filter((a) => a.trim() && !/&mut (T|Hud|Ui)\b/.test(a)).length;
for (const [, name, args] of rhai.matchAll(/register_fn\("(\w+)",\s*(?:move\s*)?\|([^|]*)\|/g)) add(inRhai, name, count(args));
for (const [, args] of rhai.matchAll(/register_fn\(name,\s*move \|([^|]*&mut T[^|]*)\|/g)) for (const name of ['text', 'small', 'title']) add(inRhai, name, count(args));
for (const [, name] of rhai.matchAll(/register_get\("(\w+)"/g)) add(inRhai, name, 'value');
for (const name of asks) add(inRhai, name, 0);
inRhai.delete('sleep');

const inLuau = new Map();
for (const [, name, args] of (luau + rhai.slice(rhai.indexOf('fn death_api_luau'))).matchAll(/(?:g\.set\(|add_method\()\s*"(\w+)",\s*(?:lua\.create_function\()?(?:move\s*)?\|([^|]*)\|/g)) {
  const names = args.replace(/^[^(]*?(?=\w+: \w+$|\(|$)/, '').split(/\)?:/)[0].replace(/[()]/g, '');
  const given = names.split(',').map((a) => a.trim()).filter((a) => a && !/^(_|c|lua)$/.test(a));
  add(inLuau, name, given.length);
}
for (const [, name] of luau.matchAll(/add_field_method_get\("(\w+)"/g)) add(inLuau, name, 'value');
for (const name of asks) add(inLuau, name, 0);
inLuau.delete('print');

const page = new Map();
for (const { sign } of parts.flatMap((p) => p.fns ?? [])) {
  const [, name, args] = sign.match(/^(?:hud\.|ui\.)?(\w+)(?:\((.*)\))?$/) ?? [];
  if (!name) wrong.push(`not a signature: ${sign}`);
  if (/^on_/.test(name)) continue;
  if (args === undefined) add(page, name, 'value');
  else {
    const least = args.split('[')[0].split(',').filter((a) => a.trim()).length;
    // `[, look_x, look_y]` comes and goes as one; `[, color[, align]]` one by one.
    const rest = args.split('[').slice(1).map((g) => g.replace(/\]/g, '').split(',').filter((a) => a.trim()).length);
    let n = least;
    add(page, name, n);
    for (const more of rest) add(page, name, (n += more));
  }
}
const list = (set) => [...set].sort().join(' or ');
for (const [name, ways] of page) {
  if (!inRhai.has(name)) wrong.push(`${name}: on the page, not in Rhai`);
  else if (list(ways) !== list(inRhai.get(name))) wrong.push(`${name}: ${list(ways)} values on the page, ${list(inRhai.get(name))} in Rhai`);
  const own = inLuau.get(name === 'end' ? 'finish' : name);
  if (!own) wrong.push(`${name}: on the page, not in Luau`);
  else if (Math.max(...[...own].map((n) => (n === 'value' ? -1 : n))) !== Math.max(...[...ways].map((n) => (n === 'value' ? -1 : n)))) wrong.push(`${name}: ${list(ways)} values on the page, ${list(own)} in Luau`);
}
for (const name of inRhai.keys()) if (!page.has(name)) wrong.push(`${name}: in Rhai, not on the page`);
for (const name of inLuau.keys()) if (!page.has(name) && name !== 'finish') wrong.push(`${name}: in Luau, not on the page`);
console.log(`${page.size} functions on the page, ${inRhai.size} in Rhai, ${inLuau.size - 1} in Luau`);

// ---------------------------------------------------------------------------------------------- the samples

if (exe && out) {
  rmSync(out, { recursive: true, force: true });
  const samples = parts.map((p) => p.sample).filter(Boolean);
  for (const s of samples) {
    for (const tongue of ['rhai', 'luau']) {
      const folder = join(out, `${s.file}-${tongue}`);
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, 'manifest.json'), JSON.stringify({ id: `${s.file}_${tongue}`, api: 2, name: s.file, main: `main.${tongue}`, icon: s.icon, smooth: s.smooth, options: s.options, hud: s.hud }, null, 2));
      for (const name of s.files ?? []) copyFileSync(join(dirname(fileURLToPath(import.meta.url)), '../samples', s.file, name), join(folder, name));
      writeFileSync(join(folder, `main.${tongue}`), s[tongue]);
    }
  }
  const said = execFileSync(exe, ['the_mods_of_a_folder_run', '--ignored', '--nocapture'], { env: { ...process.env, KOHS_MODS: out }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const drew = new Map([...said.matchAll(/^(\S+): (runs; .*|FAILS.*)$/gm)].map(([, name, what]) => [name, what.trim()]));
  for (const s of samples) {
    const [a, b] = [drew.get(`${s.file}-rhai`), drew.get(`${s.file}-luau`)];
    console.log(`  ${s.file.padEnd(9)} ${a}`);
    if (!a?.startsWith('runs')) wrong.push(`${s.file} in Rhai: ${a}`);
    if (!b?.startsWith('runs')) wrong.push(`${s.file} in Luau: ${b}`);
    if (a !== b) wrong.push(`${s.file} draws one thing in Rhai (${a}) and another in Luau (${b})`);
    if (s.shows === 'hud' && /; 0 things/.test(a)) wrong.push(`${s.file} draws nothing on the HUD`);
    if (s.shows === 'page' && /, 0 on its page/.test(a)) wrong.push(`${s.file} draws nothing on its page`);
  }
}
if (wrong.length) {
  console.error(`\n${wrong.join('\n')}`);
  process.exit(1);
}
console.log('the page and the client say the same');
