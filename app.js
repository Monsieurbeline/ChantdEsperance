}/* ============================================
   CHANTS D'ESPÉRANCE - app.js PRO FINAL
   Auteur : Tegaud Beline
   ============================================ */

const COLS = [
  ["perso", "Mes chants"],
  ["chant-desperance", "Chants d'Espérance"],
  ["reveillons-nous", "Réveillons-Nous"],
  ["reveillons-nous-chretiens", "Réveillons-Nous Chrétiens"],
  ["melodies-joyeuses", "Mélodies Joyeuses"],
  ["lombre-du-reveil", "L'Ombre du Réveil"],
  ["la-voix-du-reveil", "La Voix du Réveil"],
  ["echos-des-elus", "Échos des Élus"],
  ["gloire-a-lagneau", "Gloire à l'Agneau"],
  ["haiti-chante-avec-radio-lumiere", "Haïti chante avec Radio Lumière"]
];
const CN = Object.fromEntries(COLS);
const $ = s => document.querySelector(s);
const OUT = location.hash === '#proj';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘`]/g, "'");
const ord = Object.fromEntries(COLS.map((c, i) => [c[0], i]));

function prep(s) {
  s.k = norm(s.t);
  s.f = norm(s.b.map(b => b.x).join(' '));
  s.id = s.u ? 'perso|' + s.u : s.c + '|' + (s.n ?? '') + '|' + s.t;
}

let byId = {};
function reindex() {
  DATA.sort((a, b) => ord[a.c] - ord[b.c] || (a.n ?? 1e9) - (b.n ?? 1e9) || a.t.localeCompare(b.t));
  DATA.forEach(prep);
  byId = Object.fromEntries(DATA.map((s, i) => [s.id, i]));
}
reindex();

const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
};

let prog = [];

/* ---------- PRÉFÉRENCES ---------- */
let pf = Object.assign({
  sc: 1,
  rep: true,
  title: true,
  bg: 'Nuit',
  dim: 0,
  blur: 0,
  font: 'serif',
  color: '',
  shadow: true,
  caps: false
}, ls.get('ce_pf', {}));

const saveProg = () => {
  ls.set('ce_prog', prog.map(i => DATA[i].id));
  document.querySelectorAll('.pn').forEach(e => e.textContent = prog.length || '');
};
const savePf = () => ls.set('ce_pf', pf);

let col = null, shown = [];

/* ============================================
   SPLASH SCREEN
   ============================================ */
const SPLASH_WORDS = [
  "« Chantez à l'Éternel un cantique nouveau » — Ps 96:1",
  "« Que tout ce qui respire loue l'Éternel » — Ps 150:6",
  "« Ta parole est une lampe à mes pieds » — Ps 119:105",
  "« L'Éternel est mon berger, je ne manquerai de rien » — Ps 23:1",
  "« Célébrez l'Éternel, car il est bon » — Ps 136:1",
  "« Mon âme, bénis l'Éternel » — Ps 103:1",
  "« Chantez, car l'Éternel a fait des choses magnifiques » — Es 12:5",
  "« Réjouissez-vous toujours dans le Seigneur » — Ph 4:4",
  "« Il a mis dans ma bouche un cantique nouveau » — Ps 40:3",
  "« Fortifiez-vous et que votre cœur s'enhardisse » — Ps 31:24"
];
const SPLASH_MIN_MS = 1400;

function initSplash() {
  if (OUT) { const el = document.getElementById('splash'); if (el) el.remove(); return; }
  const el = document.getElementById('splash');
  const word = document.getElementById('splash-word');
  if (el && word) {
    word.textContent = SPLASH_WORDS[Math.floor(Math.random() * SPLASH_WORDS.length)];
  }
  const start = performance.now();
  const ready = () => {
    const elapsed = performance.now() - start;
    const wait = Math.max(0, SPLASH_MIN_MS - elapsed);
    setTimeout(() => {
      if (el) {
        el.classList.add('off');
        setTimeout(() => el.remove(), 500);
      }
    }, wait);
  };
  if (document.readyState === 'complete') ready();
  else addEventListener('load', ready, { once: true });
}

/* ============================================
   DIALOGUE INTÉGRÉ + TOAST
   ============================================ */
const Dlg = {
  el: null, title: null, msg: null, ok: null, cancel: null, _resolve: null,

  init() {
    this.el = document.getElementById('dlg');
    if (!this.el) return;
    this.title = document.getElementById('dlg-t');
    this.msg = document.getElementById('dlg-m');
    this.ok = document.getElementById('dlg-ok');
    this.cancel = document.getElementById('dlg-c');
    this.el.addEventListener('click', e => {
      if (e.target.id === 'dlg') this.close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.el.classList.contains('on')) this.close();
    });
  },

  open(title, message, okText = 'Confirmer', cancelText = 'Annuler') {
    if (!this.el) return Promise.resolve(false);
    this.title.textContent = title;
    this.msg.textContent = message;
    this.ok.textContent = okText;
    if (cancelText) {
      this.cancel.style.display = '';
      this.cancel.textContent = cancelText;
    } else {
      this.cancel.style.display = 'none';
    }
    this.el.classList.add('on');
    return new Promise(resolve => {
      this._resolve = resolve;
      this.ok.onclick = () => { const r = this._resolve; this.close(); r && r(true); };
      this.cancel.onclick = () => { const r = this._resolve; this.close(); r && r(false); };
    });
  },

  close() {
    if (this.el) this.el.classList.remove('on');
    this._resolve = null;
  },

  alert(title, message, okText = 'OK') {
    return this.open(title, message, okText, null);
  }
};
Dlg.init();

let toastTimer;
function toast(msg, dur = 2800) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), dur);
}

/* ============================================
   LISTE
   ============================================ */
let view = 'songs', sel = -1;
const mob = () => matchMedia('(max-width:859px)').matches;
const rowH = (i, x) => {
  const s = DATA[i];
  return `<div class="row" role="button" tabindex="0" data-o="${i}"><span class="num">${s.n ?? '–'}</span><span class="tt"><b>${esc(s.t)}</b><small>${esc(x || CN[s.c])}</small></span></div>`;
};

function renderChips() {
  $('#chips').innerHTML = [['', "Tous les chants"], ...COLS].map(([k, n]) =>
    `<button class="chip${view === 'songs' && (col || '') === k ? ' on' : ''}" data-c="${k}">${esc(n)}</button>`
  ).join('');
}

function renderList() {
  let h = '';
  if (view === 'prog') {
    $('#cnt').textContent = prog.length
      ? `${prog.length} chant${prog.length > 1 ? 's' : ''}, dans l'ordre de projection`
      : 'Le programme est vide. Ajoutez des chants avec le bouton +.';
    h = prog.map((i, k) => `<li${i === sel ? ' class="on"' : ''}>${rowH(i)}<button class="add" data-u="${k}" aria-label="Monter">▲</button><button class="add" data-d="${k}" aria-label="Descendre">▼</button><button class="add" data-r="${k}" aria-label="Retirer">✕</button></li>`).join('');
  } else {
    const q = norm($('#q').value.trim()), T = q.split(/\s+/).filter(Boolean), num = /^\d+$/.test(q);
    let r = [];
    DATA.forEach((s, i) => {
      if (s.del || (col && s.c !== col)) return;
      if (!T.length) { r.push([0, i]); return }
      if (num) { if (s.n === +q) r.push([0, i]); return }
      const hh = s.k + ' ' + norm(CN[s.c]);
      if (T.every(t => s.k.includes(t))) r.push([s.k.startsWith(T[0]) ? 0 : 1, i]);
      else if (T.every(t => s.f.includes(t) || hh.includes(t))) r.push([2, i]);
    });
    r.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const all = r.map(x => x[1]), lim = 300;
    $('#cnt').textContent = all.length
      ? `${all.length} chant${all.length > 1 ? 's' : ''}` + (all.length > lim ? ', 300 premiers affichés' : '')
      : (col === 'perso' && !q ? 'Aucun chant personnel pour l\u2019instant. Touchez + pour en ajouter un.' : 'Aucun chant trouvé. Essayez un autre mot ou un numéro.');
    h = all.slice(0, lim).map(i => {
      const s = DATA[i];
      let sn = '';
      if (T.length && !num && !T.every(t => s.k.includes(t))) {
        const ln = s.b.flatMap(b => b.x.split('\n')).find(l => norm(l).includes(T[0]));
        if (ln) sn = ln;
      }
      const inp = prog.includes(i);
      return `<li${i === sel ? ' class="on"' : ''}>${rowH(i, sn)}<button class="add${inp ? ' in' : ''}" data-a="${i}" aria-label="Programme">${inp ? '✓' : '+'}</button></li>`;
    }).join('');
  }
  $('#ul').innerHTML = h;
}

