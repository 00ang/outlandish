import {geoMercator,geoPath} from 'd3-geo';
const pad=n=>String(n).padStart(2,'0'),now=new Date(),iso=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
const date=DATES.filter(d=>d<=iso).pop()||DATES[0],$=s=>document.querySelector(s);
const TODAY=date==iso,on=TODAY?now:new Date(date+'T12:00');
$('#today').textContent=on.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
// when the days run out, say so, and never pass an old grid off as today's
if(!TODAY)$('#intro p').textContent='There’s no new grid today. This is the latest one.';
{const c=$('#globe'),x=c.getContext('2d'),n=1000;c.width=c.height=n;x.scale(10,10);x.beginPath();x.moveTo(0,0);x.lineTo(56,0);x.lineTo(56,44);x.lineTo(100,44);x.lineTo(100,100);x.lineTo(0,100);x.closePath();x.clip();x.fillStyle='#FE704E';const R=42,cx=44,cy=56,L=[-.42,-.74,.52],ti=.42;
 for(let a=-88;a<=88;a+=4.4){const f=a*Math.PI/180;for(let l=-180;l<180;l+=.5){const g=l*Math.PI/180,X=Math.cos(f)*Math.sin(g),y0=-Math.sin(f),z0=Math.cos(f)*Math.cos(g),Y=y0*Math.cos(ti)+z0*Math.sin(ti),Z=-y0*Math.sin(ti)+z0*Math.cos(ti);if(Z<.02)continue;const d=Math.max(0,X*L[0]+Y*L[1]+Z*L[2]),w=.34+1.05*Math.pow(d,1.25);x.beginPath();x.arc(cx+R*X,cy+R*Y,w*.78*Math.max(.35,Math.sqrt(Z)),0,7);x.fill()}}
 x.strokeStyle='#FE704E';x.lineWidth=.6;x.beginPath();x.arc(cx,cy,R-.3,0,7);x.stroke()}
const load=async()=>{for(let n=0;;n++){try{const r=await fetch(`days/${date}.json`);if(r.ok)return await r.json()}catch{}
 if(n)await new Promise(go=>{const b=$('#play');b.disabled=false;b.textContent='No connection. Try again';b.onclick=()=>{b.onclick=null;b.disabled=true;b.textContent='Loading';go()}})}};
const DAY=await load(),SET=DAY.rounds,DATA=DAY.maps;
const KEY='outlandish-'+DAY.date;
const NEAR=['A strip of coast','More of the coast','The whole outline','Where it is'],NAMES=['Missing word','Country'];
// one fixed scramble per round, so everyone gets the same letters
function scramble(t,n){const a=[...t];let r=n*7919+17;for(let i=a.length-1;i>0;i--){r=(r*1103515245+12345)%2147483648;const j=Math.floor(r/65536)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.join('')}
SET.forEach((q,i)=>{q.words=[q.word,q.country.toUpperCase()];q.pool??=scramble(q.words.join(''),i+1)});
/* ---------- the grid ---------- */
// a word is [round, 0 for the missing word or 1 for the country]
const AT={};let ROWS=0,COLS=0;
SET.forEach((q,i)=>{q.cells=q.words.map((w,a)=>{const [r,c,d]=DAY.grid[w];return [...w].map((ch,n)=>{const y=r+d*n,x=c+(1-d)*n,k=y+','+x;ROWS=Math.max(ROWS,y+1);COLS=Math.max(COLS,x+1);(AT[k]??={y,x,ch,in:[]}).in.push([i,a,n]);return k})})});
const fresh=()=>({i:0,w:SET.map(q=>q.word),r:SET.map(()=>({stage:0,misses:0,given:0,called:null,done:[false,false],lock:[[],[]]}))});
let day=fresh();try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.r)&&d.r.length==SET.length){
 // progress only counts for the story it was made on, so a story swapped in later starts fresh
 const w=d.w||DAY.was||SET.map(q=>q.word);d.r=d.r.map((r,i)=>w[i]==SET[i].word?r:fresh().r[i]);d.w=SET.map(q=>q.word);day=d}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(day))}catch{}};
