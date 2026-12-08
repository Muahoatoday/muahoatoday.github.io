/* Mùa hoa tớ dày – ảnh đầu trang chuyển dần, chữ hiện từng chữ cái, hiện dần khi cuộn, xem ảnh lớn */
(function () {
  'use strict';
  var root = document.documentElement;

  /* Ảnh đầu trang: đổi ảnh nhẹ nhàng mỗi 6 giây */
  var slides = document.querySelectorAll('.mh-slide');
  if (slides.length) {
    var k = 0;
    slides[0].classList.add('is-on');
    if (slides.length > 1) setInterval(function () {
      slides[k].classList.remove('is-on');
      k = (k + 1) % slides.length;
      slides[k].classList.add('is-on');
    }, 6000);
  }

  /* Chữ hiện dần từng chữ cái */
  [].forEach.call(document.querySelectorAll('[data-chu]'), function (el) {
    var text = (el.textContent || '').normalize ? el.textContent.normalize('NFC') : el.textContent;
    el.setAttribute('aria-label', text.trim());
    el.textContent = '';
    var i = 0;
    text.trim().split(/\s+/).forEach(function (word, wi) {
      if (wi) el.appendChild(document.createTextNode(' '));
      var w = document.createElement('span');          /* giữ cả chữ trên một dòng */
      w.className = 'mh-w';
      w.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(function (ch) {
        var s = document.createElement('span');
        s.textContent = ch;
        s.style.setProperty('--i', i++);
        w.appendChild(s);
      });
      el.appendChild(w);
    });
    el.classList.add('mh-chu');
  });

  /* Hiện dần từ dưới lên khi cuộn tới; nút có ảnh: nền trắng rồi ảnh hiện dần */
  var items = document.querySelectorAll('.rv, .mh-pbtn');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.transitionDelay = (Math.min(n, 5) * 0.12) + 's';
        n++;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    [].forEach.call(items, function (el) { io.observe(el); });
  } else {
    [].forEach.call(items, function (el) { el.classList.add('is-in'); });
  }

  /* Xem ảnh lớn */
  var gal = document.querySelectorAll('.mh-gal button');
  if (gal.length) {
    var lb, img, cur = 0;
    function show(i) {
      cur = (i + gal.length) % gal.length;
      var src = gal[cur].querySelector('img');
      img.src = src.getAttribute('src');
      img.alt = src.getAttribute('alt') || '';
    }
    function close() {
      lb.classList.remove('is-on');
      setTimeout(function () { lb.hidden = true; }, 350);
      document.removeEventListener('keydown', key);
      if (gal[cur]) gal[cur].focus();
    }
    function key(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(cur + 1);
      else if (e.key === 'ArrowLeft') show(cur - 1);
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
    [].forEach.call(gal, function (b, i) {
      b.addEventListener('click', function () {
        if (!lb) build();
        show(i);
        lb.hidden = false;
        requestAnimationFrame(function () { lb.classList.add('is-on'); });
        document.addEventListener('keydown', key);
        lb.querySelector('.mh-lb-x').focus();
      });
    });
  }
})();
