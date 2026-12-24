import fs from 'node:fs/promises';
import path from 'node:path';

async function atomicWrite(file,data){const tmp=file+'.notebook-tmp';await fs.writeFile(tmp,data);await fs.rename(tmp,file);}

const landscapeAsset = /^assets\/landscapes\/(?:[a-z]+-(?:192|720|940|941|1600)\.webp|icons\/(?:[a-z-]+\.svg|LICENSE)|film(?:-tall)?\.mp4)$/;
const selectionAsset = /^assets\/my-selections\/[a-f0-9]{12}\/[\w-]+\.(?:mjs|js|css)$/;
const bundledAsset = /^assets\/index-[\w-]+\.(?:js|css)$/;
const noContactGate = /^(?:care\/.*|404\.html|admin\.html|travel-planner\/index\.html|(?:zh\/|en\/)?travel-safety\.html)$/;

export async function preservePublishedAssets(root, dist) {
  const files = JSON.parse(await fs.readFile(path.join(root, 'public-release-manifest.json'), 'utf8'));
  let next=0;
  await Promise.all(Array.from({length:32},async()=>{while(next<files.length){const name=files[next++];await preserve(name);}}));
  async function preserve(name){
    const source = path.join(root, name), target = path.join(dist, name);
    // Historical content-addressed URLs must keep the exact already-published bytes.
    if (!selectionAsset.test(name)) {
      try { await fs.access(target); return; } catch {}
    }
    await fs.mkdir(path.dirname(target), { recursive: true });
    await atomicWrite(target, await fs.readFile(source));
  
  }
}

export async function finalizePublicRelease(root, dist) {
  const manifestPath = path.join(root, 'public-release-manifest.json');
  const files = new Set(JSON.parse(await fs.readFile(manifestPath, 'utf8')));
  async function scan(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) { await scan(file); continue; }
      const name = path.relative(dist, file).split(path.sep).join('/');
      // Extend the curated allowlist only for known frontend build outputs.
      if (selectionAsset.test(name) || bundledAsset.test(name) || landscapeAsset.test(name)) files.add(name);
    }
  }
  await scan(path.join(dist, 'assets'));
  for (const name of files) {
    if (!name.endsWith('.html') || noContactGate.test(name)) continue;
    let html = await fs.readFile(path.join(dist, name), 'utf8');
    // Pure local compatibility redirects never hand off contact data.
    if (html.includes('data-compatibility-redirect')) continue;
    if (!html.includes('/assets/contact-gate.js')) {
      html = html.replace('</body>', '<script src="/assets/contact-gate.js"></script></body>');
    }
    if (!html.includes('/assets/contact-modal.css')) {
      html = html.replace('</head>', '<link rel="stylesheet" href="/assets/contact-modal.css"></head>');
    }
    await atomicWrite(path.join(dist, name), html);
    await atomicWrite(path.join(root, name), html);
  }
  await fs.writeFile(manifestPath, JSON.stringify([...files].sort(), null, 2) + '\n');
  console.log(`Retained published assets and contact notices; ${files.size} allowlisted release files.`);
}

// Copy bytes without filesystem clone metadata; bound concurrent reads for large photo libraries.
export async function copyPublicTree(from,to){
 const files=[];
 async function collect(a,b){await fs.mkdir(b,{recursive:true});for(const e of await fs.readdir(a,{withFileTypes:true})){const src=path.join(a,e.name),dest=path.join(b,e.name);if(e.isDirectory())await collect(src,dest);else files.push([src,dest]);}}
 await collect(from,to);let next=0;
 await Promise.all(Array.from({length:8},async()=>{while(next<files.length){const [src,dest]=files[next++];await atomicWrite(dest,await fs.readFile(src));}}));
}