/* ============================================
   APERÇU (vignettes 16:9 + badge LIVE)
   ============================================ */
function renderPv() {
  const s = DATA[sel], v = $('#pvc');
  if (!s) {
    v.innerHTML = '<div class="empty">Choisissez un chant pour voir ses paroles et le projeter.</div>';
    return;
  }
  const inp = prog.includes(sel);
  const sl = slides(s);
  v.innerHTML = `
    <div class="pbar">
      <button class="x" id="pvx" aria-label="Retour">
        <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>Chants
      </button>
    </div>
    <div class="ph">
      <span class="num">${s.n ?? '–'}</span>
      <div><h2>${esc(s.t)}</h2><small>${esc(CN[s.c])}</small></div>
      ${s.u ? '<button class="ghost" data-ed>Modifier</button>' : ''}
    </div>
    <div class="acts">
      <button class="go" data-pg>Projeter</button>
      <button class="ghost" data-pa>${inp ? '✓ Dans le programme' : '+ Programme'}</button>
    </div>
    ${sl.filter(x => x.k !== 't').map((x, k) => {
      const isLive = plan[p] === sel && k === s;
      return `<button class="card${x.k === 'r' ? ' r' : ''}${isLive ? ' live' : ''}" data-sk="${k + (pf.title ? 1 : 0)}">
        <small>${x.k === 'r' ? (x.l || 'Refrain') : (x.l ? 'Couplet ' + x.l : '')}</small>
        ${esc(x.x)}
      </button>`;
    }).join('')}
  `;
}

function setView(v) {
  view = v;
  const pr = v === 'prog';
  $('#vt').textContent = pr ? 'Programme' : 'Chants';
  $('#q').hidden = pr;
  $('#pacts').hidden = !pr;
  document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  renderChips();
  renderList();
}

function pick(i) {
  sel = i;
  $('#ul').querySelectorAll('li.on').forEach(l => l.classList.remove('on'));
  const r = $('#ul').querySelector(`[data-o="${i}"]`);
  if (r) r.closest('li').classList.add('on');
  renderPv();
  if (mob()) $('#pv').classList.add('open');
}

function togProg(i) {
  const k = prog.indexOf(i);
  k < 0 ? prog.push(i) : prog.splice(k, 1);
  saveProg();
  renderList();
  renderPv();
}

/* ---------- ÉVÉNEMENTS LISTE ---------- */
$('#q').addEventListener('input', renderList);
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => setView(b.dataset.v));
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  col = b.dataset.c || null;
  setView('songs');
  $('#list').scrollTop = 0;
});

$('#list').addEventListener('click', e => {
  const g = k => e.target.closest(k);
  let t;
  if (t = g('[data-a]')) return togProg(+t.dataset.a);
  if (t = g('[data-u]')) {
    const k = +t.dataset.u;
    if (k > 0) [prog[k - 1], prog[k]] = [prog[k], prog[k - 1]];
    saveProg(); return renderList();
  }
  if (t = g('[data-d]')) {
    const k = +t.dataset.d;
    if (k < prog.length - 1) [prog[k + 1], prog[k]] = [prog[k], prog[k + 1]];
    saveProg(); return renderList();
  }
  if (t = g('[data-r]')) {
    prog.splice(+t.dataset.r, 1);
    saveProg(); renderList(); return renderPv();
  }
  if (t = g('[data-o]')) pick(+t.dataset.o);
});

$('#list').addEventListener('dblclick', e => {
  const o = e.target.closest('[data-o]');
  if (o && !mob()) openSong([+o.dataset.o], 0);
});

$('#list').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset.o) openSong([+e.target.dataset.o], 0);
});

$('#pv').addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.id === 'pvx') { $('#pv').classList.remove('open'); return }
  if ('ed' in t.dataset) return editSong(sel);
  if ('pa' in t.dataset) return togProg(sel);
  const go = sk => view === 'prog' && prog.includes(sel)
    ? openSong(prog.slice(), prog.indexOf(sel), sk)
    : openSong([sel], 0, sk);
  if ('pg' in t.dataset) go(0);
  else if (t.dataset.sk) go(+t.dataset.sk);
});

$('#pgo').onclick = () => { if (prog.length) openSong(prog.slice(), 0); };
$('#pcl').onclick = () => { prog = []; saveProg(); renderList(); renderPv(); };

/* ============================================
   APPARENCE
   ============================================ */
const PRE = [
  ['Nuit', '#0d0a24'],
  ['Océan', 'linear-gradient(160deg,#0a1f44,#1f5a99)'],
  ['Aube', 'linear-gradient(170deg,#2b1055,#c0546b 60%,#f2b46d)'],
  ['Forêt', 'linear-gradient(160deg,#08261c,#1f6b4a)'],
  ['Noir', '#000'],
  ['Blanc', '#fff'],
  ['Vert chroma', '#00b140']
];

