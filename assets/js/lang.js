/* 中英切換：記住語言偏好，並在切換後的頁面以打字機效果打出畫面上的文字 */
document.querySelectorAll('.lang-toggle').forEach(function (a) {
  a.addEventListener('click', function () {
    try { localStorage.setItem('lang', a.dataset.lang); sessionStorage.setItem('tw', '1'); } catch (e) {}
    a.href = a.getAttribute('href').split('#')[0].split('?')[0] + (a.dataset.lang === 'zh' ? '?lang=zh' : '') + location.hash;
  });
});

(function () {
  var root = document.documentElement;
  var flag = false;
  try { flag = sessionStorage.getItem('tw') === '1'; sessionStorage.removeItem('tw'); } catch (e) {}
  function done() { root.classList.remove('tw-pending'); }
  if (!flag || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }

  // 有錨點時先跳到該區塊，才知道哪些文字在畫面內
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) { root.style.scrollBehavior = 'auto'; target.scrollIntoView(); root.style.scrollBehavior = ''; }
  }

  // 只打畫面內看得到的文字；畫面外的維持原樣
  var vh = window.innerHeight, nodes = [];
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      var p = n.parentElement;
      if (!p || p.closest('script, style, svg, dialog, .cz-arrow, [aria-hidden="true"]')) return NodeFilter.FILTER_REJECT;
      var r = document.createRange(); r.selectNodeContents(n);
      var rect = r.getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > vh) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  while (walker.nextNode()) nodes.push(walker.currentNode);

  // 每個字包成透明的 span，依序顯示，版面不會跳動
  var units = nodes.map(function (n, i) {
    var frag = document.createDocumentFragment(), wrap = document.createElement('span'), chars = [];
    wrap.className = 'tw';
    Array.from(n.nodeValue).forEach(function (ch) {
      var s = document.createElement('span'); s.className = 'tw-c'; s.textContent = ch; wrap.appendChild(s); chars.push(s);
    });
    frag.appendChild(wrap); n.parentNode.replaceChild(frag, n);
    return { text: n, wrap: wrap, chars: chars, delay: Math.min(i * 35, 600), step: Math.max(8, Math.min(28, 700 / chars.length)) };
  });
  done();

  var start = performance.now(), left = units.length;
  function tick(now) {
    var t = now - start;
    units.forEach(function (u) {
      if (u.finished) return;
      var count = Math.max(0, Math.floor((t - u.delay) / u.step));
      for (var k = u.shown || 0; k < Math.min(count, u.chars.length); k++) u.chars[k].classList.add('on');
      if (u.cur) u.cur.classList.remove('cur');
      u.shown = Math.min(count, u.chars.length);
      if (u.shown > 0 && u.shown < u.chars.length) { u.cur = u.chars[u.shown - 1]; u.cur.classList.add('cur'); }
      if (u.shown >= u.chars.length) {
        u.finished = true; left--;
        if (u.wrap.parentNode) u.wrap.parentNode.replaceChild(u.text, u.wrap); // 打完換回原本的文字
      }
    });
    if (left > 0) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
