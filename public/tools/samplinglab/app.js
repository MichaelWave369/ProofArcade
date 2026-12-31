"use strict";
const C=SamplingLab,$=s=>document.getElementById(s),fields=["seed","draws","w0","w1","w2","w3"];let result=null,dirty=false,rev=0;
function msg(s){$("status").textContent=s;}
function invalidate(){rev++;$("json").value="";$("download").disabled=true;}
function vals(c){$("seed").value=c.seed;$("draws").value=c.draws;c.weights.forEach((v,i)=>$("w"+i).value=v);}
function commit(r){result=r;dirty=false;invalidate();if(r)vals(r.config);render();}
function render(){let box=$("cards");box.replaceChildren();$("summary").textContent=result?result.config.draws+" draws per lane / same initial seed / "+result.uniform.steps+" and "+result.weighted.steps+" generator steps.":"No experiment loaded.";if(result){for(let i=0;i<4;i++){let el=document.createElement("article");el.className="card";for(const [tag,t] of [["h3",C.NAMES[i]],["p","Uniform observed: "+result.uniform.counts[i]+" / "+result.config.draws],["p","Uniform ideal expected count: "+result.config.draws+"/4"],["p","Weighted observed: "+result.weighted.counts[i]+" / "+result.config.draws],["p","Weighted ideal expected count: "+(result.config.draws*result.weighted.weights[i])+"/"+result.weighted.total]]){let e=document.createElement(tag);e.textContent=t;el.append(e);}box.append(el);}}
for(const k of ["csv","backup"])$(k).disabled=!result||dirty;}
for(const k of fields)$(k).addEventListener("input",()=>{dirty=true;invalidate();render();msg("Draft changed; run or discard before export.")});
function n(id){let v=$(id).value;if(!/^(0|[1-9][0-9]*)$/.test(v))throw Error("Enter canonical whole number");return Number(v);}
$("run").onclick=()=>{try{commit(C.run({seed:n("seed"),draws:n("draws"),weights:[0,1,2,3].map(i=>n("w"+i))}));msg("Reproducible toy experiment complete.");}catch(e){msg("Refused: "+e.message+"; previous experiment preserved.")}};
const sample={seed:369,draws:100,weights:[1,2,3,4]};
$("sample").onclick=()=>{commit(C.run(sample));msg("Invented sample loaded.");};
$("discard").onclick=()=>{if(result)vals(result.config);else vals(sample);dirty=false;invalidate();render();msg("Draft discarded.");};
$("clear").onclick=()=>{if(result&&!confirm("Clear experiment?"))return;commit(null);vals(sample);msg("Cleared.");};
function dl(v,name,type){let u=URL.createObjectURL(new Blob([v],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),500);}
$("csv").onclick=()=>{if(result&&!dirty)dl(C.csv(result),"samplinglab-counts.csv","text/csv");};
$("backup").onclick=async()=>{try{if(!result||dirty)throw Error("Resolve draft");let n=rev,b=await C.backup(result);if(n!==rev||dirty)throw Error("Stale backup");$("json").value=b;$("download").disabled=false;msg("Exact backup ready.");}catch(e){msg("Refused: "+e.message)}};
$("download").onclick=()=>{if(!dirty&&$("json").value)dl($("json").value,"samplinglab.json","application/json");};
$("file").addEventListener("change",()=>{rev++;msg("File selected; not applied.");});
$("import").onclick=async()=>{try{let f=$("file").files[0],n=rev;if(!f||f.size<1||f.size>65536||dirty)throw Error("Select bounded backup and resolve draft");let r=await C.restore(C.decode(await f.arrayBuffer()));if(n!==rev||dirty||$("file").files[0]!==f)throw Error("Stale import");if(result&&!confirm("Replace current experiment?"))return;commit(r);msg("Verified backup replayed.");}catch(e){msg("Refused: "+e.message+"; previous experiment preserved.")}};
vals(sample);render();
