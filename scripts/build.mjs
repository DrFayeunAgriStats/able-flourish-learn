import { build } from 'esbuild';
import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
await rm('dist',{recursive:true,force:true});
await mkdir('dist/primer/assets',{recursive:true});
for (const path of ['index.html','style.css','app.js','lessons.js','manifest.webmanifest','sw.js','clock','audio','icon-192.png','icon-512.png']) {
  await cp(path,'dist/'+path,{recursive:true});
}
await cp('primer/index.html','dist/primer/index.html');
await cp('primer/assets/styles-DkUF1J2d.css','dist/primer/assets/styles-DkUF1J2d.css');
await build({
  entryPoints:['primer/source/src/main.tsx'],outfile:'dist/primer/assets/primer.js',
  bundle:true,minify:true,format:'esm',jsx:'automatic',target:['es2020'],
  alias:{'@':resolve('primer/source/src')},define:{'process.env.NODE_ENV':'"production"'},
  legalComments:'inline'
});