const F = {
  serif: '"Iowan Old Style","Palatino Linotype",Georgia,serif',
  sans: 'system-ui,"Segoe UI",Roboto,Arial,sans-serif',
  bold: '"Arial Black","Segoe UI Black",system-ui,sans-serif'
};

const idb = () => new Promise((r, j) => {
  const q = indexedDB.open('ce', 2);
  q.onupgradeneeded = () => {
    const d = q.result;
    if (!d.objectStoreNames.contains('m')) d.createObjectStore('m', { keyPath: 'id' });
    if (!d.objectStoreNames.contains('songs')) d.createObjectStore('songs', { keyPath: 'u' });
  };
  q.onsuccess = () => r(q.result);
  q.onerror = j;
});

const dbp = async (m, f, s = 'm') => {
  const d = await idb();
  return new Promise((r, j) => {
    const t = d.transaction(s, m), q = f(t.objectStore(s));
    t.oncomplete = () => { d.close(); r(q.result) };
    t.onerror = j;
  });
};

let media = [], bgu = 0;
const loadMedia = () => dbp('readonly', o => o.getAll()).then(a => { media = a }).catch(() => {});

function applyBg() {
  const L = $('#bgl');
  if (!L) return;
  L.innerHTML = '';
  if (bgu) { URL.revokeObjectURL(bgu); bgu = 0 }
  const m = media.find(x => x.id === pf.bg);
  if (m) {
    bgu = URL.createObjectURL(m.blob);
    const v = m.blob.type.startsWith('video');
    const e = document.createElement(v ? 'video' : 'img');
    e.src = bgu;
    if (v) { e.muted = e.loop = e.autoplay = e.playsInline = true; e.play().catch(() => {}) }
    L.appendChild(e);
    L.style.background = '#000';
    L.style.filter = pf.blur ? `blur(${pf.blur}px)` : '';
    L.style.transform = pf.blur ? 'scale(1.06)' : '';
  } else {
    L.style.background = (PRE.find(x => x[0] === pf.bg) || PRE[0])[1];
    L.style.filter = '';
    L.style.transform = '';
  }
  $('#dim').style.opacity = pf.dim / 100;
}

function renderSet() {
  $('#sh').classList.remove('ed');
  const ck = (k, l) => `<label class="fr">${l}<input type="checkbox" data-k="${k}"${pf[k] ? ' checked' : ''}></label>`;
  $('#sb').innerHTML = `
    <h2>Apparence de la projection</h2>
    <div class="lb">Arrière-plan</div>
    <div id="bgs">
      ${PRE.map(x => `<button class="th${pf.bg === x[0] ? ' on' : ''}" data-b="${x[0]}" style="background:${x[1]};${x[0] === 'Blanc' ? 'color:#000;text-shadow:none' : ''}">${x[0]}</button>`).join('')}
      ${media.map(m => `<button class="th${pf.bg === m.id ? ' on' : ''}" data-b="${m.id}">${m.blob.type.startsWith('video') ? '▶ ' : ''}${esc(m.name.slice(0, 16))}<i data-x="${m.id}">✕</i></button>`).join('')}
      <label class="th add">+ Image / vidéo<input type="file" id="fi" accept="image/*,video/*" hidden></label>
    </div>
    <label class="fr">Assombrir le fond <input type="range" data-k="dim" min="0" max="85" value="${pf.dim}"></label>
    <label class="fr">Flouter le fond <input type="range" data-k="blur" min="0" max="30" value="${pf.blur || 0}"></label>
    <div class="lb">Texte</div>
    <label class="fr">Police
      <select data-k="font">
        <option value="serif">Classique (serif)</option>
        <option value="sans">Moderne (sans)</option>
        <option value="bold">Gras</option>
      </select>
    </label>
    <label class="fr">Taille <input type="range" data-k="sc" min="0.4" max="1.6" step="0.05" value="${pf.sc}"></label>
    <label class="fr">Couleur
      <span>
        <input type="color" data-k="color" value="${pf.color || '#f5f1e6'}">
        <button class="ghost" data-k0="color" style="padding:4px 8px">Auto</button>
      </span>
    </label>
    ${ck('shadow', 'Ombre portée')}
    ${ck('caps', 'Majuscules')}
    <div class="lb">Mes chants (${DATA.filter(x => x.u && !x.del).length})</div>
    <div class="eacts">
      <button class="ghost" id="exb">Exporter</button>
      <button class="ghost" id="imb">Importer</button>
      <input type="file" id="imf" accept=".json,.txt,.md,.docx,application/json,text/plain" hidden>
    </div>
    <p class="hint">Vos chants sont gardés sur cet appareil. Exportez-les pour les sauvegarder ou les copier sur un autre ordinateur.</p>
    <p class="hint">Importer accepte une sauvegarde (.json), un texte (.txt) ou un document Word (.docx) contenant un ou plusieurs chants. Commencez chaque chant par une ligne « # 12 Titre » (ou séparez-les par une ligne ---). Couplets séparés par une ligne vide, refrains marqués « Refrain: ».</p>
  `;
  const selEl = $('#sb select[data-k="font"]');
  if (selEl) selEl.value = pf.font;

  injectAboutAndDonate();
}

const setOn = () => $('#set').classList.contains('on');
$('#sbtn').onclick = $('#sbtn2').onclick = $('#bs').onclick = () => { renderSet(); $('#set').classList.add('on'); };
$('#sx').onclick = () => $('#set').classList.remove('on');

$('#sb').addEventListener('click', async e => {
  const x = e.target.closest('[data-x]');
  if (x) {
    e.preventDefault(); e.stopPropagation();
    const id = x.dataset.x;
    await dbp('readwrite', o => o.delete(id));
    if (pf.bg === id) pf.bg = 'Nuit';
    await loadMedia(); savePf(); applyBg(); show(); renderSet();
    return;
  }
  const b = e.target.closest('[data-b]');
  if (b) {
    pf.bg = b.dataset.b; savePf(); applyBg(); show(); renderSet();
    return;
  }
  if (e.target.dataset.k0) {
    pf.color = ''; savePf(); renderSet(); show();
  }
});

$('#sb').addEventListener('change', async e => {
  const t = e.target;
  if (t.id !== 'fi' || !t.files[0]) return;
  const f = t.files[0];
  if (f.size > 300e6) {
    await Dlg.alert('Fichier trop lourd', 'La taille maximum est de 300 Mo.');
    return;
  }
  const id = 'm' + Date.now();
  await dbp('readwrite', o => o.put({ id, name: f.name, blob: f }));
  await loadMedia(); pf.bg = id; savePf(); applyBg(); show(); renderSet();
});

