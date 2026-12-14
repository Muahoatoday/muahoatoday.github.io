/* Cuộn phim ảnh ở mục "Về chúng tôi":
   - Tự chạy chậm từ phải sang trái; vuốt / kéo để lướt nhanh, thả tay thì trôi theo đà rồi chạy tiếp.
   - Nhạc núi rừng tự bật khi cuộn phim hiện trên màn hình, tự nhỏ dần và tắt khi lướt qua.
     Trình duyệt chỉ cho phát tiếng sau khi khách đã chạm vào trang ít nhất một lần
     (bấm nút, chạm ảnh, vuốt cuộn phim...). Trước đó, nút "Bật nhạc núi rừng" mời khách bấm. */
(function () {
  var box = document.querySelector('.cy-phim');
  if (!box) return;
  var track = box.querySelector('.cy-phim-track');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var head = document.querySelector('.mh-head');
  var topCut = head ? Math.round(head.getBoundingClientRect().height) : 0;
  var ratio = 0;            // phần cuộn phim đang thấy trên màn hình (0..1)

  /* ================= CUỘN PHIM: tự chạy + vuốt ================= */
  box.classList.add('is-js');
  Array.prototype.forEach.call(box.querySelectorAll('img'), function (im) { im.draggable = false; });
  var T = parseFloat(box.style.getPropertyValue('--t')) || 120;   // giây cho hết một lượt ảnh
  var H = 0, pos = 0, speed = 0, cur = 0, vel = 0;
  var drag = null, hover = false, holdUntil = 0, raf = 0, last = 0;

  function measure() {
    var old = H;
    H = track.getBoundingClientRect().width / 2;
    if (old && H) pos = pos * H / old;
    speed = H / T;
    if (!cur && !reduce) cur = speed;
  }
  function render() {
    if (!H) return;
    var x = ((pos % H) + H) % H;
    track.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
  }
  function frame(ts) {
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts;
    if (!drag) {
      if (Math.abs(vel) > 8) { pos += vel * dt; vel *= Math.exp(-dt * 3); } else vel = 0;
      var want = (hover || reduce || vel || performance.now() < holdUntil) ? 0 : speed;
      cur += (want - cur) * Math.min(1, dt * 2);
      pos += cur * dt;
    }
    render();
    raf = requestAnimationFrame(frame);
  }
  function run(on) {
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  box.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, x0: e.clientX, p0: pos, lx: e.clientX, lt: e.timeStamp };
    vel = 0; cur = 0;
    box.classList.add('is-keo');
    try { box.setPointerCapture(e.pointerId); } catch (err) {}
  });
  box.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    pos = drag.p0 - (e.clientX - drag.x0);
    var dtm = (e.timeStamp - drag.lt) / 1000;
    if (dtm > 0) vel = 0.7 * (-(e.clientX - drag.lx) / dtm) + 0.3 * vel;
    drag.lx = e.clientX; drag.lt = e.timeStamp;
    render();
  });
  function endDrag(e, cancel) {
    if (!drag || e.pointerId !== drag.id) return;
    if (cancel || e.timeStamp - drag.lt > 90) vel = 0;
    vel = Math.max(-3500, Math.min(3500, vel));
    drag = null;
    holdUntil = performance.now() + 1400;
    box.classList.remove('is-keo');
  }
  box.addEventListener('pointerup', function (e) { endDrag(e, false); });
  box.addEventListener('pointercancel', function (e) { endDrag(e, true); });
  box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
  box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });
  box.addEventListener('wheel', function (e) {          // vuốt ngang bằng bàn di chuột
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    pos += e.deltaX; vel = 0; cur = 0;
    holdUntil = performance.now() + 1400;
    render();
  }, { passive: false });
  box.addEventListener('contextmenu', function (e) { if (drag) e.preventDefault(); });
  window.addEventListener('resize', function () { measure(); render(); });
  measure(); render();

  /* ================= NHẠC ================= */
  var btn = document.querySelector('.cy-nhac');
  var txt = btn && btn.querySelector('.cy-nhac-t');
  var SRC = btn && btn.getAttribute('data-src');
  var lp = ((btn && btn.getAttribute('data-loop')) || '1,73').split(',');
  var LA = parseFloat(lp[0]), LB = parseFloat(lp[1]);
  var VOL = 0.9;
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, gain = null, buf = null, loading = false, node = null;
  var t0 = 0, off0 = 0, savedPos = 0, stopTimer = 0, muted = false, el = null, touched = false;

  function sstep(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function mkCtx() {
    if (ctx || !AC) return;
    ctx = new AC();
    gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    if (ctx.addEventListener) ctx.addEventListener('statechange', update);
  }
  function load() {
    if (!SRC || loading || buf) return;
    loading = true;
    if (!AC) return;
    mkCtx();
    fetch(SRC).then(function (r) {
      if (!r.ok) throw new Error('tải nhạc lỗi');
      return r.arrayBuffer();
    }).then(function (ab) {
      return new Promise(function (ok, no) {
        var p = ctx.decodeAudioData(ab, ok, no);
        if (p && p.catch) p.catch(function () {});
      });
    }).then(function (b) { buf = b; update(); })
      .catch(function () { AC = null; ctx = null; update(); });   // dự phòng: thẻ <audio>
  }
  function running() { return ctx && ctx.state === 'running'; }
  function nowPos() {
    var p = off0 + (ctx.currentTime - t0);
    if (p >= LB) p = LA + ((p - LA) % (LB - LA));
    return p;
  }
  function startNode() {
    if (node || !buf) return;
    node = ctx.createBufferSource();
    node.buffer = buf; node.loop = true;
    node.loopStart = LA; node.loopEnd = Math.min(LB, buf.duration);
    node.connect(gain);
    off0 = savedPos; t0 = ctx.currentTime;
    node.start(0, savedPos);
    if (btn) btn.setAttribute('data-phat', '1');
  }
  function stopNode() {
    if (!node) return;
    savedPos = nowPos();
    try { node.stop(); } catch (e) {}
    node.disconnect(); node = null;
    if (btn) btn.setAttribute('data-phat', '0');
  }
  // chạm vào trang lần nào cũng thử "mở khoá" âm thanh (yêu cầu của Safari / Chrome)
  function unlock() {
    touched = true;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (AC) {
      mkCtx();
      if (ctx.state !== 'running') {
        var s = ctx.createBufferSource();
        s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
        var p = ctx.resume && ctx.resume();
        if (p && p.then) p.then(update, function () {});
      }
    }
    update();
  }
  // ghi lại nút đang hiện chữ gì lúc khách bấm (trước khi mở khoá làm đổi trạng thái)
  var pressState = null;
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (btn && btn.contains(e.target)) pressState = btn.getAttribute('data-s');
    }, { capture: true, passive: true });
  });
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { capture: true, passive: true });
  });

  function audible() { return !muted && ratio > 0 && !document.hidden; }
  function update() {
    var want = audible();
    if (!AC) {                                   // trình duyệt không có Web Audio
      if (el) { if (want && touched) { var p = el.play(); if (p && p.catch) p.catch(function () {}); } else el.pause(); }
      else if (want && touched && SRC) { el = new Audio(SRC); el.loop = true; update(); return; }
      ui(want && touched && el && !el.paused ? 'on' : (muted ? 'muted' : 'locked'));
      return;
    }
    var ok = running() && buf;
    if (want && ok) {
      clearTimeout(stopTimer); stopTimer = 0;
      startNode();
      gain.gain.setTargetAtTime(VOL * sstep(ratio / 0.5), ctx.currentTime, 0.25);
    } else if (node) {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      if (!stopTimer) stopTimer = setTimeout(function () { stopTimer = 0; if (!audible() || !running()) stopNode(); }, 1200);
    }
    ui(muted ? 'muted' : (!running() ? 'locked' : (!buf ? 'loading' : 'on')));
  }
  function ui(s) {
    if (!btn) return;
    btn.setAttribute('data-s', s);
    btn.classList.toggle('is-on', s === 'on');
    btn.classList.toggle('is-loading', s === 'loading');
    btn.setAttribute('aria-pressed', s === 'on' ? 'true' : 'false');
    txt.textContent = s === 'on' ? 'Tắt nhạc' : (s === 'loading' ? 'Đang tải nhạc…' : 'Bật nhạc núi rừng');
  }
  if (btn) btn.addEventListener('click', function () {
    var s = pressState || btn.getAttribute('data-s');
    pressState = null;
    muted = (s === 'on');
    if (muted) { try { sessionStorage.setItem('cy-khong-nhac', '1'); } catch (e) {} }
    if (!muted) { load(); unlock(); try { sessionStorage.removeItem('cy-khong-nhac'); } catch (e) {} }
    update();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (node) stopNode(); if (gain) gain.gain.value = 0; }
    else if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume();
    update();
  });

  /* ================= theo dõi vị trí cuộn phim trên màn hình ================= */
  if ('IntersectionObserver' in window) {
    var th = []; for (var i = 0; i <= 20; i++) th.push(i / 20);
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      ratio = e.isIntersecting ? e.intersectionRatio : 0;
      run(ratio > 0);
      update();
    }, { rootMargin: '-' + topCut + 'px 0px 0px 0px', threshold: th }).observe(box);
    new IntersectionObserver(function (es) {       // gần tới thì tải nhạc trước
      if (es[es.length - 1].isIntersecting) load();
    }, { rootMargin: '900px 0px 900px 0px' }).observe(box);
  } else {
    ratio = 1; run(true); load();
  }
  try { if (sessionStorage.getItem('cy-khong-nhac')) muted = true; } catch (e) {}
  ui(muted ? 'muted' : 'locked');

  /* ================= MÀN CHÀO: chạm để vào trang ================= */
  var cong = document.getElementById('cy-cong');
  var root = document.documentElement;
  if (cong && root.classList.contains('cy-cong-on')) {
    var nutVao = cong.querySelector('.cy-cong-vao');
    if (nutVao && nutVao.focus) { try { nutVao.focus({ preventScroll: true }); } catch (e) {} }
    var vao = function (coNhac) {
      if (cong.classList.contains('is-di')) return;
      if (coNhac) { muted = false; unlock(); load(); }
      else { muted = true; try { sessionStorage.setItem('cy-khong-nhac', '1'); } catch (e) {} }
      update();
      root.classList.remove('cy-khoa');
      cong.classList.add('is-di');
      setTimeout(function () { root.classList.remove('cy-cong-on'); }, 800);
    };
    cong.addEventListener('click', function (e) {
      vao(!(e.target.closest && e.target.closest('.cy-cong-tat')));
    });
    document.addEventListener('keydown', function (e) {
      if (root.classList.contains('cy-khoa') && (e.key === 'Escape')) vao(false);
    });
  }
})();
