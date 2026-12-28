/**
 * site.js — lógica de la página de scroll.
 * Los datos (proyectos, habilidades) siguen viviendo en config.js.
 */
import { CONFIG } from './config.js';
import { LANG, t, tr, translatePage, initLangToggle } from './i18n.js';

// El idioma se aplica antes de pintar iconos y contenido
translatePage();

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;

/* Tipo de cada proyecto, en el idioma de la página */
const KIND = LANG === 'en' ? {
  kore: 'Sports court booking and management',
  dailyset: 'Workout logging and analysis',
  nidus: 'Boutique real estate',
  mantra: 'Catalogue to connect with tattoo artists',
  nextvault: 'Password manager',
} : {
  kore: 'Reserva y gestión de pistas deportivas',
  dailyset: 'Registro y análisis de entrenamientos',
  nidus: 'Inmobiliaria boutique',
  mantra: 'Catálogo para conectar con tatuadores',
  nextvault: 'Gestor de contraseñas',
};
const STATUS = LANG === 'en' ? { LIVE: 'Live', DEV: 'In development' } : { LIVE: 'En producción', DEV: 'En desarrollo' };
const NEW_TAB = t(' (se abre en una pestaña nueva)', ' (opens in a new tab)');
/* Imágenes que llenan el marco en vez de mostrarse como logo */
const COVER = new Set(['kore']);
/* Capturas de cada web: el marco las pasa como una pequeña demo */
const SHOTS = ['kore', 'dailyset', 'nidus', 'mantra', 'nextvault'].reduce((acc, id) => {
  acc[id] = [1, 2, 3].map(n => `assets/img/shots/${id}-${n}.webp`);
  return acc;
}, {});
/* Logo de cada app (square: icono cuadrado; si no, el logotipo horizontal) */
const LOGO = {
  kore:      { src: 'assets/img/kore-logo.webp', w: 225, h: 256, square: true, contain: true, bg: '#FFFFFF' },
  dailyset:  { src: 'assets/img/dailyset-logo.png', w: 190, h: 62 },
  nidus:     { src: 'assets/img/Nidus.png', w: 132, h: 53 },
  mantra:    { src: 'assets/img/Mantra.png', w: 172, h: 56 },
  nextvault: { src: 'assets/img/nextvault.png', w: 165, h: 47 },
};
/* Icono de cada tecnología (assets/tech, colección Devicon) */
const TECH_ICON = [
  ['react', 'react'], ['tailwind', 'tailwindcss'], ['supabase', 'supabase'], ['next', 'nextjs'], ['three', 'threejs'],
  ['framer', 'framermotion'], ['vercel', 'vercel'], ['html', 'html5'], ['css', 'css3'], ['js', 'javascript'],
  ['javascript', 'javascript'], ['typescript', 'typescript'],
];
const SKILL_ICON = { html: 'html5', css: 'css3', js: 'javascript', react: 'react', java: 'java', python: 'python', laravel: 'laravel', cpp: 'cplusplus', sql: 'postgresql' };
const techIcon = name => {
  const hit = TECH_ICON.find(([k]) => name.toLowerCase().includes(k));
  return hit ? `<img src="assets/tech/${hit[1]}.svg" alt="" width="18" height="18" loading="lazy">` : '';
};
/* Iconos de interfaz (trazo propio, 24×24) */
const ICONS = {
  ext: '<path d="M7 17 17 7M8 7h9v9"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
  down: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  arrowdown: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-4.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};
const icon = name => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
/* Cómo aparece cada habilidad en las listas de tecnologías de los proyectos */
const SKILL_MATCH = { html: ['html'], css: ['css', 'tailwind'], js: ['js', 'javascript'], react: ['react'], sql: ['supabase', 'sql'] };

if (CONFIG.availableFrom) $('#hero-status').textContent = t(`Listo para empezar nuevos proyectos en ${CONFIG.availableFrom}.`, `Ready to start new projects from ${CONFIG.availableFromEn || CONFIG.availableFrom}.`);
initMode();
initLangToggle($('#lang-toggle'));
initMenu();
renderProjects();
renderServices();
renderSkills();
initThemeOnScroll();
initHorizontalProjects();
initProgress();
initNavState();
initContact();
initStories();
initServiceStack();
initMotion();
fitTitles();
$('#year').textContent = new Date().getFullYear();
initClock();

