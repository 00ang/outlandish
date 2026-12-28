// Makes data.json: the coast of each country in the set, its neighbours, rivers, lakes and ice.
// Sources: world-atlas (Natural Earth 1:10m and 1:50m) and Natural Earth physical layers saved in NE_DIR.
import fs from 'fs';import {feature} from 'topojson-client';import {geoArea,geoBounds} from 'd3-geo';
const NE=process.env.NE_DIR,read=f=>JSON.parse(fs.readFileSync(f));
const atlas=r=>{const t=read(`node_modules/world-atlas/countries-${r}.json`);return feature(t,t.objects.countries).features};
const hi=atlas('10m'),lo=atlas('50m');
// [name, box to keep, decimals for the close view, window for neighbours, smallest river rank]
const SET=[['Norway',[4,57.5,31.5,71.5],3,[-25,44,60,78],7],['Italy',[6.5,35.4,18.8,47.2],3,[-20,25,45,60],7],['Mexico',[-118.5,14.4,-86.5,32.8],2,[-150,-15,-50,60],6],['Vietnam',[102,8,110,23.5],3,[75,-14,140,42],7],['Ireland',[-10.8,51.3,-5.9,55.5],3,[-30,38,20,68],9]];
const polys=g=>g.type=='Polygon'?[g.coordinates]:g.coordinates;
const inside=(b,[w,s,e,n])=>b[1][0]>w&&b[0][0]<e&&b[1][1]>s&&b[0][1]<n;
const round=(ring,d)=>{const o=[];for(const p of ring){const q=[+p[0].toFixed(d),+p[1].toFixed(d)],l=o.at(-1);if(!l||l[0]!=q[0]||l[1]!=q[1])o.push(q)}return o};
function tidy(ps,box,d,min){const out=[];for(const p of ps){const r=p.map(x=>round(x,d)).filter(x=>x.length>3);if(!r.length)continue;const P={type:'Polygon',coordinates:r},a=geoArea(P);if(a<min||a>6)continue;if(!inside(geoBounds(P),box))continue;out.push(r)}return out}
const layer=n=>read(`${NE}/${n}.json`).features.filter(f=>f.geometry);
const rivers=[...layer('ne_10m_rivers_lake_centerlines'),...layer('ne_10m_rivers_europe'),...layer('ne_10m_rivers_australia')],lakes=[...layer('ne_10m_lakes'),...layer('ne_10m_lakes_europe')],ice=layer('ne_10m_glaciated_areas');
const out={};
for(const [name,box,d,win,rank] of SET){const own=f=>f.properties.name==name;
 const hit=([x,y])=>x>box[0]&&x<box[2]&&y>box[1]&&y<box[3],R=[];
 for(const f of rivers){if((f.properties.scalerank??9)>rank)continue;for(const l of f.geometry.type=='LineString'?[f.geometry.coordinates]:f.geometry.coordinates){let run=[];for(const p of l){if(hit(p))run.push(p);else{if(run.length>1)R.push(round(run,Math.min(d,2)));run=[]}}if(run.length>1)R.push(round(run,Math.min(d,2)))}}
 out[name]={hi:tidy(polys(hi.find(own).geometry),box,d,1e-8),lo:tidy(polys(lo.find(own).geometry),box,2,1e-7),
  near:lo.filter(f=>!own(f)).flatMap(f=>tidy(polys(f.geometry),win,2,3e-6)),rivers:R,
  lakes:lakes.filter(f=>(f.properties.scalerank??9)<=5).flatMap(f=>tidy(polys(f.geometry),box,3,1e-6)),
  ice:name=='Norway'?ice.flatMap(f=>tidy(polys(f.geometry),box,3,1e-9)).filter(p=>p[0].every(hit)):[]};
 console.log(name,Object.entries(out[name]).map(([k,v])=>k+' '+(JSON.stringify(v).length/1024|0)+'K').join(', '))}
fs.writeFileSync('data.json',JSON.stringify(out));console.log(fs.statSync('data.json').size);
