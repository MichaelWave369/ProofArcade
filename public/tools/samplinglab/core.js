(function(root){"use strict";
const MOD=4294967296,SCHEMA="samplinglab369.backup.v1",NAMES=["AMBER","BLUE","CORAL","GREEN"];
function req(v,m){if(!v)throw Error(m);}
function keys(x,k){return !!x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).join(",")===k.join(",");}
function int(n,l,h){return Number.isSafeInteger(n)&&n>=l&&n<=h&&!Object.is(n,-0);}
function validate(x){req(keys(x,["seed","draws","weights"])&&int(x.seed,0,MOD-1)&&int(x.draws,1,10000)&&Array.isArray(x.weights)&&x.weights.length===4&&x.weights.every(n=>int(n,1,100)),"Invalid exact experiment bounds");return {seed:x.seed,draws:x.draws,weights:x.weights.slice()};}
function next(n){req(int(n,0,MOD-1),"Invalid PRNG state");return (Math.imul(1664525,n)+1013904223)>>>0;}
function draw(state,total){req(int(total,1,400),"Invalid choice bound");let threshold=MOD-MOD%total;for(let i=1;i<=64;i++){state=next(state);if(state<threshold)return {state,index:Math.floor(state/(threshold/total)),steps:i};}throw Error("Bounded rejection exhausted");}
function lane(config,weights){let state=config.seed,counts=[0,0,0,0],total=weights.reduce((a,b)=>a+b,0),steps=0;for(let i=0;i<config.draws;i++){let d=draw(state,total);state=d.state;steps+=d.steps;let v=d.index;for(let j=0;j<4;j++){if(v<weights[j]){counts[j]++;break;}v-=weights[j];}}return {weights:weights.slice(),total,counts,steps,lastState:state};}
function run(x){let config=validate(x);return {config,uniform:lane(config,[1,1,1,1]),weighted:lane(config,config.weights)};}
function verify(result){req(result&&keys(result,["config","uniform","weighted"]),"Invalid report");let r=run(result.config);req(JSON.stringify(r)===JSON.stringify(result),"Recomputed report differs");return r;}
function csv(result){let r=verify(result);return "category,uniform_counts,uniform_expected_numerator,uniform_expected_denominator,weighted_counts,weighted_expected_numerator,weighted_expected_denominator\r\n"+NAMES.map((n,i)=>[n,r.uniform.counts[i],r.config.draws,4,r.weighted.counts[i],r.config.draws*r.weighted.weights[i],r.weighted.total].join(",")).join("\r\n")+"\r\n";}
async function digest(s){return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");}
async function backup(r){let payload={schema:SCHEMA,authority:"NONE",report:verify(r)};return JSON.stringify({...payload,sha256:await digest(JSON.stringify(payload))});}
async function restore(s){req(typeof s==="string"&&s.length<=65536,"Backup size");let e=JSON.parse(s);req(keys(e,["schema","authority","report","sha256"])&&e.schema===SCHEMA&&e.authority==="NONE","Backup schema");let r=verify(e.report);req(await backup(r)===s,"Noncanonical or inconsistent backup");return r;}
function decode(b){req(b instanceof ArrayBuffer&&b.byteLength>0&&b.byteLength<=65536,"File size");return new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(b);}
const api={NAMES,validate,next,draw,run,verify,csv,backup,restore,decode};if(typeof module==="object")module.exports=api;else root.SamplingLab=api;
})(globalThis);
