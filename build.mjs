// Builds the single-page game: map data + fonts + script into public/index.html
import fs from 'fs';import esbuild from 'esbuild';
esbuild.buildSync({entryPoints:['app.js'],bundle:true,minify:true,loader:{'.json':'json'},outfile:'out.js'});
const font=[600,700,800].map(w=>`@font-face{font-family:Urbanist;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/urbanist/files/urbanist-latin-${w}-normal.woff2`).toString('base64')})}`).join('');
fs.mkdirSync('public',{recursive:true});
fs.writeFileSync('public/index.html',fs.readFileSync('page.html','utf8').replace('/*F*/',()=>font).replace('/*JS*/',()=>fs.readFileSync('out.js','utf8').replaceAll('</script','<\\/script')));