const over=i=>day.r[i].done[0]&&day.r[i].done[1],found=()=>SET.filter((_,i)=>over(i)).length;
const known=k=>AT[k].in.some(([i,a])=>day.r[i].done[a]);
let P=SET[day.i],D=DATA[P.country];
let S;
function reset(){const r=day.r[day.i],tiles=[...P.pool].map((c,i)=>({c,id:i,at:null}));let fromGrid=0;
 S={stage:r.stage,active:0,tiles,slots:P.words.map(w=>Array(w.length).fill(null)),lock:P.words.map(w=>Array(w.length).fill(false)),done:[...r.done],misses:r.misses,given:r.given,called:r.called,busy:false,msg:''};
 P.words.forEach((w,a)=>[...w].forEach((c,n)=>{const g=known(P.cells[a][n]);if(g||r.done[a]||r.lock[a].includes(n)){const t=tiles.find(t=>!t.at&&t.c==c);t.at=[a,n];S.slots[a][n]=t.id;S.lock[a][n]=true;if(g&&!r.done[a])fromGrid++}}));
 S.order=tiles.filter(t=>!t.at).map(t=>t.id);S.active=S.done[0]?1:0;
 S.msg=fromGrid?`${fromGrid} ${fromGrid>1?'letters':'letter'} from the grid. Use the rest once.`:'Spell both. Every letter gets used once.'}
function save(){const r=day.r[day.i];Object.assign(r,{stage:Math.min(S.stage,2),misses:S.misses,given:S.given,called:S.called,done:[...S.done],lock:S.lock.map((l,a)=>l.flatMap((k,n)=>k&&!known(P.cells[a][n])?[n]:[]))});keep()}
/* ---------- map ---------- */
const cv=$('#map');let cam=null,anim=0;
const kOf=(v,W,H)=>Math.min(W/v[2],H/v[3])*6371*Math.cos(v[1]*Math.PI/180),kAt=(i,j)=>Math.sqrt(kOf(P.view[i],W,H)*kOf(P.view[j],W,H));
function target(){const v=P.view[S.stage],b=$('#plate').getBoundingClientRect();W=b.width;H=b.height;
 if(S.stage==2){const p=geoMercator().fitExtent([[14,12],[W-14,H-12]],MP('MultiPolygon',D.lo)),c=p.invert([W/2,H/2]);return{x:c[0],y:c[1],k:p.scale()}}
 return{x:v[0],y:v[1],k:kOf(v,W,H)}}
function go(now){if(!$('#plate').offsetWidth)return;const t=target(),f=cam||t,t0=performance.now(),dur=now||!cam||matchMedia('(prefers-reduced-motion: reduce)').matches?0:480;
 cancelAnimationFrame(anim);
 const step=()=>{const u=dur?Math.min(1,(performance.now()-t0)/dur):1,e=1-Math.pow(1-u,3);
 const k=Math.exp(Math.log(f.k)+(Math.log(t.k)-Math.log(f.k))*e);
 const r=Math.abs(f.k-t.k)<1?e:(1/k-1/f.k)/(1/t.k-1/f.k);
 cam={k,x:f.x+(t.x-f.x)*r,y:f.y+(t.y-f.y)*r};draw(u<1);if(u<1)anim=requestAnimationFrame(step)};step();}
