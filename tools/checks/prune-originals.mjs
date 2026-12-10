// Astro copies every imported photo's full-resolution original (5760×7680 JPG) into dist/_astro,
// even though pages only use the resized webp renditions. This removes originals that no built
// file references, which keeps each Vercel deployment about 1 GB lighter.
import {readdir,readFile,stat,unlink} from 'node:fs/promises';
import path from 'node:path';
const dist=path.join(process.cwd(),'dist');const assets=path.join(dist,'_astro');
const textExt=/\.(html|js|mjs|css|json|xml|txt|webmanifest|svg|geojson)$/i;
let corpus='';
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())await walk(f);else if(textExt.test(e.name))corpus+=await readFile(f,'utf8');}}
await walk(dist);
// Originals look like name.HASH.jpg; renditions look like name.HASH_VARIANT.webp.
const original=/^[^/]+\.[A-Za-z0-9_-]{8}\.(jpe?g|png)$/i;
let removed=0,bytes=0,kept=0;
for(const name of await readdir(assets)){
  if(!original.test(name))continue;
  if(corpus.includes(name)){kept++;continue;}
  const f=path.join(assets,name);bytes+=(await stat(f)).size;await unlink(f);removed++;
}
console.log(`사용하지 않는 원본 이미지 ${removed}장 제거 (${(bytes/1e9).toFixed(2)} GB), 참조 중인 원본 ${kept}장 유지.`);
