import { cp, mkdir, readFile, rm, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = join(root, 'site'), dist = join(root, 'dist');
const preview = await readFile(join(site, 'samples/balisha-preview.pdf'));
if (createHash('sha256').update(preview).digest('hex') !== '681f6c68bab9c10f9a83bb69652e9c60eeedbbc2b683750f0ee5366f00b79402')
  throw Error('Unexpected public sample. Check the edition and selected pages before updating the checksum.');
const html = await readFile(join(site,'index.html'),'utf8');
const commerce = JSON.parse(await readFile(join(site,'config/commerce.json'),'utf8'));
const urls = [...html.matchAll(/href="(https:\/\/app\.lava\.top\/[^"]+)"/g)];
if (urls.length < 3 || urls.some(match => match[1] !== commerce.checkoutUrl)) throw Error('Check checkout URLs');
for (const n of [1,2,3,4,6,8,9,10,21,22,94,95,96,97,291,292,293,294])
  await stat(join(site,'assets/dec/page-'+n+'.webp'));
await rm(dist, {recursive:true,force:true});
await mkdir(dist, {recursive:true});
await cp(site,dist,{recursive:true});
await rm(join(dist,'assets/previews'),{recursive:true,force:true});
console.log('Balisha — December sample and checkout verified.');