const MP=(t,c)=>({type:t,coordinates:c});
let W=0,H=0;
function proj(){return geoMercator().scale(cam.k).center([cam.x,cam.y]).translate([W/2,H/2]).clipExtent([[-40,-40],[W+40,H+40]])}
function draw(moving){const b=$('#plate').getBoundingClientRect();W=b.width;H=b.height;if(!W)return;
 const css=getComputedStyle(document.documentElement),ink=css.getPropertyValue('--land'),paper=css.getPropertyValue('--paper');
 const far=S.stage==3&&cam.k<kAt(2,3),land=MP('MultiPolygon',moving||cam.k<kAt(1,2)?D.lo:D.hi),near=MP('MultiPolygon',D.near);
 const R=Math.min(3,devicePixelRatio||2);
 if(cv.width!=W*R|0||cv.height!=H*R|0){cv.width=W*R;cv.height=H*R}
 const x=cv.getContext('2d');x.setTransform(R,0,0,R,0,0);x.clearRect(0,0,W,H);const p=geoPath(proj(),x),path=g=>{x.beginPath();p(g)};
 const rip=far?[3,6.5,10.5,15]:[3,6.5,10.5,15,20,25.5,31.5,38,45,52.5,60.5,69];x.lineJoin='round';
 const shore=css.getPropertyValue('--shore'),sc=shore.match(/\w\w/g).map(h=>parseInt(h,16)),pc=paper.match(/\w\w/g).map(h=>parseInt(h,16));
 const p2=new Path2D();{const q=geoPath(proj(),p2);q(land)}
 for(let i=rip.length-1;i>=0;i--){const t=1-i/rip.length,k=.16+.62*t,lw=.7+.75*t;x.strokeStyle=`rgb(${sc.map((v,j)=>Math.round(pc[j]+(v-pc[j])*k))})`;x.lineWidth=2*rip[i]+lw;x.stroke(p2);x.strokeStyle=paper;x.lineWidth=2*rip[i]-lw;x.stroke(p2)}
 path(near);x.lineJoin='round';
 if(far){x.fillStyle=paper;x.fill();x.strokeStyle=ink;x.lineWidth=1;x.stroke()}
 else{x.fillStyle=x.strokeStyle=css.getPropertyValue('--near');x.lineWidth=2.5;x.fill();x.stroke()}
 x.fillStyle=ink;x.fill(p2);
 if(!far){x.save();x.clip(p2);x.strokeStyle=paper;x.lineCap='round';x.lineWidth=.8;path(MP('MultiLineString',D.rivers));x.stroke();
 x.fillStyle=paper;path(MP('MultiPolygon',D.lakes));x.fill();
 x.fillStyle=css.getPropertyValue('--ice');path(MP('MultiPolygon',D.ice));x.fill();x.restore()}
 else{x.font='700 13px Urbanist';x.fillStyle='#fff';x.textAlign='center';const pr=proj();for(const l of P.labels){const q=pr([l[1],l[2]]),m=x.measureText(l[0]).width/2+4;if(q&&q[0]>m&&q[0]<W-m&&q[1]>14&&q[1]<H-8){x.strokeStyle=paper;x.lineWidth=4;x.strokeText(l[0],...q);x.fillText(l[0],...q)}}}
 const per=cam.k/(6371*Math.cos(cam.y*Math.PI/180)),nice=[10,20,50,100,200,500,1000,2000].filter(n=>n*per<=88).pop()||10;
 $('#bar').style.width=nice*per+'px';$('#km').textContent=nice.toLocaleString('en-US')+' km';$('#cap').textContent=NEAR[S.stage];
}
/* ---------- keys ---------- */
const amp={},press=[];let kr=0,clock=()=>performance.now(),last=0;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function kick(){if(!kr){last=clock();kr=requestAnimationFrame(tick)}}
function tick(){kr=0;const n=clock(),dt=Math.min(60,n-last);last=n;let live=false;
 for(const t of S.tiles){const to=t.at?0:1,a=amp[t.id]??to;let v=a+(to-a)*(calm?1:1-Math.exp(-dt/95));if(Math.abs(v-to)<.004)v=to;else live=true;amp[t.id]=v}
 while(press.length&&n-press[0].t>900)press.shift();if(press.length)live=true;
 paintKeys(n);if(live){kr=requestAnimationFrame(tick)}}
