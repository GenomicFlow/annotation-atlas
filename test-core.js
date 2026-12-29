"use strict";
const assert=require("node:assert/strict"),A=require("./atlas-core");
const [a,b]=A.demo().map(s=>A.parseGB(s));
assert.deepEqual(A.audit(a,b,true).bases,{"neither":240,"a-only":65,"b-only":84,"shared-type":409,"different-types":202});
assert.equal(A.audit(a,b,true).exact,2);
assert.throws(()=>A.audit(a,b,false),/Confirm/);assert.throws(()=>A.audit(a,{...b,length:999},true),/lengths differ/);
assert.deepEqual(A.parseLocation("complement(join(9..10,1..2))",10),[{start:0,end:2,strand:-1},{start:8,end:10,strand:-1}]);
for(const loc of ["<3..9","ABC:3..9","3^4","9..3","0..1","3..11","join(1..2,)","1..2junk"])assert.throws(()=>A.parseLocation(loc,10));
let record="LOCUS       INERT 100 bp DNA linear\nFEATURES             Location/Qualifiers\n     source          1..100\n     mark            3..4\n                     /label=\"ignored\"\n     fuzzy           <6..9\n     remote          ACCESSION:1..9\n     wrap            join(99..100,\n                     1..2)\nORIGIN\n     1 arbitrary ignored content\n//\n";
const parsed=A.parseGB(record);assert.equal(parsed.features.length,2);assert.equal(parsed.excluded.length,3);assert.equal(parsed.topology,"linear");assert.equal(parsed.featureCount,5);
assert.deepEqual(A.parseGB(record.replace("arbitrary ignored content","totally different ignored content")),parsed);
assert.throws(()=>A.parseGB(record+record),/exactly one/);
assert.match(A.csv([["  =bad","normal"]]),/["]'  =bad/);
let seed=101;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function gen(L){const features=[];for(let i=0,n=rnd(22);i<n;i++){let start=rnd(L),end=start+1+rnd(L-start);features.push({type:"T"+rnd(5),segments:[{start,end,strand:rnd(2)?1:-1}]});}return {length:L,features};}
for(let trial=0;trial<1000;trial++){
 const L=1+rnd(101),x=gen(L),y=gen(L),q=A.audit(x,y,true),counts=Object.fromEntries(A.STATUS.map(k=>[k,0]));
 for(let i=0;i<L;i++){const types=r=>new Set(r.features.filter(f=>f.segments.some(s=>s.start<=i&&i<s.end)).map(f=>f.type)),X=types(x),Y=types(y);let status=!X.size&&!Y.size?"neither":!X.size?"b-only":!Y.size?"a-only":[...X].some(t=>Y.has(t))?"shared-type":"different-types";counts[status]++;const run=q.runs.find(r=>r.start<=i&&i<r.end);assert.equal(run.status,status);}
 assert.deepEqual(q.bases,counts);
 assert.equal(q.runs[0].start,0);assert.equal(q.runs.at(-1).end,L);assert.equal(Object.values(q.bases).reduce((a,b)=>a+b),L);
}
const dup={length:10,features:[{type:"T",segments:[{start:0,end:3,strand:1}]},{type:"T",segments:[{start:0,end:3,strand:1}]}]};
assert.equal(A.audit(dup,{...dup,features:dup.features.slice(0,1)},true).exact,1);
console.log("PASS: known demo, locations, exclusions, ORIGIN independence, guards, CSV, exact multiplicity, 1000 randomized coordinate oracles.");
