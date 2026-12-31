"""
Génère les listes de lecture HLS (public/demo/<film>/) des deux films libres de la démonstration.

Les fichiers vidéo ne sont PAS copiés dans le dépôt : les listes pointent, par plages d'octets,
vers les MP4 fragmentés publiés par le projet Shaka Player (Google) sur Google Cloud Storage.
Pour héberger les films ailleurs : copier les MP4, changer BASE et relancer ce script.

Usage : python3 scripts/media/build-hls.py   (depuis apps/web)
"""
import math, pathlib, re, struct, urllib.request
import xml.etree.ElementTree as ET

BASE = 'https://storage.googleapis.com/shaka-demo-assets'
OUT = pathlib.Path(__file__).resolve().parents[2] / 'public' / 'demo'
FILMS = {'sintel': 'sintel', 'tears-of-steel': 'tos-ttml'}
WANTED = {'v-0240p': '240p', 'v-0360p': '360p', 'v-0480p': '480p', 'v-0720p': '720p', 'v-1080p': '1080p', 'a-eng-0128k-aac': 'audio-en'}
NS = {'d': 'urn:mpeg:dash:schema:mpd:2011'}


def get(url, rng=None):
    req = urllib.request.Request(url, headers={'Range': f'bytes={rng}'} if rng else {})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def segments(sidx, first):
    """Boîte « sidx » (ISO/IEC 14496-12) → [(durée en s, taille, position)]."""
    ver = sidx[8]
    scale = struct.unpack('>I', sidx[16:20])[0]
    if ver == 0:
        offset, p = struct.unpack('>I', sidx[24:28])[0], 28
    else:
        offset, p = struct.unpack('>Q', sidx[28:36])[0], 36
    n = struct.unpack('>H', sidx[p + 2:p + 4])[0]
    p, pos, out = p + 4, first + offset, []
    for _ in range(n):
        size, dur, _sap = struct.unpack('>III', sidx[p:p + 12])
        assert not size >> 31, 'index hiérarchique non pris en charge'
        out.append((dur / scale, size, pos))
        pos += size
        p += 12
    return out


for film, folder in FILMS.items():
    dst = OUT / film
    dst.mkdir(parents=True, exist_ok=True)
    root = ET.fromstring(get(f'{BASE}/{folder}/dash.mpd'))
    video, audio = [], None
    for rep in root.iter('{%s}Representation' % NS['d']):
        name = rep.findtext('d:BaseURL', namespaces=NS)
        label = next((v for k, v in WANTED.items() if name.startswith(k) and name.endswith('.mp4')), None)
        if not label:
            continue
        seg = rep.find('d:SegmentBase', NS)
        index = seg.get('indexRange')
        init = seg.find('d:Initialization', NS).get('range')
        a, b = map(int, index.split('-'))
        segs = segments(get(f'{BASE}/{folder}/{name}', index), b + 1)
        url = f'{BASE}/{folder}/{name}'
        i0, i1 = map(int, init.split('-'))
        lines = ['#EXTM3U', '#EXT-X-VERSION:7', f'#EXT-X-TARGETDURATION:{math.ceil(max(s[0] for s in segs))}', '#EXT-X-MEDIA-SEQUENCE:0', '#EXT-X-PLAYLIST-TYPE:VOD', '#EXT-X-INDEPENDENT-SEGMENTS',
                 f'#EXT-X-MAP:URI="{url}",BYTERANGE="{i1 - i0 + 1}@{i0}"']
        for dur, size, pos in segs:
            lines += [f'#EXTINF:{dur:.5f},', f'#EXT-X-BYTERANGE:{size}@{pos}', url]
        (dst / f'{label}.m3u8').write_text('\n'.join(lines + ['#EXT-X-ENDLIST', '']))
        total = sum(s[0] for s in segs)
        info = {'label': label, 'peak': int(max(s[1] * 8 / s[0] for s in segs if s[0] > 1)), 'avg': int(sum(s[1] for s in segs) * 8 / total), 'codecs': rep.get('codecs'), 'w': rep.get('width'), 'h': rep.get('height')}
        if label.startswith('audio'):
            audio = info
        else:
            video.append(info)
        print(film, label, len(segs), 'segments', round(total, 1), 's')
    master = ['#EXTM3U', '#EXT-X-VERSION:7', '#EXT-X-INDEPENDENT-SEGMENTS', '#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",LANGUAGE="en",NAME="Anglais",DEFAULT=YES,AUTOSELECT=YES,CHANNELS="2",URI="audio-en.m3u8"']
    # La première variante est celle du démarrage : 480p, un compromis pour les connexions mobiles.
    for v in sorted(video, key=lambda v: (v['label'] != '480p', int(v['h']))):
        master += [f'#EXT-X-STREAM-INF:BANDWIDTH={v["peak"] + audio["peak"]},AVERAGE-BANDWIDTH={v["avg"] + audio["avg"]},CODECS="{v["codecs"]},{audio["codecs"]}",RESOLUTION={v["w"]}x{v["h"]},FRAME-RATE=24.000,NAME="{v["label"]}",AUDIO="audio"', f'{v["label"]}.m3u8']
    (dst / 'master.m3u8').write_text('\n'.join(master + ['']))