function paintKeys(n){const tr=$('#tray'),c=$('#under');if(!tr.offsetWidth)return;const B0=tr.getBoundingClientRect(),pad=40,B={left:B0.left,top:B0.top-pad},w=B0.width,h=B0.height+2*pad,R=Math.min(3,devicePixelRatio||2);
 if(c.width!=(w*R|0)||c.height!=(h*R|0)){c.width=w*R;c.height=h*R}
 const x=c.getContext('2d');x.setTransform(R,0,0,R,0,0);x.clearRect(0,0,w,h);
 const cells=[...document.querySelectorAll('.tile')].map(b=>{const r=b.getBoundingClientRect();return{id:+b.dataset.t,x:r.left-B.left,y:r.top-B.top,w:r.width,h:r.height}});
 const sea=[12,43,85],sky=[169,210,245],mix=k=>`rgb(${sea.map((v,i)=>Math.round(v+(sky[i]-v)*k))})`;
 const L=cells.map(q=>({...q,c:S.tiles[q.id].c,a:amp[q.id]??1,cx:q.x+q.w/2,cy:q.y+q.h/2}));
 const g=4,nx=Math.ceil(w/g)+1,ny=Math.ceil(h/g)+1,f=new Float32Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const X=i*g,Y=j*g;let sum=400;for(const q of L){if(q.a<.02)continue;const dx=Math.max(0,Math.abs(X-q.cx)-q.w*.5),dy=Math.max(0,Math.abs(Y-q.cy)-q.h*.5);{const z=Math.hypot(dx,dy)+(1-q.a)*42;if(z<sum)sum=z}}
 let v=sum;for(const p of press){const u=(n-p.t)/900,d=Math.hypot(X-p.x,Y-p.y)-u*170;v+=7*(1-u)*Math.exp(-d*d/500)*Math.sin(d/6)}f[j*nx+i]=v}
 for(let z=0;z<3;z++){const o=f.slice();for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){let m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)m+=o[(j+b)*nx+i+a];f[j*nx+i]=m/9}}
 const E=(l,fill)=>{x.beginPath();for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const A=f[j*nx+i]-l,B1=f[j*nx+i+1]-l,C=f[(j+1)*nx+i+1]-l,D1=f[(j+1)*nx+i]-l,v=[A,B1,C,D1],P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
 const nneg=v.filter(z=>z<0).length;if(!nneg)continue;if(nneg==4){if(fill)x.rect(i*g,j*g,g,g);continue}const poly=[],cut=[];
 for(let e=0;e<4;e++){const m=(e+1)%4;if(v[e]<0)poly.push(P[e]);if((v[e]<0)!=(v[m]<0)){const t=v[e]/(v[e]-v[m]),c=[P[e][0]+(P[m][0]-P[e][0])*t,P[e][1]+(P[m][1]-P[e][1])*t];poly.push(c);cut.push(c)}}
 if(fill){poly.forEach((c,z)=>z?x.lineTo(c[0]*g,c[1]*g):x.moveTo(c[0]*g,c[1]*g));x.closePath()}else for(let z=0;z+1<cut.length;z+=2){x.moveTo(cut[z][0]*g,cut[z][1]*g);x.lineTo(cut[z+1][0]*g,cut[z+1][1]*g)}}fill?x.fill():x.stroke()};
 x.fillStyle='rgba(120,170,240,.13)';E(8,true);x.lineCap='round';[8,14,21,29,38].forEach((l,i)=>{x.strokeStyle=mix([.6,.36,.24,.15,.09][i]);x.lineWidth=[1.3,1,.9,.8,.7][i];E(l,false)});
 x.font='700 30px Urbanist';x.textAlign='center';x.textBaseline='alphabetic';for(const q of L){if(q.a<.02)continue;x.globalAlpha=q.a;x.fillStyle='#fff';x.fillText(q.c,q.cx,q.cy+10.6)}x.globalAlpha=1}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.tile');if(!b||b.disabled||calm)return;const r=b.getBoundingClientRect(),B=$('#tray').getBoundingClientRect();press.push({x:r.left-B.left+r.width/2,y:r.top-B.top+r.height/2+40,t:clock()});kick()});
/* ---------- play ---------- */
const other=i=>1-i;
function place(id){const a=S.active,s=S.slots[a],i=s.indexOf(null);if(S.busy||i<0||S.done[a])return;const t=S.tiles[id];if(t.at)return;t.at=[a,i];s[i]=id;if(s.indexOf(null)<0)check(a);ui()}
function lift(a,i){const id=S.slots[a][i];S.active=a;if(id!=null&&!S.lock[a][i]&&!S.busy){S.slots[a][i]=null;S.tiles[id].at=null}ui()}
function back(){const a=S.active;for(let i=S.slots[a].length-1;i>=0;i--)if(S.slots[a][i]!=null&&!S.lock[a][i]){lift(a,i);return}}
function check(a){const w=P.words[a],ok=S.slots[a].map((id,i)=>S.tiles[id].c==w[i]);
 if(ok.every(Boolean)){S.done[a]=true;S.lock[a].fill(true);if(a==1)S.called=S.stage;
 if(S.done[other(a)]){S.stage=3;S.msg='';save();ui();go();return}
 S.active=other(a);if(S.stage<2)S.stage++;S.msg=a==0?'That is the word. The map pulls back.':'Named it. Now finish the story.';save();go()}
 else{S.misses++;S.busy=true;const n=ok.filter(Boolean).length;S.msg=n?`${n} in the right place. ${n>1?'They stay':'It stays'}.`:'Not that. The letters go back.';
 ok.forEach((o,i)=>S.lock[a][i]=S.lock[a][i]||o);save();
 setTimeout(()=>{S.slots[a].forEach((id,i)=>{if(!S.lock[a][i]){S.tiles[id].at=null;S.slots[a][i]=null}});S.busy=false;ui()},700)}}