$('#sb').addEventListener('input', e => {
  const t = e.target, k = t.dataset.k;
  if (!k) return;
  pf[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value;
  savePf();
  if (k === 'dim' || k === 'blur') applyBg();
  show();
});

/* ============================================
   ZONE À PROPOS + DONATION
   ============================================ */
const DON_EMAIL = 'belinetegaud@hardwcorp.com';
const DON_EMAIL_CC = 'belinetegaud@gmail.com';

function injectAboutAndDonate() {
  const sb = document.getElementById('sb');
  if (!sb || sb.querySelector('.about-sep')) return;

  const html = `
    <div class="about-sep"></div>
    <div class="about-title">À propos</div>
    <div class="about-card">
      <p style="margin:0 0 8px"><b>Chants d'Espérance</b> · v1.0.0</p>
      <p style="margin:0 0 4px">Développé par <b>Tegaud Beline</b></p>
      <p style="margin:0 0 8px">
        <a href="mailto:belinetegaud@hardwcorp.com" id="about-mail1">belinetegaud@hardwcorp.com</a><br>
        <span style="font-size:.78rem">Cc : <a href="mailto:belinetegaud@gmail.com" id="about-mail2">belinetegaud@gmail.com</a></span>
      </p>
      <p style="margin:0;font-size:.78rem;opacity:.75">
        Projection des chants du culte, hors ligne.<br>
        Vos données restent sur cet appareil.
      </p>
      <div class="about-actions">
        <button class="ghost" id="about-diag">Copier le diagnostic</button>
      </div>
    </div>
    <button class="donate-btn" id="about-donate">
      <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      Soutenir le projet
    </button>
  `;
  sb.insertAdjacentHTML('beforeend', html);

  const diagBtn = document.getElementById('about-diag');
  if (diagBtn) {
    diagBtn.onclick = async () => {
      const nbChants = DATA.filter(x => x.u && !x.del).length;
      const total = DATA.filter(x => !x.del).length;
      const persisted = navigator.storage && navigator.storage.persisted
        ? await navigator.storage.persisted().catch(() => false)
        : false;
      const txt =
        `Chants d'Espérance v1.0.0\n` +
        `Développeur : Tegaud Beline\n` +
        `Date : ${new Date().toISOString().slice(0, 10)}\n` +
        `Navigateur : ${navigator.userAgent}\n` +
        `Langue : ${navigator.language}\n` +
        `Écran : ${innerWidth}×${innerHeight}\n` +
        `Chants personnels : ${nbChants}\n` +
        `Chants total : ${total}\n` +
        `Stockage durable : ${persisted ? 'oui' : 'non'}`;
      try {
        await navigator.clipboard.writeText(txt);
        toast('Diagnostic copié');
      } catch (e) {
        await Dlg.alert('Diagnostic', txt, 'Fermer');
      }
    };
  }

  const donBtn = document.getElementById('about-donate');
  if (donBtn) donBtn.onclick = () => openDonModal();
}

/* ============================================
   MODAL DONATION → EMAIL PRÉ-REMPLI
   ============================================ */
function openDonModal() {
  const don = document.getElementById('don');
  if (!don) return;

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('ce_don') || '{}'); } catch (e) {}
  const countryInput = document.getElementById('don-country');
  const customInput = document.getElementById('don-custom');
  const msgInput = document.getElementById('don-msg');

  countryInput.value = saved.country || '';
  msgInput.value = '';
  customInput.value = '';
  customInput.hidden = true;

  document.querySelectorAll('.don-amt').forEach(b => b.classList.remove('on'));
  if (saved.amount) {
    if (['5', '10', '20'].includes(saved.amount)) {
      const b = document.querySelector(`.don-amt[data-amt="${saved.amount}"]`);
      if (b) b.classList.add('on');
    } else {
      const b = document.querySelector('.don-amt[data-amt="custom"]');
      if (b) b.classList.add('on');
      customInput.hidden = false;
      customInput.value = saved.amount;
    }
  }

  don.classList.add('on');
  setTimeout(() => countryInput.focus(), 100);
}

function closeDonModal() {
  const don = document.getElementById('don');
  if (don) don.classList.remove('on');
}

/* Brancher les éléments du modal don (une seule fois) */
(function bindDonModal() {
  const don = document.getElementById('don');
  if (!don) return;

  document.querySelectorAll('.don-amt').forEach(btn => {
    btn.onclick = () => {
      const val = btn.dataset.amt;
      document.querySelectorAll('.don-amt').forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      const customInput = document.getElementById('don-custom');
      if (val === 'custom') {
        customInput.hidden = false;
        setTimeout(() => customInput.focus(), 50);
      } else {
        customInput.hidden = true;
        customInput.value = '';
      }
    };
  });

  const xBtn = document.getElementById('don-x');
  const cancelBtn = document.getElementById('don-cancel');
  if (xBtn) xBtn.onclick = closeDonModal;
  if (cancelBtn) cancelBtn.onclick = closeDonModal;

  don.addEventListener('click', e => {
    if (e.target.id === 'don') closeDonModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && don.classList.contains('on')) closeDonModal();
  });

  const okBtn = document.getElementById('don-ok');
  if (okBtn) okBtn.onclick = () => {
    const amountBtn = document.querySelector('.don-amt.on');
    const customInput = document.getElementById('don-custom');
    let amount = '';
    if (amountBtn) {
      if (amountBtn.dataset.amt === 'custom') amount = customInput.value.trim();
      else amount = amountBtn.dataset.amt + ' €';
    }
    const country = document.getElementById('don-country').value.trim();
    const msg = document.getElementById('don-msg').value.trim();

    try {
      localStorage.setItem('ce_don', JSON.stringify({
        amount: amountBtn
          ? (amountBtn.dataset.amt === 'custom' ? customInput.value.trim() : amountBtn.dataset.amt)
          : '',
        country
      }));
    } catch (e) {}

    const lines = [
      'Bonjour,',
      '',
      "J'utilise Chants d'Espérance et je souhaite soutenir le projet.",
      ''
    ];
    if (amount) lines.push(`Montant envisagé : ${amount}`);
    if (country) lines.push(`Pays : ${country}`);
    if (amount || country) lines.push('');
    if (msg) { lines.push(msg); lines.push(''); }
    lines.push('Merci pour votre travail.');

    const subject = encodeURIComponent("Don – Chants d'Espérance");
    const body = encodeURIComponent(lines.join('\n'));
    const cc = encodeURIComponent(DON_EMAIL_CC);
    const href = `mailto:${DON_EMAIL}?cc=${cc}&subject=${subject}&body=${body}`;

    window.location.href = href;
    closeDonModal();
    toast("Email préparé — vérifiez avant d'envoyer", 3500);
  };
})();

/* ============================================
   MES CHANTS
   ============================================ */
let edI = null;
const ser = s => s.b.map(b => (b.k === 'r' ? 'Refrain:\n' : '') + b.x).join('\n\n');

