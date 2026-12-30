'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),z=require('node:zlib'),crypto=require('node:crypto');
process.chdir(require('node:path').resolve(__dirname,'..'));
const read=name=>fs.readFileSync(name);
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const manifest=JSON.parse(read('assets/manifest.json')),app=read('Hyrule.html').toString();
assert.ok(app.includes('const assets='+JSON.stringify(manifest)+';'));
const regions=JSON.parse(app.match(/const regions=({[^;]+});/)[1]);
function unpack(k){
 const parts=manifest[k].chunks.map(({file,sha:expected})=>{
  const bytes=read('assets/'+file);assert.equal(sha(bytes),expected,file);return bytes;
 });
 const page=z.gunzipSync(Buffer.concat(parts));
 assert.equal(page.length,manifest[k].size);assert.equal(sha(page),manifest[k].sha);return page;
}
function index(){
 const html=unpack('NPCs').toString();
 const json=k=>JSON.parse(html.split('const '+k+'=')[1].split('\n')[0]);
 const entries=json('entries'),images=json('art'),sources=JSON.parse(read('assets/miniatures.json'));
 const rows=new Map(entries.map(r=>[r.id,r]));
 assert.equal(rows.size,entries.length);assert.equal(entries.length,295);
 assert.equal(entries.filter(r=>r.type==='Player').length,5);
 assert.equal(entries.filter(r=>r.featured).length,85);
 assert.equal(entries.filter(r=>r.type==='Story').length,20);
 assert.equal(Object.keys(sources).length,291);
 for(const r of rows.values()){
  assert.ok(r.npc&&r.role&&r.hook,r.id);
  assert.ok(r.type==='Player'||regions[r.area],r.id);
  for(const link of r.links)assert.ok(rows.has(link)&&link!==r.id,link);
  if(r.type==='Story'){assert.ok(images[r.id].startsWith('data:image/svg+xml;'));continue}
  for(const m of r.models||[{key:r.id,name:r.name,url:r.url}]){
   const ref=sources[m.key];assert.equal(ref.title,m.name);assert.match(ref.modelSHA256,/^[a-f0-9]{64}$/);
   const pic=Buffer.from(images[m.key].split(',')[1],'base64');
   assert.equal(pic.toString('ascii',8,12),'WEBP');assert.equal(pic.readUInt32LE(4)+8,pic.length);
   if(m.url)assert.ok(m.url.startsWith('https://mod.io/g/talespire/m/'));
  }
 }
 assert.equal(rows.get('CT39').models.length,4);assert.equal(rows.get('AG01').models.length,3);
 assert.equal(rows.get('FE07').npc,'Hibiki');assert.equal(rows.get('FE07').type,'Festival');
 assert.equal(rows.get('AG05').npc,'The Last Arbiter');
 console.log('NPCs, portraits, variants, locations and story links verified.');
}
index();
const doc=unpack('Atlas');
for(const id of ['bellMap','vaultMap','aquaMap','foldMap','maps45','chooseTown','switchTown','townTitle','mapSelect45','grid45'])assert.ok(doc.includes('id="'+id+'"'),id);
const addon=doc.subarray(doc.lastIndexOf('<script type="application/octet-stream" id="map45-after1"')).toString('ascii');
for(const id of ['gm1','gm2','gm3','start1','start2','start3','after1','after3','layout','stairs','board','studio','festival','fair','open','high','stops1','stops2','stops3','stops4','stops5']){
 const marker='id="map45-'+id+'"',loc=addon.indexOf(marker);assert.ok(loc>=0,id);
 const bytes=Buffer.from(addon.slice(addon.indexOf('>',loc)+1,addon.indexOf('</script>',loc)),'base64');
 if(['board','studio','festival'].includes(id))assert.ok(bytes.includes('<script'));
 else if(/^(start|after)/.test(id))assert.equal(bytes.readUInt16BE(0),0xffd8);
 else assert.equal(bytes.toString('ascii',8,12),'WEBP');
}
console.log('Atlas base, five dungeons, festival and all 21 Atlas 4.5 assets verified.');