/* ── Modo claro / oscuro ───────────────────────────────────── */
// Sigue la preferencia del sistema hasta que se pulsa el botón; la elección se recuerda en este navegador
function initMode() {
  const btn = $('#mode-toggle');
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const current = () => root.dataset.mode || (system.matches ? 'dark' : 'light');
  const paint = () => {
    const dark = current() === 'dark';
    btn.innerHTML = icon(dark ? 'sun' : 'moon');
    btn.setAttribute('aria-label', dark ? t('Cambiar a modo claro', 'Switch to light mode') : t('Cambiar a modo oscuro', 'Switch to dark mode'));
  };
  btn.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.mode = next;
    try { localStorage.setItem('modo', next); } catch {}
    paint();
  });
  system.addEventListener?.('change', paint);
  paint();
}

/* ── Menú hamburguesa (móvil) ──────────────────────────────── */
function initMenu() {
  const top = $('.top');
  const btn = $('#menu-toggle');
  const set = open => {
    top.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? t('Cerrar menú', 'Close menu') : t('Abrir menú', 'Open menu'));
  };
  set(false);
  btn.addEventListener('click', () => set(!top.classList.contains('is-open')));
  $('#top-nav').addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && top.classList.contains('is-open')) { set(false); btn.focus(); }
  });
  matchMedia('(min-width: 901px)').addEventListener?.('change', e => { if (e.matches) set(false); });
}

/* ── Proyectos ─────────────────────────────────────────────── */
function renderProjects() {
  const list = $('#projects-list');
  const rail = $('#rail');

  list.innerHTML = '<div class="projects-track" id="projects-track">' + CONFIG.projects.map(p => {
    const logo = LOGO[p.id];
    const logoHtml = logo
      ? `<img class="project-logo reveal${logo.square ? ' is-square' : ''}${logo.contain ? ' is-contain' : ''}" ${logo.bg ? ` style="background:${logo.bg}"` : ''} src="${logo.src}" width="${logo.w}" height="${logo.h}" alt="${t('Logo de', 'Logo of')} ${esc(p.title)}" loading="lazy">`
      : '';
    const head = `
      ${logoHtml}
      <p class="project-status reveal">${esc(STATUS[p.status] || p.status)}, ${esc(p.year)}</p>
      <h3 class="project-title"><span class="mask"><span>${esc(p.title)}</span></span></h3>`;

    if (p.pending) {
      return `<article class="project" id="p-${p.id}" data-id="${p.id}">
        <div>${head}<p class="pending-note">${t('Ficha en preparación. Muy pronto, aquí, el detalle del proyecto y su demo.', 'Coming soon: project details and demo.')}</p></div>
      </article>`;
    }

    const host = p.demoUrl ? new URL(p.demoUrl).host : '';
    return `<article class="project" id="p-${p.id}" data-id="${p.id}">
      <div>
        ${head}
        <p class="project-kind reveal" style="--i:2">${esc(KIND[p.id] || p.category)}</p>
        ${p.forClient ? `<p class="project-pitch reveal" style="--i:3"><strong>${t('Para tu negocio:', 'For your business:')}</strong> ${esc(tr(p, 'forClient'))}</p>` : ''}
        <dl>
          <div class="reveal" style="--i:3"><dt>${t('El problema', 'The problem')}</dt><dd>${esc(tr(p, 'problem'))}</dd></div>
          <div class="reveal" style="--i:4"><dt>${t('La solución', 'The solution')}</dt><dd>${esc(tr(p, 'solution'))}</dd></div>
          <div class="reveal" style="--i:5"><dt>${t('El resultado', 'The result')}</dt><dd>${esc(tr(p, 'impact'))}</dd></div>
        </dl>
        <ul class="tech reveal" style="--i:6">${p.tech.map(name => `<li>${techIcon(name)}${esc(name)}</li>`).join('')}</ul>
        <div class="project-links reveal" style="--i:7">
          ${p.demoUrl ? `<a class="btn btn-solid" href="${esc(p.demoUrl)}" target="_blank" rel="noopener">${icon('ext')}${t('Ver el proyecto', 'View project')}<span class="sr-only">${NEW_TAB}</span></a>` : ''}
        </div>
      </div>
      <div class="frame-tilt"><div class="frame"${p.demoUrl ? ` data-cursor="${t('Abrir', 'Open')}"` : ''}>
        <div class="frame-bar"><span>${esc(host)}</span></div>
        <div class="frame-view">
          ${SHOTS[p.id]
            ? `<div class="shots">${SHOTS[p.id].map((src, i) => `<img class="shot${i === 0 ? ' is-on' : ''}" src="${src}" width="1280" height="880" alt="${i === 0 ? `${t('Captura de', 'Screenshot of')} ${esc(p.title)}` : ''}" loading="lazy" decoding="async">`).join('')}</div>
              <div class="shot-dots" aria-hidden="true">${SHOTS[p.id].map((_, i) => `<span${i === 0 ? ' class="is-on"' : ''}></span>`).join('')}</div>`
            : p.previewImg ? `<img class="${COVER.has(p.id) ? 'cover' : ''}" src="${esc(p.previewImg)}" alt="${t('Imagen de', 'Screenshot of')} ${esc(p.title)}" loading="lazy" decoding="async">` : `<span class="frame-poster">${esc(p.title)}</span>`}
          ${p.demoUrl ? `<a class="btn frame-play" href="${esc(p.demoUrl)}" target="_blank" rel="noopener">${icon('ext')}${t('Ver el proyecto', 'View project')}<span class="sr-only">${NEW_TAB}</span></a>` : ''}
        </div>
      </div></div>
    </article>`;
  }).join('') + '</div>';

  // Pulsar en cualquier parte del marco abre el proyecto (el botón sigue siendo el acceso por teclado)
  list.addEventListener('click', e => {
    const frame = e.target.closest('.frame');
    if (!frame || e.target.closest('a')) return;
    const link = frame.querySelector('.frame-play');
    if (link) window.open(link.href, '_blank', 'noopener');
  });

  // Demo en el marco: las capturas del proyecto que se está viendo avanzan solas
  if (!reduceMotion) setInterval(() => {
    const frame = document.querySelector(`.project[data-id="${document.body.dataset.theme}"] .frame-view`);
    const shots = frame ? [...frame.querySelectorAll('.shot')] : [];
    if (shots.length < 2 || frame.matches(':hover')) return;
    const dots = [...frame.querySelectorAll('.shot-dots span')];
    const i = shots.findIndex(s => s.classList.contains('is-on'));
    const next = (i + 1) % shots.length;
    shots.forEach((s, k) => s.classList.toggle('is-on', k === next));
    dots.forEach((d, k) => d.classList.toggle('is-on', k === next));
  }, 2800);

  rail.innerHTML = CONFIG.projects.map(p => `<a href="#p-${p.id}" data-id="${p.id}">${esc(p.title)}</a>`).join('');
}