function parseLy(txt) {
  const out = [];
  let nv = 0;
  txt.replace(/\r/g, '').split(/\n\s*\n/).forEach(blk => {
    let L = blk.split('\n').map(l => l.trim()).filter(Boolean);
    if (!L.length) return;
    let k = 'v', l = '';
    const m = L[0].match(/^(refrain|ch[oœ]eur|kè|ke)\s*:\s*(.*)$/i);
    if (m) { k = 'r'; L[0] = m[2]; }
    else {
      const n = L[0].match(/^(\d{1,2})\s*[.)]\s*(.*)$/);
      if (n) { L[0] = n[2]; l = n[1]; }
    }
    L = L.filter(Boolean);
    if (!L.length) return;
    if (k === 'v') { nv++; l = l || String(nv); }
    out.push({ k, l: k === 'r' ? '' : l, x: L.join('\n') });
  });
  return out;
}

function editSong(i) {
  edI = i;
  const s = i == null ? null : DATA[i];
  $('#sh').classList.add('ed');
  $('#sb').innerHTML = `
    <h2>${s ? 'Modifier le chant' : 'Nouveau chant'}</h2>
    <label class="lb" for="et">Titre</label>
    <input class="in" id="et" value="${esc(s ? s.t : '')}" autocomplete="off">
    <label class="lb" for="en">Numéro (facultatif)</label>
    <input class="in" id="en" inputmode="numeric" value="${s && s.n != null ? s.n : ''}">
    <label class="lb" for="ex">Paroles</label>
    <textarea class="in" id="ex" rows="11" placeholder="Premier couplet&#10;ligne 2&#10;ligne 3&#10;&#10;Refrain:&#10;ligne du refrain&#10;&#10;Deuxième couplet…">${esc(s ? ser(s) : '')}</textarea>
    <p class="hint">Séparez les couplets par une ligne vide. Pour un refrain, commencez son bloc par « Refrain: ».</p>
    <div class="eacts">
      <button class="go" id="edsave">Enregistrer</button>
      <button class="ghost" id="edcancel">Annuler</button>
      ${s ? '<button class="ghost" id="eddel">Supprimer</button>' : ''}
    </div>
  `;
  $('#set').classList.add('on');
  if (!mob()) setTimeout(() => $('#et').focus(), 50);
}

const closeEd = () => { $('#set').classList.remove('on'); $('#sh').classList.remove('ed'); };

async function saveSong() {
  const t = $('#et').value.trim(),
        n = parseInt($('#en').value, 10),
        b = parseLy($('#ex').value);
  if (!t || !b.length) {
    await Dlg.alert('Champs requis', "Ajoutez un titre et des paroles avant d'enregistrer.");
    return;
  }
  let s;
  if (edI != null) {
    s = DATA[edI];
    Object.assign(s, { t, n: isNaN(n) ? null : n, b });
  } else {
    s = { c: 'perso', u: 'u' + Date.now().toString(36), n: isNaN(n) ? null : n, t, b };
    DATA.push(s);
    edI = DATA.length - 1;
  }
  prep(s);
  byId[s.id] = edI;
  try {
    await dbp('readwrite', o => o.put({ u: s.u, n: s.n, t: s.t, b: s.b }), 'songs');
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  } catch (e) {
    await Dlg.alert('Stockage limité', "L'enregistrement durable n'est pas disponible ici : le chant sera perdu à la fermeture.");
  }
  const i = edI;
  closeEd();
  saveProg();
  col = 'perso';
  $('#q').value = '';
  setView('songs');
  pick(i);
  if (plan.includes(i)) show();
  toast('Chant enregistré');
}

async function delSong() {
  const i = edI, s = DATA[i];
  s.del = true;
  try { await dbp('readwrite', o => o.delete(s.u), 'songs') } catch (e) {}
  prog = prog.filter(x => x !== i);
  saveProg();
  if (plan.includes(i)) { plan = []; show(); }
  if (sel === i) sel = -1;
  closeEd();
  $('#pv').classList.remove('open');
  renderList();
  renderPv();
  toast('Chant supprimé');
}

function exportSongs() {
  const a = DATA.filter(s => s.u && !s.del).map(s => ({ u: s.u, n: s.n, t: s.t, b: s.b }));
  if (!a.length) {
    Dlg.alert('Rien à exporter', 'Aucun chant personnel à exporter pour le moment.');
    return;
  }
  const l = document.createElement('a');
  l.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'chantesperance', v: 1, songs: a }, null, 1)], { type: 'application/json' }));
  l.download = 'mes-chants-' + new Date().toISOString().slice(0, 10) + '.json';
  l.click();
  setTimeout(() => URL.revokeObjectURL(l.href), 3000);
  toast(a.length + ' chant' + (a.length > 1 ? 's' : '') + ' exporté' + (a.length > 1 ? 's' : ''));
}

function parseMulti(txt) {
  const L = txt.replace(/\r/g, '').split('\n'),
        hs = L.some(l => /^#+\s*\S/.test(l)),
        songs = [];
  let cur = null;
  for (const l of L) {
    if (hs && /^#+\s*\S/.test(l)) {
      cur = { h: l.replace(/^#+\s*/, '').trim(), lines: [] };
      songs.push(cur);
      continue;
    }
    if (!hs && /^\s*[-=_]{3,}\s*$/.test(l)) { cur = null; continue; }
    if (!cur) {
      if (hs || !l.trim()) continue;
      cur = { h: l.trim(), lines: [] };
      songs.push(cur);
      continue;
    }
    cur.lines.push(l);
  }
  return songs.map(s => {
    const m = s.h.match(/^(\d{1,4})\s*[.)\-–]?\s+(.+)$/);
    return {
      n: m ? +m[1] : null,
      t: m ? m[2] : s.h,
      b: parseLy(s.lines.join('\n'))
    };
  }).filter(s => s.t && s.b.length);
}

async function docxText(f) {
  const buf = new Uint8Array(await f.arrayBuffer()), dv = new DataView(buf.buffer);
  let e = buf.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) {
    const m = dv.getUint16(p + 10, true),
          cs = dv.getUint32(p + 20, true),
          nl = dv.getUint16(p + 28, true),
          xl = dv.getUint16(p + 30, true),
          cl = dv.getUint16(p + 32, true),
          lo = dv.getUint32(p + 42, true);
    if (new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nl)) === 'word/document.xml') {
      const st = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true),
            data = buf.subarray(st, st + cs);
      const xml = m === 0
        ? new TextDecoder().decode(data)
        : await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      const d = document.createElement('textarea');
      return xml.split('</w:p>').map(x => {
        d.innerHTML = x.replace(/<w:br\s*\/?>/g, '\n').replace(/<w:tab\s*\/?>/g, ' ').replace(/<[^>]*>/g, '');
        return d.value;
      }).join('\n');
    }
    p += 46 + nl + xl + cl;
  }
  throw new Error('docx');
}