function help(){if(S.busy)return;if(S.stage<2){S.stage++;S.msg='A little more map.';save();ui();go();return}
 const a=S.active,w=P.words[a];S.slots[a].forEach((id,i)=>{if(id!=null&&!S.lock[a][i]){S.tiles[id].at=null;S.slots[a][i]=null}});
 const i=S.slots[a].indexOf(null);let t=S.tiles.find(t=>!t.at&&t.c==w[i]);
 if(!t){const b=other(a);const j=S.slots[b].findIndex((id,j)=>id!=null&&!S.lock[b][j]&&S.tiles[id].c==w[i]);t=S.tiles[S.slots[b][j]];S.slots[b][j]=null}
 t.at=[a,i];S.slots[a][i]=t.id;S.lock[a][i]=true;S.given++;S.msg='One letter, given.';save();if(S.slots[a].indexOf(null)<0)check(a);ui()}
function shuffle(){const o=S.order;for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}ui()}
const HOW=['Called it from the coast.','Called it from a corner of the map.','Called it from the whole outline.'];
const tally=S=>[S.misses?`${S.misses} ${S.misses>1?'misses':'miss'}`:'No misses',S.given?`${S.given} ${S.given>1?'letters':'letter'} given`:''].filter(Boolean).join(', ')+'.';
function ui(){const fin=S.done[0]&&S.done[1];
 document.body.classList.toggle('fin',fin);
 $('#blank').textContent=S.done[0]?(P.shown||P.word.toLowerCase()):'';$('#blank').className=S.done[0]?'ok':'';
 $('#rows').innerHTML=P.words.map((w,a)=>`<div><div class="lab">${NAMES[a]}<span>${S.done[a]?'':w.length+' letters'}</span></div><div class="slots" style="--n:${w.length}">${[...w].map((_,i)=>{const id=S.slots[a][i],k=S.lock[a][i],next=S.active==a&&S.slots[a].indexOf(null)==i; return `<button class="slot ${k?'lock':''} ${next?'next':''}" data-s="${a},${i}" aria-label="${NAMES[a]}, letter ${i+1}${id!=null?', '+S.tiles[id].c:', empty'}">${id!=null?S.tiles[id].c:''}</button>`}).join('')}</div></div>`).join('');
 $('#msg').textContent=S.msg;
  const n=S.order.length,rows=n>8?3:n>4?2:1,cols=Math.ceil(n/rows),long=n%rows||rows,key=id=>{const t=S.tiles[id];return `<button class="tile" data-t="${id}" ${t.at?'disabled aria-label="used"':''}>${t.at?'':t.c}</button>`};let from=0;
 $('#keys').style.setProperty('--c',Math.max(5,cols));$('#keys').innerHTML=Array.from({length:rows},(_,r)=>r).map(r=>{const c=r<long?cols:cols-1,part=S.order.slice(from,from+=c);return `<div>${part.map(key).join('')}</div>`}).join('');kick();
 $('#help').textContent=S.stage<2?'More map':'Give a letter';
 if(fin){$('#verdict').textContent=HOW[S.called];$('#tally').textContent=tally(S);$('#next').textContent=found()<SET.length?'Back to the grid':'See the whole grid'}
}
/* ---------- the day ---------- */
function round(){P=SET[day.i];D=DATA[P.country];cam=null;press.length=0;for(const k in amp)delete amp[k];reset();if(over(day.i))S.stage=3;keep();
 const [a,b]=P.story.split('{}');$('#story').innerHTML=a+'<span id="blank"></span>'+b;$('#told').innerHTML=a+`<mark>${(P.shown||P.word.toLowerCase())}</mark>`+b;
 $('#more2').textContent=P.more;$('#src').textContent='Source: '+P.source[0];$('#src').href=P.source[1];
 const h=$('#card h2');h.textContent=P.country;h.style.setProperty('--len',P.country.length);
 show('app');ui();go(1);kick();scrollTo(0,0)}
