(() => {
  try {
    if (window.__mlcMobileResponsiveInitialized) return;
    window.__mlcMobileResponsiveInitialized = true;

    const BASE_WIDTH = 1280;
    const BASE_HEIGHT = 760;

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

      /* Scaled mobile/tablet wrapper mode */
      html.mlc-scaled-view {
        width: 100vw !important;
        height: 100dvh !important;
        overflow: hidden !important;
        background: #FDF8F0 !important;
        display: flex !important;
        justify-content: center !important;
        align-items: center !important;
      }
      body.mlc-scaled-body {
        flex: 0 0 auto !important;
        margin: 0 !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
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
        const w = window.innerWidth;
        const h = window.innerHeight;
        const isDesktop = w >= 1024 && h >= 600;

        if (isDesktop) {
          document.documentElement.classList.remove('mlc-scaled-view');
          document.body.classList.remove('mlc-scaled-body');
          document.body.style.width = '';
          document.body.style.height = '';
          document.body.style.transform = 'none';
          document.body.style.transformOrigin = '';
          window.__mlcUiScale = 1;
        } else {
          const scale = Math.min(w / BASE_WIDTH, h / BASE_HEIGHT);
          document.documentElement.classList.add('mlc-scaled-view');
          document.body.classList.add('mlc-scaled-body');
          document.body.style.width = `${BASE_WIDTH}px`;
          document.body.style.height = `${BASE_HEIGHT}px`;
          document.body.style.transform = `scale(${scale.toFixed(4)})`;
          document.body.style.transformOrigin = 'center center';
          window.__mlcUiScale = scale;
        }
        console.log('[mobile_responsive] scale =', window.__mlcUiScale, 'viewport =', w, 'x', h);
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
    syncOverlayState();
    setInterval(syncOverlayState, 200);
    window.addEventListener('resize', applyDesktopScale);
    window.addEventListener('orientationchange', () => {
      applyDesktopScale();
      setTimeout(applyDesktopScale, 150);
    });
  } catch (e) {
    console.error('[mobile_responsive]', e);
  }
})();
