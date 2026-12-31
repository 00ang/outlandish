// Makes data.json: the coast of each country in the set, its neighbours, rivers, lakes and ice.
// Sources: world-atlas (Natural Earth 1:10m and 1:50m) and Natural Earth physical layers saved in NE_DIR.
import fs from 'fs';import {feature} from 'topojson-client';import {geoArea,geoBounds} from 'd3-geo';
const NE=process.env.NE_DIR,read=f=>JSON.parse(fs.readFileSync(f));
const atlas=r=>{const t=read(`node_modules/world-atlas/countries-${r}.json`);return feature(t,t.objects.countries).features};
const hi=atlas('10m'),lo=atlas('50m');
// name: [box to keep, decimals for the close view, smallest river rank, smallest island]
const BOX={China:[[73,18,135,54],2,4,1e-6],Jamaica:[[-78.6,17.6,-76,18.7],3,9],Malta:[[14,35.7,14.7,36.2],3,9],Ghana:[[-3.5,4.5,1.4,11.3],3,7],Estonia:[[21.5,57.4,28.4,59.9],3,9],
France:[[-5.5,41.2,10,51.3],3,6],Chile:[[-77,-56.5,-66,-17],2,5,1e-6],Thailand:[[97,5.5,106,20.6],3,7],Turkey:[[25.5,35.7,45,42.3],3,6],Canada:[[-141.5,41,-52,84],2,3,4e-6],
Samoa:[[-173,-14.2,-171.2,-13.3],3,9],Poland:[[14,49,24.3,55],3,7],Indonesia:[[94.5,-11.5,141.5,6.5],2,6,1e-6],Egypt:[[24.5,21.8,37,31.8],3,7],Japan:[[128.5,30,146.5,46],3,7],
Finland:[[19,59.5,32,70.3],3,7],Morocco:[[-13.5,27.5,-0.9,36],3,7],Colombia:[[-79.5,-4.5,-66.5,13],3,6],Spain:[[-9.6,35.9,4.5,44],3,6],Iceland:[[-25,63,-13,67],3,9],
Brazil:[[-74.5,-34,-34,6],2,4,1e-6],India:[[68,6,97.6,36],2,5,1e-6],Denmark:[[7.8,54.4,15.4,58],3,9],Panama:[[-83.2,7,-77,9.8],3,9],Sweden:[[10.5,55,24.5,69.5],3,6],
Peru:[[-82,-18.6,-68.5,0.1],3,5],Germany:[[5.5,47,15.2,55.2],3,6],Kenya:[[33.7,-4.9,42,5.2],3,7],Ecuador:[[-81.5,-5.2,-75,1.6],3,7],Australia:[[112,-44.5,154.5,-9.5],2,5],
Belgium:[[2.4,49.4,6.5,51.6],3,9],Qatar:[[50.6,24.4,51.8,26.3],3,9],Tunisia:[[7.4,30,11.7,37.5],3,7],Uruguay:[[-58.6,-35.1,-53,-30],3,7],Portugal:[[-9.8,36.8,-6,42.3],3,7],
Cuba:[[-85.2,19.6,-74,23.4],3,7],Romania:[[20,43.5,30,48.4],3,7],Madagascar:[[43,-25.8,50.7,-11.8],3,7],Lithuania:[[20.8,53.8,27,56.6],3,9],Tanzania:[[29.2,-11.9,40.6,-0.9],3,7]};
const polys=g=>g.type=='Polygon'?[g.coordinates]:g.coordinates;
const inside=(b,[w,s,e,n])=>b[1][0]>w&&b[0][0]<e&&b[1][1]>s&&b[0][1]<n;
const round=(ring,d)=>{const o=[];for(const p of ring){const q=[+p[0].toFixed(d),+p[1].toFixed(d)],l=o.at(-1);if(!l||l[0]!=q[0]||l[1]!=q[1])o.push(q)}return o};
function tidy(ps,box,d,min){const out=[];for(const p of ps){const r=p.map(x=>round(x,d)).filter(x=>x.length>3);if(!r.length)continue;const P={type:'Polygon',coordinates:r},a=geoArea(P);if(a<min||a>6)continue;if(!inside(geoBounds(P),box))continue;out.push(r)}return out}
const layer=n=>read(`${NE}/${n}.json`).features.filter(f=>f.geometry);
const rivers=[...layer('ne_10m_rivers_lake_centerlines'),...layer('ne_10m_rivers_europe'),...layer('ne_10m_rivers_australia')],lakes=[...layer('ne_10m_lakes'),...layer('ne_10m_lakes_europe')],ice=layer('ne_10m_glaciated_areas');
// Usage: NE_DIR=... node tools/make-data.mjs 2026-12-28 [more dates]
for(const date of process.argv.slice(2)){const day=read(`days/${date}.json`),out={};
for(const q of day.rounds){const name=q.country,[box,d,rank,min=1e-8]=BOX[name],own=f=>f.properties.name==name,v=q.view[3],X=v[2]/222/Math.cos(v[1]*Math.PI/180)*1.7,Y=v[3]/222*1.7,win=[v[0]-X,v[1]-Y,v[0]+X,v[1]+Y];
 const hit=([x,y])=>x>box[0]&&x<box[2]&&y>box[1]&&y<box[3],R=[];
 for(const f of rivers){if((f.properties.scalerank??9)>rank)continue;for(const l of f.geometry.type=='LineString'?[f.geometry.coordinates]:f.geometry.coordinates){let run=[];for(const p of l){if(hit(p))run.push(p);else{if(run.length>1)R.push(round(run,2));run=[]}}if(run.length>1)R.push(round(run,2))}}
 out[name]={hi:tidy(polys(hi.find(own).geometry),box,d,min),lo:tidy(polys(lo.find(own).geometry),box,2,Math.max(1e-7,min)),
  near:lo.filter(f=>!own(f)).flatMap(f=>tidy(polys(f.geometry),win,2,3e-6)),rivers:R,
  lakes:lakes.filter(f=>(f.properties.scalerank??9)<=(rank>5?5:2)).flatMap(f=>tidy(polys(f.geometry),box,Math.min(d,2),1e-6)),
  ice:name=='Iceland'?ice.flatMap(f=>tidy(polys(f.geometry),box,3,1e-9)).filter(p=>p[0].every(hit)):[]};
 if(!q.view[2]){const p=out[name].lo.flat(2),x=p.map(c=>c[0]),y=p.map(c=>c[1]),a=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)],m=(a[1]+a[3])/2;q.view[2]=[(a[0]+a[2])/2,m,(a[2]-a[0])*111*Math.cos(m*Math.PI/180),(a[3]-a[1])*111].map(n=>+n.toFixed(1))}
 console.log(date,name,Object.entries(out[name]).map(([k,v])=>k+' '+(JSON.stringify(v).length/1024|0)+'K').join(', '))}
fs.writeFileSync(`maps/${date}.json`,JSON.stringify(out));fs.writeFileSync(`days/${date}.json`,JSON.stringify(day,null,1));console.log(date,(fs.statSync(`maps/${date}.json`).size/1024|0)+'K')}
