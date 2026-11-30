/* 自訂游標：箭頭會轉向滑鼠移動的方向（參考 Curzr 的 Arrow Pointer，https://codepen.io/fuzionix/pen/PoRWVRg） */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var el = document.createElement('div');
  el.className = 'cz-arrow';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M25,30a5.82,5.82,0,0,1-1.09-.17l-.2-.07-7.36-3.48a.72.72,0,0,0-.35-.08.78.78,0,0,0-.33.07L8.24,29.54a.66.66,0,0,1-.2.06,5.17,5.17,0,0,1-1,.15,3.6,3.6,0,0,1-3.29-5L12.68,4.2a3.59,3.59,0,0,1,6.58,0l9,20.74A3.6,3.6,0,0,1,25,30Z" fill="#F2F5F8"/><path d="M16,3A2.59,2.59,0,0,1,18.34,4.6l9,20.74A2.59,2.59,0,0,1,25,29a5.42,5.42,0,0,1-.86-.15l-7.37-3.48a1.84,1.84,0,0,0-.77-.17,1.69,1.69,0,0,0-.73.16l-7.4,3.31a5.89,5.89,0,0,1-.79.12,2.59,2.59,0,0,1-2.37-3.62L13.6,4.6A2.58,2.58,0,0,1,16,3m0-2h0A4.58,4.58,0,0,0,11.76,3.8L2.84,24.33A4.58,4.58,0,0,0,7,30.75a6.08,6.08,0,0,0,1.21-.17,1.87,1.87,0,0,0,.4-.13L16,27.18l7.29,3.44a1.64,1.64,0,0,0,.39.14A6.37,6.37,0,0,0,25,31a4.59,4.59,0,0,0,4.21-6.41l-9-20.75A4.62,4.62,0,0,0,16,1Z" fill="#111920"/></svg>';
  document.body.appendChild(el);
  // 彈窗（<dialog>）開啟時會進入瀏覽器的最上層（top layer），蓋過任何 z-index；
  // 所以把游標也做成 popover 放進最上層，並在每次彈窗開關後重新放到最上面
  var top = typeof el.showPopover === 'function';
  if (top) {
    el.setAttribute('popover', 'manual');
    el.showPopover();
    new MutationObserver(function () { el.hidePopover(); el.showPopover(); })
      .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  }
  document.documentElement.classList.add('has-cz');

  var x = 0, y = 0, angle = 0, shown = false;
  function place() { el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + angle + 'deg)'; }
  function hide() { shown = false; el.classList.remove('on'); }

  document.addEventListener('mousemove', function (e) {
    var dx = e.clientX - x, dy = e.clientY - y;
    x = e.clientX; y = e.clientY;
    if (shown && dx * dx + dy * dy > 1) {
      // 箭頭預設朝上；轉向移動方向，並取最短的旋轉角度避免繞一整圈
      var target = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      angle += ((target - angle) % 360 + 540) % 360 - 180;
    }
    place();
    if (!shown) { shown = true; el.classList.add('on'); }
  }, { passive: true });

  // 滑出視窗或移進 Case Study 跳窗的 iframe（裡面有自己的游標）時先藏起來
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) hide(); });
  document.addEventListener('mouseover', function (e) { if (e.target.tagName === 'IFRAME') hide(); });
  document.addEventListener('mousedown', function () { el.classList.add('press'); });
  document.addEventListener('mouseup', function () { el.classList.remove('press'); });
})();
