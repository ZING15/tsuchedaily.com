document.querySelectorAll('.lang-toggle').forEach(function (a) {
  a.addEventListener('click', function () {
    try { localStorage.setItem('lang', a.dataset.lang); } catch (e) {}
    a.href = a.getAttribute('href').split('#')[0].split('?')[0] + (a.dataset.lang === 'zh' ? '?lang=zh' : '') + location.hash;
  });
});