function show(v){document.body.dataset.view=v}
const coast=()=>day.r.filter(r=>r.called==0).length,total=()=>tally(day.r.reduce((a,r)=>({misses:a.misses+r.misses,given:a.given+r.given}),{misses:0,given:0}));
const head=()=>{const n=coast(),t=SET.length;return n==t?'All five from the coast.':n?`${n} of ${t} from the coast.`:'All five found.'};
const SHORE=[[24,.13],[13,.28],[4.5,.62]],tone=k=>`rgb(${[12,43,85].map((v,i)=>Math.round(v+([169,210,245][i]-v)*k))})`;
function board(){show('grid');scrollTo(0,0);const all=found()==SET.length,b=$('#board');
 if(!all&&over(day.i))day.i=SET.findIndex((_,i)=>!over(i));
 document.body.classList.toggle('all',all);$('#count').textContent=`${found()} of ${SET.length}`;
 const box=$('#sea').getBoundingClientRect(),s=Math.max(22,Math.min(40,Math.floor(Math.min((box.width-42)/COLS,(box.height-30)/ROWS))));
 b.style.cssText=`--s:${s}px;width:${COLS*s}px;height:${ROWS*s}px`;
 const ks=Object.keys(AT),rects=ks.map(k=>`M${AT[k].x*s} ${AT[k].y*s}h${s}v${s}h${-s}z`).join('');
 b.innerHTML=`<svg aria-hidden="true" width="${COLS*s}" height="${ROWS*s}">${SHORE.map(([d,k])=>[[2*d+1.3,tone(k)],[2*d-1.3,'#0C2B55']].map(([w,c])=>`<path d="${rects}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`).join('')).join('')}</svg>`+
 ks.map(k=>{const q=AT[k],on=known(k),land=q.in.some(([i,a])=>a&&day.r[i].done[a]);return `<button class="cell ${on?(land?'land':'word'):''}" data-k="${k}" style="left:${q.x*s}px;top:${q.y*s}px">${on?q.ch:''}</button>`}).join('');
 pick(day.i)}
function pick(i){day.i=i;keep();const q=SET[i],all=found()==SET.length,o=over(i),r=day.r[i];
 for(const c of document.querySelectorAll('.cell')){const m=AT[c.dataset.k].in.filter(w=>w[0]==i),q=AT[c.dataset.k],on=known(c.dataset.k);
  c.classList.toggle('sw',!all&&m.some(w=>!w[1]));c.classList.toggle('sc',!all&&m.some(w=>w[1]));
  c.setAttribute('aria-label',`Row ${q.y+1}, column ${q.x+1}, ${on?q.ch:'empty'}`)}
 if(all){$('#end h2').textContent=head();$('#end p').textContent=total()+' Tap a word to read its story again.';picture();return}
 const [a,b]=q.story.split('{}');$('#tale').innerHTML=a+(r.done[0]?`<mark>${q.shown||q.word.toLowerCase()}</mark>`:'<u></u>')+b;
 const n=q.cells.flat().filter(known).length,t=q.cells.flat().length;
 $('#tip').textContent=o?q.country:found()||n?(n?`${n} of ${t} letters in place`:`${t} letters to find`):'Tap a word to choose a story';
 $('#solve').textContent=o?'Read the story':r.stage||r.misses||r.given||r.lock.some(l=>l.length)?'Keep solving':'Solve this one';thumb(q,r,o)}
