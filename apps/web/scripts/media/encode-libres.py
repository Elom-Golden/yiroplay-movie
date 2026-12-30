"""
Réencode un film libre pour public/demo/libres/<id>/ (HLS fMP4, un fichier par qualité, son à part)
et tire ses deux affiches d'une image du film.

Usage : python3 scripts/media/encode-libres.py <id> <source.mp4> <seconde de l'image> [centre horizontal 0..1]
Fiches, crédits et licences : src/data/libres.ts
"""
import json, pathlib, re, subprocess, sys

film, src, still = sys.argv[1], sys.argv[2], sys.argv[3]
cx = float(sys.argv[4]) if len(sys.argv) > 4 else .5
OUT = pathlib.Path(__file__).resolve().parents[2] / 'public' / 'demo' / 'libres' / film
OUT.mkdir(parents=True, exist_ok=True)
QUALITIES = {'240p': (426, 29, 260), '360p': (640, 28, 520), '720p': (1280, 30, 1500)}  # largeur, CRF, débit maximal (kb/s)


def ff(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], check=True)


info = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', src]))
v = next(s for s in info['streams'] if s['codec_type'] == 'video')
if float(v.get('duration') or info['format']['duration']) > 900:  # film long : fichiers sous la limite de 100 Mo de GitHub
    QUALITIES = {'240p': (426, 30, 220), '360p': (640, 30, 400), '480p': (854, 30, 480)}
fps = eval(v['r_frame_rate'], {'__builtins__': {}})
gop = round(fps * 4)


def hls(name):
    return ['-f', 'hls', '-hls_time', 4, '-hls_playlist_type', 'vod', '-hls_segment_type', 'fmp4', '-hls_flags', 'single_file+independent_segments', '-hls_segment_filename', OUT / f'{name}.mp4', OUT / f'{name}.m3u8']


args = ['-i', src]
for q, (w, crf, rate) in QUALITIES.items():
    args += ['-map', '0:v:0', '-vf', f'scale={w}:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-maxrate', f'{rate}k', '-bufsize', f'{rate * 2}k',
             '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-g', gop, '-keyint_min', gop, '-sc_threshold', 0, *hls(q)]
args += ['-map', '0:a:0', '-c:a', 'aac', '-b:a', '96k', '-ac', 2, *hls('audio')]
ff(*args)


def rate(name):
    """(débit de pointe, débit moyen) lus dans la liste."""
    t = (OUT / f'{name}.m3u8').read_text()
    seg = [(float(d), int(n)) for d, n in re.findall(r'#EXTINF:([\d.]+),.*?\n#EXT-X-BYTERANGE:(\d+)@', t)]
    full = [n * 8 / d for d, n in seg if d > 1]
    return max(full), sum(n for _, n in seg) * 8 / sum(d for d, _ in seg)


ap, aa = rate('audio')
lines = ['#EXTM3U', '#EXT-X-VERSION:7', '#EXT-X-INDEPENDENT-SEGMENTS', '#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Original",DEFAULT=YES,AUTOSELECT=YES,CHANNELS="2",URI="audio.m3u8"']
for q in ('360p', '240p', next(reversed(QUALITIES))):  # la première est celle du démarrage
    s = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', OUT / f'{q}.mp4']))['streams'][0]
    p, a = rate(q)
    lines += [f'#EXT-X-STREAM-INF:BANDWIDTH={round(p + ap)},AVERAGE-BANDWIDTH={round(a + aa)},CODECS="avc1.4d40{s["level"]:02x},mp4a.40.2",RESOLUTION={s["width"]}x{s["height"]},FRAME-RATE={fps:.3f},NAME="{q}",AUDIO="audio"', f'{q}.m3u8']
(OUT / 'master.m3u8').write_text('\n'.join(lines) + '\n')

ff('-ss', still, '-i', src, '-frames:v', 1, '-q:v', 4, OUT / 'paysage.jpg')
ff('-ss', still, '-i', src, '-frames:v', 1, '-vf', f"crop=trunc(ih*2/3/2)*2:ih:(iw-ow)*{cx}:0,scale=480:720", '-q:v', 4, OUT / 'affiche.jpg')
print(film, {q: round(sum(x) / 2 / 1000) for q, x in ((q, rate(q)) for q in QUALITIES)}, 'ko :', sum(f.stat().st_size for f in OUT.iterdir()) // 1024)
