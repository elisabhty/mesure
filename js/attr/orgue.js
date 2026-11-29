/* Orgue de foire (mission 103) : l'orgue lit des cartons perforés comme Power BI lit un fichier texte.
   Au centre, l'aperçu de la boîte Texte/CSV (Origine du fichier, Délimiteur, aperçu des données), calculé à partir des vraies lignes
   de Frequentation_Wonderland.csv avec le même décodage que le simulateur. Trois commandes : le levier Délimiteur, le levier
   Origine du fichier, la pédale Charger (rien à corriger). Le bon levier répare l'aperçu sous les yeux ; le mauvais change aussi
   son réglage, mais l'aperçu reste cassé (ou casse un réglage qui marchait), puis le réglage revient.
   Options attendues : 'delim', 'enc', 'ok'. scene : { apercu: { id: { enc: 1252, delim: ',', lignes: ['E001', 'E003'] } }, csv?, delim?: ';', enc?: 65001 } */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;

const ENC = { 1252: '1252 : Europe occidentale (Windows)', 65001: '65001 : Unicode (UTF-8)', 20127: '20127 : US-ASCII', 28591: '28591 : Europe occidentale (ISO)' };
const DEL = { ',': 'Virgule', ';': 'Point-virgule', '\t': 'Tabulation', ' ': 'Espace', ':': 'Deux-points', '|': 'Personnalisé : |' };
/* Même lecture que le simulateur (pbi.js, csvDialog) : un fichier UTF-8 lu en 1252 donne « Ã© », lu en US-ASCII « ? » */
const decode = (s, enc) => +enc === 65001 ? s : (+enc === 1252 || +enc === 28591) ? s.replace(/é/g, 'Ã©').replace(/è/g, 'Ã¨').replace(/à/g, 'Ã ') : +enc === 20127 ? s.replace(/[éèàÉ]/g, '?') : s;
function parse(lines, enc, delim) {
  const L = lines.map(l => decode(l, enc)), sp = l => delim === '' ? [l] : l.split(delim);
  const head = sp(L[0]), n = Math.max(...L.map(l => sp(l).length));
  /* En-têtes promus seulement si la première ligne a autant de colonnes que les autres ; sinon Column1, Column2… */
  const promote = head.length === n && n > 1;
  const cols = promote ? head : Array.from({ length: n }, (_, i) => `Column${i + 1}`);
  const rows = (promote ? L.slice(1) : L).map(l => { const v = sp(l); return cols.map((c, i) => v[i] != null ? v[i] : ''); });
  const ok = promote && !/Ã|\?/.test(L.join(''));
  return { cols, rows, n, ok };
}

