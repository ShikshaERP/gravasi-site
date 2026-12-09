// Home page only: night sky, solar system with the particle sun, dawn planet, services morph. Needs site.js + particles.js first.
{
  // The eight planets in their real order with real-looking colours; inner planets move faster (compressed periods).
  const P = [
    ['Mercury', 106, 7, 9, 'radial-gradient(circle at 30% 50%,#d6d3cf,#8d8a86 60%,#3d3b39)'],
    ['Venus', 138, 11, 15, 'radial-gradient(circle at 30% 50%,#fbe7c0,#d9b06c 60%,#6e4f22)'],
    ['Earth', 172, 12, 22, 'radial-gradient(circle at 30% 50%,#d7efe6,#4f9a8b 35%,#3f6f93 60%,#1b2f3f)'],
    ['Mars', 204, 9, 32, 'radial-gradient(circle at 30% 50%,#f3b28f,#c1552e 60%,#4f1d0c)'],
    ['Jupiter', 246, 24, 52, 'radial-gradient(circle at 30% 50%,rgb(255 255 255 / .35),transparent 60%),repeating-linear-gradient(0deg,#c9a27a 0 3px,#e6cfae 3px 6px,#a9744f 6px 8px)'],
    ['Saturn', 288, 18, 74, 'radial-gradient(circle at 30% 50%,#fbeccb,#d9b97e 60%,#6b5228)'],
    ['Uranus', 318, 13, 100, 'radial-gradient(circle at 30% 50%,#e3fbfb,#8fd3d6 60%,#2d5f63)'],
    ['Neptune', 344, 13, 130, 'radial-gradient(circle at 30% 50%,#d9e2ff,#5b78c8 60%,#1c2550)'],
  ];
  document.getElementById('solar').insertAdjacentHTML('afterbegin', P.map(([n, r, d, t, bg], i) =>
    `<div class="orb" style="width:${r * 2}px;height:${r * 2}px"></div><div class="arm" style="--t:${t}s;rotate:${(i * 137) % 360}deg"><span class="pln" title="${n}" style="--r:${r}px;width:${d}px;height:${d}px"><i style="background:${bg}"></i>${n === 'Saturn' ? '<span class="sat-ring"></span>' : ''}</span></div>`).join(''));
}
{
  // Planet surface: schools, homes, trees and children every 6 degrees; the planet turns, so they pass slowly.
  const S = {
    school: '<svg width="86" height="62" viewBox="0 0 86 62"><path d="M6 62V30L43 12L80 30V62Z"/><rect x="42" y="0" width="2" height="14"/><path d="M44 0h14l-4 4 4 4H44z"/><rect class="lit" x="16" y="36" width="8" height="8" rx="1"/><rect class="lit" x="62" y="36" width="8" height="8" rx="1"/><rect class="lit" x="37" y="42" width="12" height="20" rx="1"/></svg>',
    house: '<svg width="46" height="44" viewBox="0 0 46 44"><path d="M3 44V22L23 6L43 22V44Z"/><rect class="lit" x="18" y="26" width="9" height="9" rx="1"/></svg>',
    tree: '<svg width="34" height="58" viewBox="0 0 34 58"><circle cx="17" cy="17" r="15"/><rect x="15" y="26" width="4" height="32"/></svg>',
    palm: '<svg width="40" height="66" viewBox="0 0 40 66"><path d="M19 66c1-18 2-34 6-48h3c-4 14-5 30-5 48Z"/><path d="M26 16C18 6 6 8 2 14c8-3 15-2 22 4ZM26 16c4-10 14-12 20-8-8 0-14 4-18 10ZM26 16c8-4 13 2 14 8-4-5-9-7-14-6Z"/></svg>',
    family: '<svg width="40" height="50" viewBox="0 0 40 50"><circle cx="11" cy="6" r="5"/><path d="M5 13h12l2 17h-3l-1 20h-3l-1-13-1 13H7L6 30H3Z"/><circle cx="30" cy="22" r="4"/><path d="M25 28h10l1.5 11H34l-1 11h-2.5l-.5-8-.5 8H27l-1-11h-2.5Z"/><path d="M17 22l8 8" stroke="#050608" stroke-width="2"/></svg>',
    kids: '<svg width="40" height="34" viewBox="0 0 40 34"><circle cx="9" cy="5" r="4"/><path d="M4 11h10l1.5 11H13l-1 12h-2.5l-.5-8-.5 8H6l-1-12H2.5Z"/><rect x="13" y="12" width="5" height="8" rx="1.5"/><circle cx="30" cy="5" r="4"/><path d="M25 11h10l1.5 11H34l-1 12h-2.5l-.5-8-.5 8H27l-1-12h-2.5Z"/><rect x="21" y="12" width="5" height="8" rx="1.5"/></svg>',
    bus: '<svg width="84" height="36" viewBox="0 0 84 36"><path d="M2 30V8a6 6 0 0 1 6-6h62c6 0 10 6 12 14v14Z"/><rect class="lit" x="10" y="8" width="10" height="8" rx="1"/><rect class="lit" x="24" y="8" width="10" height="8" rx="1"/><rect class="lit" x="38" y="8" width="10" height="8" rx="1"/><rect class="lit" x="52" y="8" width="10" height="8" rx="1"/><circle cx="18" cy="30" r="6"/><circle cx="64" cy="30" r="6"/></svg>'
  };
  const order = ['school', 'tree', 'family', 'house', 'palm', 'kids', 'house', 'tree', 'bus', 'house', 'tree', 'family'];
  let h = '';
  for (let a = 0; a < 360; a += 6) { const k = order[(a / 6) % order.length]; h += `<div class="thing${k === 'family' || k === 'kids' ? ' walk' : ''}" style="transform:rotate(${a - 4}deg)">${S[k]}</div>`; }
  document.getElementById('surface').innerHTML = h;
}
{
  // Night sky: stars that twinkle and drift, fading towards the horizon; a silver shooting star now and then.
  const c = document.getElementById('sky'), x = c.getContext('2d');
  let W, H, stars = [], shoot = null, mx = 0, my = 0, running = false;
  const size = () => { const r = c.getBoundingClientRect(); W = c.width = r.width * devicePixelRatio; H = c.height = r.height * devicePixelRatio; stars = Array.from({ length: Math.round(r.width * r.height / 2300) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), p: Math.random() * 6.28, warm: Math.random() < .12 })); };
  const draw = t => {
    x.clearRect(0, 0, W, H);
    for (const s of stars) {
      const fade = Math.max(0, 1 - s.y / (H * .92));
      const tw = still ? .8 : .55 + .45 * Math.sin(t / 900 * (0.6 + s.z) + s.p);
      const px = (s.x + mx * s.z * 18 + (still ? 0 : t * .004 * s.z)) % W, py = s.y + my * s.z * 12;
      x.globalAlpha = fade * tw * (.35 + .65 * s.z);
      x.fillStyle = s.warm ? '#f8dcc8' : '#eef1f6';
      x.beginPath(); x.arc(px, py, (.4 + s.z * 1.1) * devicePixelRatio, 0, 6.28); x.fill();
    }
    if (still) return;
    if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W * .7 + W * .2, y: Math.random() * H * .3, l: 0 };
    if (shoot) {
      shoot.l += 14 * devicePixelRatio; const a = Math.min(1, 2 - shoot.l / (220 * devicePixelRatio));
      const g = x.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.l, shoot.y + shoot.l * .45);
      g.addColorStop(0, `rgba(255,247,239,${Math.max(0, a)})`); g.addColorStop(1, 'rgba(255,247,239,0)');
      x.globalAlpha = 1; x.strokeStyle = g; x.lineWidth = 1.4 * devicePixelRatio; x.beginPath(); x.moveTo(shoot.x, shoot.y); x.lineTo(shoot.x - shoot.l, shoot.y + shoot.l * .45); x.stroke();
      shoot.x += 9 * devicePixelRatio; shoot.y -= 4 * devicePixelRatio; if (a <= 0) shoot = null;
    }
    if (running) requestAnimationFrame(draw);
  };
  // Draw only while the hero is on screen.
  new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was && !still) requestAnimationFrame(draw); }).observe(c);
  new ResizeObserver(() => { size(); if (still) draw(0); }).observe(c);
  if (!still) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
}
{
  const nav = document.querySelector('nav.top');
  const solid = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true }); solid();
}
addEventListener('load', () => {
  // The sun is particles: the G, then School ERP, then Open Gate.
  const m = Morph(document.getElementById('heroMorph'), { count: 900, start: 'G' }), cap = document.getElementById('heroCap');
  const seq = [['G', 'Gravasi'], ['school', 'School ERP · Live'], ['gate', OPEN_GATE_LIVE ? 'Open Gate · Live' : 'Open Gate · Coming soon']];
  let i = 0; const show = () => { m.set(seq[i][0]); cap.textContent = seq[i][1]; };
  show(); if (!still) setInterval(() => { i = (i + 1) % seq.length; show(); }, 4200);
  document.querySelectorAll('canvas.pmini').forEach(c => { if (OPEN_GATE_LIVE || !c.closest('.login-pop')) Morph(c, { count: 380, start: c.dataset.shape }); });
  // Services: the shape follows the card in the middle of the screen.
  const sm = Morph(document.getElementById('svcMorph'), { count: 1600, start: 'cap' });
  const cards = [...document.querySelectorAll('.svc-card')];
  const pick = c => { cards.forEach(x => x.classList.toggle('on', x === c)); sm.set(c.dataset.shape); document.getElementById('svcNum').textContent = c.querySelector('b').textContent; document.getElementById('svcName').textContent = c.querySelector('h3').textContent; };
  const svcIo = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && pick(e.target)), { rootMargin: '-45% 0px -45% 0px' });
  cards.forEach(c => { svcIo.observe(c); c.addEventListener('mouseenter', () => pick(c)); });
});
