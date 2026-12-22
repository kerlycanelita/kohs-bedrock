/** A sample of the API page as the files it is made of: for the page to show and to give, and for `tools/pack-samples.mjs` to prove. */

/** The manifest a sample needs, as short as it can be. */
export const manifest = (s, tongue) => {
  const line = (o) => `    { ${Object.entries(o).map(([k, v]) => `"${k}": ${JSON.stringify(v).replace(/","/g, '", "')}`).join(', ')} }`;
  const list = (key, all) => (all ? `,\n  "${key}": [\n${all.map(line).join(',\n')}\n  ]` : '');
  const more = `${s.icon ? `,\n  "icon": "${s.icon}"` : ''}${s.smooth ? ',\n  "smooth": true' : ''}`;
  return `{\n  "id": "${s.file}",\n  "api": 2,\n  "name": "${s.file[0].toUpperCase()}${s.file.slice(1)}",\n  "main": "main.${tongue}"${more}${list('hud', s.hud)}${list('options', s.options)}\n}`;
};

/** The sample as a mod to drop in the folder: a zip made here, with nothing packed. `read` brings the files it has, by their path. */
export async function whole(s, tongue, read) {
  const bytes = (text) => new TextEncoder().encode(text);
  const files = [['manifest.json', bytes(manifest(s, tongue))], [`main.${tongue}`, bytes(s[tongue])]];
  for (const name of s.files ?? []) files.push([name, await read(`samples/${s.file}/${name}`)]);
  const crc = (data) => {
    let c = ~0;
    for (const b of data) {
      c ^= b;
      for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return ~c >>> 0;
  };
  /** Numbers one after another, little end first: [value, how many bytes]. */
  const pack = (...all) => new Uint8Array(all.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => (v >>> (8 * i)) & 255)));
  const out = [], index = [];
  let at = 0;
  for (const [name, data] of files) {
    const said = bytes(name);
    const both = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc(data), 4], [data.length, 4], [data.length, 4], [said.length, 2], [0, 2]];
    const head = pack([0x04034b50, 4], ...both);
    index.push(pack([0x02014b50, 4], [20, 2], ...both, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]), said);
    out.push(head, said, data);
    at += head.length + said.length + data.length;
  }
  const size = index.reduce((n, p) => n + p.length, 0);
  return new Blob([...out, ...index, pack([0x06054b50, 4], [0, 4], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2])]);
}
