// Hourglass geometry and movement. The drawing is in art/art.js. Shared by the web page and the wallpaper renderer.
// Design space: 1320 x 2868 (iPhone Pro Max pixels). The clock and Lock Screen buttons keep clear of y 690..2510.
(function (g) {
  const W = 1320, H = 2868, CX = W / 2;
  const NECK = 1647, TOPH = 836, BOTH = 768; // centre of the neck, and the glass height above and below it
  const R = 19, P = 41, ROW = P * Math.sqrt(3) / 2;

  // Inside half-width of the glass, traced from the artwork: [distance from the neck, half-width]
  const UP = [[0, 31], [44, 31], [79, 37], [114, 56], [150, 88], [185, 135], [220, 190], [282, 275], [326, 330], [370, 390], [414, 442], [458, 488], [502, 525], [546, 553], [590, 574], [651, 590], [766, 588], [828, 566], [836, 545]];
  const DOWN = [[0, 31], [35, 35], [70, 58], [97, 100], [141, 200], [185, 285], [229, 365], [273, 440], [317, 495], [361, 540], [405, 566], [458, 580], [510, 588], [625, 591], [695, 588], [730, 570], [757, 535], [768, 500]];
  function halfAt(y) {
    const d = Math.abs(y - NECK), T = y < NECK ? UP : DOWN;
    let i = 1; while (i < T.length - 1 && T[i][0] < d) i++;
    const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * Math.min(1, (d - a) / (b - a));
  }
  // Does a circle at (x, d) stay inside the glass?
  function inside(x, d, up) {
    const h = up ? TOPH : BOTH;
    for (let a = 0; a < 24; a++) {
      const px = x + (R + 3) * Math.cos(a * Math.PI / 12), pd = d + (R + 3) * Math.sin(a * Math.PI / 12);
      if (pd > h || pd < 0 || Math.abs(px) > halfAt(up ? NECK - pd : NECK + pd)) return false;
    }
    return true;
  }
  function lattice(start, dir) { // dir 1: up from the neck, -1: up from the floor
    const out = [];
    for (let j = 0; ; j++) {
      const d = start + dir * j * ROW;
      if (d < 0 || d > (dir > 0 ? TOPH : BOTH)) break;
      for (let i = -20; i <= 20; i++) {
        const x = (i + (j % 2 ? 0.5 : 0)) * P;
        if (inside(x, d, dir > 0)) out.push({ x, d, h: j * ROW });
      }
    }
    return out;
  }
  const K = 0.42; // slope of the sand
  const order = (a, b) => a.v - b.v || Math.abs(a.x) - Math.abs(b.x) || a.x - b.x;

  function build(total) {
    // Bottom: grains pile up as a mound. bottom[n-1] is where day n's circle lands.
    const bottom = lattice(BOTH - R - 4, -1).map(p => ({ x: CX + p.x, y: NECK + p.d, v: p.h + K * Math.abs(p.x) })).sort((a, b) => a.v - b.v || Math.abs(a.x - CX) - Math.abs(b.x - CX) || a.x - b.x).slice(0, total);
    // Top: fills from the neck, and empties with a dip in the middle. top[n-1] is the spot that is empty after day n.
    let start = 0; while (!inside(0, start, true) || !inside(P / 2, start + ROW, true)) start += 1;
    const top = lattice(start, 1).map(p => ({ x: p.x, d: p.d, v: p.h - K * Math.abs(p.x) })).sort(order).slice(0, total).reverse().map(p => ({ x: CX + p.x, y: NECK - p.d }));
    if (bottom.length < total || top.length < total) throw new Error('glass too small');
    return { total, top, bottom };
  }

  // The chain of circles that each slide down one place when the lowest circle drops out.
  function chain(m, day) {
    const occ = m.top.slice(day - 1), goal = m.top[day - 1];
    let low = occ.reduce((a, b) => b.y > a.y ? b : a);
    // Cheapest route in short hops; a circle resting alone on the glass may need one longer roll.
    const prev = new Map([[low, null]]), cost = new Map(occ.map(o => [o, Infinity])), open = new Set(occ); cost.set(low, 0);
    while (open.size) {
      let c = null; for (const o of open) if (!c || cost.get(o) < cost.get(c)) c = o;
      open.delete(c); if (c === goal) break;
      for (const o of open) if (o.y < c.y + 1) {
        const k = cost.get(c) + (Math.hypot(o.x - c.x, o.y - c.y) / P) ** 4;
        if (k < cost.get(o)) { cost.set(o, k); prev.set(o, c); }
      }
    }
    const path = []; for (let c = goal; c; c = prev.get(c)) path.unshift(c);
    return path; // path[0] = lowest circle … last = emptied spot
  }

  // Falling circle's route: straight down the middle, then along the slope to its place.
  function route(m, day) {
    const from = chain(m, day)[0], to = m.bottom[day - 1], pile = m.bottom.slice(0, day - 1);
    const clear = x => { // highest y the circle can hold at x without touching the pile
      let y = to.y;
      for (const p of pile) { const dx = Math.abs(p.x - x), s = 2 * R + 1.5; if (dx < s) y = Math.min(y, p.y - Math.sqrt(s * s - dx * dx)); }
      return y;
    };
    const pts = [{ x: CX, y: from.y }, { x: CX, y: clear(CX) }];
    const n = Math.ceil(Math.abs(to.x - CX) / 3);
    for (let i = 1; i <= n; i++) { const x = CX + (to.x - CX) * i / n; pts.push({ x, y: clear(x) }); }
    pts.push({ x: to.x, y: to.y });
    return pts;
  }

  // Positions of every circle. t in 0..1 plays day `day`'s fall; t = 1 is the finished picture.
  function state(m, day, t) {
    const N = m.total, up = m.top.slice(day).map(p => ({ x: p.x, y: p.y }));
    const down = m.bottom.slice(0, day - 1).map(p => ({ x: p.x, y: p.y }));
    if (day < 1) return { up: m.top.slice(), down: [], faller: null };
    if (t >= 1) return { up, down, faller: { ...m.bottom[day - 1] } };
    const r = m._r && m._rd === day ? m._r : (m._rd = day, m._c = chain(m, day), m._r = route(m, day));
    // Fall takes the first 80%, eased gently, then the circles above settle one at a time.
    const drop = Math.min(1, t / 0.8), len = [0];
    for (let i = 1; i < r.length; i++) len.push(len[i - 1] + Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y));
    const e = drop * drop * (3 - 2 * drop) , want = e * len[len.length - 1];
    let i = 1; while (i < r.length - 1 && len[i] < want) i++;
    const f = len[i] === len[i - 1] ? 1 : Math.min(1, (want - len[i - 1]) / (len[i] - len[i - 1]));
    const faller = { x: r[i - 1].x + (r[i].x - r[i - 1].x) * f, y: r[i - 1].y + (r[i].y - r[i - 1].y) * f };
    const c = m._c, steps = c.length - 1, s = Math.max(0, (t - 0.8) / 0.2) * steps;
    const still = m.top.slice(day - 1).filter(p => !c.includes(p)).map(p => ({ x: p.x, y: p.y }));
    for (let k = 1; k <= steps; k++) {
      const u = Math.min(1, Math.max(0, s - (k - 1)));
      still.push({ x: c[k].x + (c[k - 1].x - c[k].x) * u, y: c[k].y + (c[k - 1].y - c[k].y) * u, r: R - 2.8 * Math.sin(Math.PI * u) }); // tucks in a little to squeeze past its neighbours without touching
    }
    return { up: still, down, faller };
  }

  const daysIn = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  const dayOf = (y, mo, d) => Math.round((Date.UTC(y, mo - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1;
  g.Hourglass = { W, H, R, NECK, halfAt, CX, build, state, daysIn, dayOf };
})(typeof window === 'undefined' ? globalThis : window);
