// Fairy dust: a little trail of sparkles follows the mouse.
// Mouse and trackpad only (not touch), and off for visitors who prefer reduced motion.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener("resize", size);

  const COLORS = ["#d92b3a", "#f2a93b", "#ff8fb1", "#c4162f", "#ffd27a"];
  const dust = [];
  let last = null, running = false;

  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const moved = last ? Math.hypot(e.clientX - last.x, e.clientY - last.y) : 0;
    last = { x: e.clientX, y: e.clientY };
    const n = Math.min(3, 1 + (moved / 14 | 0));
    for (let i = 0; i < n && dust.length < 160; i++) {
      dust.push({
        x: e.clientX + (Math.random() - .5) * 6, y: e.clientY + (Math.random() - .5) * 6,
        vx: (Math.random() - .5) * .8, vy: (Math.random() - .6) * .8,
        life: 1, decay: .018 + Math.random() * .02,
        r: 1.4 + Math.random() * 2.4, rot: Math.random() * Math.PI,
        c: COLORS[Math.random() * COLORS.length | 0],
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, { passive: true });

  // A four-point star for bigger sparkles, a dot for small ones.
  function star(x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = rot + i * Math.PI / 4, d = i % 2 ? r * .35 : r * 1.6;
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath(); ctx.fill();
  }

  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.vy += .03; d.x += d.vx; d.y += d.vy; d.life -= d.decay; d.rot += .05;
      if (d.life <= 0) { dust.splice(i, 1); continue; }
      ctx.globalAlpha = d.life; ctx.fillStyle = d.c;
      if (d.r > 2.6) star(d.x, d.y, d.r * d.life + .6, d.rot);
      else { ctx.beginPath(); ctx.arc(d.x, d.y, d.r * d.life + .4, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (dust.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
})();
