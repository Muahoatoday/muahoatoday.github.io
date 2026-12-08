/* Mùa hoa tớ dày – đặt lịch chụp: mở ô đặt lịch, tính giá tạm và soạn tin nhắn gửi qua Zalo 0366 707 937.
   Đổi giá: sửa PKG và FLY bên dưới, và sửa cả bảng giá trong dat-lich-chup.html. */
(function () {
  var box = document.getElementById('mh-bk');
  var open = document.querySelector('[aria-controls="mh-bk"]');
  if (!box || !open) return;
  function isVi() { return true; }
  function T(vi) { return vi; }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '₫'; }

  var PKG = {
    g1: { vi: 'Gói 1', en: 'Package 1', price: 600000, dvi: 'chụp 1 tiếng, trả toàn bộ file ảnh gốc', den: '1-hour shoot, all original files' },
    g2: { vi: 'Gói 2', en: 'Package 2', price: 900000, dvi: 'chụp 1 tiếng, chỉnh sửa 5 ảnh đẹp nhất, trả toàn bộ file ảnh gốc', den: '1-hour shoot, 5 best photos edited, all original files' },
    g3: { vi: 'Gói 3 trọn gói', en: 'Package 3 all-inclusive', price: 1500000, dvi: 'trang điểm, chụp 1 tiếng, chỉnh sửa 15 ảnh đẹp nhất, trả toàn bộ file ảnh gốc', den: 'make-up, 1-hour shoot, 15 best photos edited, all original files' }
  };
  var FLY = 400000; /* quay flycam: mỗi điểm quay, tính trên 1 người */
  var SESSION = { sang: { vi: 'Buổi sáng', en: 'Morning' }, chieu: { vi: 'Buổi chiều', en: 'Afternoon' } };

  /* mở / thu ô đặt lịch */
  open.addEventListener('click', function () {
    var show = box.hasAttribute('hidden');
    if (show) box.removeAttribute('hidden'); else box.setAttribute('hidden', '');
    open.setAttribute('aria-expanded', show ? 'true' : 'false');
  });

  var f = { date: box.querySelector('[name=date]'), people: box.querySelector('[name=people]'), fly: box.querySelector('[name=fly]'), name: box.querySelector('[name=name]') };
  var session = '', pkg = '';
  var today = new Date(); today.setHours(0, 0, 0, 0);
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  f.date.min = iso(today);
  function fillFly() {
    var v = f.fly.value || '0';
    [].forEach.call(f.fly.options, function (o) {
      var n = +o.value;
      o.textContent = n ? (isVi() ? n + ' điểm quay' : T(n > 1 ? n + ' spots' : '1 spot', n > 1 ? n + ' spots' : '1 spot')) + ' (+' + money(FLY * n) + ')' : T('Không quay', 'No drone');
    });
    f.fly.value = v;
  }
  function dateText(d, vi) {
    var dd = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
    return vi ? ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][d.getDay()] + ', ' + dd
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + dd;
  }

  var msg = '', miss = [];
  function update() {
    fillFly();
    var vi = isVi(), d = f.date.value ? new Date(f.date.value + 'T00:00:00') : null;
    var n = +f.people.value || 0, nf = +f.fly.value || 0, pk = PKG[pkg];
    var calc = box.querySelector('.mh-calc'), sum = box.querySelector('.mh-sum');
    if (pk && n) {
      calc.textContent = T(pk.vi, pk.en) + ': ' + (nf ? '(' + money(pk.price) + ' + ' + money(FLY * nf) + ')' : money(pk.price)) + ' × ' + n + ' ' + T('người', n > 1 ? 'people' : 'person');
      sum.textContent = money((pk.price + FLY * nf) * n);
    } else {
      calc.textContent = T('Chọn gói và số người để xem giá', 'Choose a package and group size to see the price');
      sum.textContent = '';
    }
    var none = vi ? '(chưa chọn)' : '(not chosen)';
    var L = [];
    L.push(vi ? 'Chào anh/chị, mình muốn đặt lịch chụp ảnh hoa tớ dày (xem trên web Mùa hoa tớ dày):' : 'Hello, I would like to book a wild peach blossom photo shoot (from the Nana House website):');
    L.push((vi ? '- Ngày chụp: ' : '- Date: ') + (d ? dateText(d, vi) : none));
    L.push((vi ? '- Buổi: ' : '- Time of day: ') + (session ? (vi ? SESSION[session].vi : SESSION[session].en) : none));
    L.push((vi ? '- Gói: ' : '- Package: ') + (pk ? (vi ? pk.vi : pk.en) + ' – ' + money(pk.price) + (vi ? '/người (' + pk.dvi + ')' : '/person (' + pk.den + ')') : none));
    L.push((vi ? '- Số người: ' : '- People: ') + (n || none));
    L.push((vi ? '- Quay flycam: ' : '- Drone video: ') + (nf ? nf + (vi ? ' điểm quay (+' : (nf > 1 ? ' spots (+' : ' spot (+')) + money(FLY * nf) + (vi ? '/người)' : '/person)') : (vi ? 'Không' : 'No')));
    if (pk && n) L.push((vi ? '- Tạm tính: ' : '- Estimated total: ') + money((pk.price + FLY * nf) * n));
    L.push((vi ? '- Tên: ' : '- Name: ') + (f.name.value.trim() || (vi ? '(chưa điền)' : '(not filled in)')));
    L.push(vi ? 'Anh/chị xác nhận lịch giúp mình nhé. Cảm ơn!' : 'Please confirm my booking. Thank you!');
    msg = L.join('\n');
    box.querySelector('.mh-msg').textContent = msg;
    box.querySelector('.mh-done').hidden = true;
    miss = [];
    if (!d) miss.push(T('ngày chụp', 'shoot date'));
    if (!session) miss.push(T('buổi chụp', 'time of day'));
    if (!pk) miss.push(T('gói chụp', 'package'));
    if (!n) miss.push(T('số người', 'number of people'));
    if (!f.name.value.trim()) miss.push(T('tên của bạn', 'your name'));
    var warn = box.querySelector('.mh-warn');
    if (!warn.hidden) {
      if (miss.length) warn.textContent = T('Bạn chọn giúp mình: ', 'Please fill in: ') + miss.join(', ') + '.';
      else warn.hidden = true;
    }
  }
  function pickGroup(attr, set) {
    var btns = box.querySelectorAll('[' + attr + ']');
    [].forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        set(b.getAttribute(attr));
        [].forEach.call(btns, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        update();
      });
    });
  }
  pickGroup('data-session', function (v) { session = v; });
  pickGroup('data-pkg', function (v) { pkg = v; });
  ['date', 'people', 'fly'].forEach(function (k) { f[k].addEventListener('change', update); });
  f.name.addEventListener('input', update);

  function copy(s) {
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(s).catch(fallback); } else fallback();
    function fallback() {
      var t = document.createElement('textarea'); t.value = s; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(t);
    }
  }
  box.querySelector('.mh-go').addEventListener('click', function (e) {
    update();
    var warn = box.querySelector('.mh-warn');
    if (miss.length) {
      e.preventDefault();
      warn.textContent = T('Bạn chọn giúp mình: ', 'Please fill in: ') + miss.join(', ') + '.';
      warn.hidden = false;
      return;
    }
    warn.hidden = true;
    copy(msg);
    box.querySelector('.mh-done').hidden = false;
  });
  document.addEventListener('nh-lang', update);
  update();
})();
