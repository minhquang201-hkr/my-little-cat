(() => {
  try {
    if (window.__mlcMobileResponsiveInitialized) return;
    window.__mlcMobileResponsiveInitialized = true;

    const BASE_WIDTH = 1280;
    const BASE_HEIGHT = 720;

    const style = document.createElement('style');
    style.id = 'mlc-mobile-responsive-style';
    style.textContent = `
      /* Fix PC & general bottom dock label cutoff */
      #bottom-dock {
        padding: 6px 16px 14px 16px !important;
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
      try {
        const vw = Math.min(window.innerWidth || 9999, document.documentElement.clientWidth || 9999);
        const vh = Math.min(window.innerHeight || 9999, document.documentElement.clientHeight || 9999);
        const isDesktop = vw >= 1024 && vh >= 600;
        const isPortraitPhone = vw < vh && vw < 768;

        const bStyle = document.body.style;
        if (isDesktop) {
          document.documentElement.classList.remove('mlc-scaled-view');
          document.body.classList.remove('mlc-scaled-body');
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
          const scale = Math.min(vh / BASE_WIDTH, vw / BASE_HEIGHT);
          document.documentElement.classList.add('mlc-scaled-view');
          document.body.classList.add('mlc-scaled-body');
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
          const scale = Math.min(vw / BASE_WIDTH, vh / BASE_HEIGHT);
          document.documentElement.classList.add('mlc-scaled-view');
          document.body.classList.add('mlc-scaled-body');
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
        console.log('[mobile_responsive] rotated =', window.__mlcRotated, 'scale =', window.__mlcUiScale, 'viewport =', vw, 'x', vh);
      } catch (e) {}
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
    setInterval(syncOverlayState, 200);
    window.addEventListener('DOMContentLoaded', applyDesktopScale);
    window.addEventListener('load', applyDesktopScale);
    window.addEventListener('resize', applyDesktopScale);
    window.addEventListener('orientationchange', () => {
      applyDesktopScale();
      setTimeout(applyDesktopScale, 150);
    });
  } catch (e) {
    console.error('[mobile_responsive]', e);
  }
})();