function thumb(q,r,o){const c=$('#thumb'),R=Math.min(3,devicePixelRatio||2),w=c.clientWidth,h=c.clientHeight;if(!w)return;c.width=w*R;c.height=h*R;const x=c.getContext('2d');x.scale(R,R);
 const d=DATA[q.country],full=o||r.stage==2,v=q.view[r.stage],m=geoMercator();if(full)m.fitExtent([[8,8],[w-8,h-8]],MP('MultiPolygon',d.lo));else m.scale(Math.max(w/v[2],h/v[3])*6371*Math.cos(v[1]*Math.PI/180)).center([v[0],v[1]]).translate([w/2,h/2]).clipExtent([[-40,-40],[w+40,h+40]]);
 const p=new Path2D();geoPath(m,p)(MP('MultiPolygon',full?d.lo:d.hi));x.lineJoin='round';
 const rip=[2.5,5.5,9,13,17.5,22.5,28];for(let i=rip.length-1;i>=0;i--){const t=1-i/rip.length;for(const [e,c] of [[.45+.3*t,tone(.16+.6*t)],[-.45-.3*t,'#0C2B55']]){x.strokeStyle=c;x.lineWidth=2*rip[i]+e;x.stroke(p)}}
 const e=new Path2D();geoPath(m,e)(MP('MultiPolygon',d.near));x.fillStyle='#1C3C6C';x.fill(e);x.fillStyle='#008455';x.fill(p)}
// the picture people share: the finished grid with its letters taken out, so it gives nothing away
let shot=null;
function picture(){const c=document.createElement('canvas'),W=1080,H=1350,s=78;c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#0C2B55';x.fillRect(0,0,W,H);
 const X=(W-COLS*s)/2,Y=270,p=new Path2D();for(const k in AT)p.rect(X+AT[k].x*s,Y+AT[k].y*s,s,s);x.lineJoin='round';
 for(const [d,k] of SHORE)for(const [w,f] of [[2*d*2.4+3,tone(k)],[2*d*2.4-3,'#0C2B55']]){x.strokeStyle=x.fillStyle=f;x.lineWidth=w;x.stroke(p);x.fill(p)}
 for(const k in AT){x.fillStyle=AT[k].in.some(w=>w[1])?'#008455':'#2638C4';x.fillRect(X+AT[k].x*s+3,Y+AT[k].y*s+3,s-6,s-6)}
 x.fillStyle='#fff';x.font='800 92px Urbanist';x.fillText('Outlandish',76,150);x.font='700 38px Urbanist';x.fillText(head()+' '+total(),78,H-62);
 c.toBlob(b=>shot=b&&new File([b],'outlandish.png',{type:'image/png'}),'image/png')}
function share(b){const text=`Outlandish\n${head()} ${total()}\n${location.protocol=='https:'?location.origin:''}`.trim(),f=shot&&navigator.canShare?.({files:[shot]})?{text,files:[shot]}:{text};
 (navigator.share?navigator.share(f):navigator.clipboard.writeText(text).then(()=>{b.textContent='Copied'})).catch(()=>{})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.t)place(+d.t);else if(d.s)lift(...d.s.split(',').map(Number));
 else if(d.k){const w=AT[d.k].in.map(q=>q[0]),n=w.indexOf(day.i),i=w[(n+1)%w.length];if(found()==SET.length){day.i=w[0];round()}else pick(i)}
 else if(b.id=='shuf')shuffle();else if(b.id=='del')back();else if(b.id=='help')help();
 else if(b.id=='play'||b.id=='next'||b.id=='leave')board();else if(b.id=='solve')round();
 else if(b.id=='again'){day=fresh();keep();board()}
 else if(b.id=='share')share(b)});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||document.body.dataset.view!='app')return;if(e.key=='Backspace')back();else if(/^[a-z]$/i.test(e.key)){const t=S.tiles.find(t=>!t.at&&t.c==e.key.toUpperCase());if(t)place(t.id)}});
{const d=found();$('#play').disabled=false;$('#play').textContent=d>=SET.length?TODAY?'See today’s grid':'See the grid':d?`Keep going, ${d} of ${SET.length} done`:TODAY?'Play today’s grid':'Play this grid'}
// a tab left open overnight picks up the new day, unless a puzzle is under way
document.addEventListener('visibilitychange',()=>{const n=new Date(),t=`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}`,v=document.body.dataset.view;if(!document.hidden&&t!=iso&&(v=='intro'||found()==SET.length))location.reload()});
let wide=0;addEventListener('resize',()=>{if(document.body.dataset.view=='grid'&&(innerWidth+'x'+innerHeight)!=wide){wide=innerWidth+'x'+innerHeight;board()}});
document.fonts.ready.then(()=>{if(S){go(1);kick()}});new ResizeObserver(()=>{if(S&&document.body.dataset.view=='app'){go(1);kick()}}).observe($('#plate'));