J.register('orgue', S => {
  const D = S.decor || {}, AP = D.apercu || {};
  const csv = String(D.csv || (P.D && P.D.entreesCsv) || 'ID;Zone\nE001;Entrée Nord').split('\n');
  const want = { delim: D.delim != null ? D.delim : ';', enc: D.enc != null ? +D.enc : 65001 };
  const linesOf = id => { const a = AP[id] || {}; const pick = (a.lignes || []).map(k => csv.find(l => l.startsWith(k + ';') || l.startsWith(k))).filter(Boolean); return [csv[0], ...(pick.length ? pick : csv.slice(1, 3))]; };
  const baseOf = id => { const a = AP[id] || {}; return { enc: a.enc != null ? +a.enc : want.enc, delim: a.delim != null ? a.delim : want.delim }; };
  /* Ce que fait chaque commande : le levier bascule son réglage (vers le bon s'il était faux, sinon vers un autre) ; la pédale charge */
  const after = (st, v) => v === 'delim' ? { ...st, delim: st.delim === want.delim ? ',' : want.delim } : v === 'enc' ? { ...st, enc: st.enc === want.enc ? 1252 : want.enc } : { ...st, load: true };

  /* ───── Décor : façade de l'orgue (tuyaux, automates, clochettes) autour de la fenêtre d'aperçu ───── */
  const pipes = (x0, dir) => [0, 1, 2, 3, 4, 5].map(i => { const hgt = 46 + (dir > 0 ? i : 5 - i) * 11, x = x0 + i * 7.5; return `<rect class="attr-orgue-pipe${i % 2 ? ' or' : ''}" x="${x}" y="${150 - hgt}" width="6" height="${hgt}" rx="3"/>`; }).join('');
  const facade = `<svg class="attr-orgue-fac" viewBox="0 0 320 160" preserveAspectRatio="none" aria-hidden="true">
    <path class="arc" d="M6 160V40Q6 8 40 8H280Q314 8 314 40V160Z"/><path class="trim" d="M14 160V42Q14 16 42 16H278Q306 16 306 42V160"/>
    <g class="pp">${pipes(10, 1)}${pipes(265, -1)}</g></svg>`;
  const bell = side => `<span class="attr-orgue-auto ${side}" aria-hidden="true"><i class="tete"></i><i class="corps"></i><i class="cloche"></i></span>`;
  const cmd = o => o.v === 'ok'
    ? `<button class="attr-orgue-cmd is-pedale" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))} : rien à corriger"><span class="attr-orgue-boite"><span class="attr-orgue-ped" aria-hidden="true"><i></i></span><span class="attr-lab">${esc(fr(o.t))}</span><small>rien à corriger</small></span></button>`
    : `<button class="attr-orgue-cmd" type="button" data-v="${esc(o.v)}" aria-label="Changer : ${esc(fr(o.t))}"><span class="attr-orgue-boite"><span class="attr-orgue-lev" aria-hidden="true"><i></i></span><span class="attr-lab">${esc(fr(o.t))}</span><small>levier</small></span></button>`;
  S.scene.innerHTML = `<div class="attr-orgue-sc">
    <div class="attr-orgue-orgue">
      ${facade}${bell('g')}${bell('d')}
      <div class="attr-orgue-fen">
        <div class="attr-orgue-dlg" aria-label="Aperçu du fichier Frequentation_Wonderland.csv">
          <div class="attr-orgue-f"><span>Origine du fichier</span><b data-f="enc"></b></div>
          <div class="attr-orgue-f"><span>Délimiteur</span><b data-f="delim"></b></div>
          <div class="attr-orgue-tbw"><table class="attr-orgue-tb"></table></div>
          <p class="attr-orgue-ban" hidden></p>
        </div>
      </div>
      <span class="attr-orgue-notes" aria-hidden="true"></span>
    </div>
    <div class="attr-orgue-cmds">${S.options.map(cmd).join('')}</div>
    <p class="sr-only attr-orgue-sr"></p>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const dlg = $('.attr-orgue-dlg'), tb = $('.attr-orgue-tb'), fEnc = $('[data-f="enc"]'), fDel = $('[data-f="delim"]'), ban = $('.attr-orgue-ban'), sr = $('.attr-orgue-sr'), notes = $('.attr-orgue-notes');

  /* ───── L'aperçu : réglages + tableau (au plus 4 colonnes affichées : « … » puis les 3 dernières) ───── */
  let cur = null, st = null, back = 0;
  function draw(state, how) {
    st = state;
    const p = parse(linesOf(cur), st.enc, st.delim);
    fEnc.textContent = fr(ENC[st.enc] || String(st.enc)); fDel.textContent = fr(DEL[st.delim] || 'Aucun');
    const cut = p.n >= 5, idx = cut ? [p.n - 3, p.n - 2, p.n - 1] : p.cols.map((c, i) => i);
    const th = (cut ? '<th class="etc">…</th>' : '') + idx.map(i => `<th>${esc(p.cols[i])}</th>`).join('');
    /* Une ligne de texte brut ne se coupe qu'après un « ; » : chaque champ reste entier */
    const cell = t => String(t).split(';').map(x => `<span class="sg">${esc(x)}</span>`).join(';<wbr>');
    const td = r => (cut ? '<td class="etc">…</td>' : '') + idx.map(i => `<td>${cell(r[i])}</td>`).join('');
    tb.className = `attr-orgue-tb n${Math.min(p.n, 4)}${p.n === 1 ? ' one' : ''}`;
    /* En-têtes non promus et plusieurs colonnes : les intitulés Column1, Column2… le disent déjà, on montre les lignes de données */
    const shown = p.cols[0] === 'Column1' && p.n > 1 ? p.rows.slice(1) : p.rows;
    tb.innerHTML = `<thead><tr>${th}</tr></thead><tbody>${shown.map(r => `<tr>${td(r)}</tr>`).join('')}</tbody>`;
    dlg.classList.toggle('is-ok', p.ok); dlg.classList.toggle('is-ko', !p.ok);
    ban.hidden = !st.load;
    if (st.load) { ban.textContent = p.ok ? `Chargé : ${p.n} colonnes` : `Chargé tel quel : ${p.n === 1 ? 'une seule colonne' : p.n + ' colonnes'}${/Ã|\?/.test(p.rows.join('')) ? ', accents abîmés' : ''}`; ban.className = `attr-orgue-ban ${p.ok ? 'is-ok' : 'is-ko'}`; }
    sr.textContent = `Aperçu : origine ${ENC[st.enc] || st.enc}, délimiteur ${DEL[st.delim] || 'aucun'}, ${p.n === 1 ? 'une seule colonne' : p.n + ' colonnes'}${/Ã|\?/.test(p.rows.join('')) ? ', accents abîmés' : ''}.`;
    if (how) { S.anim(how === 'enc' ? fEnc : how === 'delim' ? fDel : ban, [{ backgroundColor: '#FFE98F' }, { backgroundColor: 'rgba(255,255,255,0)' }], 700); S.anim(tb, [{ opacity: .25 }, { opacity: 1 }], 260); }
    return p;
  }
  const show = id => { clearTimeout(back); cur = id; if (id) draw(baseOf(id)); };
  S.on('card', id => show(id));
  show(S.current());

  /* ───── Leviers : un toucher suffit ; on peut aussi tirer le levier vers le bas (24 pt) ───── */
  $$('.attr-orgue-cmd').forEach(b => {
    b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); });
    const knob = b.querySelector('.attr-orgue-lev i, .attr-orgue-ped i');
    b.style.touchAction = 'none';
    J.draggable(b, {
      can: () => !S.busy && !S.locked && !!S.current(),
      move: (dx, dy) => { const k = (S.root.getBoundingClientRect().width / S.root.offsetWidth) || 1; knob.style.transform = `translateY(${Math.max(0, Math.min(22, dy / k)).toFixed(1)}px)`; },
      end: (e, cancel, v) => {
        const pulled = !cancel && parseFloat((knob.style.transform.match(/[\d.]+/) || [0])[0]) >= 16;
        knob.style.transform = '';
        if (pulled) { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'pull', el: b }); }
      }
    });
  });
  const pull = v => { const b = S.target(null, v); const k = b && b.querySelector('.attr-orgue-lev i, .attr-orgue-ped i'); return k ? S.anim(k, [{ transform: 'none' }, { transform: 'translateY(20px)', offset: .4 }, { transform: 'translateY(20px)', offset: .6 }, { transform: 'none' }], 380) : Promise.resolve(); };
  const blow = (n, wrong) => {
    const ps = $$('.attr-orgue-pipe');
    const pick = wrong ? [ps[2], ps[9]] : ps.filter((p, i) => i % 4 === n % 4);
    pick.forEach((p, i) => S.anim(p, wrong ? [{ transform: 'none' }, { transform: 'skewX(6deg) scaleY(.94)' }, { transform: 'skewX(-4deg)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scaleY(1.1)' }, { transform: 'none' }], { duration: wrong ? 420 : 320, delay: i * 50 }));
    if (S.quick()) return;
    const k = wrong ? 1 : 3;
    for (let i = 0; i < k; i++) {
      const s = document.createElement('i'); s.textContent = wrong ? '♭' : '♪'; s.className = wrong ? 'is-faux' : ''; s.style.left = (wrong ? 50 : 28 + i * 22) + '%'; notes.appendChild(s);
      S.anim(s, [{ transform: 'translateY(0) scale(.6)', opacity: 0 }, { transform: 'translateY(-18px) scale(1)', opacity: 1, offset: .3 }, { transform: 'translateY(-46px) scale(.9)', opacity: 0 }], { duration: 900, delay: i * 90 }).then(() => s.remove());
    }
  };
  let nGood = 0;
  return {
    /* Bon levier : le réglage change, l'aperçu se répare, trois tuyaux soufflent */
    good: (id, v, info) => {
      clearTimeout(back);
      const p = draw(after(baseOf(id), v), v);
      blow(nGood++, false);
      S.announce(`${v === 'ok' ? 'Chargé' : v === 'enc' ? 'Origine du fichier : ' + (ENC[st.enc] || '') : 'Délimiteur : ' + (DEL[st.delim] || '')}. ${p.ok ? 'L’aperçu est correct.' : ''}`);
      const a = [info.via === 'pull' ? Promise.resolve() : pull(v)];
      if (info.via !== 'drag') a.push(S.anim(S.card, [{ opacity: 1 }, { opacity: .4 }], { duration: 260, fill: 'forwards' }));
      return Promise.all(a).then(() => S.sleep(60));
    },
    /* Mauvais levier : le réglage change aussi, mais l'aperçu reste cassé ; fausse note ; le réglage revient ensuite */
    bad: (id, v, info) => {
      clearTimeout(back);
      const t = S.target(id, v);
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 900 : 600); }
      const p = draw(after(baseOf(id), v), v);
      blow(0, true);
      S.announce(`${v === 'ok' ? 'Chargé tel quel' : v === 'enc' ? 'Origine du fichier : ' + (ENC[st.enc] || '') : 'Délimiteur : ' + (DEL[st.delim] || '')}. L’aperçu reste faux.`);
      back = setTimeout(() => { if (cur === id && !S.locked) draw(baseOf(id), v === 'ok' ? null : v); }, S.fast() ? 0 : 2800);
      const a = [info.via === 'pull' ? Promise.resolve() : pull(v)];
      if (info.via !== 'drag') { S.card.classList.add('is-no'); setTimeout(() => S.card.classList.remove('is-no'), 600); a.push(S.anim(S.card, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320)); }
      return Promise.all(a);
    },
    reset: () => { clearTimeout(back); nGood = 0; show(S.current()); },
    lock: () => { clearTimeout(back); },
    /* Victoire : l'orgue joue, les tuyaux s'animent en vague, les automates sonnent les clochettes */
    win: () => {
      const ps = $$('.attr-orgue-pipe');
      ps.forEach((p, i) => S.anim(p, [{ transform: 'none' }, { transform: 'scaleY(1.12)' }, { transform: 'none' }], { duration: 360, delay: (i % 6) * 70 + (i >= 6 ? 35 : 0) }));
      $$('.attr-orgue-auto .cloche').forEach((c, i) => S.anim(c, [{ transform: 'rotate(0)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(0)' }], { duration: 700, delay: i * 120 }));
      for (let i = 0; i < 3; i++) setTimeout(() => blow(i, false), i * 260);
      S.sparks(dlg, 12, .9);
      return S.sleep(1400);
    }
  };
}, { name: 'Orgue de foire', families: ['tri'], todo: 'Tire le bon levier, ou charge si tout va bien.', help: 'Touche un levier, ou tire-le vers le bas.', doneText: 'L’orgue joue juste.' });
})();