async function readImport(f) {
  const ext = f.name.split('.').pop().toLowerCase();
  if (ext === 'json') return JSON.parse(await f.text());
  const songs = parseMulti(ext === 'docx' ? await docxText(f) : await f.text());
  if (!songs.length) {
    await Dlg.alert('Aucun chant détecté', 'Vérifiez le format : un titre par chant (« # 12 Titre » ou une ligne --- entre les chants).');
    throw 0;
  }
  const preview = songs.slice(0, 6).map(s => '• ' + (s.n != null ? s.n + ' ' : '') + s.t).join('\n') + (songs.length > 6 ? '\n…' : '');
  const ok = await Dlg.open(
    'Importer des chants',
    songs.length + ' chant' + (songs.length > 1 ? 's' : '') + ' détecté' + (songs.length > 1 ? 's' : '') + ' :\n' + preview + '\n\nLes importer dans Mes chants ?',
    'Importer',
    'Annuler'
  );
  if (!ok) throw 0;
  return { songs };
}

async function importSongs(f) {
  if (!f) return;
  let n = 0;
  try {
    const j = await readImport(f);
    for (const r of (j.songs || [])) {
      if (!r || !r.t || !Array.isArray(r.b) || !r.b.length) continue;
      const u = r.u || 'u' + Date.now().toString(36) + n;
      let i = DATA.findIndex(s => s.u === u);
      const rec = {
        u,
        n: r.n ?? null,
        t: String(r.t),
        b: r.b.map(x => ({ k: x.k === 'r' ? 'r' : 'v', l: String(x.l || ''), x: String(x.x || '') }))
      };
      if (i < 0) { DATA.push({ c: 'perso', ...rec }); i = DATA.length - 1; }
      else { Object.assign(DATA[i], rec); DATA[i].del = false; }
      prep(DATA[i]);
      byId[DATA[i].id] = i;
      await dbp('readwrite', o => o.put(rec), 'songs');
      n++;
    }
  } catch (e) {
    if (e !== 0) Dlg.alert('Fichier non reconnu', 'Le fichier ne contient pas de chants valides.');
    return;
  }
  toast(n + ' chant' + (n > 1 ? 's' : '') + ' importé' + (n > 1 ? 's' : ''));
  closeEd();
  col = 'perso';
  setView('songs');
}

async function loadCustom() {
  try {
    const a = await dbp('readonly', o => o.getAll(), 'songs');
    a.forEach(r => DATA.push({ c: 'perso', ...r }));
    if (a.length) reindex();
  } catch (e) {}
}

$('#sb').addEventListener('click', async e => {
  const id = (e.target.closest('button') || {}).id;
  if (id === 'edcancel') closeEd();
  else if (id === 'edsave') await saveSong();
  else if (id === 'eddel') {
    const ok = await Dlg.open('Supprimer le chant', 'Cette action est irréversible. Voulez-vous vraiment supprimer ce chant ?', 'Supprimer', 'Annuler');
    if (ok) await delSong();
  }
  else if (id === 'exb') exportSongs();
  else if (id === 'imb') $('#imf').click();
});

$('#sb').addEventListener('change', e => {
  if (e.target.id === 'imf') importSongs(e.target.files[0]);
});

$('#newb').onclick = () => editSong(null);

/* ============================================
   PROJECTION
   ============================================ */
const st = $('#stage');
let plan = [], p = 0, s = 0, idle, wl;
let baseFontSize = 0;       // taille de base calculée une fois par chant
let drawLock = false;       // verrou anti-clic-trop-rapide
let drawPending = null;

function slides(sg) {
  const out = [];
  if (pf.title) out.push({ k: 't' });
  const ch = sg.b.find(b => b.k === 'r');
  sg.b.forEach((b, i) => {
    out.push(b);
    const nx = sg.b[i + 1];
    if (pf.rep && ch && b.k === 'v' && !(nx && nx.k === 'r')) out.push(ch);
  });
  return out;
}

/* ---------- CALCUL DE LA TAILLE UNIFORME PAR CHANT ---------- */
/* On teste toutes les diapositives du chant (couplets + refrain) pour trouver
   la plus petite taille qui évite le débordement. Cette taille est ensuite
   appliquée à toutes les diapositives du chant. */
function computeBaseFontSize(sg) {
  const sl = slides(sg);
  const b = $('#slide');
  const t = $('#txt');
  const c = getComputedStyle(b);
  const W = b.clientWidth - parseFloat(c.paddingLeft) * 2;
  const H = b.clientHeight - parseFloat(c.paddingTop) * 2 - $('#lab').offsetHeight * 2;

  // Taille de départ (basée sur l'écran et la préférence utilisateur)
  let f = Math.max(20, Math.min(innerHeight * .12, innerWidth * .08) * pf.sc);

  // Sauvegarder l'état actuel du texte
  const oldFont = t.style.fontSize;
  const oldClass = t.className;
  const oldText = t.textContent;
  const oldHTML = t.innerHTML;

  // Tester chaque diapositive
  for (const x of sl) {
    if (x.k === 't') {
      t.innerHTML = (sg.n != null ? `<div class="tn">${sg.n}</div>` : '') +
        `<div>${esc(sg.t)}</div><div class="tc">${esc(CN[sg.c])}</div>`;
    } else {
      t.textContent = x.x;
    }
    t.style.fontSize = f + 'px';

    // Réduire si nécessaire
    let trial = f;
    while (trial > 16 && (t.offsetHeight > H || t.scrollWidth > t.clientWidth + 1 || t.offsetWidth > W)) {
      trial -= 2;
      t.style.fontSize = trial + 'px';
    }
    if (trial < f) f = trial;
  }

  // Restaurer l'état
  t.style.fontSize = oldFont;
  t.className = oldClass;
  if (oldHTML !== oldText) t.innerHTML = oldHTML;
  else t.textContent = oldText;

  return f;
}

/* ---------- APPARENCE DU TEXTE (partagée) ---------- */
function applyTextStyle() {
  const t = $('#txt');
  t.style.fontFamily = F[pf.font] || F.serif;
  t.style.fontWeight = pf.font === 'bold' ? 800 : '';
  t.style.textShadow = pf.shadow ? '0 .04em .14em rgba(0,0,0,.75)' : '';
  t.style.textTransform = pf.caps ? 'uppercase' : '';
  st.style.setProperty('--st', pf.color || '#f5f1e6');
}

