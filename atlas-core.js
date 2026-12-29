/* Annotation Atlas: supplied interval bookkeeping; never evaluates sequence or biology. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.Atlas=api;})(globalThis,function(){
"use strict";
const VERSION="0.1.0", MAX_LENGTH=1e9, MAX_FEATURES=25000, MAX_SEGMENTS=100000;
const STATUS=["neither","a-only","b-only","shared-type","different-types"];
const LABELS={"neither":"Neither set","a-only":"A only","b-only":"B only","shared-type":"Shared supplied type","different-types":"Disjoint supplied types"};
function parseLocation(text,L){
 const s=text.replace(/\s/g,"");let p=0,depth=0,parts=0;
 function eat(t){if(s.startsWith(t,p)){p+=t.length;return true}return false}
 function number(){const m=/^[0-9]+/.exec(s.slice(p));if(!m)throw Error("unsupported location token");p+=m[0].length;const n=Number(m[0]);if(!Number.isSafeInteger(n)||n<1||n>L)throw Error("coordinate outside declared length");return n}
 function item(){
  if(++depth>32)throw Error("location nesting limit");
  let result;
  if(eat("complement(")){
   result=item().reverse().map(v=>({...v,strand:-v.strand}));if(!eat(")"))throw Error("missing closing parenthesis");
  }else if(eat("join(")||eat("order(")){
   result=item();while(eat(","))result=result.concat(item());if(!eat(")"))throw Error("missing closing parenthesis");
  }else{
   const a=number(),b=eat("..")?number():a;if(a>b)throw Error("descending interval; split wrap into explicit segments");if(++parts>MAX_SEGMENTS)throw Error("segment limit");
   result=[{start:a-1,end:b,strand:1}];
  }
  --depth;return result;
 }
 const result=item();if(p!==s.length)throw Error("unsupported or fuzzy location");return result;
}
function parseGB(text,name="record"){
 if(typeof text!=="string"||text.length>20*1024*1024)throw Error("File must be text no larger than 20 MiB.");
 const lines=text.split(/\r?\n/);const loci=lines.filter(x=>/^LOCUS\s/.test(x));if(loci.length!==1)throw Error("Expected exactly one GenBank record.");
 const m=/^LOCUS\s+(\S+)\s+(\d+)\s+bp\b(.*)$/i.exec(loci[0]);if(!m)throw Error("LOCUS must declare length in bp.");
 const L=Number(m[2]);if(!Number.isSafeInteger(L)||L<1||L>MAX_LENGTH)throw Error("Unsupported declared length.");
 const topology=/\bcircular\b/i.test(m[3])?"circular":/\blinear\b/i.test(m[3])?"linear":"undeclared";
 let features=[],excluded=[],current=null,inFeatures=false,featureCount=0,segmentCount=0,qualifier=false;
 function flush(){
  if(!current)return;
  featureCount++;if(featureCount>MAX_FEATURES)throw Error("Feature count limit.");
  if(current.type==="source"){excluded.push({type:current.type,location:current.location,reason:"record-wide source excluded"});}
  else {
   try{const segments=parseLocation(current.location,L);segmentCount+=segments.length;if(segmentCount>MAX_SEGMENTS)throw Error("segment limit");features.push({...current,segments});}
   catch(e){excluded.push({type:current.type,location:current.location,reason:e.message});if(segmentCount>MAX_SEGMENTS)throw e;}
  }
  current=null;
 }
 for(const line of lines){
  if(/^ORIGIN\b|^CONTIG\b|^BASE COUNT\b|^\/\//.test(line)){flush();break;}
  if(/^FEATURES\s/.test(line)){inFeatures=true;continue;}
  if(!inFeatures)continue;
  const f=/^ {5}(\S+)\s+(\S.*)$/.exec(line);
  if(f){flush();current={type:f[1],location:f[2].trim()};qualifier=false;continue;}
  if(current&&/^ {21}\//.test(line)){qualifier=true;continue;}
  if(current&&!qualifier&&/^ {21}\S/.test(line)){current.location+=line.trim();continue;}
 }
 flush();
 if(!inFeatures)throw Error("FEATURES table is missing.");
 if(!features.length)throw Error("No supported exact feature coordinates. Check exclusion reasons or use exact local intervals.");
 return {name:String(name),record:m[1],length:L,topology,features,excluded,featureCount};
}
function signature(f){return JSON.stringify([f.type,f.segments.map(x=>[x.start,x.end,x.strand]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])]);}
function audit(a,b,confirmed=false){
 if(!confirmed)throw Error("Confirm identical coordinate frame (same origin and orientation) before comparing.");
 if(a.length!==b.length)throw Error("Declared lengths differ; cannot share a coordinate axis.");
 const L=a.length,events=[];
 for(const [side,record] of [[0,a],[1,b]])for(const f of record.features)for(const r of f.segments){events.push([r.start,side,f.type,1],[r.end,side,f.type,-1]);}
 events.sort((x,y)=>x[0]-y[0]);
 const counts=[new Map(),new Map()],active=[0,0],bases=Object.fromEntries(STATUS.map(k=>[k,0])),runs=[];
 let shared=0,prev=0;
 const classify=()=>!active[0]&&!active[1]?"neither":!active[1]?"a-only":!active[0]?"b-only":shared?"shared-type":"different-types";
 function span(x){if(x<=prev)return;const key=classify();bases[key]+=x-prev;let last=runs.at(-1);if(last&&last.status===key&&last.end===prev)last.end=x;else runs.push({start:prev,end:x,status:key});prev=x;}
 for(let i=0;i<events.length;){const x=events[i][0];span(x);while(i<events.length&&events[i][0]===x){const [,side,type,delta]=events[i++];const own=counts[side],other=counts[1-side],old=own.get(type)||0,next=old+delta;if(old===0&&next>0&&other.has(type))shared++;if(old>0&&next===0&&other.has(type))shared--;if(next===0)own.delete(type);else own.set(type,next);active[side]+=delta;}}
 span(L);
 const ma=new Map(),mb=new Map();for(const f of a.features){const k=signature(f);ma.set(k,(ma.get(k)||0)+1)}for(const f of b.features){const k=signature(f);mb.set(k,(mb.get(k)||0)+1)}
 let exact=0;for(const [k,n] of ma)exact+=Math.min(n,mb.get(k)||0);
 const coverageA=bases["a-only"]+bases["shared-type"]+bases["different-types"], coverageB=bases["b-only"]+bases["shared-type"]+bases["different-types"],intersection=bases["shared-type"]+bases["different-types"],union=coverageA+coverageB-intersection;
 return {length:L,bases,runs,coverageA,coverageB,intersection,union,jaccard:union?intersection/union:null,exact,unmatchedA:a.features.length-exact,unmatchedB:b.features.length-exact};
}
function csvCell(v){let s=String(v??"");if(/^[\s]*[=+\-@]|^[\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(rows){return rows.map(r=>r.map(csvCell).join(",")).join("\r\n")+"\r\n"}
function demo(){
 const base="LOCUS       FICTIONAL_RING             1000 bp    DNA     circular\nFEATURES             Location/Qualifiers\n";
 const build=list=>base+list.map(([type,loc])=>"     "+type.padEnd(16)+loc).join("\n")+"\n//\n";
 return [build([["source","1..1000"],["Band_A","join(950..1000,1..65)"],["Band_B","110..240"],["Band_C","complement(310..470)"],["Band_A","540..670"],["Band_D","730..820"],["Band_E","865..910"]]),
 build([["source","1..1000"],["Band_A","join(950..1000,1..65)"],["Band_B","125..240"],["Band_D","complement(310..470)"],["Band_A","540..670"],["Band_E","665..770"],["Band_E","865..935"]])];
}
return {VERSION,STATUS,LABELS,parseLocation,parseGB,audit,csv,demo};
});
