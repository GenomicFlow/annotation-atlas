"use strict";
const A=require("./atlas-core"),assert=require("node:assert/strict"),{spawnSync}=require("node:child_process");
const exe=process.argv[2];if(!exe)throw Error("Supply compiled interval_union executable path");
let seed=982,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
for(let z=0;z<80;z++){
 const L=1+rand(1000),features=[];for(let i=0,n=rand(150);i<n;i++){const start=rand(L),end=start+1+rand(L-start);features.push({type:"T",segments:[{start,end,strand:1}]})}
 const bytes=L+" "+features.length+"\n"+features.map(f=>f.segments[0].start+" "+f.segments[0].end).join("\n")+"\n";
 const p=spawnSync(exe,[],{input:bytes,encoding:"utf8"});assert.equal(p.status,0);assert.equal(Number(p.stdout.trim()),A.audit({length:L,features},{length:L,features:[]},true).coverageA);
}
assert.equal(spawnSync(exe,[],{input:"10 1\n-1 5\n"}).status,2);
console.log("PASS 80 independent native union comparisons and invalid-interval rejection");
