(() => {
  try {
    if (window.__mlcMobileResponsiveInitialized) return;
    window.__mlcMobileResponsiveInitialized = true;

    const BASE_WIDTH = 1366;
    const BASE_HEIGHT = 768;

    let isApplyingScale = false;
    let scaleDebounceTimer = null;
    let lastScaleKey = '';

    window.mlcGetRect = function (el) {
      if (!el) return null;
      if (!document.body || !document.body.classList.contains('is-mobile-view')) {
        return el.getBoundingClientRect();
      }
      let left = 0;
      let top = 0;
      let cur = el;
      let guard = 0;
      while (cur && cur !== document.body && cur !== document.documentElement && guard < 40) {
        left += cur.offsetLeft || 0;
        top += cur.offsetTop || 0;
        cur = cur.offsetParent;
        guard += 1;
      }
      const width = el.offsetWidth || el.clientWidth || 0;
      const height = el.offsetHeight || el.clientHeight || 0;
      return { left, top, right: left + width, bottom: top + height, width, height };
    };

    const style = document.createElement('style');
    style.id = 'mlc-mobile-responsive-style';
    style.textContent = `
      /* Toàn bộ CSS mobile cách ly hoàn toàn dưới body.is-mobile-view / html.mlc-scaled-view */
      html.mlc-scaled-view {
        width: 100vw !important;
        height: 100dvh !important;
        padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left) !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        background: #FDF8F0 !important;
        touch-action: manipulation !important;
        overscroll-behavior: none !important;
      }
      body.is-mobile-view.mlc-scaled-body {
        overflow: hidden !important;
        margin: 0 !important;
        padding: 0 !important;
        box-sizing: border-box !important;
        touch-action: manipulation !important;
        will-change: transform;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
      }
      body.is-mobile-view,
      body.is-mobile-view button,
      body.is-mobile-view canvas {
        -webkit-tap-highlight-color: transparent !important;
        -webkit-user-select: none !important;
        user-select: none !important;
        touch-action: manipulation !important;
      }
      body.is-mobile-view *,
      body.is-mobile-view .dock-pill-bar,
      body.is-mobile-view .modal-backdrop,
      body.is-mobile-view #cat-hud {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      body.is-mobile-view #xmas-snow-canvas {
        display: none !important;
      }

      /* Giữ thanh chuyển phòng & nút mũi tên < / > luôn bấm được trên mobile */
      body.is-mobile-view #top-bar,
      body.is-mobile-view #room-switcher-nav,
      body.is-mobile-view .room-tab-btn {
        z-index: 950 !important;
        pointer-events: auto !important;
      }
      body.is-mobile-view .room-arrow-btn,
      body.is-mobile-view #btn-room-prev,
      body.is-mobile-view #btn-room-next {
        min-width: 42px !important;
        min-height: 42px !important;
        width: 42px !important;
        height: 42px !important;
        font-size: 20px !important;
        font-weight: 900 !important;
        z-index: 960 !important;
        pointer-events: auto !important;
        background: rgba(255, 255, 255, 0.96) !important;
        border: 2px solid #F472B6 !important;
        color: #9D174D !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2) !important;
      }

      /* Thanh hành động đáy đủ chiều cao & nhận click trên mobile */
      body.is-mobile-view #bottom-dock {
        overflow: visible !important;
      }
      body.is-mobile-view .action-btn {
        min-height: 62px !important;
        pointer-events: auto !important;
        overflow: visible !important;
      }

      /* Khay Cho ăn trên mobile: tự xuống dòng gọn để thấy ngay Đùi gà, đồng thời cho cuộn mượt */
      body.is-mobile-view #mlc-feed-tray {
        width: 92% !important;
        max-width: 720px !important;
        z-index: 100060 !important;
        pointer-events: auto !important;
      }
      body.is-mobile-view .mlc-feed-list {
        display: flex !important;
        flex-wrap: wrap !important;
        justify-content: center !important;
        overflow-x: auto !important;
        overflow-y: auto !important;
        max-height: 220px !important;
        -webkit-overflow-scrolling: touch !important;
        touch-action: pan-x pan-y !important;
        gap: 8px !important;
      }
      body.is-mobile-view .mlc-feed-card {
        pointer-events: auto !important;
      }

      /* Modal Khu Vui Chơi & popup trên mobile */
      body.is-mobile-view .modal-backdrop,
      body.is-mobile-view #hub-modal,
      body.is-mobile-view #mlc-cat-cafe-modal {
        position: fixed !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        z-index: 100050 !important;
      }
      body.is-mobile-view .modal-box,
      body.is-mobile-view .mlc-cafe-shell {
        width: 92% !important;
        max-width: 960px !important;
        max-height: 92% !important;
      }
      body.is-mobile-view .modal-close-btn,
      body.is-mobile-view #mlc-cafe-back-btn {
        z-index: 100090 !important;
        pointer-events: auto !important;
      }

      body.mlc-overlay-open #mlc-painting-btn,
      body.mlc-overlay-open #mlc-tv-btn,
      body.mlc-overlay-open #mlc-tv-hotspot,
      body.mlc-overlay-open #mlc-living-sofa,
      body.mlc-overlay-open #mlc-quang-spot,
      body.mlc-overlay-open #mlc-catbook-btn,
      body.mlc-overlay-open #mlc-bath-foam,
      body.mlc-overlay-open #mlc-shower-stream,
      body.mlc-overlay-open #mlc-bedroom-darkness,
      body.mlc-overlay-open #mlc-lamp-glow,
      body.mlc-overlay-open #mlc-lamp-hotspot,
      body.mlc-overlay-open #mlc-lamp-btn,
      body.mlc-overlay-open #mlc-bedroom-clock,
      body.mlc-overlay-open #mlc-xmas-gift-box {
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
    `;
    document.head.appendChild(style);

    function applyDesktopScale() {
      if (isApplyingScale) return;
      isApplyingScale = true;
      try {
        // 1. Cách ly tuyệt đối PC
        if (window.innerWidth >= 1024 && window.innerHeight >= 600) {
          if (lastScaleKey !== 'pc') {
            lastScaleKey = 'pc';
            document.documentElement.classList.remove('mlc-scaled-view');
            document.body.classList.remove('mlc-scaled-body', 'is-mobile-view');
            const bStyle = document.body.style;
            bStyle.setProperty('position', 'static');
            bStyle.removeProperty('top');
            bStyle.removeProperty('left');
            bStyle.removeProperty('width');
            bStyle.removeProperty('height');
            bStyle.setProperty('transform', 'none');
            bStyle.removeProperty('transform-origin');
            window.__mlcUiScale = 1;
            window.__mlcRotated = false;
          }
          return;
        }

        const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
        const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const isPortraitPhone = vw < vh && vw < 768;
        const scale = isPortraitPhone
          ? Math.min(vh / BASE_WIDTH, vw / BASE_HEIGHT) * 0.96
          : Math.min(vw / BASE_WIDTH, vh / BASE_HEIGHT) * 0.96;

        const mode = isPortraitPhone ? 'portrait' : 'landscape';
        const key = `${mode}|${scale.toFixed(4)}`;
        if (key === lastScaleKey) return;
        lastScaleKey = key;

        document.documentElement.classList.add('mlc-scaled-view');
        document.body.classList.add('mlc-scaled-body', 'is-mobile-view');

        const bStyle = document.body.style;
        bStyle.setProperty('position', 'fixed', 'important');
        bStyle.setProperty('top', '50%', 'important');
        bStyle.setProperty('left', '50%', 'important');
        bStyle.setProperty('width', `${BASE_WIDTH}px`, 'important');
        bStyle.setProperty('height', `${BASE_HEIGHT}px`, 'important');
        bStyle.setProperty('transform-origin', 'center center', 'important');

        if (isPortraitPhone) {
          bStyle.setProperty('transform', `translate(-50%, -50%) rotate(90deg) scale(${scale.toFixed(4)})`, 'important');
          window.__mlcRotated = true;
        } else {
          bStyle.setProperty('transform', `translate(-50%, -50%) scale(${scale.toFixed(4)})`, 'important');
          window.__mlcRotated = false;
        }
        window.__mlcUiScale = scale;
      } catch (e) {} finally {
        isApplyingScale = false;
      }
    }

    function scheduleScale() {
      clearTimeout(scaleDebounceTimer);
      scaleDebounceTimer = setTimeout(applyDesktopScale, 120);
    }

    function syncOverlayState() {
      try {
        const selectors = [
          '.modal-backdrop.open',
          '.modal-backdrop.active',
          '#hub-modal.open',
          '#hub-modal.active',
          '#mlc-cat-cafe-modal.open',
          '#mlc-tv-modal.open',
          '#mlc-quang-modal.open',
          '#mlc-catbook-modal.open',
          '#mlc-shop-modal.open',
          '#mlc-wish-modal.open'
        ];
        let anyOpen = !!document.querySelector(selectors.join(','));
        if (!anyOpen) {
          const modals = document.querySelectorAll('.modal-backdrop, #hub-modal');
          for (let i = 0; i < modals.length; i++) {
            const st = window.getComputedStyle(modals[i]);
            if (st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity || '1') > 0.05) {
              anyOpen = true;
              break;
            }
          }
        }
        document.body.classList.toggle('mlc-overlay-open', anyOpen);
      } catch (e) {}
    }

    applyDesktopScale();
    setTimeout(applyDesktopScale, 200);
    syncOverlayState();
    setInterval(syncOverlayState, 600);
    window.addEventListener('DOMContentLoaded', scheduleScale);
    window.addEventListener('load', scheduleScale);
    window.addEventListener('resize', scheduleScale);
    window.addEventListener('orientationchange', scheduleScale);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleScale);
    }
  } catch (e) {
    console.error('[mobile_responsive]', e);
  }
})();
