import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [w,n]=process.argv.slice(2).map(Number),FPS=25;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});
await p.goto('file:///tmp/film/film.html');await p.evaluate(()=>document.fonts.ready);
const N=Math.round(await p.evaluate(()=>DUR)*FPS),a=Math.floor(N*w/n),z=Math.floor(N*(w+1)/n);
const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','ultrafast','-crf','12','-threads','1','-pix_fmt','yuv420p',`/tmp/film/${process.argv[4]??"p"}${w}.mp4`],{stdio:['pipe','inherit','inherit']});
const t0=Date.now();
for(let i=a;i<z;i++){await p.evaluate(t=>frame(t),i/FPS+.001);const j=await p.screenshot({type:'jpeg',quality:93});if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r));if(i%200===0)console.log(w,i-a,'/',z-a,((Date.now()-t0)/1000).toFixed(0)+'s')}
f.stdin.end();await new Promise(r=>f.on('close',r));console.log('FINI',w);await b.close();
