/* Hiệu ứng cho các trang ảnh mẫu (chayyang). Gắn cuối <body>, sau main.js:
     <script src="hoa-anh.js" data-kieu="dao"></script>     đào rừng: bấm ảnh -> hoa bung, xem ảnh lớn -> hoa đào rơi
     <script src="hoa-anh.js" data-kieu="sontra"></script>  sơn tra: như đào rừng nhưng là hoa sơn tra trắng
     <script src="hoa-anh.js" data-kieu="nuoc"></script>    nước đổ: giọt nước rơi từ trên xuống, bấm đâu cũng có nước bắn
     <script src="hoa-anh.js" data-kieu="lua"></script>     lúa chín: hạt lúa bay lơ lửng, bấm đâu cũng có bông lúa nhả hạt */
(function () {
  'use strict';
  var me = document.currentScript;
  var KIEU = (me && me.getAttribute('data-kieu')) || 'dao';
  var cv = document.createElement('canvas');
  var ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return;
  cv.className = 'nh-hoa-canvas';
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
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function canvasOf(S) { var s = document.createElement('canvas'); s.width = s.height = S; return s; }

  /* ================= vẽ sẵn hình ================= */
  function petalPath(c, L, w) {
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-w * 0.95, -L * 0.28, -w * 0.78, -L * 0.96, -w * 0.2, -L);
    c.quadraticCurveTo(0, -L * 0.88, w * 0.2, -L);
    c.bezierCurveTo(w * 0.78, -L * 0.96, w * 0.95, -L * 0.28, 0, 0);
    c.closePath();
  }
  function roundPetal(c, L, w) {           /* cánh tròn (sơn tra) */
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-w * 1.05, -L * 0.2, -w * 0.95, -L * 1.02, 0, -L);
    c.bezierCurveTo(w * 0.95, -L * 1.02, w * 1.05, -L * 0.2, 0, 0);
    c.closePath();
  }
  function flower(col, opt) {
    var S = 96, s = canvasOf(S), c = s.getContext('2d'), r = S * 0.46;
    c.translate(S / 2, S / 2);
    for (var i = 0; i < 5; i++) {
      c.save(); c.rotate(i * Math.PI * 2 / 5);
      var g = c.createLinearGradient(0, 0, 0, -r);
      g.addColorStop(0, col[2]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[0]);
      c.fillStyle = g;
      if (opt.round) roundPetal(c, r, r * 0.6); else petalPath(c, r, r * 0.64);
      c.fill();
      c.strokeStyle = opt.edge; c.lineWidth = opt.round ? 1.4 : 1; c.stroke();
      c.restore();
    }
    c.fillStyle = opt.center; c.beginPath(); c.arc(0, 0, r * 0.2, 0, Math.PI * 2); c.fill();
    var n = opt.round ? 16 : 9;
    for (var j = 0; j < n; j++) {
      var a = j * Math.PI * 2 / n, rr = r * (opt.round ? 0.36 : 0.31);
      if (opt.round) { c.strokeStyle = 'rgba(190,170,110,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); c.stroke(); }
      c.fillStyle = opt.stamen; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, r * (opt.round ? 0.045 : 0.05), 0, Math.PI * 2); c.fill();
    }
    return s;
  }
  function drop() {                         /* giọt nước */
    var S = 64, s = canvasOf(S), c = s.getContext('2d');
    c.translate(S / 2, S / 2 + 6);
    c.beginPath(); c.moveTo(0, -26);
    c.bezierCurveTo(4, -14, 15, -4, 15, 7); c.arc(0, 7, 15, 0, Math.PI, false); c.bezierCurveTo(-15, -4, -4, -14, 0, -26);
    c.closePath();
    var g = c.createRadialGradient(-5, 2, 2, 0, 5, 20);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(190,228,250,.85)'); g.addColorStop(1, 'rgba(58,150,210,.85)');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(40,120,180,.55)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-5, 3, 3, 5.5, -0.4, 0, Math.PI * 2); c.fill();
    return s;
  }
  function dot() {
    var S = 32, s = canvasOf(S), c = s.getContext('2d');
    var g = c.createRadialGradient(13, 12, 1, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, 'rgba(170,220,248,.85)'); g.addColorStop(1, 'rgba(60,150,210,.0)');
    c.fillStyle = g; c.beginPath(); c.arc(16, 16, 15, 0, Math.PI * 2); c.fill();
    return s;
  }
  function grain() {                        /* hạt lúa */
    var S = 48, s = canvasOf(S), c = s.getContext('2d');
    c.translate(S / 2, S / 2);
    var g = c.createLinearGradient(-8, 0, 8, 0);
    g.addColorStop(0, '#B9821C'); g.addColorStop(0.45, '#F4D271'); g.addColorStop(1, '#C8901F');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 2, 7.5, 15, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(130,85,15,.7)'; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 14); c.strokeStyle = 'rgba(150,100,20,.45)'; c.stroke();
    c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(2, -19, 1, -23); c.strokeStyle = '#B88A2C'; c.lineWidth = 1.3; c.stroke();
    return s;
  }
  function ear() {                          /* bông lúa */
    var S = 160, s = canvasOf(S), c = s.getContext('2d');
    c.translate(S * 0.5, S * 0.92);
    c.strokeStyle = '#8E7A2A'; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(4, -50, 18, -95, 44, -128); c.stroke();
    function pt(t) { var u = 1 - t; return [3 * u * u * t * 4 + 3 * u * t * t * 18 + t * t * t * 44, 3 * u * u * t * -50 + 3 * u * t * t * -95 + t * t * t * -128]; }
    for (var k = 0; k < 13; k++) {
      var t = 0.3 + k * 0.055, p = pt(Math.min(t, 1)), side = k % 2 ? 1 : -1;
      c.save(); c.translate(p[0], p[1]); c.rotate(0.35 + side * 0.55 + t * 0.4);
      var g = c.createLinearGradient(-6, 0, 6, 0);
      g.addColorStop(0, '#B9821C'); g.addColorStop(0.5, '#F4D271'); g.addColorStop(1, '#C8901F');
      c.fillStyle = g; c.beginPath(); c.ellipse(side * 7, -4, 5.5, 11, side * 0.3, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(130,85,15,.6)'; c.lineWidth = 1; c.stroke();
      c.restore();
    }
    return s;
  }

  var SP = {};
  if (KIEU === 'sontra') {
    var opt = { round: true, center: '#B7C46E', stamen: '#E7B53C', edge: 'rgba(150,140,105,.45)' };
    SP.main = [flower(['#FFFFFF', '#FFFDF6', '#EDE6CF'], opt), flower(['#FFFFFF', '#FBF7EA', '#E4DCC0'], opt), flower(['#FFFEFA', '#F7F2E2', '#DCD2B3'], opt)];
  } else if (KIEU === 'nuoc') {
    SP.main = [drop()]; SP.dot = [dot()];
  } else if (KIEU === 'lua') {
    SP.main = [grain()]; SP.ear = [ear()];
  } else {
    var o2 = { round: false, center: '#B8355F', stamen: '#F7D774', edge: 'rgba(190,60,100,.25)' };
    SP.main = [flower(['#FDE2EC', '#F39BBB', '#D9577F'], o2), flower(['#FCE8EF', '#F6AFC8', '#E26B93'], o2), flower(['#FAD0DE', '#EE86AB', '#C9436F'], o2)];
  }
  var FLOWER = KIEU === 'dao' || KIEU === 'sontra';

  /* ================= các thứ đang bay ================= */
  var amb = [], blooms = [], bits = [], rings = [], raining = false;
  function lbOpen() { var lb = document.querySelector('.mh-lb'); return !!(lb && !lb.hidden && lb.classList.contains('is-on')); }

  /* hoa rơi (đào, sơn tra) và giọt nước rơi */
  function faller(fromTop) {
    if (KIEU === 'nuoc') return { kind: 'drop', img: SP.main[0], s: rnd(12, 22), x: rnd(0, W), y: fromTop ? rnd(-120, -20) : rnd(-20, H),
      vy: rnd(240, 420), wind: rnd(-10, 10), r: 0, a: rnd(0.55, 0.85) };
    return { kind: 'flower', img: pick(SP.main), s: rnd(14, 30), x: rnd(0, W), y: fromTop ? rnd(-80, -20) : rnd(-20, H),
      vy: rnd(60, 120), wind: rnd(-8, 18), sway: rnd(14, 34), ph: rnd(0, 6.28), phs: rnd(0.5, 1.3),
      r: rnd(0, 6.28), vr: rnd(-1.4, 1.4), fp: rnd(0, 6.28), vf: rnd(1.2, 3), a: rnd(0.85, 1) };
  }
  /* hạt lúa bay lơ lửng */
  function floater(anywhere) {
    return { kind: 'grain', img: SP.main[0], s: rnd(14, 24), x: rnd(0, W), y: anywhere ? rnd(0, H) : H + 20,
      ang: rnd(0, 6.28), sp: rnd(18, 40), r: rnd(0, 6.28), vr: rnd(-0.9, 0.9), a: rnd(0.75, 1), ph: rnd(0, 6.28) };
  }
  function target() {
    if (KIEU === 'nuoc') return Math.round(Math.min(26, Math.max(12, W * H / 26000)));
    if (KIEU === 'lua') return Math.round(Math.min(26, Math.max(12, W * H / 28000)));
    return Math.round(Math.min(34, Math.max(16, W * H / 30000)));
  }
  if (KIEU === 'nuoc') for (var a1 = target(); a1 > 0; a1--) amb.push(faller(false));
  if (KIEU === 'lua') for (var a2 = target(); a2 > 0; a2--) amb.push(floater(true));
  function ambientOn() { return KIEU === 'nuoc' || KIEU === 'lua' || raining; }
  function startRain() {
    raining = true;
    for (var i = Math.round(target() / 2); i > 0; i--) { var f = faller(true); f.y = rnd(-H * 0.5, -20); amb.push(f); }
    wake();
  }

  /* ---- bấm ---- */
  function easeBack(t) { var k = 1.9; t = t - 1; return t * t * ((k + 1) * t + k) + 1; }
  function burst(x, y, big) {
    var i, cnt, ang, sp;
    if (KIEU === 'nuoc') {
      for (i = 0; i < 3; i++) rings.push({ x: x, y: y, t: -i * 0.12, dur: 0.9, R: big ? 80 : 54 });
      blooms.push({ x: x, y: y, t: 0, dur: 0.45, s: big ? 46 : 32, img: SP.main[0], r0: 0, drop: true });
      cnt = big ? 22 : 14;
      for (i = 0; i < cnt; i++) {
        ang = -Math.PI / 2 + rnd(-1.25, 1.25); sp = rnd(220, big ? 520 : 380);
        bits.push({ img: SP.dot[0], x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, s: rnd(6, 13), r: 0, vr: 0, fp: 0, vf: 0, t: 0, life: rnd(0.7, 1.1), g: 1100 });
      }
    } else if (KIEU === 'lua') {
      blooms.push({ x: x, y: y, t: 0, dur: 1.1, s: big ? 120 : 92, img: SP.ear[0], r0: rnd(-0.5, 0.2), ear: true });
      cnt = big ? 20 : 14;
      for (i = 0; i < cnt; i++) {
        ang = (i / cnt) * Math.PI * 2 + rnd(-0.3, 0.3); sp = rnd(140, big ? 360 : 280);
        bits.push({ img: SP.main[0], x: x + rnd(-10, 10), y: y - rnd(10, 40), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 120,
          s: rnd(12, 20), r: rnd(0, 6.28), vr: rnd(-8, 8), fp: rnd(0, 6.28), vf: rnd(3, 7), t: -0.15 - rnd(0, 0.25), life: rnd(1.1, 1.7), g: 520 });
      }
    } else {
      blooms.push({ x: x, y: y, t: 0, dur: big ? 0.9 : 0.7, s: big ? 84 : 48, img: pick(SP.main), r0: rnd(0, 6.28) });
      cnt = big ? 24 : 13;
      for (i = 0; i < cnt; i++) {
        ang = (i / cnt) * Math.PI * 2 + rnd(-0.25, 0.25); sp = big ? rnd(230, 480) : rnd(150, 320);
        bits.push({ img: pick(SP.main), x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (big ? 130 : 70),
          s: big ? rnd(12, 24) : rnd(10, 18), r: rnd(0, 6.28), vr: rnd(-7, 7), fp: rnd(0, 6.28), vf: rnd(4, 9), t: 0, life: rnd(0.9, 1.5), g: 380 });
      }
    }
    wake();
  }

  /* ================= vòng vẽ ================= */
  var last = 0, running = false;
  function draw(img, x, y, s, rot, sy, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, sy);
    ctx.drawImage(img, -s / 2, -s / 2, s, s); ctx.restore();
  }
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    ctx.clearRect(0, 0, W, H);
    var i, p, x;
    if (raining && !lbOpen()) raining = false;
    var keep = ambientOn();
    if (keep && KIEU !== 'lua') while (amb.length < target()) amb.push(faller(true));
    if (keep && KIEU === 'lua') while (amb.length < target()) amb.push(floater(false));
    for (i = amb.length - 1; i >= 0; i--) {
      p = amb[i];
      if (p.kind === 'grain') {
        p.ph += dt; p.ang += Math.sin(p.ph * 0.9) * 0.9 * dt + rnd(-0.6, 0.6) * dt;
        p.x += Math.cos(p.ang) * p.sp * dt; p.y += Math.sin(p.ang) * p.sp * dt - 8 * dt; p.r += p.vr * dt;
        if (p.x < -30) p.x = W + 30; if (p.x > W + 30) p.x = -30;
        if (p.y < -30) p.y = H + 30; if (p.y > H + 30) p.y = -30;
        draw(p.img, p.x, p.y, p.s, p.r, 1, p.a * (0.75 + 0.25 * Math.sin(p.ph * 2)));
        continue;
      }
      p.y += p.vy * dt;
      if (p.kind === 'drop') { x = p.x + p.wind * (p.y / 100); }
      else { p.ph += p.phs * dt; p.r += p.vr * dt; p.fp += p.vf * dt; x = p.x + Math.sin(p.ph) * p.sway + p.wind * (p.y / 100); }
      if (p.y > H + 40 || x < -60 || x > W + 60) { if (keep) amb[i] = faller(true); else amb.splice(i, 1); continue; }
      if (p.kind === 'drop') draw(p.img, x, p.y, p.s, 0, 1.15, p.a);
      else draw(p.img, x, p.y, p.s, p.r, 0.75 + 0.25 * Math.abs(Math.cos(p.fp)), p.a);
    }
    for (i = rings.length - 1; i >= 0; i--) {
      p = rings[i]; p.t += dt;
      if (p.t < 0) continue;
      var q0 = p.t / p.dur;
      if (q0 >= 1) { rings.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = (1 - q0) * 0.9; ctx.strokeStyle = '#7CC4EC'; ctx.lineWidth = 3 * (1 - q0) + 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.R * q0 + 4, (p.R * q0 + 4) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.R * q0 * 0.8 + 2, (p.R * q0 * 0.8 + 2) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    for (i = bits.length - 1; i >= 0; i--) {
      p = bits[i]; p.t += dt;
      if (p.t < 0) continue;
      if (p.t >= p.life) { bits.splice(i, 1); continue; }
      p.vx *= 1 - 1.4 * dt; p.vy = p.vy * (1 - 1.4 * dt) + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.fp += p.vf * dt;
      var k = p.t / p.life;
      draw(p.img, p.x, p.y, p.s, p.r, p.vf ? 0.7 + 0.3 * Math.abs(Math.cos(p.fp)) : 1, 1 - k * k);
    }
    for (i = blooms.length - 1; i >= 0; i--) {
      p = blooms[i]; p.t += dt;
      var q = p.t / p.dur;
      if (q >= 1) { blooms.splice(i, 1); continue; }
      var sc = q < 0.55 ? easeBack(q / 0.55) : 1 + (q - 0.55) * 0.5;
      var al = q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4;
      if (p.ear) draw(p.img, p.x, p.y - p.s * 0.35, p.s * Math.max(0.01, sc), p.r0 + Math.sin(q * 9) * 0.12, 1, Math.max(0, al));
      else if (p.drop) draw(p.img, p.x, p.y - p.s * 0.3 * (1 - q), p.s * (1 - q * 0.6), 0, 1 + q * 0.4, 1 - q);
      else draw(p.img, p.x, p.y, p.s * Math.max(0.01, sc), p.r0 + q * 1.6, 1, Math.max(0, al));
    }
    if (keep || amb.length || bits.length || blooms.length || rings.length) requestAnimationFrame(frame);
    else { running = false; last = 0; ctx.clearRect(0, 0, W, H); }
  }
  function wake() { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } }
  if (ambientOn()) wake();
  document.addEventListener('visibilitychange', function () { last = 0; });

  /* ================= bấm ================= */
  function point(e, el) {
    var x = e.clientX, y = e.clientY;
    if (e.detail === 0 || (!x && !y)) { var b = (el || e.target).getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; }
    return [x, y];
  }
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var g = t.closest('.mh-gal button'), big = !!(g || t.closest('.mh-lb img'));
    if (FLOWER) {                           /* đào rừng, sơn tra: chỉ khi bấm vào ảnh */
      if (g) { var p = point(e, g); burst(p[0], p[1], true); setTimeout(startRain, 60); return; }
      var im = t.closest('.mh-lb img'); if (im) { var q = point(e, im); burst(q[0], q[1], true); return; }
      var nav = t.closest('.mh-lb-p, .mh-lb-n'); if (nav) { var r = point(e, nav); burst(r[0], r[1], false); }
      return;
    }
    var pp = point(e);                      /* nước đổ, lúa chín: bấm đâu cũng có */
    burst(pp[0], pp[1], big);
  }, true);
})();