/* ---------- CONTENU D'UNE DIAPOSITIVE ---------- */
function applySlideContent(x, sg) {
  const t = $('#txt');
  t.className = x.k === 'r' ? 'r' : '';
  t.textContent = '';
  if (x.k === 't') {
    $('#lab').textContent = '';
    t.innerHTML = (sg.n != null ? `<div class="tn">${sg.n}</div>` : '') +
      `<div>${esc(sg.t)}</div><div class="tc">${esc(CN[sg.c])}</div>`;
  } else {
    $('#lab').textContent = x.k === 'r' ? (x.l || 'Refrain') : (x.l || '');
    t.textContent = x.x;
  }
  $('#fl').textContent = (sg.n != null ? sg.n + ' · ' : '') + sg.t;
  $('#fr').textContent = (plan.length > 1 ? `chant ${p + 1}/${plan.length} · ` : '') + `${s + 1}/${slides(sg).length}`;
  $('#bt').classList.toggle('on', pf.title);
  $('#br').classList.toggle('on', pf.rep);
  applyTextStyle();
  fit();
}

/* ---------- AJUSTEMENT DE LA TAILLE (utilise baseFontSize) ---------- */
function fit() {
  const t = $('#txt');
  const b = $('#slide');
  const c = getComputedStyle(b);
  const W = b.clientWidth - parseFloat(c.paddingLeft) * 2;
  const H = b.clientHeight - parseFloat(c.paddingTop) * 2 - $('#lab').offsetHeight * 2;

  if (!baseFontSize) {
    baseFontSize = Math.max(20, Math.min(innerHeight * .12, innerWidth * .08) * pf.sc);
  }

  let f = baseFontSize;
  t.style.fontSize = f + 'px';

  // Sécurité : si malgré le calcul de base ça déborde (rare), on réduit
  while (f > 16 && (t.offsetHeight > H || t.scrollWidth > t.clientWidth + 1 || t.offsetWidth > W)) {
    f -= 2;
    t.style.fontSize = f + 'px';
  }
}

/* ---------- DESSIN AVEC TRANSITION ---------- */
function draw(instant = false) {
  const sg = DATA[plan[p]];
  if (!sg) return;

  const sl = slides(sg);
  s = Math.max(0, Math.min(s, sl.length - 1));
  const x = sl[s];
  const t = $('#txt');

  // Si une transition est en cours, on mémorise la demande
  if (drawLock && !instant) {
    clearTimeout(drawPending);
    drawPending = setTimeout(() => draw(instant), 40);
    return;
  }

  // Mode instantané : premier affichage, écran secondaire, etc.
  if (instant) {
    baseFontSize = computeBaseFontSize(sg);
    applySlideContent(x, sg);
    return;
  }

  // Mode transitionné : fondu sortant
  drawLock = true;
  t.classList.add('swap-out');

  setTimeout(() => {
    // Le texte est invisible : on remplace le contenu
    baseFontSize = computeBaseFontSize(sg);
    applySlideContent(x, sg);

    // Fondu entrant
    t.classList.add('swap-in');
    void t.offsetWidth;            // ← reflow forcé : indispensable
    t.classList.remove('swap-in');
    t.classList.remove('swap-out');

    // Déverrouillage après la fin de l'animation
    setTimeout(() => { drawLock = false; }, 240);
  }, 220);
}

function show() {
  if (plan.length) {
    const n = slides(DATA[plan[p]]).length;
    s = Math.max(0, Math.min(s, n - 1));
  }
  sync();
  if (st.classList.contains('on') && plan.length) draw();
  meta();
}

let pw, lastBg = '';

function sync() {
  const m = {
    t: 'state',
    songs: plan.map(i => {
      const g = DATA[i];
      return { c: g.c, n: g.n, t: g.t, b: g.b };
    }),
    p, s, pf, blank: st.classList.contains('blank')
  };
  [$('#pvf').contentWindow, pw].forEach(w => {
    try { w && !w.closed && w.postMessage(m, '*') } catch (e) {}
  });
}

function outState(m) {
  DATA.length = 0;
  m.songs.forEach(x => DATA.push(x));
  plan = m.songs.map((_, i) => i);
  p = m.p; s = m.s;
  Object.assign(pf, m.pf);
  st.classList.toggle('blank', m.blank);
  const k = pf.bg + '|' + pf.dim + '|' + pf.blur;
  if (k !== lastBg) {
    lastBg = k;
    (media.some(x => x.id === pf.bg) || PRE.some(x => x[0] === pf.bg) ? Promise.resolve() : loadMedia()).then(applyBg);
  }
  if (plan.length) draw(true);   // ← instantané dans la fenêtre secondaire
  else ['#txt', '#lab', '#fl', '#fr'].forEach(q => { $(q).textContent = ''; });
}

function meta() {
  const m = $('#meta'), o = pw && !pw.closed;
  if (!plan.length) m.textContent = 'Rien en projection';
  else {
    const sg = DATA[plan[p]], sl = slides(sg), x = sl[s] || sl[0];
    m.textContent = (sg.n != null ? sg.n + ' · ' : '') + sg.t + ' — ' +
      (x.k === 't' ? 'Titre' : x.k === 'r' ? 'Refrain' : 'Couplet ' + (x.l || '')) +
      ` (${s + 1}/${sl.length})` + (plan.length > 1 ? ` · chant ${p + 1}/${plan.length}` : '');
  }
  $('#cw').textContent = $('#tw').textContent = o ? 'Fermer le projecteur' : 'Ouvrir le projecteur';
  $('#cw').classList.toggle('on', !!o);
  $('#tw').classList.toggle('on', !!o);
  const lv = plan.length > 0 && !st.classList.contains('blank');
  $('#live').classList.toggle('on', lv);
  $('#lt').textContent = !plan.length ? 'Aucune sortie' : lv ? 'En direct' : 'Écran noir';
  $('#mon').classList.toggle('live', lv);
  $('#sn').textContent = DATA.length + ' chants';
  $('#cb').classList.toggle('on', st.classList.contains('blank'));
  $('#ct').classList.toggle('on', pf.title);
  $('#cr').classList.toggle('on', pf.rep);
  $('#pvc').querySelectorAll('.card').forEach(c =>
    c.classList.toggle('live', plan[p] === sel && +c.dataset.sk === s)
  );
}

function togPW() {
  if (pw && !pw.closed) { pw.close(); pw = null; meta(); return }
  pw = window.open(location.href.split('#')[0] + '#proj', 'ce_out', 'popup,width=1100,height=620');
  if (!pw) Dlg.alert('Pop-up bloqué', "Autorisez les fenêtres pop-up pour ouvrir l'écran de projection.");
  setTimeout(meta, 300);
}

const blank = () => { st.classList.toggle('blank'); show(); };

function openSong(pl, k, sk = 0) {
  plan = pl;
  p = k;
  s = sk;
  baseFontSize = 0;
  drawLock = false;
  clearTimeout(drawPending);
  $('#pv').classList.remove('open');
  st.classList.remove('blank');
  if (mob()) {
    st.classList.add('on');
    applyBg();
    wake();
    try {
      navigator.wakeLock && navigator.wakeLock.request('screen').then(l => wl = l).catch(() => {});
    } catch (e) {}
    if (history.state !== 'stage') history.pushState('stage', '');
  }
  // Premier affichage : instantané (pas de fondu au démarrage)
  if (st.classList.contains('on') && plan.length) {
    baseFontSize = computeBaseFontSize(DATA[plan[p]]);
    applySlideContent(slides(DATA[plan[p]])[s] || slides(DATA[plan[p]])[0], DATA[plan[p]]);
  }
  sync();
  meta();
}