/* ── Proyectos en horizontal ──────────────────────────────────
   En escritorio la sección se fija y el scroll vertical desplaza los
   proyectos de derecha a izquierda. Cada panel tiene capas con distinta
   velocidad: el texto se queda atrás y el marco entra girado en 3D
   hasta quedar plano en el centro. */
function initHorizontalProjects() {
  const section = $('#proyectos');
  const wrap = $('#projects-wrap');
  const list = $('#projects-list');
  const track = $('#projects-track');
  const rail = $('#rail');
  if (!section || !track) return;

  const panels = [...track.querySelectorAll('.project')];
  const railLinks = [...rail.querySelectorAll('a')];
  const layers = panels.map(p => ({ el: p, text: p.firstElementChild, frame: $('.frame-tilt', p) }));
  const mq = matchMedia('(min-width: 1024px) and (min-height: 640px)');
  let on = false;
  let distance = 0;
  let theme = '';
  let ticking = false;

  const setTheme = id => {
    if (id === theme) return;
    theme = id;
    document.body.dataset.theme = id;
    railLinks.forEach(a => a.setAttribute('aria-current', String(a.dataset.id === id)));
  };

  const clear = () => {
    section.classList.remove('is-h');
    wrap.style.height = '';
    track.style.transform = '';
    layers.forEach(({ text, frame }) => {
      if (text) { text.style.transform = ''; text.style.opacity = ''; }
      if (frame) frame.style.transform = '';
    });
  };

  const measure = () => {
    if (reduceMotion || !mq.matches) { on = false; clear(); return; }
    section.classList.add('is-h');
    // El texto que no cabe en la altura de la pantalla se reduce; si haría falta reducirlo demasiado, se queda en vertical
    let minFit = 1;
    layers.forEach(l => {
      if (!l.text) return;
      const cs = getComputedStyle(l.el);
      const avail = l.el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      l.fit = Math.min(1, avail / (l.text.offsetHeight || 1));
      minFit = Math.min(minFit, l.fit);
    });
    if (minFit < 0.72) { on = false; clear(); return; }
    on = true;
    distance = Math.max(0, track.scrollWidth - list.clientWidth);
    wrap.style.height = `${distance + innerHeight}px`;
    update();
  };

  const update = () => {
    ticking = false;
    if (!on) return;
    const r = wrap.getBoundingClientRect();
    const p = distance ? Math.min(1, Math.max(0, -r.top / distance)) : 0;
    const x = p * distance;
    track.style.transform = `translate3d(${-x}px, 0, 0)`;

    const vw = list.clientWidth;
    let best = null;
    let bestD = Infinity;
    layers.forEach(({ el, text, frame, fit = 1 }) => {
      const w = el.offsetWidth;
      const o = (el.offsetLeft - x) / (w || 1); // 0 = centrado, 1 = un panel a la derecha
      if (Math.abs(o) < bestD) { bestD = Math.abs(o); best = el; }
      if (Math.abs(o) > 1.4) return;
      const k = Math.max(-1, Math.min(1, o));
      const a = Math.abs(k);
      if (text) {
        text.style.transform = `translate3d(${(-k * w * 0.28).toFixed(1)}px, 0, 0) scale(${fit.toFixed(3)})`;
        text.style.opacity = (1 - a * 0.85).toFixed(3);
      }
      if (frame) {
        frame.style.transform = `perspective(1400px) translate3d(${(k * vw * 0.14).toFixed(1)}px, 0, ${(-a * 160).toFixed(1)}px) rotateY(${(-k * 26).toFixed(2)}deg) rotateZ(${(k * 3).toFixed(2)}deg)`;
      }
    });

    const mid = innerHeight / 2;
    setTheme(r.top <= mid && r.bottom >= mid && best ? best.dataset.id : 'base');
  };

  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 120); });
  mq.addEventListener?.('change', measure);
  document.fonts?.ready.then(measure);
  addEventListener('load', measure);

  // La lista lateral lleva a la posición de scroll que centra cada proyecto
  rail.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || !on) return;
    const panel = panels.find(p => p.dataset.id === a.dataset.id);
    if (!panel) return;
    e.preventDefault();
    e.stopPropagation();
    const y = scrollY + wrap.getBoundingClientRect().top + Math.min(distance, panel.offsetLeft) + 1;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else scrollTo({ top: y, behavior: 'smooth' });
  });

  measure();
}

