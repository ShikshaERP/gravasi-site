// Particle morph: ~1500 silver points that flow from one shape to the next (sphere, the G, a school, a gate, service icons).
// One engine for the hero sun, the product marks and the services section. Draws only while the canvas is on screen. Shapes are drawn on a small canvas and sampled.
window.Morph = (canvas, opts = {}) => {
  const N = opts.count || 1500, x = canvas.getContext('2d'), still = document.body.classList.contains('static');
  const S = 260; // sample canvas size
  const off = document.createElement('canvas'); off.width = off.height = S; const o = off.getContext('2d', { willReadFrequently: true });
  const P = s => new Path2D(s);
  const draw = {
    G: () => { o.save(); o.translate(S / 2 - 100 * 1.1, S / 2 - 100 * 1.1); o.scale(1.1, 1.1); o.lineCap = 'round';
      o.lineWidth = 16; o.stroke(P('M141.14,50.97 A64,64 0 1 0 164,100 L106,100'));
      o.lineWidth = 4; o.stroke(P('M26.46,161.71 A96,28 -40 0 1 173.54,38.29 A96,28 -40 0 1 26.46,161.71'));
      o.beginPath(); o.arc(164.9, 36.1, 9, 0, 6.28); o.fill(); o.restore(); },
    school: () => { o.fill(P('M40 220V120L130 64L220 120V220Z')); o.fillRect(128, 22, 5, 44); o.fill(P('M133 22h40l-10 10 10 10h-40z'));
      o.globalCompositeOperation = 'destination-out'; [[66, 140], [174, 140]].forEach(([a, b]) => o.fillRect(a, b, 22, 22)); o.fillRect(112, 160, 36, 60); o.globalCompositeOperation = 'source-over'; },
    gate: () => { o.fillRect(30, 70, 34, 160); o.fillRect(196, 70, 34, 160); o.fill(P('M30 74Q130 0 230 74v18Q130 22 30 92Z'));
      o.lineWidth = 6; for (let i = 0; i < 5; i++) { o.strokeRect(76 + i * 8, 100 + i * 4, 1, 126 - i * 4); o.strokeRect(184 - i * 8, 100 + i * 4, 1, 126 - i * 4); } },
    cap: () => { o.fill(P('M130 50L250 105L130 160L10 105Z')); o.fill(P('M60 130v50c40 34 100 34 140 0v-50l-70 32Z')); o.fillRect(232, 108, 6, 70); o.beginPath(); o.arc(235, 186, 10, 0, 6.28); o.fill(); },
    rupee: () => { o.font = '700 230px "DM Sans", sans-serif'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText('₹', S / 2, S / 2 + 10); },
    check: () => { o.lineWidth = 18; o.beginPath(); o.arc(130, 130, 100, 0, 6.28); o.stroke(); o.lineCap = 'round'; o.lineJoin = 'round'; o.lineWidth = 24; o.stroke(P('M82 132l34 34l66-72')); },
    book: () => { o.fill(P('M20 60c40-20 80-20 106 4v170c-26-22-66-22-106-4Z')); o.fill(P('M240 60c-40-20-80-20-106 4v170c26-22 66-22 106-4Z')); },
    people: () => { o.beginPath(); o.arc(92, 78, 36, 0, 6.28); o.arc(186, 92, 28, 0, 6.28); o.fill(); o.fill(P('M24 230c0-60 30-100 68-100s68 40 68 100Z')); o.fill(P('M140 230c4-50 22-84 46-84s46 34 50 84Z')); },
    chat: () => { o.fill(P('M30 40h200a20 20 0 0 1 20 20v110a20 20 0 0 1-20 20H110l-56 44v-44H30a20 20 0 0 1-20-20V60a20 20 0 0 1 20-20Z'));
      o.globalCompositeOperation = 'destination-out'; [80, 130, 180].forEach(cx => { o.beginPath(); o.arc(cx, 115, 14, 0, 6.28); o.fill(); }); o.globalCompositeOperation = 'source-over'; },
  };
  const shapes = {};
  const sample = name => {
    if (shapes[name]) return shapes[name];
    let pts = [];
    if (name === 'globe') { for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996; pts.push([Math.cos(t) * r, y, Math.sin(t) * r]); } }
    else {
      o.clearRect(0, 0, S, S); o.fillStyle = o.strokeStyle = '#fff'; draw[name]();
      const d = o.getImageData(0, 0, S, S).data, on = [];
      for (let yy = 0; yy < S; yy += 2) for (let xx = 0; xx < S; xx += 2) if (d[(yy * S + xx) * 4 + 3] > 128) on.push([xx / S * 2 - 1, yy / S * 2 - 1]);
      for (let i = 0; i < N; i++) { const p = on[(Math.random() * on.length) | 0] || [0, 0]; pts.push([p[0] + (Math.random() - .5) * .012, p[1] + (Math.random() - .5) * .012, (Math.random() - .5) * .16]); }
    }
    return shapes[name] = pts;
  };
  const pts = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, z: 0, d: Math.random() * .5, warm: i % 9 === 0, mint: i % 7 === 0 }));
  let target = null, current = '', t0 = 0, W = 0, H = 0, running = false;
  const size = () => { W = canvas.width = canvas.clientWidth * devicePixelRatio; H = canvas.height = canvas.clientHeight * devicePixelRatio; };
  const set = name => { if (name === current) return; current = name; target = sample(name); t0 = performance.now();
    if (still) pts.forEach((p, i) => { [p.x, p.y, p.z] = target[i]; }); };
  const frame = t => {
    x.clearRect(0, 0, W, H);
    const spin = current === 'globe' ? t / 5200 : Math.sin(t / 2600) * .45, cs = Math.cos(spin), sn = Math.sin(spin);
    const R = Math.min(W, H) * (current === 'globe' ? .4 : .6), k = still ? 1 : Math.min(1, (t - t0) / 1600);
    for (let i = 0; i < N; i++) {
      const p = pts[i], g = target[i];
      if (!still) { const e = Math.max(0, Math.min(1, (k - p.d * .5) / .7)), f = .04 + .12 * e; p.x += (g[0] - p.x) * f; p.y += (g[1] - p.y) * f; p.z += (g[2] - p.z) * f; }
      const rx = p.x * cs - p.z * sn, rz = p.x * sn + p.z * cs, sc = 1 / (1.6 - rz * .5);
      const px = W / 2 + rx * R * sc * 1.25, py = H / 2 + p.y * R * sc * 1.25;
      x.globalAlpha = .35 + .65 * Math.max(0, (rz + 1) / 2);
      x.fillStyle = p.warm ? '#f2b48f' : p.mint ? '#9ce6cf' : '#e6e9ee';
      x.fillRect(px, py, 1.6 * devicePixelRatio * sc, 1.6 * devicePixelRatio * sc);
    }
    if (!still && running) requestAnimationFrame(frame);
  };
  const ro = new ResizeObserver(() => { size(); still && target && frame(0); }); ro.observe(canvas);
  size(); set(opts.start || 'globe'); requestAnimationFrame(frame);
  new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was && !still) requestAnimationFrame(frame); }).observe(canvas);
  return { set };
};
