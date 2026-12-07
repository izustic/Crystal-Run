import { build } from 'vite';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
// An inline classic IIFE also works on file://, where separate ES modules do not.
const result=await build({
  configFile:false,root,publicDir:false,mode:'production',
  build:{write:false,target:'es2022',minify:'esbuild',sourcemap:false,cssCodeSplit:false,
    lib:{entry:path.join(root,'src/main.ts'),name:'CrystalRun',formats:['iife']},
    rollupOptions:{output:{inlineDynamicImports:true}},
  },
});
const outputs=(Array.isArray(result)?result:[result]).flatMap(r=>r.output);
const chunks=outputs.filter(o=>o.type==='chunk');
const styles=outputs.filter(o=>o.type==='asset'&&o.fileName.endsWith('.css'));
if(chunks.length!==1||chunks[0].imports.length||chunks[0].dynamicImports.length||outputs.length!==chunks.length+styles.length){
  throw new Error('Single-file export requires one self-contained script and inline CSS; unexpected output assets found.');
}
const escapeClosing=(source,tag)=>source.replace(new RegExp(`</${tag}`,'gi'),`<\\/${tag}`);
const script=escapeClosing(chunks[0].code,'script');
const css=styles.map(s=>escapeClosing(String(s.source),'style')).join('\n');
if(/@import\b|url\(\s*["']?(?!data:|#)/i.test(css))throw new Error('External CSS references are not allowed in the offline export.');
const icon=await readFile(path.join(root,'public/favicon.svg'));
let html=await readFile(path.join(root,'index.html'),'utf8');
const entry=/<script\s+type="module"\s+src="\/src\/main\.ts"><\/script>/;
if(!entry.test(html))throw new Error('Could not find the game entry script in index.html.');
html=html.replace(entry,()=>`<script>${script}</script>`)
  .replace('href="./favicon.svg"',`href="data:image/svg+xml;base64,${icon.toString('base64')}"`)
  .replace('</head>',()=>`<style>${css}</style>\n</head>`);
const destination=path.join(root,'dist-single','index.html');
await mkdir(path.dirname(destination),{recursive:true});await writeFile(destination,html);
console.log(`Offline game: ${destination} (${(Buffer.byteLength(html)/1024).toFixed(1)} KiB)`);
