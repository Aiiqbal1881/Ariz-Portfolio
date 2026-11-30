import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

document.body.classList.add('is-loading');
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Split hero title into characters ---------- */
document.querySelectorAll('.split').forEach((el) => {
  const text = el.textContent;
  el.textContent = '';
  el.setAttribute('aria-label', text);
  [...text].forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = ch;
    span.style.backgroundPosition = `${i * 25}% center`;
    el.appendChild(span);
  });
});

/* ---------- Loader ---------- */
function runLoader() {
  return new Promise((resolve) => {
    const counter = { v: 0 };
    const countEl = document.getElementById('loaderCount');
    const bar = document.getElementById('loaderBar');
    const tl = gsap.timeline({ onComplete: resolve });
    tl.to(counter, {
      v: 100,
      duration: reduceMotion ? 0.2 : 1.6,
      ease: 'power2.inOut',
      onUpdate: () => {
        const v = Math.round(counter.v);
        countEl.textContent = v;
        bar.style.width = `${v}%`;
      },
    }).to('#loader', {
      yPercent: -100,
      duration: reduceMotion ? 0.2 : 0.9,
      ease: 'power4.inOut',
    });
  });
}

/* ---------- Hero intro ---------- */
function heroIntro() {
  document.body.classList.remove('is-loading');
  document.getElementById('loader').remove();

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.hero__title .char', { yPercent: 120, rotate: 12, duration: 1.1, stagger: 0.05 })
    .from('.hero__eyebrow', { y: 20, opacity: 0, duration: 0.8 }, 0.2)
    .from('.hero__role, .hero__desc', { y: 30, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.5)
    .from('.hero__actions .btn', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.7)
    .from('.terminal', { x: 60, rotateY: -20, opacity: 0, duration: 1.3 }, 0.4)
    .from('.nav > *', { y: -30, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.3)
    .from('.scroll-hint', { opacity: 0, duration: 1 }, 1.2)
    .add(() => {
      startTyping();
      runTerminal();
    }, 0.9);
}

/* ---------- Typewriter roles ---------- */
const roles = [
  'Database Administrator',
  'PostgreSQL · MySQL · MongoDB',
  'High Availability & Replication',
  'AWS EC2 Environments',
  'AI & Data Science Graduate',
];

function startTyping() {
  const el = document.getElementById('typed');
  let r = 0;
  let i = 0;
  let deleting = false;

  const tick = () => {
    const word = roles[r];
    i += deleting ? -1 : 1;
    el.textContent = word.slice(0, i);

    let delay = deleting ? 35 : 70;
    if (!deleting && i === word.length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && i === 0) {
      deleting = false;
      r = (r + 1) % roles.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };
  tick();
}

/* ---------- Terminal animation ---------- */
const script = [
  { type: 'cmd', text: 'psql -h prod-db-01 -U ariz' },
  { type: 'out', html: '<span class="t-dim">psql (16) · connected via PgPool-II</span>' },
  { type: 'cmd', text: 'SELECT client_addr, state, replay_lag FROM pg_stat_replication;', prompt: 'postgres=#' },
  { type: 'out', html: ' client_addr | state     | replay_lag\n-------------+-----------+------------\n 10.0.2.14   | <span class="t-ok">streaming</span> | 00:00:00.01\n 10.0.2.15   | <span class="t-ok">streaming</span> | 00:00:00.02' },
  { type: 'cmd', text: '\\q', prompt: 'postgres=#' },
  { type: 'cmd', text: 'mysqldump orders > pre_deploy_backup.sql' },
  { type: 'out', html: '<span class="t-ok">✔ backup complete</span> <span class="t-dim">· ready for night deployment</span>' },
  { type: 'cmd', text: 'echo "uptime matters" 🚀' },
];

function runTerminal() {
  const body = document.getElementById('terminalBody');
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  const typeLine = async (step) => {
    const prompt = step.prompt || '<span class="t-prompt">ariz@prod</span>:<span class="t-key">~</span>$';
    const line = document.createElement('div');
    line.innerHTML = `${prompt} <span class="txt"></span><span class="t-cursor"></span>`;
    body.appendChild(line);
    const txt = line.querySelector('.txt');
    for (const ch of step.text) {
      txt.textContent += ch;
      await wait(reduceMotion ? 0 : 22 + Math.random() * 45);
    }
    await wait(350);
    line.querySelector('.t-cursor').remove();
  };

  const loop = async () => {
    while (true) {
      body.innerHTML = '';
      for (const step of script) {
        if (step.type === 'cmd') {
          await typeLine(step);
        } else {
          const out = document.createElement('div');
          out.innerHTML = step.html;
          body.appendChild(out);
          gsap.from(out, { opacity: 0, y: 6, duration: 0.4 });
          await wait(600);
        }
      }
      const idle = document.createElement('div');
      idle.innerHTML = '<span class="t-prompt">ariz@prod</span>:<span class="t-key">~</span>$ <span class="t-cursor"></span>';
      body.appendChild(idle);
      await wait(4500);
    }
  };
  loop();
}

/* ---------- Network canvas background ---------- */
function initNetwork() {
  const canvas = document.getElementById('network');
  const ctx = canvas.getContext('2d');
  const mouse = { x: -9999, y: -9999 };
  let w, h, dpr, nodes;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = window.innerWidth * dpr;
    h = canvas.height = window.innerHeight * dpr;
    const count = Math.min(110, Math.floor((window.innerWidth * window.innerHeight) / 14000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35 * dpr,
      vy: (Math.random() - 0.5) * 0.35 * dpr,
      r: (Math.random() * 1.6 + 0.6) * dpr,
      hue: Math.random() > 0.5 ? '34,211,238' : '168,85,247',
    }));
  };

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX * dpr;
    mouse.y = e.clientY * dpr;
  });
  document.addEventListener('mouseleave', () => {
    mouse.x = mouse.y = -9999;
    document.body.classList.remove('cursor-on');
  });
  resize();

  const linkDist = 130;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const ld = linkDist * dpr;

    for (const n of nodes) {
      const dx = mouse.x - n.x;
      const dy = mouse.y - n.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 200 * dpr) {
        n.x -= dx * 0.008;
        n.y -= dy * 0.008;
      }
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < ld) {
          ctx.strokeStyle = `rgba(140,140,255,${(1 - d / ld) * 0.22})`;
          ctx.lineWidth = dpr * 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.fillStyle = `rgba(${n.hue},0.8)`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  };
  draw();
}

