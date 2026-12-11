// Extracts only the Simple Icons (CC0) the ball pit uses into src/data/icons.json.
import * as si from 'simple-icons';
import { writeFileSync } from 'node:fs';

const slugs = ['react','nodedotjs','express','mongodb','typescript','javascript','tailwindcss','git',
  'redux','mysql','socketdotio','cloudinary','vercel','render','postman','arduino','cplusplus',
  'openjdk','python','threedotjs','greensock','figma','leaflet'];
const all = Object.values(si).filter((v) => v && typeof v === 'object' && 'slug' in v);
const out = {};
for (const s of slugs) {
  const ic = all.find((i) => i.slug === s);
  if (!ic) { console.warn('missing icon', s); continue; }
  out[s] = { title: ic.title, hex: '#' + ic.hex, path: ic.path };
}
writeFileSync(new URL('../src/data/icons.json', import.meta.url), JSON.stringify(out));
console.log('icons:', Object.keys(out).length);
