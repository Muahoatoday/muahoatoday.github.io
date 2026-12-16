/* Bảng giá chụp ảnh – hiệu ứng:
   - hoa đào hồng rơi nhẹ từ trên xuống suốt trang;
   - bấm vào gói trong bảng giá, hoặc bấm bất kỳ nút nào: giọt nước rơi xuống, gợn sóng và nước bắn. */
(function () {
  'use strict';
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.createElement('canvas');
  var ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return;
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
  document.body.appendChild(cv);

  var W = 0, H = 0, DPR = 1;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  size();
  window.addEventListener('resize', size);
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function canvasOf(S) { var s = document.createElement('canvas'); s.width = s.height = S; return s; }

  /* ---- vẽ sẵn: hoa đào 5 cánh, cánh hoa lẻ, giọt nước, hạt nước ---- */
  function petalPath(c, L, w) {
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-w * 0.95, -L * 0.28, -w * 0.78, -L * 0.96, -w * 0.2, -L);
    c.quadraticCurveTo(0, -L * 0.88, w * 0.2, -L);
    c.bezierCurveTo(w * 0.78, -L * 0.96, w * 0.95, -L * 0.28, 0, 0);
    c.closePath();
  }
  function flower(col) {
    var S = 96, s = canvasOf(S), c = s.getContext('2d'), r = S * 0.46;
    c.translate(S / 2, S / 2);
    for (var i = 0; i < 5; i++) {
      c.save(); c.rotate(i * Math.PI * 2 / 5);
      var g = c.createLinearGradient(0, 0, 0, -r);
      g.addColorStop(0, col[2]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[0]);
      c.fillStyle = g; petalPath(c, r, r * 0.64); c.fill();
      c.strokeStyle = 'rgba(190,60,100,.25)'; c.lineWidth = 1; c.stroke();
      c.restore();
    }
    c.fillStyle = '#B8355F'; c.beginPath(); c.arc(0, 0, r * 0.2, 0, Math.PI * 2); c.fill();
    for (var j = 0; j < 9; j++) {
      var a = j * Math.PI * 2 / 9;
      c.fillStyle = '#F7D774'; c.beginPath(); c.arc(Math.cos(a) * r * 0.31, Math.sin(a) * r * 0.31, r * 0.05, 0, Math.PI * 2); c.fill();
    }
    return s;
  }
  function petal(col) {
    var S = 48, s = canvasOf(S), c = s.getContext('2d');
    c.translate(S / 2, S * 0.86);
    var g = c.createLinearGradient(0, 0, 0, -S * 0.75);
    g.addColorStop(0, col[1]); g.addColorStop(1, col[0]);
    c.fillStyle = g; petalPath(c, S * 0.72, S * 0.34); c.fill();
    c.strokeStyle = 'rgba(190,60,100,.22)'; c.lineWidth = 1; c.stroke();
    return s;
  }
  function drop() {
    var S = 64, s = canvasOf(S), c = s.getContext('2d');
    c.translate(S / 2, S / 2 + 6);
    c.beginPath(); c.moveTo(0, -26);
    c.bezierCurveTo(4, -14, 15, -4, 15, 7); c.arc(0, 7, 15, 0, Math.PI, false); c.bezierCurveTo(-15, -4, -4, -14, 0, -26);
    c.closePath();
    var g = c.createRadialGradient(-5, 2, 2, 0, 5, 20);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(190,228,250,.88)'); g.addColorStop(1, 'rgba(58,150,210,.88)');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(40,120,180,.55)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-5, 3, 3, 5.5, -0.4, 0, Math.PI * 2); c.fill();
    return s;
  }
  function dot() {
    var S = 32, s = canvasOf(S), c = s.getContext('2d');
    var g = c.createRadialGradient(13, 12, 1, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, 'rgba(160,215,246,.9)'); g.addColorStop(1, 'rgba(60,150,210,0)');
    c.fillStyle = g; c.beginPath(); c.arc(16, 16, 15, 0, Math.PI * 2); c.fill();
    return s;
  }
  var HOA = [flower(['#FDE2EC', '#F39BBB', '#D9577F']), flower(['#FCE8EF', '#F6AFC8', '#E26B93']), flower(['#FAD0DE', '#EE86AB', '#C9436F'])];
  var CANH = [petal(['#FDE7EF', '#F09ABB']), petal(['#FBD3E1', '#E77FA5'])];
  var GIOT = drop(), HAT = dot();

  /* ---- hoa rơi ---- */
  var amb = [], rings = [], drops = [], bits = [];
  function faller(top) {
    var la = Math.random() < 0.45;
    return { img: la ? pick(CANH) : pick(HOA), s: la ? rnd(11, 18) : rnd(15, 28), x: rnd(0, W), y: top ? rnd(-90, -20) : rnd(-20, H),
      vy: rnd(45, 95), wind: rnd(-6, 16), sway: rnd(14, 34), ph: rnd(0, 6.28), phs: rnd(0.5, 1.2),
      r: rnd(0, 6.28), vr: rnd(-1.3, 1.3), fp: rnd(0, 6.28), vf: rnd(1.2, 2.8), a: rnd(0.8, 1) };
  }
  function target() { return Math.round(Math.min(30, Math.max(14, W * H / 26000))); }
  for (var k = target(); k > 0; k--) amb.push(faller(false));

  /* ---- giọt nước khi bấm ---- */
  function splash(x, y) {
    drops.push({ x: x, y: y, t: 0, dur: 0.22 });
    setTimeout(function () {
      for (var i = 0; i < 3; i++) rings.push({ x: x, y: y, t: -i * 0.12, dur: 0.85, R: 58 });
      for (var j = 0; j < 14; j++) {
        var ang = -Math.PI / 2 + rnd(-1.25, 1.25), sp = rnd(200, 380);
        bits.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, s: rnd(5, 11), t: 0, life: rnd(0.6, 1) });
      }
    }, 210);
  }
  function draw(img, x, y, s, rot, sy, al) {
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, sy);
    ctx.drawImage(img, -s / 2, -s / 2, s, s); ctx.restore();
  }
  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    ctx.clearRect(0, 0, W, H);
    var i, p, x, q;
    while (amb.length < target()) amb.push(faller(true));
    for (i = amb.length - 1; i >= 0; i--) {
      p = amb[i];
      p.y += p.vy * dt; p.ph += p.phs * dt; p.r += p.vr * dt; p.fp += p.vf * dt;
      x = p.x + Math.sin(p.ph) * p.sway + p.wind * (p.y / 100);
      if (p.y > H + 40 || x < -60 || x > W + 60) { amb[i] = faller(true); continue; }
      draw(p.img, x, p.y, p.s, p.r, 0.75 + 0.25 * Math.abs(Math.cos(p.fp)), p.a);
    }
    for (i = drops.length - 1; i >= 0; i--) {          /* giọt rơi xuống chỗ bấm */
      p = drops[i]; p.t += dt; q = p.t / p.dur;
      if (q >= 1) { drops.splice(i, 1); continue; }
      draw(GIOT, p.x, p.y - 90 * (1 - q * q) - 8, 26, 0, 1.15, 0.3 + 0.7 * q);
    }
    for (i = rings.length - 1; i >= 0; i--) {          /* gợn sóng */
      p = rings[i]; p.t += dt;
      if (p.t < 0) continue;
      q = p.t / p.dur;
      if (q >= 1) { rings.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = (1 - q) * 0.9;
      ctx.strokeStyle = '#7CC4EC'; ctx.lineWidth = 3 * (1 - q) + 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.R * q + 4, (p.R * q + 4) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.R * q * 0.8 + 2, (p.R * q * 0.8 + 2) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (i = bits.length - 1; i >= 0; i--) {           /* nước bắn */
      p = bits[i]; p.t += dt;
      if (p.t >= p.life) { bits.splice(i, 1); continue; }
      p.vx *= 1 - 1.4 * dt; p.vy = p.vy * (1 - 1.4 * dt) + 1100 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      q = p.t / p.life;
      draw(HAT, p.x, p.y, p.s, 0, 1, 1 - q * q);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', function () { last = 0; });

  /* ---- bấm: gói trong bảng giá và mọi nút (trừ ảnh mẫu, khung xem ảnh lớn) ---- */
  var SEL = '.bg-goi, .bg-nut, .bg-tabs button, .mh-pbtn, .mh-seg button, .mh-go, #mh-bk button';
  function vong(el, x, y) {                            /* gợn nước trong lòng nút */
    var b = el.getBoundingClientRect(), d = Math.max(b.width, b.height) * 2.2;
    ['a', 'b'].forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'bg-giot ' + c;
      s.style.width = s.style.height = d + 'px';
      s.style.left = (x - b.left) + 'px'; s.style.top = (y - b.top) + 'px';
      el.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 1100);
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var el = t.closest(SEL);
    if (!el || el.closest('.bg-gal, .mh-lb')) return;
    var x = e.clientX, y = e.clientY;
    if (e.detail === 0 || (!x && !y)) { var b = el.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; }
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.overflow = 'hidden'; el.style.isolation = 'isolate';
    vong(el, x, y);
    splash(x, y);
  }, true);
})();
