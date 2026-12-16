/* Bảng giá chụp ảnh: chọn gói trên bảng giá, thẻ chọn mùa ảnh mẫu, xem ảnh lớn trong từng mùa */
(function () {
  'use strict';
  var box = document.getElementById('mh-bk');
  var open = document.querySelector('[aria-controls="mh-bk"]');
  function moO() { if (box && open && box.hasAttribute('hidden')) open.click(); }

  /* ---- bấm gói trên bảng giá: đánh dấu gói, chọn sẵn trong ô đặt lịch ---- */
  var goi = [].slice.call(document.querySelectorAll('.bg-goi[data-chon]'));
  var cta = document.querySelector('.bg-nut--dam');
  var ctaT = cta && cta.querySelector('.bg-nut-dat');
  var TEN = { g1: 'Gói 1', g2: 'Gói 2', g3: 'Gói 3' };
  function danhDau(code) {
    goi.forEach(function (g) { g.setAttribute('aria-pressed', g.getAttribute('data-chon') === code ? 'true' : 'false'); });
    if (ctaT) ctaT.textContent = code ? 'Đặt lịch chụp · ' + TEN[code] : 'Đặt lịch chụp';
  }
  var dangDongBo = false;
  goi.forEach(function (g) {
    g.addEventListener('click', function () {
      var code = g.getAttribute('data-chon');
      danhDau(code);
      var p = box && box.querySelector('[data-pkg="' + code + '"]');
      if (p) { dangDongBo = true; p.click(); dangDongBo = false; }
      if (cta) { cta.classList.remove('bg-nhip'); void cta.offsetWidth; cta.classList.add('bg-nhip'); }
    });
  });
  /* chọn gói ngay trong ô đặt lịch thì bảng giá cũng đổi theo */
  if (box) [].forEach.call(box.querySelectorAll('[data-pkg]'), function (b) {
    b.addEventListener('click', function () { if (!dangDongBo) danhDau(b.getAttribute('data-pkg')); });
  });
  /* nút "Đặt lịch chụp": mở luôn ô đặt lịch, gói vừa chọn nháy nhẹ */
  [].forEach.call(document.querySelectorAll('a[href="#dat-lich"]'), function (a) {
    a.addEventListener('click', function () {
      moO();
      var on = box && box.querySelector('[data-pkg][aria-pressed="true"]');
      if (on) setTimeout(function () { on.classList.remove('bg-nhay'); void on.offsetWidth; on.classList.add('bg-nhay'); }, 650);
    });
  });

  /* ---- thẻ chọn mùa ---- */
  var tabs = [].slice.call(document.querySelectorAll('.bg-tabs [role="tab"]'));
  function chon(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      var p = document.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { chon(t); });
    t.addEventListener('keydown', function (e) {
      var j = -1;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      if (j >= 0) { e.preventDefault(); chon(tabs[j], true); }
    });
  });

  /* ---- xem ảnh lớn: chỉ lướt trong mùa đang xem ---- */
  var lb, img, list = [], cur = 0, from = null;
  function show(i) {
    cur = (i + list.length) % list.length;
    var s = list[cur].querySelector('img');
    img.src = s.getAttribute('src');
    img.alt = s.getAttribute('alt') || '';
  }
  function key(e) {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'ArrowLeft') show(cur - 1);
  }
  function close() {
    lb.classList.remove('is-on');
    setTimeout(function () { lb.hidden = true; }, 350);
    document.removeEventListener('keydown', key);
    if (from) from.focus();
  }
  function build() {
    lb = document.createElement('div');
    lb.className = 'mh-lb'; lb.hidden = true;
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Xem ảnh');
    lb.innerHTML = '<img alt=""><button type="button" class="mh-lb-x" aria-label="Đóng">×</button>' +
      '<button type="button" class="mh-lb-p" aria-label="Ảnh trước">‹</button><button type="button" class="mh-lb-n" aria-label="Ảnh sau">›</button>';
    document.body.appendChild(lb);
    img = lb.querySelector('img');
    lb.querySelector('.mh-lb-x').addEventListener('click', close);
    lb.querySelector('.mh-lb-p').addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
    lb.querySelector('.mh-lb-n').addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    });
  }
  [].forEach.call(document.querySelectorAll('.bg-gal'), function (g) {
    var btns = [].slice.call(g.querySelectorAll('button'));
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (!lb) build();
        list = btns; from = b; show(i);
        lb.hidden = false;
        requestAnimationFrame(function () { lb.classList.add('is-on'); });
        document.addEventListener('keydown', key);
        lb.querySelector('.mh-lb-x').focus();
      });
    });
  });

  /* ---- hiện dần các mục khi cuộn tới (nút ảnh trong ô đặt lịch) ---- */
  [].forEach.call(document.querySelectorAll('.rv, .mh-pbtn'), function (el) { el.classList.add('is-in'); });
})();
