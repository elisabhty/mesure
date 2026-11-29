/* Photo souvenir (mission 109) : la page Vue générale en photo, avec un défaut par carte. On choisit l'outil qui la retouche.
   Six aspects de la photo : le haut des cartes (Aligner), les écarts (Distribuer), les polices et couleurs (Thème), ce qu'annonce
   le lecteur d'écran (Texte de remplacement), le parcours de la touche Tab (Ordre de tabulation), la lisibilité du petit texte (Contraste).
   Chaque outil montre son repère (lignes roses, bulle du lecteur d'écran, numéros de tabulation, rapport de contraste) et règle son aspect :
   le bon outil répare la photo (flash, légende « Format › Aligner › Aligner en haut ») ; le mauvais laisse le défaut en place.
   scene : { defaut: { id: 'tops' | 'gaps' | 'theme' | 'alt' | 'tab' | 'contrast' }, cmd?: { valeur: 'chemin de la commande' } }
   Valeurs d'options attendues : al, di, th, alt, tab, ct (sinon, l'aspect est deviné d'après le libellé). */
(() => {
const P = window.PBQ, J = window.J;
if (!P || !J || !J.register) return;
const { esc, fr } = P;

const ASPECT = { al: 'tops', di: 'gaps', th: 'theme', alt: 'alt', tab: 'tab', ct: 'contrast' };
const guess = (v, t) => ASPECT[v] || (/align/i.test(t) ? 'tops' : /distrib/i.test(t) ? 'gaps' : /th[eè]me/i.test(t) ? 'theme' : /remplacement/i.test(t) ? 'alt' : /tabulation/i.test(t) ? 'tab' : /contraste/i.test(t) ? 'contrast' : null);
const CMD = { tops: 'Format › Aligner › Aligner en haut', gaps: 'Format › Aligner › Distribuer horizontalement', theme: 'Affichage › Thèmes', alt: 'Format › Texte de remplacement', tab: 'Sélection › Ordre de tabulation', contrast: 'Couleur du texte : bleu nuit' };
const SAY = { tops: 'Le haut des cartes', gaps: 'Les écarts', theme: 'Les polices et couleurs', alt: 'Le lecteur d’écran', tab: 'La touche Tab', contrast: 'Le petit texte' };
const ICO = {
  tops: '<path d="M3 4h18" stroke-dasharray="2 2"/><rect x="4" y="6" width="4" height="12" rx="1"/><rect x="10" y="6" width="4" height="7" rx="1"/><rect x="16" y="6" width="4" height="10" rx="1"/>',
  gaps: '<path d="M3 3v18M21 3v18"/><rect x="6" y="8" width="3" height="8" rx="1"/><rect x="10.5" y="8" width="3" height="8" rx="1"/><rect x="15" y="8" width="3" height="8" rx="1"/>',
  theme: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2.2-.6-1.4.4-2.8 1.9-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  alt: '<path d="M4 5h16v11H9l-4 3.5V16H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  tab: '<path d="M3 12h13M12 7.5l4.5 4.5L12 16.5M20 6v12"/>',
  contrast: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>'
};
const CARDS = [['40', 'Billets'], ['1 310 €', 'Ventes TTC'], ['27', 'Entrées'], ['65,50 €', 'Moyenne']];
/* Disposition (en % de la page) : haut aligné ou décalé, écarts égaux ou 10 / 30 / 16 px */
const W = 19, TOP_OK = 30, TOPS_KO = [22, 34, 26, 38], LEFT_OK = [4, 28.33, 52.67, 77], LEFT_KO = [4, 25.86, 53.43, 77];

J.register('photo', S => {
  const D = S.decor || {}, DEF = D.defaut || {}, cmdOf = v => (D.cmd && D.cmd[v]) || CMD[aspectOf(v)] || S.label(v);
  const aspectOf = v => guess(v, S.label(v));
  S.scene.innerHTML = `<div class="attr-photo-sc">
    <div class="attr-photo-album" aria-hidden="true"><span>Album</span>${S.rows.map(r => `<i data-k="${esc(r.id)}"></i>`).join('')}</div>
    <div class="attr-photo-zone">
      <div class="attr-photo-polar" aria-hidden="true">
        <div class="attr-photo-page">
          <div class="attr-photo-band">Wonderland · Vue générale<i class="attr-photo-n">1</i></div>
          ${CARDS.map((c, i) => `<div class="attr-photo-c" data-c="${i}"><span class="attr-photo-cb"><b>${esc(fr(c[0]))}</b><small>${esc(c[1])}</small></span><i class="attr-photo-n">${i + 2}</i></div>`).join('')}
          <p class="attr-photo-foot"><span>Mis à jour le 6 juin</span><em></em></p>
          <div class="attr-photo-vo"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor"/><path d="M11.5 5.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg><span></span></div>
          <i class="attr-photo-gtop"></i>${[0, 1, 2].map(k => `<i class="attr-photo-ggap" data-g="${k}"></i>`).join('')}
          <span class="attr-photo-pal"><i></i><i></i><i></i><i></i></span>
          <i class="attr-photo-flash"></i>
        </div>
        <p class="attr-photo-cap"><span></span></p>
      </div>
    </div>
    <div class="attr-photo-outils">${S.options.map(o => `<button class="attr-photo-outil" type="button" data-v="${esc(o.v)}" aria-label="${esc(fr(o.t))}"><span class="attr-photo-boite"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[aspectOf(o.v)] || ''}</svg><span class="attr-lab">${esc(J.glue ? J.glue(fr(o.t)) : fr(o.t))}</span></span></button>`).join('')}</div>
    <p class="sr-only attr-photo-sr"></p>
  </div>`;
  const $ = s => S.scene.querySelector(s), $$ = s => [...S.scene.querySelectorAll(s)];
  const page = $('.attr-photo-page'), polar = $('.attr-photo-polar'), cap = $('.attr-photo-cap span'), cards = $$('.attr-photo-c'), vo = $('.attr-photo-vo span'), ratio = $('.attr-photo-foot em'), sr = $('.attr-photo-sr');
  const gtop = $('.attr-photo-gtop'), ggaps = $$('.attr-photo-ggap');
  $$('.attr-photo-outil').forEach(b => b.addEventListener('click', () => { const id = S.current(); if (id) S.choose(id, b.dataset.v, { via: 'tap', el: b }); }));

  /* ───── L'état de la photo : chaque aspect est juste (true) ou raté (false) ───── */
  let cur = null, st = null, guideT = 0;
  const baseOf = id => { const d = DEF[id]; return { tops: d !== 'tops', gaps: d !== 'gaps', theme: d !== 'theme', alt: d !== 'alt', tab: d !== 'tab', contrast: d !== 'contrast', show: d }; };
  const okAll = s => s.tops && s.gaps && s.theme && s.alt && s.tab && s.contrast;
  function apply(s, anim) {
    const before = anim ? cards.map(c => c.getBoundingClientRect()) : null;
    st = s;
    cards.forEach((c, i) => { c.style.left = (s.gaps ? LEFT_OK : LEFT_KO)[i] + '%'; c.style.top = (s.tops ? TOP_OK : TOPS_KO[i]) + '%'; c.style.width = W + '%'; });
    page.classList.toggle('is-mixed', !s.theme);
    page.classList.toggle('is-low', !s.contrast);
    vo.textContent = s.alt ? '« Billets vendus : 40 »' : '« Carte »';
    page.classList.toggle('vo-ko', !s.alt);
    page.classList.toggle('tab-ko', !s.tab);
    cards.forEach((c, i) => { c.querySelector('.attr-photo-n').textContent = s.tab ? i + 1 : i + 2; });
    ratio.textContent = s.contrast ? '10,6:1' : '2,45:1';
    /* Le repère de l'aspect en défaut reste visible : on voit ce qui cloche */
    ['alt', 'tab', 'contrast'].forEach(k => page.classList.toggle('show-' + k, s.show === k));
    gtop.style.top = TOP_OK + '%';
    ggaps.forEach((g, k) => { const L = s.gaps ? LEFT_OK : LEFT_KO; g.style.left = (L[k] + W) + '%'; g.style.width = (L[k + 1] - L[k] - W) + '%'; g.style.top = (s.tops ? TOP_OK : Math.min(TOPS_KO[k], TOPS_KO[k + 1])) + 18 + '%'; });
    if (before) {
      const k = (S.root.getBoundingClientRect().width / S.root.offsetWidth) || 1;
      cards.forEach((c, i) => { const a = before[i], b = c.getBoundingClientRect(), dx = (a.left - b.left) / k, dy = (a.top - b.top) / k; if (Math.abs(dx) + Math.abs(dy) > .5) S.anim(c, [{ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }, { transform: 'none' }], 340); });
    }
    sr.textContent = `Photo : ${okAll(s) ? 'réussie' : SAY[s.show] ? SAY[s.show].toLowerCase() + ' pose problème' : 'à vérifier'}.`;
  }
  const show = id => { if (!id) return; clearTimeout(guideT); cur = id; polar.classList.remove('is-ok', 'is-ko'); page.classList.remove('g-tops', 'g-gaps', 'g-theme', 'g-alt', 'g-tab', 'g-contrast'); cap.textContent = id ? 'Vue générale' : ''; if (id) apply(baseOf(id), false); };
  S.on('card', id => show(id));
  show(S.current());

  /* L'outil choisi montre son repère quelques instants (fondu), et règle son aspect */
  function use(id, v, ok) {
    clearTimeout(guideT);
    /* Le repère du défaut reste affiché ; celui de l'outil choisi apparaît en plus, quelques instants (classe g-…) */
    const a = aspectOf(v), s = { ...baseOf(id), [a]: true };
    page.classList.remove('g-tops', 'g-gaps', 'g-theme', 'g-alt', 'g-tab', 'g-contrast');
    page.classList.add('g-' + a);
    guideT = setTimeout(() => page.classList.remove('g-' + a), S.fast() ? 0 : 2200);
    apply(s, true);
    polar.classList.toggle('is-ok', ok); polar.classList.toggle('is-ko', !ok);
    cap.textContent = ok ? `✓ ${cmdOf(v)}` : `✕ ${S.label(v)} : la photo reste ratée`;
    S.announce(ok ? `${cmdOf(v)}. La photo est retouchée.` : `${S.label(v)} : ${SAY[DEF[id]] ? SAY[DEF[id]].toLowerCase() + ' pose toujours problème' : 'la photo reste ratée'}.`);
    const b = S.target(id, v), ic = b && b.querySelector('svg');
    const anims = [ic ? S.anim(ic, [{ transform: 'none' }, { transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'none' }], 300) : Promise.resolve()];
    if (ok) anims.push(S.anim($('.attr-photo-flash'), [{ opacity: 0 }, { opacity: .85, offset: .3 }, { opacity: 0 }], 260));
    return Promise.all(anims);
  }
  let done = null;
  return {
    good: (id, v, info) => {
      const a = [use(id, v, true)]; done = id;
      if (info.via !== 'drag') a.push(S.anim(S.card, [{ opacity: 1 }, { opacity: .4 }], { duration: 240, fill: 'forwards' }));
      return Promise.all(a);
    },
    bad: (id, v, info) => {
      const t = S.target(id, v);
      if (t) { t.classList.add('is-no'); setTimeout(() => t.classList.remove('is-no'), S.calm() ? 900 : 600); }
      const a = [use(id, v, false)];
      if (info.via !== 'drag') { S.card.classList.add('is-no'); setTimeout(() => S.card.classList.remove('is-no'), 600); a.push(S.anim(S.card, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 320)); }
      return Promise.all(a);
    },
    /* L'état final ne dépend pas de l'animation : la photo de l'album se remplit, l'annonce part même en mode rapide */
    placed: (id, v) => {
      const s = S.scene.querySelector(`.attr-photo-album [data-k="${CSS.escape(String(id))}"]`); if (s) s.classList.add('is-full');
      if (done !== id) S.announce(`${cmdOf(v)}. La photo est retouchée.`);
    },
    reset: () => { done = null; $$('.attr-photo-album i').forEach(i => i.classList.remove('is-full')); show(S.current()); },
    lock: () => { clearTimeout(guideT); },
    /* Victoire : la dernière photo flashe, les photos de l'album s'étalent en éventail */
    win: () => {
      const ps = $$('.attr-photo-album i');
      ps.forEach((p, i) => S.anim(p, [{ transform: 'none' }, { transform: `rotate(${(i - (ps.length - 1) / 2) * 7}deg) translateY(-4px)`, offset: .5 }, { transform: 'none' }], { duration: 900, delay: i * 60 }));
      S.anim($('.attr-photo-flash'), [{ opacity: 0 }, { opacity: .7, offset: .3 }, { opacity: 0 }], 300);
      S.sparks(polar, 12, .9);
      return S.sleep(1100);
    }
  };
}, { name: 'Photo souvenir', families: ['tri'], todo: 'Retouche la photo avec le bon outil.', help: 'Touche un outil, puis regarde la photo.', doneText: 'L’album est complet.', fling: 'none' });
})();
