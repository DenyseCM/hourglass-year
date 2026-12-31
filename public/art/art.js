// The look: a painted scene, plus one bead per day. To make your own version, swap the pictures in this folder.
(function (g) {
  const G = g.Hourglass, { W, H, R, CX } = G, A = {}, K = 0.87, TOP = 730; // K and TOP match plate/frame.js
  const dir = document.currentScript.src.replace(/[^/]*$/, '');
  const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(A[n] = i); i.onerror = no; i.src = dir + n; });
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let shade, shine;
  G.ready = Promise.all([...['scene.jpg', 'shine.png', 'bead-gold.png', 'bead-red.png'].map(load), document.fonts.load('italic 46px Fell')]).then(() => {
    const s = 3.4 * R; shade = mk(s, s); const x = shade.getContext('2d'), q = x.createRadialGradient(s / 2, s / 2, R * 0.75, s / 2, s / 2, s / 2);
    q.addColorStop(0, 'rgba(36,20,6,.62)'); q.addColorStop(0.45, 'rgba(36,20,6,.34)'); q.addColorStop(1, 'rgba(36,20,6,0)'); x.fillStyle = q; x.fillRect(0, 0, s, s);
    shine = A['shine.png'];
  });
  G.draw = (ctx, m, day, t) => {
    ctx.drawImage(A['scene.jpg'], 0, 0, W, H);
    ctx.save(); ctx.transform(K, 0, 0, K, CX * (1 - K), TOP - 690 * K); // from hourglass.js's space to where the frame sits in the picture
    const s = G.state(m, day, t), all = [...s.up, ...s.down], k = shade.width / 2;
    for (const p of all) ctx.drawImage(shade, p.x - k + 1, p.y - k + 4);
    if (s.faller) ctx.drawImage(shade, s.faller.x - k + 1, s.faller.y - k + 4);
    const put = (p, n) => { const r = p.r || R; ctx.drawImage(A[n], p.x - r, p.y - r, 2 * r, 2 * r); };
    for (const p of all) put(p, 'bead-gold.png');
    if (s.faller) put(s.faller, 'bead-red.png');
    ctx.restore();
    ctx.drawImage(shine, 0, 0, W, H);
    ctx.fillStyle = '#3b2411'; ctx.textAlign = 'center'; ctx.font = 'italic 47px Fell';
    ctx.fillText(`Day ${day} \u00b7 ${m.total - day} left`, CX - 3, 2430);
  };
})(window);
