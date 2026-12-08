/* Mùa hoa tớ dày – hoa tớ dày rơi và hoa bung khi bấm.
   Chạy cả khi máy bật "giảm chuyển động".
   Cách gắn (đặt cuối <body>):
     <script src="js/hoa-roi.js" data-che-do="roi"></script>  hoa rơi từ trên xuống + bấm vào đâu cũng có hoa bung
     <script src="js/hoa-roi.js" data-che-do="nut"></script>  không có hoa rơi, chỉ bung khi bấm nút có data-hoa-bung
   Nút có data-hoa-bung thì hoa bung to hơn. Link trong web chờ hoa bung xong rồi mới chuyển trang. */
(function () {
  'use strict';
  var me = document.currentScript;
  var MODE = (me && me.getAttribute('data-che-do')) || 'roi';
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

  /* ---- vẽ sẵn bông hoa và cánh hoa (màu hồng tớ dày) ---- */
  var COLORS = [
    ['#FDE2EC', '#F39BBB', '#D9577F'],
    ['#FCE8EF', '#F6AFC8', '#E26B93'],
    ['#FAD0DE', '#EE86AB', '#C9436F']
  ];
  function petalPath(c, L, w) {           /* cánh hoa: gốc ở (0,0), ngọn hướng lên, đầu cánh hơi lõm */
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-w * 0.95, -L * 0.28, -w * 0.78, -L * 0.96, -w * 0.2, -L);
    c.quadraticCurveTo(0, -L * 0.88, w * 0.2, -L);
    c.bezierCurveTo(w * 0.78, -L * 0.96, w * 0.95, -L * 0.28, 0, 0);
    c.closePath();
  }
  function sprite(kind, col) {
    var S = 96, s = document.createElement('canvas');
    s.width = s.height = S;
    var c = s.getContext('2d');
    c.translate(S / 2, S / 2);
    if (kind === 'flower') {
      var r = S * 0.46;
      for (var i = 0; i < 5; i++) {
        c.save(); c.rotate(i * Math.PI * 2 / 5);
        var g = c.createLinearGradient(0, 0, 0, -r);
        g.addColorStop(0, col[2]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[0]);
        c.fillStyle = g; petalPath(c, r, r * 0.64); c.fill();
        c.strokeStyle = 'rgba(190,60,100,.25)'; c.lineWidth = 1; c.stroke();
        c.restore();
      }
      c.fillStyle = '#B8355F'; c.beginPath(); c.arc(0, 0, r * 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#F7D774';
      for (var j = 0; j < 9; j++) {
        var a = j * Math.PI * 2 / 9;
        c.beginPath(); c.arc(Math.cos(a) * r * 0.31, Math.sin(a) * r * 0.31, r * 0.05, 0, Math.PI * 2); c.fill();
      }
    } else {
      var L = S * 0.84;
      c.translate(0, L / 2);
      var g2 = c.createLinearGradient(0, 0, 0, -L);
      g2.addColorStop(0, col[2]); g2.addColorStop(0.5, col[1]); g2.addColorStop(1, col[0]);
      c.fillStyle = g2; petalPath(c, L, L * 0.62); c.fill();
    }
    return s;
  }
  var SP = { flower: COLORS.map(function (c) { return sprite('flower', c); }) };   /* chỉ dùng bông hoa (cánh rời trông giống trái tim) */
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---- hoa rơi ---- */
  var fall = [];
  function faller(anywhere) {
    return {
      img: pick(SP.flower), fl: true,
      s: rnd(13, 28),
      x: rnd(0, W), y: anywhere ? rnd(-20, H) : rnd(-60, -20),
      vy: rnd(38, 82), wind: rnd(-6, 16),
      sway: rnd(14, 34), ph: rnd(0, 6.28), phs: rnd(0.5, 1.3),
      r: rnd(0, 6.28), vr: rnd(-1.4, 1.4), fp: rnd(0, 6.28), vf: rnd(1.2, 3),
      a: rnd(0.78, 1)
    };
  }
  function target() { return Math.round(Math.min(30, Math.max(14, W * H / 36000))); }
  if (MODE === 'roi') for (var n = target(); n > 0; n--) fall.push(faller(true));

  /* ---- hoa bung khi bấm ---- */
  var blooms = [], bits = [];
  function easeBack(t) { var k = 1.9; t = t - 1; return t * t * ((k + 1) * t + k) + 1; }
  function bung(x, y, big) {
    blooms.push({ x: x, y: y, t: 0, dur: big ? 0.9 : 0.7, s: big ? 78 : 46, img: pick(SP.flower), r0: rnd(0, 6.28) });
    var cnt = big ? 22 : 13;
    for (var i = 0; i < cnt; i++) {
      var ang = (i / cnt) * Math.PI * 2 + rnd(-0.25, 0.25), sp = big ? rnd(220, 460) : rnd(150, 320);
      bits.push({
        img: pick(SP.flower), x: x, y: y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (big ? 120 : 70),
        s: big ? rnd(12, 22) : rnd(10, 18), r: rnd(0, 6.28), vr: rnd(-7, 7),
        fp: rnd(0, 6.28), vf: rnd(4, 9), t: 0, life: rnd(0.9, 1.4)
      });
    }
    wake();
  }

  /* ---- vòng vẽ ---- */
  var last = 0, running = false;
  function draw(img, x, y, s, rot, sy, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, sy);
    ctx.drawImage(img, -s / 2, -s / 2, s, s);
    ctx.restore();
  }
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    ctx.clearRect(0, 0, W, H);
    var i, p;
    if (MODE === 'roi') {
      while (fall.length < target()) fall.push(faller(false));
      for (i = 0; i < fall.length; i++) {
        p = fall[i];
        p.y += p.vy * dt; p.ph += p.phs * dt; p.r += p.vr * dt; p.fp += p.vf * dt;
        var x = p.x + Math.sin(p.ph) * p.sway + p.wind * (p.y / 100);
        if (p.y > H + 40 || x < -60 || x > W + 60) { fall[i] = faller(false); continue; }
        draw(p.img, x, p.y, p.s, p.r, p.fl ? 0.75 + 0.25 * Math.abs(Math.cos(p.fp)) : Math.max(0.18, Math.abs(Math.cos(p.fp))), p.a);
      }
      if (fall.length > target()) fall.length = target();
    }
    for (i = bits.length - 1; i >= 0; i--) {
      p = bits[i];
      p.t += dt;
      if (p.t >= p.life) { bits.splice(i, 1); continue; }
      p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + 380 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.fp += p.vf * dt;
      var k = p.t / p.life;
      draw(p.img, p.x, p.y, p.s, p.r, 0.7 + 0.3 * Math.abs(Math.cos(p.fp)), 1 - k * k);
    }
    for (i = blooms.length - 1; i >= 0; i--) {
      p = blooms[i];
      p.t += dt;
      var q = p.t / p.dur;
      if (q >= 1) { blooms.splice(i, 1); continue; }
      var sc = q < 0.55 ? easeBack(q / 0.55) : 1 + (q - 0.55) * 0.5;
      var al = q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4;
      draw(p.img, p.x, p.y, p.s * Math.max(0.01, sc), p.r0 + q * 1.6, 1, Math.max(0, al));
    }
    if (MODE === 'roi' || bits.length || blooms.length) requestAnimationFrame(frame);
    else { running = false; last = 0; ctx.clearRect(0, 0, W, H); }
  }
  function wake() { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } }
  if (MODE === 'roi') wake();
  document.addEventListener('visibilitychange', function () { last = 0; });

  /* ---- bấm: hoa bung ra ngay chỗ bấm (bắt trước mọi xử lý khác) ---- */
  window.addEventListener('click', function (e) {
    var t = e.target, hot = t && t.closest ? t.closest('[data-hoa-bung]') : null;
    if (MODE === 'nut' && !hot) return;
    var x = e.clientX, y = e.clientY;
    if (e.detail === 0 || (!x && !y)) {           /* bấm bằng bàn phím: bung giữa nút */
      var el = hot || (t && t.closest ? t.closest('a, button') : null) || t;
      if (el && el.getBoundingClientRect) { var b = el.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; }
    }
    bung(x, y, !!hot);
  }, true);

  /* ---- link trong web: chờ hoa bung một chút rồi mới chuyển trang ---- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (MODE === 'nut' && !a.hasAttribute('data-hoa-bung')) return;
    var h = a.getAttribute('href') || '';
    if (h.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.origin !== location.origin) return;     /* Zalo, Google Maps, điện thoại… mở ngay */
    e.preventDefault();
    var go = a.href;
    setTimeout(function () { location.href = go; }, a.hasAttribute('data-hoa-bung') ? 650 : 450);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { blooms.length = 0; bits.length = 0; } });
})();
