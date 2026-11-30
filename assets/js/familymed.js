/* ===========================================================
   SLIDE PRESENTATION CONTROLLER
   方向鍵／空白鍵／PageUp/Down／滑鼠滾輪／觸控滑動換頁
   N：顯示講稿　F：全螢幕　E：編輯文字
   =========================================================== */
class SlidePresentation {
  constructor() {
    this.slides = [...document.querySelectorAll('.slide')];
    this.stage = document.getElementById('deckStage');
    this.progress = document.getElementById('progress');
    this.notesPanel = document.getElementById('notesPanel');
    this.current = 0;
    this.setupStageScale();
    this.setupKeyboardNav();
    this.setupWheelNav();
    this.setupTouchNav();
    const fromHash = parseInt(location.hash.slice(1), 10);
    this.show(Number.isFinite(fromHash) ? fromHash - 1 : 0);
  }

  /* 把 1920×1080 舞台等比縮放到視窗，置中留邊 */
  setupStageScale() {
    const scale = () => {
      const k = Math.min(innerWidth / 1920, innerHeight / 1080);
      this.stage.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px, ${(innerHeight - 1080 * k) / 2}px) scale(${k})`;
    };
    scale();
    addEventListener('resize', scale);
  }

  setupKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      if (e.target.isContentEditable) return;
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); this.show(this.current + 1); }
      if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); this.show(this.current - 1); }
      if (e.key === 'Home') this.show(0);
      if (e.key === 'End') this.show(this.slides.length - 1);
      if (e.key === 'n' || e.key === 'N') this.notesPanel.classList.toggle('show');
      if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    });
  }

  setupWheelNav() {
    let lock = false;
    addEventListener('wheel', (e) => {
      if (lock || Math.abs(e.deltaY) < 30) return;
      lock = true; this.show(this.current + (e.deltaY > 0 ? 1 : -1));
      setTimeout(() => (lock = false), 700);
    }, { passive: true });
  }

  setupTouchNav() {
    let x0 = null;
    addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) this.show(this.current + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  show(i) {
    this.current = Math.max(0, Math.min(i, this.slides.length - 1));
    this.slides.forEach((s, n) => {
      s.classList.toggle('active', n === this.current);
      s.classList.toggle('visible', n === this.current);
    });
    this.progress.style.width = `${((this.current + 1) / this.slides.length) * 100}%`;
    const note = this.slides[this.current].querySelector('.notes');
    this.notesPanel.innerHTML = `<b>${this.current + 1}／${this.slides.length}　${this.slides[this.current].dataset.title}</b>\n${note ? note.textContent.trim() : ''}`;
    history.replaceState(null, '', `#${this.current + 1}`);
  }
}

/* ===========================================================
   INLINE EDITING
   左上角懸停或按 E 進入編輯；Ctrl/⌘+S 下載修改後的 HTML
   =========================================================== */
class InlineEditor {
  constructor() {
    this.isActive = false;
    this.toggle = document.getElementById('editToggle');
    const hot = document.getElementById('editHotzone');
    let hide = null;
    const showBtn = () => { clearTimeout(hide); this.toggle.classList.add('show'); };
    const hideBtn = () => { hide = setTimeout(() => { if (!this.isActive) this.toggle.classList.remove('show'); }, 400); };
    hot.addEventListener('mouseenter', showBtn); hot.addEventListener('mouseleave', hideBtn);
    this.toggle.addEventListener('mouseenter', showBtn); this.toggle.addEventListener('mouseleave', hideBtn);
    hot.addEventListener('click', () => this.toggleEditMode());
    this.toggle.addEventListener('click', () => this.toggleEditMode());
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'e' || e.key === 'E') && !e.target.isContentEditable) this.toggleEditMode();
      if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); this.download(); }
    });
  }
  toggleEditMode() {
    this.isActive = !this.isActive;
    document.body.classList.toggle('editing', this.isActive);
    this.toggle.classList.toggle('active', this.isActive);
    this.toggle.textContent = this.isActive ? '完成編輯' : '編輯文字';
    document.querySelectorAll('[data-edit]').forEach((el) => (el.contentEditable = this.isActive));
  }
  download() {
    if (this.isActive) this.toggleEditMode();
    const html = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([html], { type: 'text/html' })), download: 'index.html' });
    a.click(); URL.revokeObjectURL(a.href);
  }
}

new SlidePresentation();
// 作品集版不開放編輯：new InlineEditor();

document.querySelectorAll('.pf-nav button').forEach(function (b) {
  b.addEventListener('click', function () { document.dispatchEvent(new KeyboardEvent('keydown', { key: b.dataset.k })); });
});
