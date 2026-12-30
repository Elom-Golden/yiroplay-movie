/**
 * Fabrique les spots publicitaires FICTIFS de la démonstration (public/demo/spots/).
 * Motion design aux couleurs de Yiroplay + nappe sonore synthétisée : aucune ressource tierce.
 *
 * Usage : node scripts/media/build-spots.mjs   (depuis apps/web ; demande Playwright et ffmpeg)
 */
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = resolve('public/demo/spots');
const FPS = 25, W = 1280, H = 720;
const font = readFileSync('src/app/fonts/Montserrat[wght].ttf').toString('base64');
const logo = readFileSync('public/brand/logo-negatif.png').toString('base64');

// Chaque scène : [début, fin, html]. Les éléments .up montent et apparaissent l'un après l'autre.
const SPOTS = [
  {
    id: 'yiroplay-partout', sec: 12, chord: [196, 246.94, 293.66, 392], bg: ['#3AAA35', '#1F6B1C', '#0A1A0C'],
    scenes: [
      [0, 3.6, '<div class="k up">Lomé · Lagos · Dakar · Accra</div><div class="t up">Nos histoires<br><i>n’attendent plus.</i></div>'],
      [3.6, 7.4, '<div class="t up">Sur votre téléphone,<br>votre ordinateur,<br><i>votre télé.</i></div>'],
      [7.4, 12, `<img class="up" src="data:image/png;base64,${logo}" style="height:190px"><div class="k up" style="margin-top:34px;letter-spacing:.42em">Le cinéma africain, partout</div>`],
    ],
  },
  {
    id: 'cafe-zolane', sec: 15, chord: [174.61, 220, 261.63, 349.23], bg: ['#D98A3D', '#7A3B14', '#1C0D06'],
    scenes: [
      [0, 4, '<div class="k up">6 h 12, le quartier s’éveille</div><div class="t up">Ça sent bon<br><i>chez la voisine.</i></div>'],
      [4, 8.6, '<div class="cup up"><b></b></div><div class="s up">Torréfié doucement, servi brûlant.</div>'],
      [8.6, 15, '<div class="t up" style="font-size:120px">Café Zolané</div><div class="s up">Le matin commence ici.</div><div class="f up">Marque fictive · spot de démonstration</div>'],
    ],
  },
  {
    id: 'zemiko', sec: 10, chord: [220, 277.18, 329.63, 440], bg: ['#FF7A1A', '#6B1F3A', '#150A18'],
    scenes: [
      [0, 3.2, '<div class="t up">Encore<br><i>en retard ?</i></div>'],
      [3.2, 6, '<div class="road"><b></b></div><div class="s up" style="margin-top:220px">Un moto-taxi, un prix clair, un casque pour vous.</div>'],
      [6, 10, '<div class="t up" style="font-size:130px">Zemiko</div><div class="s up">La ville, à votre rythme.</div><div class="f up">Marque fictive · spot de démonstration</div>'],
    ],
  },
];

const html = (s) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:M;src:url(data:font/ttf;base64,${font});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;background:${s.bg[2]};color:#FBF7F0;font-family:M}
.bg{position:absolute;inset:-20%;background:radial-gradient(38% 46% at 50% 45%,${s.bg[0]},${s.bg[1]} 45%,${s.bg[2]} 85%)}
.sc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.t{font-weight:900;font-size:92px;line-height:1;letter-spacing:-.03em}.t i{font-weight:800;color:#FFD9A8}
.k{font-weight:500;font-size:24px;letter-spacing:.3em;text-transform:uppercase;margin-bottom:26px}.s{font-weight:600;font-size:34px;margin-top:30px}
.f{position:absolute;bottom:44px;font-size:18px;font-weight:600;opacity:.8}
.cup{width:230px;height:170px;border-radius:14px 14px 90px 90px;background:#FBF7F0;position:relative}.cup:after{content:"";position:absolute;right:-62px;top:22px;width:80px;height:84px;border:18px solid #FBF7F0;border-radius:50%}
.cup b{position:absolute;left:16px;right:16px;top:14px;height:22px;border-radius:50%;background:#4A230C;z-index:1}
.road{position:absolute;left:0;right:0;top:300px;height:10px;background:repeating-linear-gradient(90deg,#FBF7F0 0 90px,transparent 90px 150px)}.road b{position:absolute;top:-92px;width:190px;height:44px;border-radius:14px 70px 10px 30px;background:#FFD9A8}.road b:before,.road b:after{content:"";position:absolute;top:22px;width:66px;height:66px;border-radius:50%;border:12px solid #FBF7F0;background:#6B1F3A}.road b:before{left:-14px}.road b:after{right:-18px}
</style><div class="bg"></div>${s.scenes.map((x) => `<div class="sc">${x[2]}</div>`).join('')}
<script>
const S=${JSON.stringify(s.scenes.map((x) => [x[0], x[1]]))},D=${s.sec};const e=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
window.at=t=>{document.querySelector('.bg').style.transform='translate('+Math.sin(t/3)*6+'%,'+Math.cos(t/4)*4+'%) scale('+(1+t/D*.12)+')';
document.querySelectorAll('.sc').forEach((n,i)=>{const[a,b]=S[i],on=t>=a&&t<b;n.style.visibility=on?'visible':'hidden';if(!on)return;
const out=b>=D?1:1-e((t-b+.35)/.35);n.style.opacity=out;n.querySelectorAll('.up').forEach((u,k)=>{const p=e((t-a-k*.35)/.7);u.style.opacity=p;u.style.transform='translateY('+(1-p)*46+'px)'});
const r=n.querySelector('.road');if(r){r.style.backgroundPositionX=-(t-a)*520+'px';r.firstChild.style.left=(-15+(t-a)/(b-a)*105)+'%'}})};at(0)
</script>`;

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
// « node build-spots.mjs zemiko » ne refait que ce spot.
for (const s of SPOTS.filter((x) => !process.argv[2] || x.id === process.argv[2])) {
  const tmp = mkdtempSync(join(tmpdir(), 'spot-'));
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  writeFileSync(join(tmp, 'p.html'), html(s));
  await page.goto(`file://${join(tmp, 'p.html')}`);
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < s.sec * FPS; i++) {
    await page.evaluate((t) => window.at(t), i / FPS);
    await page.screenshot({ path: join(tmp, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  await page.close();
  // Nappe : accord arpégé, doux, avec fondus d'entrée et de sortie.
  const [a, b, c, d] = s.chord;
  const note = (f, k) => `0.11*sin(2*PI*${f}*t)*exp(-2.2*mod(t+${2 - k * 0.5}\\,2))`;
  const pad = `0.05*sin(2*PI*${a / 2}*t)+0.03*sin(2*PI*${b / 2}*t)`;
  const expr = [a, b, c, d].map((f, k) => note(f, k)).join('+') + '+' + pad;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(tmp, '%04d.jpg'), '-f', 'lavfi', '-i', `aevalsrc=${expr}:s=44100:d=${s.sec}`,
    '-af', `afade=t=in:d=0.4,afade=t=out:st=${s.sec - 1}:d=1`, '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '25', '-preset', 'slow', '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-movflags', '+faststart', '-t', String(s.sec), join(OUT, `${s.id}.mp4`)]);
  rmSync(tmp, { recursive: true });
  console.log(s.id, 'ok');
}
await browser.close();
