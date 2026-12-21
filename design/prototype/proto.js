// Logique du prototype interactif Yiroplay Movie (aucune dépendance).
(function () {
  'use strict';
  const D = window.PROTO;
  const SIZES = { desk: [1440, 900], tab: [834, 1194], mob: [390, 844], land: [844, 390] };
  const FALLBACK = { desk: ['desk', 'tab', 'mob', 'land'], tab: ['tab', 'desk', 'mob', 'land'], mob: ['mob', 'land', 'tab', 'desk'] };
  const DEV_LABEL = { desk: 'ordinateur', tab: 'tablette', mob: 'smartphone', land: 'smartphone (paysage)' };
  const ICON = {
    desk: '<svg class="i" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/></svg>',
    tab: '<svg class="i" viewBox="0 0 24 24"><rect width="16" height="20" x="4" y="2" rx="2"/></svg>',
    mob: '<svg class="i" viewBox="0 0 24 24"><rect width="14" height="20" x="5" y="2" rx="2"/></svg>',
    land: '<svg class="i" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/></svg>',
  };
  const ORDER = Object.keys(D.screens);
  const $ = (s) => document.querySelector(s);
  const device = $('#device'), stage = $('#stage');
  let cur = null, dev = null, flow = -1, hist = [], autoT = null;

  // ---------------------------------------------------------------- rendu
  function frame(kind, html) {
    const [w, h] = SIZES[kind];
    const app = `<div class="app" style="width:${w}px;height:${h}px">${html}</div>`;
    if (kind === 'desk') return { W: w, H: h + 34, html: `<div class="dev-desk" style="width:${w}px;height:${h + 34}px"><div class="bar"><i></i><i></i><i></i><div class="url"><svg class="i" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> yiroplay-movie.vercel.app</div></div>${app}</div>` };
    if (kind === 'tab') return { W: w + 32, H: h + 32, html: `<div class="dev-tab" style="width:${w + 32}px;height:${h + 32}px"><div class="scr">${app}</div></div>` };
    if (window.innerWidth < 560 && (kind === 'mob' || kind === 'land')) return { W: w, H: h, html: `<div style="border-radius:14px;overflow:hidden">${app}</div>` };
    const isl = kind === 'mob' ? '<div class="island"></div>' : '';
    return { W: w + 22, H: h + 22, html: `<div class="dev-mob" style="width:${w + 22}px;height:${h + 22}px"><div class="scr">${isl}${app}</div></div>` };
  }

  function variantFor(s, d) {
    for (const k of FALLBACK[d]) if (s.v[k]) return k;
  }

  function fit() {
    if (!device.dataset.w) return;
    const W = +device.dataset.w, H = +device.dataset.h;
    const pad = window.innerWidth < 560 ? 8 : 36;
    const s = Math.min((stage.clientWidth - pad) / W, (stage.clientHeight - pad) / H, 1);
    device.style.transform = `scale(${s})`;
    device.style.left = (stage.clientWidth - W * s) / 2 + 'px';
    device.style.top = (stage.clientHeight - H * s) / 2 + 'px';
  }

  function show(id, opts = {}) {
    const s = D.screens[id];
    if (!s) return;
    if (cur && !opts.noHist && cur !== id) hist.push(cur);
    cur = id;
    clearTimeout(autoT);
    const k = variantFor(s, dev);
    const f = frame(k, s.v[k]);
    device.innerHTML = f.html;
    device.dataset.w = f.W; device.dataset.h = f.H;
    device.classList.remove('fade-in'); void device.offsetWidth; device.classList.add('fade-in');
    fit();
    attach(s);
    $('#title').textContent = `${s.group} · ${s.title}`;
    const want = dev === 'mob' && k === 'land' ? 'land' : dev;
    $('#note').textContent = k === want ? '' : `Variante ${DEV_LABEL[dev]} non prototypée : affichage ${DEV_LABEL[k]}`;
    if (s.auto) autoT = setTimeout(() => show(s.auto[0]), s.auto[1]);
    updateNav();
    history.replaceState(null, '', `#${id}~${dev}`);
  }

  // ---------------------------------------------------------------- zones cliquables
  const CAND = '.btn, .chip, .tnav a, .mtab > div, .side .it, .lnk, .it, .poster, .land, .panel, .kpi, .srch, .demo-bar .r, tr, .inp.fo';
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();

  function posterTarget(t) {
    if (/Ọmọ Ọba|Masques|Sahel Radio|Yovo|Jozi|Reine de Kano/.test(t)) return 'series';
    if (/Douala|Ŋkɔ|Soweto|Atakpamé/.test(t)) return 'detail_rent';
    if (/Ancêtres/.test(t)) return 'detail_either';
    if (/Kumasi|Marées|Teranga|Lagos|Mère Kola|Mono|Griot|Kente|Petit Pagne/.test(t)) return 'detail_kumasi';
    return 'detail';
  }

  function attach(s) {
    const viewer = !D.groupNav[s.group];
    const rules = [...s.links, ...(viewer ? D.viewerNav : D.groupNav[s.group])];
    const counts = {};
    // fenêtre modale ouverte : seul son contenu est actif, le voile la referme
    const layer = device.querySelector('.modal, .sheet');
    const scope = device.querySelector('.scrim') && layer ? layer : device;
    const els = [...scope.querySelectorAll(CAND)];
    for (const el of els) {
      if (el.closest('[data-go]') && el.closest('[data-go]') !== el) continue;
      const t = norm(el.innerText);
      let go = null;
      for (const [txt, target] of rules) {
        if (t && t.startsWith(txt)) {
          if (Array.isArray(target)) { counts[txt] = (counts[txt] || 0); go = target[Math.min(counts[txt], target.length - 1)]; counts[txt]++; }
          else go = target;
          break;
        }
      }
      if (!go && viewer && (el.classList.contains('poster') || el.classList.contains('land'))) go = posterTarget(t);
      if (go && D.screens[go]) {
        // ne pas marquer un conteneur dont un descendant est déjà une zone
        if (el.querySelector('[data-go]')) continue;
        el.dataset.go = go;
      }
    }
    // icônes seules
    const ico = (sel, go) => scope.querySelectorAll(sel).forEach((e) => { if (!e.closest('[data-go]') && D.screens[go]) e.dataset.go = go; });
    scope.querySelectorAll('.ibtn:has(.i-arrow-left)').forEach((e) => (e.dataset.go = '__back'));
    device.querySelectorAll('.modal .i-x, .menu .i-x').forEach((e) => (e.dataset.go = '__back'));
    if (viewer) {
      ico('.ibtn:has(.i-bell)', 'notif');
      ico('.ibtn:has(.i-search)', 'search');
      ico('.tnav .avatar, .mtop .avatar', 'profile');
      ico('.lg', 'home');
      ico('.ctrl .i-subtitles, .ctrl .i-circle-pause', 'player_panel');
    }
    if (scope !== device) device.querySelectorAll('.scrim').forEach((e) => (e.dataset.go = '__back'));
    scope.querySelectorAll('.side .lg').forEach((e) => (e.dataset.go = s.group === 'Producteur' ? 'pro_dash' : 'admin_dash'));
  }

  device.addEventListener('click', (e) => {
    const z = e.target.closest('[data-go]');
    if (z) {
      e.preventDefault();
      if (z.dataset.go === '__back') { const p = hist.pop(); if (p) show(p, { noHist: true }); return; }
      flowSync(z.dataset.go);
      show(z.dataset.go);
      return;
    }
    const tg = e.target.closest('.tgl, .chk, .rad');
    if (tg) { tg.classList.toggle('on'); return; }
    const ch = e.target.closest('.chip');
    if (ch) { ch.classList.toggle('on'); return; }
    device.classList.remove('flash'); void device.offsetWidth; device.classList.add('flash');
    setTimeout(() => device.classList.remove('flash'), 700);
  });

  // ---------------------------------------------------------------- parcours et navigation
  const sel = $('#flowSel');
  sel.innerHTML = '<option value="-1">Tous les écrans</option>' + D.flows.map((f, i) => `<option value="${i}">Parcours : ${f[0]}</option>`).join('');
  sel.addEventListener('change', () => { flow = +sel.value; if (flow >= 0) show(D.flows[flow][1][0]); else updateNav(); });

  function seq() { return flow >= 0 ? D.flows[flow][1] : ORDER; }
  function flowSync(id) { if (flow >= 0 && !D.flows[flow][1].includes(id)) { /* on reste dans le parcours : rien */ } }
  function step(n) { const q = seq(); let i = q.indexOf(cur); i = i < 0 ? 0 : Math.max(0, Math.min(q.length - 1, i + n)); show(q[i]); }
  function updateNav() {
    const q = seq(); const i = q.indexOf(cur);
    $('#stepLbl').textContent = i >= 0 ? `${i + 1} / ${q.length}` : '—';
    document.querySelectorAll('.pitem').forEach((e) => e.classList.toggle('on', e.dataset.id === cur));
  }
  $('#prevBtn').onclick = () => step(-1);
  $('#nextBtn').onclick = () => step(1);

  // appareils
  document.querySelectorAll('#devSeg button').forEach((b) => (b.onclick = () => setDev(b.dataset.d)));
  function setDev(d) {
    dev = d;
    document.querySelectorAll('#devSeg button').forEach((b) => b.classList.toggle('on', b.dataset.d === d));
    if (cur) show(cur, { noHist: true });
  }

  // zones cliquables
  const hsBtn = $('#hsBtn');
  function toggleHs() { device.classList.toggle('show-hs'); hsBtn.classList.toggle('on'); }
  hsBtn.onclick = toggleHs;

  // liste des écrans
  const groups = {};
  ORDER.forEach((id) => (groups[D.screens[id].group] = groups[D.screens[id].group] || []).push(id));
  $('#list').innerHTML = Object.entries(groups).map(([g, ids]) => `<div class="pgrp">${g}</div>` + ids.map((id) => {
    const s = D.screens[id];
    return `<div class="pitem" data-id="${id}">${s.title}<span class="dv">${Object.keys(s.v).map((k) => ICON[k]).join('')}</span></div>`;
  }).join('')).join('');
  $('#list').addEventListener('click', (e) => { const it = e.target.closest('.pitem'); if (it) { flow = -1; sel.value = '-1'; show(it.dataset.id); drawer(false); } });
  const dr = $('#drawer');
  function drawer(open) { dr.classList.toggle('open', open); }
  $('#menuBtn').onclick = () => drawer(!dr.classList.contains('open'));
  $('#closeDrawer').onclick = () => drawer(false);

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key.toLowerCase() === 'h') toggleHs();
    else if (e.key === 'Escape') { drawer(false); intro.hidden = true; }
  });
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', () => {
    const [id, d] = decodeURIComponent(location.hash.slice(1)).split('~');
    if (SIZES[d] && d !== 'land' && d !== dev) { dev = d; document.querySelectorAll('#devSeg button').forEach((b) => b.classList.toggle('on', b.dataset.d === d)); }
    if (D.screens[id] && (id !== cur || d)) show(id);
  });

  // message d'accueil « PROTOTYPE – DÉMONSTRATION » (une fois par appareil)
  const intro = $('#intro');
  const seen = (() => { try { return localStorage.getItem('yp-proto-intro') === '1'; } catch (e) { return false; } })();
  intro.hidden = seen;
  $('#introGo').onclick = () => { intro.hidden = true; try { localStorage.setItem('yp-proto-intro', '1'); } catch (e) { /* navigation privée */ } };

  // démarrage : #ecran~appareil, sinon appareil selon la largeur de la fenêtre
  const [hId, hDev] = decodeURIComponent(location.hash.slice(1)).split('~');
  setDev(window.innerWidth < 560 ? 'mob' : SIZES[hDev] && hDev !== 'land' ? hDev : window.innerWidth < 700 ? 'mob' : window.innerWidth < 1100 ? 'tab' : 'desk');
  show(D.screens[hId] ? hId : D.start, { noHist: true });
})();
