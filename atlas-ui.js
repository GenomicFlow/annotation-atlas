"use strict";
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat("en-US").format(n),pct=(n,d)=>(100*n/d).toFixed(1)+"%";
const color={"neither":"#394c65","a-only":"#55ecd1","b-only":"#b5a2ff","shared-type":"#4dd7a9","different-types":"#ff7897"};
const NS="http://www.w3.org/2000/svg";
let rec=[null,null],rawNames=["",""],result=null,page=0,demo=false,runId=[0,0];
function text(el,s){el.textContent=String(s);return el}
function make(tag,content,cls){const n=document.createElement(tag);if(content!=null)n.textContent=content;if(cls)n.className=cls;return n}
function el(tag,attrs={},content=""){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(content)n.textContent=content;return n}
function message(s,bad=false){text($("message"),s);$("message").classList.toggle("error",bad)}
function clear(){result=null;$("results").hidden=true;}
function loadDemo(){
 demo=true;runId=runId.map(x=>x+1);const names=["Fictional annotation A","Fictional annotation B"];rec=Atlas.demo().map((s,i)=>Atlas.parseGB(s,names[i]));rawNames=names;
 for(let i=0;i<2;i++){let tag=i?"B":"A";$("file"+tag).value="";text($("label"+tag),names[i]+" · 1,000 positions");}
 $("confirm").checked=true;run();
}
async function loadFile(i,event){
 const file=event.target.files?.[0];if(!file)return;
 if(demo){rec=[null,null];rawNames=["",""];runId=runId.map(x=>x+1);for(const t of ["A","B"])text($("label"+t),"Choose .gb / .gbk");}
 const token=++runId[i];clear();demo=false;rec[i]=null;$("confirm").checked=false;
 const tag=i?"B":"A";text($("label"+tag),"Reading "+file.name);
 try{if(file.size>20*1024*1024)throw Error("File exceeds 20 MiB.");const raw=await file.text();if(token!==runId[i])return;rec[i]=Atlas.parseGB(raw,file.name);rawNames[i]=file.name;text($("label"+tag),file.name+" · "+fmt(rec[i].length)+" positions · "+rec[i].features.length+" supported");message("Select both files and confirm the coordinate frame, then run the audit.");}
 catch(e){if(token!==runId[i])return;text($("label"+tag),"Import failed");message(e.message,true)}
}
function run(){
 clear();if(!rec[0]||!rec[1])return message("Load two supported annotation tables first.",true);
 try{result=Atlas.audit(rec[0],rec[1],$("confirm").checked);page=0;$("results").hidden=false;render();let n=rec.reduce((v,r)=>v+r.excluded.filter(x=>x.type!=="source").length,0);message(demo?"Fictional coordinate demonstration; no biological sequence.":n?"Audit complete with "+n+" unsupported non-source features excluded. Inspect exclusions.":"Coordinate audit complete. No sequence or qualifiers were used.",!!n)}
 catch(e){clear();message(e.message,true)}
}
function metric(label,value,caption){const e=make("div",null,"metric");e.append(make("small",label),make("b",value),make("span",caption));return e}
function kv(parent,k,v){const d=make("div",null,"kv");d.append(make("span",k),make("b",v));parent.append(d)}
function render(){
 const r=result,L=r.length;
 $("metrics").replaceChildren(metric("Shared axis",fmt(L),"declared positions"),metric("Coverage intersection",pct(r.intersection,L),fmt(r.intersection)+" mutually covered"),metric("Coverage Jaccard",r.jaccard==null?"—":(100*r.jaccard).toFixed(1)+"%","intersection ÷ union"),metric("Exact signatures",fmt(r.exact),"paired supplied features"));
 $("bars").replaceChildren();$("legend").replaceChildren();
 for(const status of Atlas.STATUS){
  const n=r.bases[status];let row=make("div",null,"bar-row"),top=make("div",null,"bar-label"),bg=make("div",null,"bar-bg"),fill=make("div",null,"bar-fill");
  top.append(make("span",Atlas.LABELS[status]),make("b",pct(n,L)+" · "+fmt(n)));fill.style.width=pct(n,L);fill.style.background=color[status];bg.append(fill);row.append(top,bg);$("bars").append(row);
  const label=make("span");const dot=make("i");dot.style.background=color[status];label.append(dot,document.createTextNode(Atlas.LABELS[status]));$("legend").append(label);
 }
 $("metadata").replaceChildren();for(const [i,t] of ["A","B"].entries()){const record=rec[i];kv($("metadata"),t+" record",record.record);kv($("metadata"),t+" topology declared",record.topology);kv($("metadata"),t+" covered positions",fmt(i?r.coverageB:r.coverageA));kv($("metadata"),t+" supported / supplied",record.features.length+" / "+record.featureCount);kv($("metadata"),t+" non-source exclusions",record.excluded.filter(x=>x.type!=="source").length);}
 $("exact").replaceChildren();kv($("exact"),"Paired exact signatures",fmt(r.exact));kv($("exact"),"Unpaired A",fmt(r.unmatchedA));kv($("exact"),"Unpaired B",fmt(r.unmatchedB));
 $("cursor").max=L;$("cursor").value=1;
 chart();selectCoord(1);
 $("filter").value="";renderTable();renderExcluded();
}
function point(x,r,L){const t=2*Math.PI*x/L-Math.PI/2;return [300+r*Math.cos(t),228+r*Math.sin(t)]}
function arc(start,end,r,L){const a=point(start,r,L),b=point(end,r,L);if(end-start>=L){const q=point(start+L/2,r,L);return "M"+a.join(",")+" A"+r+","+r+" 0 1 1 "+q.join(",")+" A"+r+","+r+" 0 1 1 "+a.join(",")}return "M"+a.join(",")+" A"+r+","+r+" 0 "+(end-start>L/2?1:0)+" 1 "+b.join(",")}
function chart(){
 const {length:L,runs}=result,svg=el("svg",{xmlns:NS,viewBox:"0 0 600 490",id:"chartsvg","font-family":"system-ui,Arial,sans-serif",role:"img","aria-label":"Three-track circular coordinate layout and linear status rail"});
 svg.append(el("title",{},"Annotation Atlas · supplied coordinate layout"),el("desc",{},"A and B coverage, overlap status, and a linear coordinate rail. Not a physical or biological model."));
 svg.append(el("rect",{width:600,height:490,rx:14,fill:"#0b1626"}));
 const defs=el("defs"),grad=el("radialGradient",{id:"halo"});grad.append(el("stop",{offset:"0%","stop-color":"#19354a"}),el("stop",{offset:"100%","stop-color":"#0b1626"}));defs.append(grad);svg.append(defs);
 svg.append(el("circle",{cx:300,cy:228,r:204,fill:"url(#halo)",stroke:"#1e3147"}));
 for(const radius of [171,142,113])svg.append(el("circle",{cx:300,cy:228,r:radius,fill:"none",stroke:"#25364a","stroke-width":21}));
 for(let i=0;i<12;i++){const a=point(i*L/12,188,L),b=point(i*L/12,196,L);svg.append(el("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:"#60738e","stroke-width":1}));}
 for(let i=0;i<4;i++){const a=point(i*L/4,211,L);svg.append(el("text",{x:a[0],y:a[1]+4,fill:"#9aadc6","font-size":10,"text-anchor":"middle"},fmt(Math.floor(i*L/4)+1)));}
 const exactDraw=runs.length<=5000;
 // The chart is hidden for huge run counts instead of silently aggregating exact coordinates.
 if(exactDraw)for(const r of runs){
  const c=color[r.status],activeA=r.status==="a-only"||r.status==="shared-type"||r.status==="different-types",activeB=r.status==="b-only"||r.status==="shared-type"||r.status==="different-types";
  for(const [rad,stroke,on,w] of [[171,"#55ecd1",activeA,16],[142,"#b5a2ff",activeB,16],[113,c,true,17]])if(on){
   const path=el("path",{d:arc(r.start,r.end,rad,L),fill:"none",stroke,"stroke-width":w,"data-start":r.start+1});
   path.append(el("title",{},fmt(r.start+1)+"–"+fmt(r.end)+" · "+Atlas.LABELS[r.status]));svg.append(path);
  }
  svg.append(el("rect",{x:45+510*r.start/L,y:450,width:510*(r.end-r.start)/L,height:14,fill:c,"data-start":r.start+1}));
 }
 svg.append(el("text",{x:300,y:210,"text-anchor":"middle",fill:"#9aadc6","font-size":10,"letter-spacing":2},"COORDINATE AXIS"));
 svg.append(el("text",{x:300,y:239,"text-anchor":"middle",fill:"#e9f2ff","font-size":30,"font-weight":700},fmt(L)));
 svg.append(el("text",{x:300,y:258,"text-anchor":"middle",fill:"#9aadc6","font-size":10},"DECLARED POSITIONS"));
 const trackColors=["#55ecd1","#b5a2ff","#4dd7a9"],trackLabels=["A COVERAGE","B COVERAGE","STATUS"];
 for(let i=0;i<3;i++){svg.append(el("rect",{x:15,y:17+i*17,width:9,height:9,rx:2,fill:trackColors[i]}),el("text",{x:30,y:25+i*17,fill:"#9aadc6","font-size":9,"letter-spacing":.8},trackLabels[i]));}
 svg.append(el("text",{x:45,y:439,fill:"#9aadc6","font-size":10},"LINEAR AXIS"),el("text",{x:555,y:439,fill:"#9aadc6","font-size":10,"text-anchor":"end"},exactDraw?"EXACT STATUS PARTITION":"DENSE LEDGER · VIEW TABLE"));
 svg.append(el("text",{x:45,y:481,fill:"#7790ac","font-size":9},"Annotation Atlas · GenomicFlow · github.com/GenomicFlow/annotation-atlas"));
 if(!exactDraw)svg.append(el("text",{x:300,y:290,fill:"#ffbd73","font-size":11,"text-anchor":"middle"},"Map suppressed: >5,000 exact runs. Export full ledger."));
 const cursor=el("g",{id:"mapcursor","pointer-events":"none"});cursor.append(el("line",{id:"cursorline",stroke:"#fff","stroke-width":1.5}),el("line",{id:"linearc",y1:442,y2:470,stroke:"#fff","stroke-width":1.4}));svg.append(cursor);
 svg.addEventListener("click",event=>{const target=event.target.closest("[data-start]");if(target)selectCoord(Number(target.getAttribute("data-start")))});
 $("chart").replaceChildren(svg);
}
function selectCoord(n){
 if(!result)return;n=Math.max(1,Math.min(result.length,n));$("cursor").value=n;text($("position"),fmt(n)+" / "+fmt(result.length));
 const runs=result.runs;let lo=0,hi=runs.length;while(lo<hi){const mid=(lo+hi)>>1;if(runs[mid].end<n)lo=mid+1;else hi=mid;}
 const r=runs[lo];text($("selected"),fmt(r.start+1)+"–"+fmt(r.end)+" · "+Atlas.LABELS[r.status]+" · "+fmt(r.end-r.start)+" positions.");
 const a=point(n-1,199,result.length),b=point(n-1,95,result.length),line=$("cursorline");if(line){for(const [k,v] of Object.entries({x1:a[0],y1:a[1],x2:b[0],y2:b[1]}))line.setAttribute(k,v);const x=45+510*(n-1)/result.length;for(const k of ["x1","x2"])$("linearc").setAttribute(k,x);}
}
function renderTable(){const filter=$("filter").value,data=filter?result.runs.filter(r=>r.status===filter):result.runs;const max=Math.max(0,Math.ceil(data.length/100)-1);page=Math.max(0,Math.min(page,max));$("rows").replaceChildren();
 for(const r of data.slice(page*100,(page+1)*100)){const tr=make("tr");tr.dataset.coordinate=r.start+1;for(const v of [fmt(r.start+1),fmt(r.end),fmt(r.end-r.start)])tr.append(make("td",v));const td=make("td",Atlas.LABELS[r.status]);td.style.color=color[r.status];tr.append(td);tr.onclick=()=>selectCoord(r.start+1);$("rows").append(tr)}
 text($("rowCount"),fmt(data.length)+" exact runs · 100 / page");text($("page"),(page+1)+" / "+(max+1));$("prev").disabled=!page;$("next").disabled=page===max;}
function renderExcluded(){$("excluded").replaceChildren();let total=0;for(let i=0;i<2;i++)for(const r of rec[i].excluded){total++;if(total>1000)continue;const tr=make("tr");for(const v of [i?"B":"A",r.type,r.location,r.reason])tr.append(make("td",v));$("excluded").append(tr)}text($("excludedCount"),"("+total+"; first 1,000 shown; full provenance)")}
function download(name,mime,contents){const url=URL.createObjectURL(new Blob([contents],{type:mime})),a=make("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
$("fileA").onchange=e=>loadFile(0,e);$("fileB").onchange=e=>loadFile(1,e);$("demo").onclick=loadDemo;$("run").onclick=run;$("confirm").onchange=()=>{if(!$("confirm").checked)clear();};
$("cursor").oninput=e=>selectCoord(Number(e.target.value));$("filter").onchange=()=>{page=0;renderTable()};$("prev").onclick=()=>{page--;renderTable()};$("next").onclick=()=>{page++;renderTable()};
for(const status of Atlas.STATUS){const o=make("option",Atlas.LABELS[status]);o.value=status;$("filter").append(o)}
$("csv").onclick=()=>download("annotation-atlas-intervals.csv","text/csv",Atlas.csv([["start_1based_inclusive","end_1based_inclusive","length","status"],...result.runs.map(r=>[r.start+1,r.end,r.end-r.start,r.status])]));
$("json").onclick=()=>download("annotation-atlas-provenance.json","application/json",JSON.stringify({software:"Annotation Atlas",version:Atlas.VERSION,canonical:"https://github.com/GenomicFlow/annotation-atlas",source:demo?"fictional demonstration":"user-supplied local metadata",coordinateFrameUserConfirmed:true,limitations:["No biological equivalence or physical topology proof.","No sequence or qualifier analysis.","Exact feature signatures are multisets of local segment coordinates, supplied strand markers and type, not biological truth.","Coverage excludes source and unsupported locations."],coordinates:"internal zero-based, end-exclusive",records:rec.map(r=>({name:r.name,record:r.record,declaredLength:r.length,declaredTopology:r.topology,features:r.features,excluded:r.excluded,featureCount:r.featureCount})),summary:result},null,2));
$("summary").onclick=()=>download("annotation-atlas-summary.csv","text/csv",Atlas.csv([["metric","value"],["declared_length",result.length],["coordinate_frame_user_asserted",true],["coverage_A",result.coverageA],["coverage_B",result.coverageB],["intersection",result.intersection],["union",result.union],["coverage_jaccard",result.jaccard],["exact_signature_pairs",result.exact],["unpaired_A",result.unmatchedA],["unpaired_B",result.unmatchedB],...Atlas.STATUS.map(x=>[x,result.bases[x]]),...rec.flatMap((r,i)=>[[i?"B_supported":"A_supported",r.features.length],[i?"B_excluded":"A_excluded",r.excluded.length],[i?"B_non_source_excluded":"A_non_source_excluded",r.excluded.filter(x=>x.type!=="source").length]])]));
$("svg").onclick=()=>download("annotation-atlas-coordinate-map.svg","image/svg+xml",new XMLSerializer().serializeToString($("chartsvg")));
loadDemo();
