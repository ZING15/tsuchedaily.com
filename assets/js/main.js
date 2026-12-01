/* 首頁互動：分頁、前後對照、Banner 跳窗、Case Study 跳窗、YouTube 數據、合作品牌輪播 */
var L = document.documentElement.lang === 'en' ? { pause: 'Pause', play: 'Autoplay' } : { pause: '暫停輪播', play: '自動輪播' };

(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var keys = { project: 0, web: 1, visual: 2, video: 3 };
  function show(i, focus) {
    tabs.forEach(function (t, j) {
      var on = i === j;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('active', on);
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') show((i - 1 + tabs.length) % tabs.length, true);
    });
  });
  var h = location.hash.replace('#', '');
  show(h in keys ? keys[h] : 0);
})();

document.querySelectorAll('.thumb.ba').forEach(function (box) {
  var r = box.querySelector('.ba-range');
  function set() { box.style.setProperty('--pos', r.value + '%'); }
  r.addEventListener('input', set); set();
});

(function () {
  var dlg = document.getElementById('banner-demo');
  if (!dlg) return;
  var track = dlg.querySelector('.bd-track'), slides = dlg.querySelectorAll('.bd-slide');
  var thumbs = dlg.querySelectorAll('.bd-thumb'), pager = dlg.querySelector('.bd-pager');
  var caption = dlg.querySelector('.bd-caption'), play = dlg.querySelector('.bd-play');
  var n = slides.length, cur = 0, timer = null, playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (var k = 0; k < n; k++) pager.appendChild(document.createElement('i'));
  var dots = pager.querySelectorAll('i');
  function load(i) { var img = slides[i].querySelector('img'); if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } }
  function go(i) {
    cur = (i + n) % n;
    load(cur); load((cur + 1) % n);
    track.style.transform = 'translateX(' + (-cur * 100) + '%)';
    slides.forEach(function (s, j) { s.setAttribute('aria-hidden', j === cur ? 'false' : 'true'); });
    thumbs.forEach(function (t, j) { t.setAttribute('aria-current', j === cur ? 'true' : 'false'); });
    dots.forEach(function (d, j) { d.classList.toggle('on', j === cur); });
    caption.textContent = (cur + 1) + ' / ' + n + '　' + slides[cur].querySelector('img').alt;
    var t = thumbs[cur]; t.parentNode.scrollTo({ left: t.offsetLeft - t.parentNode.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' });
  }
  function stop() { clearInterval(timer); timer = null; }
  function start() { stop(); if (playing && dlg.open) timer = setInterval(function () { go(cur + 1); }, 4000); }
  function setPlaying(on) { playing = on; play.setAttribute('aria-pressed', on ? 'true' : 'false'); play.textContent = on ? L.pause : L.play; start(); }
  function user(i) { go(i); start(); }
  dlg.querySelector('.prev').addEventListener('click', function () { user(cur - 1); });
  dlg.querySelector('.next').addEventListener('click', function () { user(cur + 1); });
  thumbs.forEach(function (t) { t.addEventListener('click', function () { user(+t.dataset.i); }); });
  play.addEventListener('click', function () { setPlaying(!playing); });
  dlg.querySelector('.bd-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', stop);
  dlg.addEventListener('keydown', function (e) {
    if (e.target.closest('.bd-thumbs') || e.target === dlg || e.target.closest('.bd-hero')) {
      if (e.key === 'ArrowRight') { e.preventDefault(); user(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); user(cur - 1); }
    }
  });
  var hero = dlg.querySelector('.bd-hero'), x0 = null;
  hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', start);
  hero.addEventListener('pointerdown', function (e) { if (!e.target.closest('.bd-arrow')) x0 = e.clientX; });
  hero.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) user(cur + (dx < 0 ? 1 : -1)); });
  document.querySelectorAll('[data-open-bd]').forEach(function (b) {
    b.addEventListener('click', function () { dlg.showModal(); go(cur); setPlaying(playing); });
  });
  play.setAttribute('aria-pressed', playing ? 'true' : 'false'); play.textContent = playing ? L.pause : L.play;
})();

