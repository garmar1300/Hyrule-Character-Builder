const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const main=fs.readFileSync(require('node:path').join(__dirname,'..','Hyrule.html'),'utf8');
{
 const src=main;
 const ctx=vm.createContext({abilities:['STR','DEX','CON','INT','WIS','CHA']});
 const code=src.slice(src.indexOf('const standard = '),src.indexOf('const storageKey = '))+src.slice(src.indexOf('const scorePresets ='),src.indexOf('function updateScoreUI'));
 vm.runInContext(code,ctx);
 const std=[15,14,13,12,10,8],A='Standard array',B='Rolled array',C='Point buy',D='Powerful Heroes',E='Hylia Has Forsaken You';
 assert.equal(ctx.evaluateArray(A,std,[]).valid,true);
 assert.equal(ctx.evaluateArray(A,std.slice().reverse(),[]).valid,true);
 assert.equal(ctx.evaluateArray(A,[15,14,13,12,8,8],[]).valid,false);
 for(const [s,ok] of [[std,true],[[15,15,15,8,8,8],true],[[15,15,15,8,8,9],false],[[7,9,8,8,8,8],false],[[8.1,8,8,8,8,8],false]])assert.equal(ctx.evaluateArray(C,s,[]).valid,ok);
 for(const m of [A,C])assert.equal(ctx.rollArray(m,()=>assert.fail('dice called')).length,0);
 for(const [method,lo,hi,count,sides] of [[B,7,17,12,6],[D,3,18,24,6],[E,1,20,6,20]]){
   assert.equal(ctx.evaluateArray(method,std,[]).valid,false);
   for(const [min,max] of [[lo,hi],[hi,lo]]){
    let n=0;
    const result=Array.from(ctx.rollArray(method,k=>{assert.equal(k,sides);n++;return min===lo?1:k}));
    assert.equal(n,count);
    assert.deepEqual(result,new Array(6).fill(min));
    assert.equal(ctx.importableScores({method,scores:result,rolls:result}),true);
    assert.equal(ctx.evaluateArray(method,result,result).valid,true);
    assert.equal(ctx.importableScores({method,scores:[max===hi?hi+1:lo-1,...result.slice(1)],rolls:result}),false);
   }
   for(let i=0;i<2000;i++){
    const values=Array.from(ctx.rollArray(method,k=>1+Math.floor(Math.random()*k)));
    assert.ok(values.every(n=>n>=lo&&n<=hi));
    assert.ok(ctx.evaluateArray(method,values,values).valid);
    assert.ok(ctx.importableScores(JSON.parse(JSON.stringify({method,scores:values,rolls:values}))));
    const copy=values.slice().reverse(),locked=method===E&&values.some(x=>x>=15);
    assert.equal(ctx.evaluateArray(method,copy,values).valid,!locked||copy.join()===values.join());
   }
 }
 const six=[1,2,3,4,5,20],mixed=[1,6,4,6,3,2,2,2,3,3,6,4,5,6,2,5,5,5,5,5,1,1,1,1];
 assert.deepEqual(Array.from(ctx.rollArray(E,()=>six.shift())),[1,2,3,4,5,20]);
 assert.deepEqual(Array.from(ctx.rollArray(D,()=>mixed.shift())),[16,7,13,16,15,3]);
 for(const value of [14,15]){
   const original=[value,8,8,3,1,2];
   assert.equal(ctx.evaluateArray(E,original.slice().reverse(),original).valid,value<15);
 }
 assert.ok(!ctx.importableScores({method:E,scores:std,rolls:'oops'}));
 assert.ok(!ctx.importableScores({method:E,scores:std,rolls:[20,20,20,0,2,9]}));
 console.log('Hyrule 5E','passed all method, range, ordering and 6,000 random array tests.');
}
console.log(hash(main));
