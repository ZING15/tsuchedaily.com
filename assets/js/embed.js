/* 在首頁的 Case Study 跳窗裡開啟時：隱藏自己的頁首與「回到作品」，Esc 交給首頁關閉跳窗 */
if (window.self !== window.top) {
  document.documentElement.classList.add('embed');
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') window.parent.postMessage('cs-close', location.origin); });
}