(function () {
  var dlg = document.getElementById('cs-modal');
  if (!dlg || !dlg.showModal) return;
  var frame = dlg.querySelector('iframe'), title = dlg.querySelector('#cs-title'), opener = null;
  function close() { if (dlg.open) dlg.close(); }
  document.querySelectorAll('a[data-cs]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // 保留在新分頁開啟的習慣
      e.preventDefault();
      opener = a;
      var h3 = a.closest('.case') && a.closest('.case').querySelector('h3');
      title.textContent = a.dataset.title || (h3 ? h3.textContent : 'Case Study');
      dlg.classList.remove('loaded');
      frame.src = a.getAttribute('href');
      document.documentElement.classList.add('cs-open');
      dlg.showModal();
    });
  });
  frame.addEventListener('load', function () {
    if (frame.src === 'about:blank') return;
    dlg.classList.add('loaded');
    try { frame.contentWindow.focus(); } catch (e) {}
  });
  dlg.querySelector('.cs-close').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('cs-open');
    frame.src = 'about:blank';
    if (opener) opener.focus();
  });
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data === 'cs-close') close(); });
})();

/* YouTube 頻道數據：讀取每日由 GitHub Actions 更新的 assets/yt-stats.json */
fetch('assets/yt-stats.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
  if (!d) return;
  document.querySelectorAll('[data-yt]').forEach(function (el) {
    var v = d[el.getAttribute('data-yt')];
    if (v == null) return;
    el.textContent = typeof v === 'number' ? v.toLocaleString('en-US') : v;
  });
}).catch(function () {});

/* 合作品牌輪播：左右箭頭一次捲動一個畫面寬 */
(function () {
  var track = document.querySelector('.bc-track');
  if (!track) return;
  var btns = document.querySelectorAll('.bc-arrow');
  function sync() {
    var max = track.scrollWidth - track.clientWidth - 2;
    btns[0].disabled = track.scrollLeft <= 2;
    btns[1].disabled = track.scrollLeft >= max;
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () { track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.9 }); });
  });
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync); sync();
})();

/* 推薦評價輪播：無限循環，每 5 秒往下一則；滑鼠移上去、鍵盤聚焦或不在畫面內時暫停 */
(function () {
  var box = document.querySelector('.rv');
  if (!box || box.closest('[hidden]')) return;   // 區塊隱藏中（推薦內容待補）就不啟動
  var track = box.querySelector('.rv-track'), real = Array.prototype.slice.call(track.children), n = real.length;
  var dots = box.querySelector('.rv-dots'), en = document.documentElement.lang === 'en';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = false, visible = false, settle = null;
  if (!n) return;
  // 前後各複製一組卡片（不給輔助科技讀取），捲到複製組時再無縫跳回真正那一組
  function clones() { var f = document.createDocumentFragment(); real.forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.inert = true; f.appendChild(k); }); return f; }
  if (n > 1) { track.insertBefore(clones(), track.firstChild); track.appendChild(clones()); }
  var all = track.children;
  function step() { return all.length > 1 ? all[1].offsetLeft - all[0].offsetLeft : 1; }
  function pos() { return Math.round(track.scrollLeft / step()); }             // 目前在第幾張（含複製）
  function jump(i) { track.style.scrollBehavior = 'auto'; track.scrollLeft = i * step(); track.style.scrollBehavior = ''; }
  function go(i) { track.scrollTo({ left: i * step() }); }
  function next(d) { recenter(); go(pos() + d); }   // 先確定在真正那一組，再往前或往後一則
  function recenter() { if (n < 2) return; var i = pos(); if (i < n) jump(i + n); else if (i >= 2 * n) jump(i - n); sync(); }
  function sync() { var cur = ((pos() % n) + n) % n; Array.prototype.forEach.call(dots.children, function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); }); }
  for (var i = 0; i < n; i++) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', (en ? 'Go to testimonial ' : '前往第 ') + (i + 1) + (en ? '' : ' 則'));
    b.addEventListener('click', function (k) { return function () { go((n > 1 ? n : 0) + k); }; }(i));
    dots.appendChild(b);
  }
  box.querySelectorAll('.rv-arrow').forEach(function (b) { b.addEventListener('click', function () { next(+b.dataset.dir); }); });
  // 捲動停下來後才跳回真正那一組；支援 scrollend 的瀏覽器用它，其他用延遲判斷
  if ('onscrollend' in window) { track.addEventListener('scroll', sync, { passive: true }); track.addEventListener('scrollend', recenter); }
  else track.addEventListener('scroll', function () { sync(); clearTimeout(settle); settle = setTimeout(recenter, 150); }, { passive: true });
  box.addEventListener('mouseenter', function () { paused = true; });
  box.addEventListener('mouseleave', function () { paused = false; });
  box.addEventListener('focusin', function () { paused = true; });
  box.addEventListener('focusout', function () { paused = false; });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: .4 }).observe(box);
  addEventListener('resize', function () { jump(n > 1 ? n + (((pos() % n) + n) % n) : 0); });
  jump(n > 1 ? n : 0); sync();
  if (!reduce && n > 1) setInterval(function () { if (!paused && visible) next(1); }, 5000);
})();