function close() {
  st.classList.remove('on');
  $('#set').classList.remove('on');
  drawLock = false;
  clearTimeout(drawPending);
  if (wl) { wl.release().catch(() => {}); wl = 0 }
  if (document.fullscreenElement) document.exitFullscreen();
  if (history.state === 'stage') history.back();
}

function next() {
  if (!plan.length) return;
  const n = slides(DATA[plan[p]]).length;
  if (s < n - 1) s++;
  else if (p < plan.length - 1) { p++; s = 0; baseFontSize = 0; }
  else return;
  show();
}

function prev() {
  if (!plan.length) return;
  if (s > 0) s--;
  else if (p > 0) { p--; s = 1e3; baseFontSize = 0; }
  else return;
  show();
}

function jump(d) {
  const q = p + d;
  if (q >= 0 && q < plan.length) { p = q; s = 0; baseFontSize = 0; show(); }
}

function wake() {
  st.classList.remove('idle');
  clearTimeout(idle);
  idle = setTimeout(() => st.classList.add('idle'), 2800);
}

const tog = k => { pf[k] = !pf[k]; savePf(); show(); };
const size = d => {
  pf.sc = Math.max(.4, Math.min(1.6, +(pf.sc + d).toFixed(2)));
  baseFontSize = 0;
  savePf();
  show();
};
const fs = () => document.fullscreenElement ? document.exitFullscreen() : (st.requestFullscreen && st.requestFullscreen());

$('#bx').onclick = close;
$('#bp').onclick = prev;
$('#bn').onclick = next;
$('#bm').onclick = () => size(-.1);
$('#bg').onclick = () => size(.1);
$('#bt').onclick = () => tog('title');
$('#br').onclick = () => tog('rep');
$('#bf').onclick = fs;
$('#bb').onclick = blank;

st.addEventListener('mousemove', wake);
st.addEventListener('touchstart', wake, { passive: true });

$('#slide').addEventListener('click', e => {
  if (OUT) return;
  wake();
  e.clientX < innerWidth / 3 ? prev() : next();
});

let tx = 0;
st.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; }, { passive: true });
st.addEventListener('touchend', e => {
  const d = e.changedTouches[0].clientX - tx;
  if (Math.abs(d) > 60) { e.preventDefault(); d < 0 ? next() : prev(); }
});

addEventListener('popstate', () => { if (st.classList.contains('on')) close(); });
addEventListener('resize', () => {
  if (st.classList.contains('on')) {
    baseFontSize = 0;
    if (plan.length) fit();
  }
});

function onKey(k) {
  wake();
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) next();
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) prev();
  else if (k === 'Escape') close();
  else if (k === 'b' || k === 'B' || k === '.') blank();
  else if (k === 'f' || k === 'F') fs();
  else if (k === '+' || k === '=') size(.1);
  else if (k === '-') size(-.1);
  else if (k === 'r' || k === 'R') tog('rep');
  else if (k === 't' || k === 'T') tog('title');
  else if (k === 'n' || k === 'N') jump(1);
  else if (k === 'p' || k === 'P') jump(-1);
  else if (k === 'Home') { s = 0; show(); }
  else if (k === 'End') { s = 1e3; show(); }
  else return false;
  return true;
}

addEventListener('keydown', e => {
  if (OUT || !plan.length || setOn() || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('button,[data-o]')) return;
  if (onKey(e.key)) e.preventDefault();
});

/* ============================================
   DÉMARRAGE
   ============================================ */
$('#tw').onclick = togPW;

$('#set').addEventListener('click', e => {
  if (e.target.id === 'set' && mob() && !$('#sh').classList.contains('ed')) $('#set').classList.remove('on');
});

$('#list').addEventListener('scroll', () => {
  $('#app').classList.toggle('scrolled', $('#list').scrollTop > 36);
}, { passive: true });

/* Wrapper meta() après renderPv */
renderPv = (f => function () { f(); meta(); })(renderPv);

addEventListener('message', e => {
  const m = e.data;
  if (!m || !m.t) return;
  if (OUT) { if (m.t === 'state') outState(m); return; }
  if (m.t === 'ready') sync();
  else if (m.t === 'key') onKey(m.k);
});

$('#ctl').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  ({
    cp: prev,
    cn: next,
    cb: blank,
    ct: () => tog('title'),
    cr: () => tog('rep'),
    cs: () => $('#bs').click(),
    cw: togPW,
    cf: () => {
      if (!plan.length) return;
      st.classList.add('on');
      applyBg();
      wake();
      draw(true);
    }
  })[b.id]();
});

/* ============================================
   MODE PROJECTION (fenêtre secondaire)
   ============================================ */
if (OUT) {
  document.body.classList.add('out');
  st.classList.add('on');
  document.title = "Projection · Chants d'Espérance";
  addEventListener('dblclick', fs);
  addEventListener('keydown', e => {
    if (e.key === 'f' || e.key === 'F') return fs();
    (window.opener || window.parent).postMessage({ t: 'key', k: e.key }, '*');
    e.preventDefault();
  });
} else {
  $('#pvf').src = location.href.split('#')[0] + '#proj';
  new ResizeObserver(() => {
    $('#pvf').style.transform = `scale(${$('#mon').clientWidth / 1280})`;
  }).observe($('#mon'));
  setInterval(meta, 1500);
}

/* ============================================
   CHARGEMENT INITIAL
   ============================================ */
loadCustom().then(() => {
  prog = ls.get('ce_prog', []).filter(i => i in byId).map(i => byId[i]);
  saveProg();
  setView('songs');
  renderPv();
});

loadMedia().then(applyBg);

if (OUT) (window.opener || window.parent).postMessage({ t: 'ready' }, '*');

/* ============================================
   SPLASH
   ============================================ */
initSplash();

/* ============================================
   SERVICE WORKER + NOTIFICATION MAJ
   ============================================ */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) {
          const banner = document.createElement('div');
          banner.id = 'update-banner';
          banner.innerHTML = `
            <span>Nouvelle version disponible</span>
            <button id="update-go">Recharger</button>
            <button id="update-x" aria-label="Plus tard">✕</button>
          `;
          document.body.appendChild(banner);
          document.getElementById('update-go').onclick = () => {
            nw.postMessage({ type: 'SKIP_WAITING' });
            location.reload();
          };
          document.getElementById('update-x').onclick = () => banner.remove();
        }
      });
    });
  }).catch(() => {});
}