/* La página adopta el tema del proyecto que ocupa el centro de la pantalla */
function initThemeOnScroll() {
  const railLinks = [...document.querySelectorAll('.rail a')];
  const visible = new Set();
  const setTheme = id => {
    document.body.dataset.theme = id;
    railLinks.forEach(a => a.setAttribute('aria-current', String(a.dataset.id === id)));
  };
  const section = $('#proyectos');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    // En modo horizontal el tema lo decide initHorizontalProjects
    if (section.classList.contains('is-h')) return;
    const current = [...visible].pop();
    setTheme(current ? current.dataset.id : 'base');
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('.project').forEach(el => io.observe(el));
}

function initProgress() {
  const bar = $('#progress-bar');
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

function initNavState() {
  const links = [...document.querySelectorAll('.top-nav a')];
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.setAttribute('aria-current', String(a.hash === `#${en.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main > section').forEach(s => io.observe(s));
}

/* ── Servicios ─────────────────────────────────────────────── */
function renderServices() {
  const root = $('#plans');
  const newTab = `<span class="sr-only">${NEW_TAB}</span>`;

  root.innerHTML = CONFIG.services.map((s, i) => {
    const proof = s.proof?.length
      ? `<p class="plan-proof">${t('Ya funciona en', 'Already running in')} ${s.proof.map(p => `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.label)}${newTab}</a>`).join(t(' y ', ' and '))}.</p>`
      : '<span class="plan-proof" aria-hidden="true"></span>';
    return `<article class="plan reveal${s.featured ? ' is-featured' : ''}" id="plan-${s.id}" style="--i:${i}" aria-labelledby="plan-${s.id}-name">
      <h3 class="plan-name" id="plan-${s.id}-name">${esc(tr(s, 'name'))}</h3>
      <p class="plan-summary">${esc(tr(s, 'summary'))}</p>
      <ul class="plan-list" aria-label="${t('Qué incluye', 'What’s included')}">${tr(s, 'includes').map(it => `<li>${icon('check')}${esc(it)}</li>`).join('')}</ul>
      ${proof}
      <p class="plan-time"><span>${esc(tr(s, 'timelineLabel') || t('Plazo orientativo', 'Estimated timeline'))}:</span> ${esc(tr(s, 'timeline'))}<br><span>${t('Precio', 'Price')}:</span> ${t('a consultar, sin compromiso', 'on request, no commitment')}</p>
      <a class="btn${s.featured ? ' btn-solid' : ''}" href="#contacto" data-need="${esc(s.need)}">${icon('mail')}${t('Consultar precio', 'Ask for a price')}<span class="sr-only"> ${t('de', 'for')} ${esc(tr(s, 'name').toLowerCase())}</span></a>
    </article>`;
  }).join('');

  $('#steps').innerHTML = CONFIG.process.map((p, i) => `<li class="story-item">
    <button type="button" aria-pressed="${i === 0}"><span class="story-proj"><span class="step-n">${String(i + 1).padStart(2, '0')}</span>${esc(tr(p, 'title'))}</span><span class="story-text">${esc(tr(p, 'text'))}</span></button>
  </li>`).join('');

  // El botón de cada paquete deja el servicio elegido en el formulario
  root.addEventListener('click', e => {
    const link = e.target.closest('[data-need]');
    const select = $('#f-need');
    if (!link || !select) return;
    select.value = link.dataset.need;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

/* ── Servicios apilados ──────────────────────────────────────
   En escritorio los pasos del proceso son filas apiladas: la del paso
   actual se abre con su texto y su pieza de UI a tamaño completo, y las
   demás se quedan como una franja fina. El scroll interpola las alturas,
   así que las filas se abren y cierran de forma continua. */
function initServiceStack() {
  const story = $('#servicios [data-story]');
  if (!story) return;
  const pin = $('.story-pin', story);
  const list = $('.story-list', story);
  const stage = $('.story-stage', story);
  const items = [...list.querySelectorAll('.story-item')];
  const demos = [...stage.children];
  const n = Math.min(items.length, demos.length);
  if (!n) return;
  const mq = matchMedia('(min-width: 1024px) and (min-height: 680px)');
  const COLLAPSED = 64;

  const stack = document.createElement('div');
  stack.className = 'svc-stack';
  stack.setAttribute('aria-hidden', 'false');
  const rows = items.slice(0, n).map((item, k) => {
    const row = document.createElement('div');
    row.className = 'svc-row';
    row.innerHTML = `<div class="svc-copy"><span class="svc-num" aria-hidden="true">${String(k + 1).padStart(2, '0')}<small>/${String(n).padStart(2, '0')}</small></span></div><div class="svc-media" aria-hidden="true"></div>`;
    stack.append(row);
    return { row, copy: row.firstChild, media: row.lastChild, item, demo: demos[k] };
  });

  let on = false;
  let H = 0;
  let ticking = false;

  const enable = () => {
    rows.forEach(r => { r.copy.prepend(r.item); r.media.append(r.demo); });
    pin.append(stack);
    story.classList.add('is-stack');
    on = true;
  };
  const disable = () => {
    rows.forEach(r => { list.append(r.item); stage.append(r.demo); });
    stack.remove();
    story.classList.remove('is-stack');
    on = false;
  };

  const measure = () => {
    const want = !reduceMotion && mq.matches;
    if (want && !on) enable();
    if (!want && on) disable();
    if (!on) return;
    H = stack.clientHeight;
    const open = H - (n - 1) * COLLAPSED;
    // Si la fila abierta quedaría demasiado baja, se vuelve al diseño de dos columnas
    if (open < 300) { disable(); return; }
    // Cada pieza se pinta a su tamaño de diseño (600 × 450) y se escala entera para caber en la fila abierta
    const mw = rows[0].media.clientWidth;
    const scale = Math.min(1.15, mw / 600, (open - 24) / 450);
    stack.style.setProperty('--demo-scale', scale.toFixed(3));
    update();
  };

  const update = () => {
    ticking = false;
    if (!on) return;
    const r = story.getBoundingClientRect();
    const raw = -r.top / Math.max(1, r.height - innerHeight);
    // Cada paso se queda abierto y quieto durante buena parte de su tramo; solo después pasa al siguiente
    const tt = Math.min(n - 1, Math.max(0, raw * n - 0.5));
    const base = Math.floor(tt);
    const f = Math.min(1, Math.max(0, (tt - base - 0.45) / 0.55));
    const p = Math.min(n - 1, base + f * f * (3 - 2 * f));
    const open = H - (n - 1) * COLLAPSED;
    rows.forEach(({ row }, k) => {
      const w = Math.max(0, 1 - Math.abs(p - k));
      row.style.height = `${(COLLAPSED + (open - COLLAPSED) * w).toFixed(1)}px`;
      row.style.setProperty('--w', w.toFixed(3));
      row.classList.toggle('is-open', w > 0.5);
    });
  };

  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 120); });
  mq.addEventListener?.('change', measure);
  document.fonts?.ready.then(measure);
  measure();
}

/* ── Secciones fijas ───────────────────────────────────────── */
// En escritorio, el scroll recorre los pasos mientras la sección queda fija.
// En móvil o con "reducir movimiento" no se fija: los pasos se eligen pulsando
// (y en móvil, además, avanzan solos mientras la sección está a la vista).
function initStories() {
  const pinnable = matchMedia('(min-width: 901px) and (min-height: 620px)');
  document.querySelectorAll('[data-story]').forEach(story => {
    const items = [...story.querySelectorAll('.story-item')];
    const panels = [...story.querySelectorAll('.story-stage > *')];
    const n = items.length;
    let current = -1;
    const set = i => {
      if (i === current) return;
      current = i;
      items.forEach((it, k) => {
        it.classList.toggle('is-active', k === i);
        it.querySelector('button').setAttribute('aria-pressed', String(k === i));
      });
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
    };
    const pinned = () => !reduceMotion && pinnable.matches;
    story.classList.toggle('is-pinned', pinned());
    pinnable.addEventListener?.('change', () => story.classList.toggle('is-pinned', pinned()));

    items.forEach((it, k) => it.querySelector('button').addEventListener('click', () => {
      set(k);
      if (!pinned()) return;
      // Lleva el scroll al tramo de ese paso para que no salte al seguir bajando
      const r = story.getBoundingClientRect();
      const y = scrollY + r.top + ((k + 0.5) / n) * (r.height - innerHeight);
      scrollTo({ top: y, behavior: 'smooth' });
    }));

    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking || !pinned()) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const r = story.getBoundingClientRect();
        const p = -r.top / Math.max(1, r.height - innerHeight);
        set(Math.min(n - 1, Math.max(0, Math.floor(p * n))));
      });
    }, { passive: true });

    // Móvil: avanza solo cada pocos segundos mientras se ve
    if (!reduceMotion) {
      let timer = 0;
      new IntersectionObserver(([en]) => {
        clearInterval(timer);
        if (en.isIntersecting && !pinned()) timer = setInterval(() => set((current + 1) % n), 4500);
      }, { threshold: 0.4 }).observe(story);
    }
    set(0);
  });
}

/* ── Habilidades ───────────────────────────────────────────── */
function renderSkills() {
  const root = $('#skills');
  const nodes = Object.entries(CONFIG.skills.nodes).sort((a, b) => b[1].level - a[1].level);

  root.innerHTML = nodes.map(([id, s], i) => {
    const keys = SKILL_MATCH[id] || [s.label.toLowerCase()];
    const used = CONFIG.projects.filter(p => (p.tech || []).some(name => keys.some(k => name.toLowerCase().includes(k))));
    const usedHtml = used.length
      ? `<p>${t('La he usado en', 'I’ve used it in')} ${used.map(p => `<a href="#p-${p.id}">${esc(p.title)}</a>`).join(', ')}.</p>`
      : '';
    return `<div class="skill reveal" style="--i:${i}">
      <button type="button" aria-expanded="false" aria-controls="sk-${id}">
        <img class="skill-icon" src="assets/tech/${SKILL_ICON[id]}.svg" alt="" width="28" height="28" loading="lazy">
        <span class="skill-name">${esc(s.label)}</span>
        <span class="skill-years">${s.years} ${s.years === 1 ? t('año', 'year') : t('años', 'years')}</span>
        <span class="skill-sign" aria-hidden="true">+</span>
      </button>
      <div class="skill-panel" id="sk-${id}" inert><div><p>${esc(tr(s, 'desc'))}</p>${usedHtml}</div></div>
    </div>`;
  }).join('');

  root.addEventListener('click', e => {
    const btn = e.target.closest('.skill > button');
    if (!btn) return;
    const open = btn.getAttribute('aria-expanded') === 'true';
    root.querySelectorAll('.skill > button').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.inert = true;
    });
    btn.setAttribute('aria-expanded', String(!open));
    btn.nextElementSibling.inert = open;
  });
}

/* ── Contacto ──────────────────────────────────────────────── */
function initContact() {
  const form = $('#contact-form');
  const status = $('#form-status');
  const submit = $('#f-submit');
  const rules = {
    name: v => (v.trim().length >= 2 ? '' : t('Escribe tu nombre.', 'Enter your name.')),
    email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : t('Escribe un correo válido, como nombre@dominio.com.', 'Enter a valid email, like name@domain.com.')),
    need: v => (v ? '' : t('Elige qué necesitas.', 'Choose what you need.')),
    message: v => (v.trim().length >= 10 ? '' : t('Escribe un mensaje de al menos 10 caracteres.', 'Write a message of at least 10 characters.')),
    privacy: v => (v ? '' : t('Marca la casilla para poder enviar el mensaje.', 'Tick the box to send your message.')),
  };
  // El presupuesto no aplica a ofertas de empleo
  const budget = $('#field-budget');
  const syncBudget = () => {
    budget.hidden = form.elements.need.value === 'empleo';
    if (budget.hidden) form.elements.budget.value = '';
  };
  form.elements.need.addEventListener('change', syncBudget);
  form.addEventListener('reset', () => setTimeout(syncBudget));
  const check = name => {
    const input = form.elements[name];
    const msg = rules[name](input.type === 'checkbox' ? input.checked : input.value);
    $(`#e-${name}`).textContent = msg;
    input.setAttribute('aria-invalid', String(Boolean(msg)));
    return !msg;
  };
  Object.keys(rules).forEach(name => {
    const input = form.elements[name];
    input.addEventListener(input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'blur', () => check(name));
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }

    const { privacy, ...data } = Object.fromEntries(new FormData(form));
    data.consent = privacy === 'on';
    data.lang = LANG;
    const post = async url => {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (r.ok) return;
      const body = await r.json().catch(() => ({}));
      const err = new Error(body.error || String(r.status));
      err.status = r.status;
      throw err;
    };

    submit.disabled = true;
    submit.lastChild.textContent = t('Enviando…', 'Sending…');
    status.textContent = '';
    try {
      await post('/api/send-email');
      form.reset();
      status.textContent = t('Mensaje enviado. Te responderé por correo.', 'Message sent. I’ll reply by email.');
    } catch (err) {
      status.textContent = err.status === 429
        ? t('Ya has enviado un mensaje hoy. Podrás enviar otro pasadas 24 horas; si es urgente, escríbeme a luisgordillor01@gmail.com.', 'You’ve already sent a message today. You can send another one in 24 hours; if it’s urgent, email me at luisgordillor01@gmail.com.')
        : t('No se pudo enviar el mensaje. Escríbeme a luisgordillor01@gmail.com.', 'Your message couldn’t be sent. Email me at luisgordillor01@gmail.com.');
    } finally {
      submit.disabled = false;
      submit.lastChild.textContent = t('Enviar mensaje', 'Send message');
    }
  });
}

/* ── Animación ─────────────────────────────────────────────── */
function initClock() {
  const el = $('#clock');
  const fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 1000);
}

