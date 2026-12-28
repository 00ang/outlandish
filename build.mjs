// Builds the single-page game: fonts + script into public/index.html, and one file for each day
import fs from 'fs';import esbuild from 'esbuild';
// Each day is its own file, so a visit downloads one day's maps.
fs.rmSync('public',{recursive:true,force:true});fs.mkdirSync('public/days',{recursive:true});
const dates=fs.readdirSync('days').map(f=>f.slice(0,10)).sort();
for(const d of dates)fs.writeFileSync(`public/days/${d}.json`,JSON.stringify({...JSON.parse(fs.readFileSync(`days/${d}.json`)),maps:JSON.parse(fs.readFileSync(`maps/${d}.json`))}));
esbuild.buildSync({entryPoints:['app.js'],bundle:true,minify:true,format:'esm',target:'es2022',define:{DATES:JSON.stringify(dates)},outfile:'out.js'});
const font=[600,700,800].map(w=>`@font-face{font-family:Urbanist;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/urbanist/files/urbanist-latin-${w}-normal.woff2`).toString('base64')})}`).join('');
fs.writeFileSync('public/index.html',fs.readFileSync('page.html','utf8').replace('/*F*/',()=>font).replace('/*JS*/',()=>fs.readFileSync('out.js','utf8').replaceAll('</script','<\\/script')));
