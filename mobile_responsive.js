(() => {
  try {
    if (window.__mlcMobileResponsiveInitialized) return;
    window.__mlcMobileResponsiveInitialized = true;

    const BASE_WIDTH = 1366;
    const BASE_HEIGHT = 768;

    let isScaling = false;
    let scaleDebounceTimer = null;
    let lastScaleKey = '';
    let inGetBCR = false;
    let inClientCoord = false;

    const origGetBCR = Element.prototype.getBoundingClientRect;
    const origClientXDesc = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'clientX');
    const origClientYDesc = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'clientY');

    function getLayoutRectInBody(el) {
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
      return {
        left,
        top,
        right: left + width,
        bottom: top + height,
        width,
        height,
        x: left,
        y: top,
        toJSON() { return this; }
      };
    }

    function mapViewportPointToBody(sx, sy) {
      const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
      const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const scale = window.__mlcUiScale || 1;
      if (window.__mlcRotated) {
        return {
          x: BASE_WIDTH / 2 + (sy - vh / 2) / scale,
          y: BASE_HEIGHT / 2 - (sx - vw / 2) / scale
        };
      }
      return {
        x: BASE_WIDTH / 2 + (sx - vw / 2) / scale,
        y: BASE_HEIGHT / 2 + (sy - vh / 2) / scale
      };
    }

    Element.prototype.getBoundingClientRect = function () {
      if (!inGetBCR && document.body && document.body.classList.contains('is-mobile-view') && this !== document.documentElement) {
        inGetBCR = true;
        try {
          const rect = getLayoutRectInBody(this);
          if (rect.width > 0 || rect.height > 0) return rect;
        } finally {
          inGetBCR = false;
        }
      }
      return origGetBCR.call(this);
    };

    if (origClientXDesc && origClientXDesc.get && origClientYDesc && origClientYDesc.get) {
      Object.defineProperty(MouseEvent.prototype, 'clientX', {
        configurable: true,
        get() {
          const sx = origClientXDesc.get.call(this);
          if (inClientCoord || !document.body || !document.body.classList.contains('is-mobile-view')) return sx;
          inClientCoord = true;
          try {
            const sy = origClientYDesc.get.call(this);
            return mapViewportPointToBody(sx, sy).x;
          } finally {
            inClientCoord = false;
          }
        }
      });
      Object.defineProperty(MouseEvent.prototype, 'clientY', {
        configurable: true,
        get() {
          const sy = origClientYDesc.get.call(this);
          if (inClientCoord || !document.body || !document.body.classList.contains('is-mobile-view')) return sy;
          inClientCoord = true;
          try {
            const sx = origClientXDesc.get.call(this);
            return mapViewportPointToBody(sx, sy).y;
          } finally {
            inClientCoord = false;
          }
        }
      });
    }

    const style = document.createElement('style');
    style.id = 'mlc-mobile-responsive-style';
    style.textContent = `
      /* Fix PC & general bottom dock label cutoff */
      #bottom-dock {
        padding: 6px 16px 14px 16px !important;
        overflow: visible !important;
      }
      .dock-pill-bar {
        padding: 7px 14px !important;
        overflow-y: visible !important;
      }
      .action-btn {
        height: auto !important;
        min-height: 62px !important;
        padding: 6px 8px !important;
        line-height: 1.25 !important;
        white-space: nowrap !important;
        pointer-events: auto !important;
        overflow: visible !important;
      }
      .action-btn .btn-emoji {
        margin-bottom: 2px;
      }

      html.mlc-scaled-view {
        width: 100vw !important;
        height: 100dvh !important;
        overflow: hidden !important;
        background: #FDF8F0 !important;
        touch-action: manipulation !important;
        overscroll-behavior: none !important;
      }
      body.mlc-scaled-body {
        overflow: hidden !important;
        margin: 0 !important;
        padding: 0 !important;
        box-sizing: border-box !important;
        touch-action: manipulation !important;
        will-change: transform;
      }

      /* Tối ưu mượt CHỈ trên điện thoại/tablet (tắt blur & animation nặng) */
      body.is-mobile-view *,
      body.is-mobile-view .dock-pill-bar,
      body.is-mobile-view .modal-backdrop,
      body.is-mobile-view #cat-hud {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      body.is-mobile-view .dock-pill-bar,
      body.is-mobile-view .modal-box,
      body.is-mobile-view #cat-hud {
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12) !important;
      }
      body.is-mobile-view #xmas-snow-canvas {
        display: none !important;
      }
      body.is-mobile-view #mlc-painting-btn,
      body.is-mobile-view #mlc-tv-btn,
      body.is-mobile-view #mlc-xmas-gift-box,
      body.is-mobile-view .mlc-gift-sparkle-badge {
        animation: none !important;
      }

      /* Giữ thanh chuyển phòng & nút mũi tên < / > luôn nổi và bấm được trên mobile */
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

      /* Nút chậu cát / thực đơn luôn bấm được */
      body.is-mobile-view #mlc-bathroom-litter-hitbox,
      body.is-mobile-view #mlc-bath-scoop-pill,
      body.is-mobile-view #mlc-care-litter-btn,
      body.is-mobile-view #mlc-care-food-btn {
        z-index: 960 !important;
        pointer-events: auto !important;
      }

      /* Khu Vui Chơi & các modal không bị thu nhỏ theo vw/vh khi body đang scale */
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

    function scheduleScale() {
      clearTimeout(scaleDebounceTimer);
      scaleDebounceTimer = setTimeout(applyDesktopScale, 100);
    }

    function hookRoomSwitchForScale() {
      try {
        if (typeof window.switchRoom === 'function' && !window.switchRoom.__mlcScaleHooked) {
          const orig = window.switchRoom;
          const wrapped = function () {
            const res = orig.apply(this, arguments);
            scheduleScale();
            return res;
          };
          wrapped.__mlcScaleHooked = true;
          window.switchRoom = wrapped;
        }
        if (typeof window.setRoom === 'function' && window.setRoom !== window.switchRoom && !window.setRoom.__mlcScaleHooked) {
          const origSet = window.setRoom;
          const wrappedSet = function () {
            const res = origSet.apply(this, arguments);
            scheduleScale();
            return res;
          };
          wrappedSet.__mlcScaleHooked = true;
          window.setRoom = wrappedSet;
        }
      } catch (e) {}
    }

    function applyDesktopScale() {
      if (isScaling) return;
      isScaling = true;
      try {
        hookRoomSwitchForScale();
        const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
        const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const isDesktop = window.innerWidth >= 1024 && window.innerHeight >= 600;
        const isPortraitPhone = vw < vh && vw < 768;

        const mode = isDesktop ? 'desktop' : (isPortraitPhone ? 'portrait' : 'landscape');
        const scale = isDesktop
          ? 1
          : (isPortraitPhone
            ? Math.min(vh / BASE_WIDTH, vw / BASE_HEIGHT) * 0.96
            : Math.min(vw / BASE_WIDTH, vh / BASE_HEIGHT) * 0.96);
        const key = `${mode}|${scale.toFixed(4)}`;
        if (key === lastScaleKey) return;
        lastScaleKey = key;

        const bStyle = document.body.style;
        if (isDesktop) {
          document.documentElement.classList.remove('mlc-scaled-view');
          document.body.classList.remove('mlc-scaled-body', 'is-mobile-view');
          bStyle.setProperty('position', 'static');
          bStyle.removeProperty('top');
          bStyle.removeProperty('left');
          bStyle.removeProperty('width');
          bStyle.removeProperty('height');
          bStyle.setProperty('transform', 'none');
          bStyle.removeProperty('transform-origin');
          window.__mlcUiScale = 1;
          window.__mlcRotated = false;
        } else if (isPortraitPhone) {
          document.documentElement.classList.add('mlc-scaled-view');
          document.body.classList.add('mlc-scaled-body', 'is-mobile-view');
          bStyle.setProperty('position', 'fixed', 'important');
          bStyle.setProperty('top', '50%', 'important');
          bStyle.setProperty('left', '50%', 'important');
          bStyle.setProperty('width', `${BASE_WIDTH}px`, 'important');
          bStyle.setProperty('height', `${BASE_HEIGHT}px`, 'important');
          bStyle.setProperty('transform-origin', 'center center', 'important');
          bStyle.setProperty('transform', `translate(-50%, -50%) rotate(90deg) scale(${scale.toFixed(4)})`, 'important');
          window.__mlcUiScale = scale;
          window.__mlcRotated = true;
        } else {
          document.documentElement.classList.add('mlc-scaled-view');
          document.body.classList.add('mlc-scaled-body', 'is-mobile-view');
          bStyle.setProperty('position', 'fixed', 'important');
          bStyle.setProperty('top', '50%', 'important');
          bStyle.setProperty('left', '50%', 'important');
          bStyle.setProperty('width', `${BASE_WIDTH}px`, 'important');
          bStyle.setProperty('height', `${BASE_HEIGHT}px`, 'important');
          bStyle.setProperty('transform-origin', 'center center', 'important');
          bStyle.setProperty('transform', `translate(-50%, -50%) scale(${scale.toFixed(4)})`, 'important');
          window.__mlcUiScale = scale;
          window.__mlcRotated = false;
        }
      } catch (e) {} finally {
        isScaling = false;
      }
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
    setInterval(syncOverlayState, 250);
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