/* ---------- Custom cursor ---------- */
function initCursor() {
  if (!finePointer) return;
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.1 });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.1 });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

  window.addEventListener('mousemove', (e) => {
    document.body.classList.add('cursor-on');
    dotX(e.clientX); dotY(e.clientY);
    ringX(e.clientX); ringY(e.clientY);
  });

  document.querySelectorAll('a, button, [data-hover], .chips li').forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });
}

/* ---------- Magnetic buttons ---------- */
function initMagnetic() {
  if (!finePointer || reduceMotion) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    const inner = el.querySelector('span');
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(el, { x: x * 0.3, y: y * 0.4, duration: 0.4, ease: 'power3.out' });
      if (inner) gsap.to(inner, { x: x * 0.15, y: y * 0.2, duration: 0.4, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to([el, inner].filter(Boolean), { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

/* ---------- 3D tilt + spotlight glow ---------- */
function initTilt() {
  document.querySelectorAll('.glow').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  if (!finePointer || reduceMotion) return;
  document.querySelectorAll('.tilt').forEach((el) => {
    const max = el.id === 'terminal' ? 8 : 10;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, {
        rotateY: px * max,
        rotateX: -py * max,
        transformPerspective: 900,
        duration: 0.5,
        ease: 'power2.out',
      });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'power3.out' });
    });
  });
}

/* ---------- Scroll animations ---------- */
function initScroll() {
  // Progress bar
  gsap.to('#progress', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
  });

  if (reduceMotion) return;

  // Generic reveals, batched so siblings stagger in together
  gsap.set('[data-reveal]', { opacity: 0 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) =>
      gsap.fromTo(
        els,
        { y: 60, opacity: 0, filter: 'blur(8px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power3.out', stagger: 0.1, overwrite: 'auto' },
      ),
  });

  // Section numbers slide in
  gsap.utils.toArray('.section__num').forEach((el) => {
    gsap.from(el, {
      x: -30, opacity: 0, duration: 0.8,
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  // Timeline line draws as you scroll
  gsap.to('#timelineFill', {
    scaleY: 1,
    ease: 'none',
    scrollTrigger: { trigger: '#timeline', start: 'top 70%', end: 'bottom 60%', scrub: true },
  });

  // Timeline dots pop
  gsap.utils.toArray('.job__dot').forEach((dot) => {
    gsap.from(dot, {
      scale: 0, duration: 0.6, ease: 'back.out(3)',
      scrollTrigger: { trigger: dot, start: 'top 75%' },
    });
  });

  // Chips cascade inside each skill card
  gsap.utils.toArray('.skill-card').forEach((card) => {
    gsap.from(card.querySelectorAll('.chips li'), {
      scale: 0.6, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'back.out(2)',
      scrollTrigger: { trigger: card, start: 'top 80%' },
    });
  });

  // Hero parallax on scroll
  gsap.to('.hero__content', {
    yPercent: -18, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('#terminal', {
    yPercent: -30, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  // Marquee speeds/skews with scroll velocity
  const track = document.querySelector('.marquee__track');
  const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.4, ease: 'power3' });
  ScrollTrigger.create({
    onUpdate: (self) => skewTo(gsap.utils.clamp(-12, 12, self.getVelocity() / -150)),
  });

  // Contact title letter-spacing squeeze
  gsap.fromTo(
    '.contact__title',
    { letterSpacing: '0.05em' },
    {
      letterSpacing: '-0.04em', ease: 'none',
      scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: true },
    },
  );
}

/* ---------- Counters ---------- */
function initCounters() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () =>
        gsap.to(obj, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; },
        }),
    });
  });
}

/* ---------- Nav behaviour ---------- */
function initNav() {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const links = document.querySelectorAll('.nav__links a');
  let lastY = window.scrollY;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    const open = nav.classList.contains('is-open');
    nav.classList.toggle('is-hidden', !open && y > lastY && y > 400);
    lastY = y;
  }, { passive: true });

  burger.addEventListener('click', () => {
    nav.classList.toggle('is-open');
    document.body.style.overflow = nav.classList.contains('is-open') ? 'hidden' : '';
  });
  links.forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      document.body.style.overflow = '';
    }),
  );

  // Active link highlight
  links.forEach((a) => {
    const section = document.querySelector(a.getAttribute('href'));
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => a.classList.toggle('is-active', self.isActive),
    });
  });
}

/* ---------- Boot ---------- */
initNetwork();
initCursor();
initMagnetic();
initTilt();
initNav();
initCounters();
initScroll();

const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
Promise.all([runLoader(), fontsReady]).then(() => {
  heroIntro();
  ScrollTrigger.refresh();
});
