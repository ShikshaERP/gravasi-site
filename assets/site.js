// Gravasi site: theme, reveal + count-up, Login. Shared by every page.
// When Open Gate goes live: set OPEN_GATE_LIVE = true. Login then opens the product popup (remembers the last product)
// and the Open Gate card shows "Live" + "Sign in". Until then Login is a plain link to School ERP.
const OPEN_GATE_LIVE = false;

const root = document.documentElement;
const q = new URLSearchParams(location.search);
const still = q.has('static') || matchMedia('(prefers-reduced-motion: reduce)').matches;
if (still) document.body.classList.add('static');

// Theme: the head script already set it (saved choice, else the device setting); the button switches and saves it.
const setTheme = t => {
  root.dataset.theme = t;
  document.querySelectorAll('[data-theme-btn]').forEach(b => {
    b.setAttribute('aria-pressed', t === 'dark');
    b.innerHTML = t === 'dark'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/></svg>';
  });
};
setTheme(root.dataset.theme || 'light');
document.querySelectorAll('[data-theme-btn]').forEach(b => b.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('gravasi-theme', t); } catch {}
}));

// Count-up (same 700 ms ease as admin-web CountUp)
function countUp(el) {
  const end = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  const fmt = n => pre + Math.round(n).toLocaleString('en-IN') + suf;
  if (still) { el.textContent = fmt(end); return; }
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / 700); el.textContent = fmt(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const show = el => { el.classList.add('in'); el.querySelectorAll('[data-count]').forEach(countUp); };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(e => still ? show(e) : io.observe(e));

// Login
if (OPEN_GATE_LIVE) {
  document.querySelectorAll('[data-when="soon"]').forEach(e => e.hidden = true);
  document.querySelectorAll('[data-when="gate"]').forEach(e => e.hidden = false);
  const pop = document.querySelector('.login-pop'), scrim = document.querySelector('.scrim');
  let opener = null;
  const last = (() => { try { return localStorage.getItem('gravasi-product'); } catch { return null; } })();
  if (pop) {
    pop.querySelectorAll('.pick').forEach(a => {
      a.querySelector('.last').hidden = a.dataset.product !== (last || 'school');
      a.addEventListener('click', () => { try { localStorage.setItem('gravasi-product', a.dataset.product); } catch {} });
    });
    const open = btn => {
      opener = btn;
      pop.hidden = false;
      const r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
      pop.style.setProperty('--ox', (r.left + r.width / 2 - (innerWidth - pw) / 2) + 'px');
      pop.style.setProperty('--oy', (r.top + r.height / 2 - (innerHeight - ph) / 2) + 'px');
      requestAnimationFrame(() => { pop.classList.add('open'); scrim.classList.add('open'); pop.querySelector('.pick').focus(); });
    };
    const close = () => { pop.classList.remove('open'); scrim.classList.remove('open'); setTimeout(() => { if (!pop.classList.contains('open')) pop.hidden = true; }, 300); opener && opener.focus(); };
    document.querySelectorAll('[data-login]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); open(b); }));
    scrim.addEventListener('click', close);
    pop.querySelector('.close').addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('open')) close(); });
  }
}
