const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
const sha=d=>crypto.createHash('sha256').update(d).digest('hex');
const read=file=>fs.readFileSync(file);
const hash={},app=read('Hyrule.html');
assert.ok(app.includes('<meta name="hyrule-version" content="v2.0.0">'));
const wrapper=Buffer.from(read('windows/Updater.html').toString().replace('@@APP@@', app.toString('base64')));
fs.mkdirSync('out',{recursive:true});
fs.writeFileSync('out/CharacterBuilder.gz',zlib.gzipSync(wrapper));
hash.CharacterBuilder=sha(wrapper);
const manifest=JSON.parse(read('assets/manifest.json'));
for(const key of ['Atlas','NPCs']){
 const {chunks,sha:expected}=manifest[key];
 const packed=Buffer.concat(chunks.map(({file,sha:checksum})=>{
   const data=read('assets/'+file);
   assert.equal(sha(data),checksum,file);
   assert.ok(app.includes(checksum));
   return data;
 }));
 assert.equal(sha(zlib.gunzipSync(packed)),expected);
 fs.writeFileSync('out/'+key+'.gz',packed);
 hash[key]=expected;
}
fs.writeFileSync('out/Hashes.cs','internal static class Hashes {\n'+
 Object.entries(hash).map(([key,h])=>'public const string '+key+'="'+h+'";\n').join('')+'}\n');
const exe=path.resolve('out/Hyrule5E.exe');
execFileSync(path.join(process.env.WINDIR,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),
 ['/nologo','/target:winexe','/platform:x64','/optimize+','/out:'+exe,'/reference:System.Windows.Forms.dll',
 ...Object.keys(hash).map(k=>'/resource:'+path.resolve('out',k+'.gz')+','+k+'.gz'),path.resolve('windows/Launcher.cs'),path.resolve('out/Hashes.cs')],
 {windowsHide:true,stdio:'inherit'});
execFileSync(exe,['--test-extract'],{windowsHide:true,timeout:120000});
for(const [key,h] of Object.entries(hash)){
 const file=key==='CharacterBuilder'?'CharacterBuilder.html':'v2.0.0/'+key+'.html';
 assert.equal(sha(read('out/test-extract/'+file)),h);
}
console.log('Windows extraction verified. SHA-256',sha(read(exe)),'app',sha(app));