function initMotion() {
  if (reduceMotion) return;

  // 0. Scroll suave
  if (window.Lenis) {
    lenis = new window.Lenis({ autoRaf: true, anchors: { offset: -60 }, lerp: 0.11 });
  }

  // 0b. Cortina de carga: cuenta hasta 100 y se levanta
  const loader = $('#loader');
  const count = $('#loader-count');
  const t0 = performance.now();
  // Sin cookies ni almacenamiento local: la cortina dura poco y se muestra siempre
  const DURATION = 700;
  lenis?.stop();
  (function step(now) {
    const k = Math.min(1, (now - t0) / DURATION);
    count.textContent = Math.round((1 - Math.pow(1 - k, 3)) * 100);
    if (k < 1) return requestAnimationFrame(step);
    loader.classList.add('done');
    document.documentElement.classList.add('ready');
    lenis?.start();
  })(t0);

  // 0d. Cierre gigante, letra a letra
  const giant = $('#giant');
  const giantLink = $('a', giant);
  // Los espacios van como &nbsp;: en un elemento inline-block un espacio normal desaparece
  giantLink.innerHTML = [...giantLink.textContent].map((ch, i) => `<span class="ch" style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  giant.classList.add('watch');

  const fine = matchMedia('(pointer: fine)').matches;

  // 1. Entrada del nombre, letra a letra
  const name = $('#hero-name');
  let n = 0;
  name.querySelectorAll(':scope > span').forEach(line => {
    line.innerHTML = [...line.textContent].map(ch => `<span class="ch" style="--i:${n++}">${ch}</span>`).join('');
  });
  name.classList.add('split');

  // 2. Titulares de sección con máscara
  document.querySelectorAll('.projects-intro h2, .block-head h2:not(.giant)').forEach(h => {
    h.innerHTML = `<span class="mask"><span>${h.innerHTML}</span></span>`;
    h.classList.add('watch');
  });
  document.querySelectorAll('.projects-intro p, .block-head > p, .contact-links, .timeline li, .form > *').forEach((el, i) => {
    el.classList.add('reveal', 'watch');
    el.style.setProperty('--i', i % 5);
  });
  document.querySelectorAll('.skill, .plan').forEach(el => el.classList.add('watch'));

  // 3. Revelados al entrar en pantalla
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  document.querySelectorAll('.watch, .project').forEach(el => io.observe(el));

  // 4. Efectos ligados al scroll: cabecera, marcos y línea de trayectoria
  const timeline = $('.timeline');
  const header = $('.top');
  const tilts = [...document.querySelectorAll('.frame-tilt')];
  let lastY = scrollY;
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    // cabecera: se esconde al bajar y vuelve al subir
    header.classList.toggle('is-hidden', y > lastY && y > innerHeight * 0.6);
    lastY = y;
    // parallax de los marcos (solo escritorio)
    if (innerWidth > 900 && !$('#proyectos').classList.contains('is-h')) tilts.forEach(t => {
      const tr = t.parentElement.getBoundingClientRect();
      if (tr.bottom < 0 || tr.top > innerHeight) return;
      const off = (tr.top + tr.height / 2 - innerHeight / 2) / innerHeight;
      t.style.setProperty('--py', `${(off * -70).toFixed(1)}px`);
    });
    const r = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    timeline.style.setProperty('--p', p);
    timeline.querySelectorAll('li').forEach(li => {
      li.classList.toggle('lit', li.getBoundingClientRect().top < innerHeight * 0.7);
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!fine) return;

  // 5. Marco de la demo: inclinación 3D siguiendo el puntero
  document.querySelectorAll('.project').forEach(project => {
    const frame = $('.frame', project);
    if (!frame) return;
    project.addEventListener('pointermove', e => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      const y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      frame.style.setProperty('--ry', `${(x * 16).toFixed(2)}deg`);
      frame.style.setProperty('--rx', `${(-y * 12).toFixed(2)}deg`);
    });
    project.addEventListener('pointerleave', () => {
      frame.style.removeProperty('--rx');
      frame.style.removeProperty('--ry');
    });
  });

  // 6. Botones magnéticos
  document.querySelectorAll('.btn:not(.frame-play)').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
  });

  // 7. Cursor de autor: visor / retícula arquitectónica con física elástica y morphing contextual.
  //    Sustituye al clásico círculo y punto por una mira técnica con brackets de encuadre.
  $('#giant a')?.setAttribute('data-cursor', t('Escribir', 'Email me'));

  const cross = document.createElement('div');
  cross.className = 'cursor-cross';
  cross.setAttribute('aria-hidden', 'true');
  cross.innerHTML = `
    <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <path d="M5 1V9M1 5H9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `;

  const reticle = document.createElement('div');
  reticle.className = 'cursor-reticle';
  reticle.setAttribute('aria-hidden', 'true');
  reticle.innerHTML = `
    <div class="reticle-box">
      <span class="corner corner-tl"></span>
      <span class="corner corner-tr"></span>
      <span class="corner corner-bl"></span>
      <span class="corner corner-br"></span>
      <div class="reticle-badge">
        <span class="reticle-label"></span>
        <svg class="reticle-arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4.5M9.5 2.5V7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
  `;

  document.body.append(cross, reticle);
  const label = reticle.querySelector('.reticle-label');
  document.documentElement.classList.add('has-cursor');

  let tx = -100, ty = -100;
  let rx = tx, ry = ty;
  let running = false;

  const place = (el, x, y) => {
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  };

  const loop = () => {
    rx += (tx - rx) * 0.18;
    ry += (ty - ry) * 0.18;
    place(reticle, rx, ry);
    running = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.1;
    if (running) requestAnimationFrame(loop);
  };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    place(cross, tx, ty);

    if (!reticle.classList.contains('on')) {
      rx = tx;
      ry = ty;
      place(reticle, rx, ry);
    }

    cross.classList.add('on');
    reticle.classList.add('on');

    const t = e.target;
    const view = t.closest('[data-cursor]');
    const text = t.closest('input:not([type="checkbox"]), textarea, select');
    const link = !view && t.closest('a, button, label, input[type="checkbox"], [role="button"]');

    reticle.classList.toggle('is-view', Boolean(view));
    reticle.classList.toggle('is-link', Boolean(link));
    cross.classList.toggle('is-link', Boolean(link));
    cross.classList.toggle('is-hidden', Boolean(view || text));
    reticle.classList.toggle('is-hidden', Boolean(text));

    if (view) {
      const textVal = view.dataset.cursor || '';
      label.textContent = textVal;
      reticle.style.setProperty('--badge-w', `${Math.max(104, textVal.length * 10 + 44)}px`);
    }

    if (!running) {
      running = true;
      requestAnimationFrame(loop);
    }
  }, { passive: true });

  addEventListener('pointerdown', () => {
    reticle.classList.add('is-down');
    cross.classList.add('is-down');
  });

  addEventListener('pointerup', () => {
    reticle.classList.remove('is-down');
    cross.classList.remove('is-down');
  });

  document.documentElement.addEventListener('pointerleave', () => {
    cross.classList.remove('on');
    reticle.classList.remove('on');
  });

  window.addEventListener('blur', () => {
    cross.classList.remove('on');
    reticle.classList.remove('on');
  });
}

/* Los títulos de proyecto nunca se parten: si no caben en su columna, se reducen */
function fitTitles() {
  const fit = () => {
    document.querySelectorAll('.project-title').forEach(title => {
      const inner = title.querySelector('.mask > span') || title;
      title.style.fontSize = '';
      let size = parseFloat(getComputedStyle(title).fontSize);
      for (let i = 0; i < 12 && inner.scrollWidth > inner.clientWidth + 1 && size > 24; i++) {
        size *= Math.max(0.6, (inner.clientWidth / inner.scrollWidth) * 0.98);
        title.style.fontSize = `${size}px`;
      }
    });
  };
  fit();
  document.fonts?.ready.then(fit);
  document.fonts?.addEventListener?.('loadingdone', fit);
  addEventListener('load', fit);
  let t = 0;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
}
