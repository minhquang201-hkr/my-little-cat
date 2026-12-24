(() => {
  try {
    if (window.__mlcMobileResponsiveInitialized) return;
    window.__mlcMobileResponsiveInitialized = true;

    console.log('[mobile_responsive] active, width =', window.innerWidth);

    const style = document.createElement('style');
    style.id = 'mlc-mobile-responsive-style';
    style.textContent = `
      @media (max-width: 768px) {
        html,
        body,
        #app,
        .game-container,
        #stage-wrap,
        #game-stage,
        main {
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }

        #game-canvas {
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100vw !important;
          height: auto !important;
          max-height: 62vh !important;
          object-fit: contain !important;
        }

        #top-bar {
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100vw !important;
          flex-wrap: wrap !important;
          padding: 6px 8px !important;
          gap: 6px !important;
          justify-content: space-between !important;
        }

        .brand-group .brand-title {
          font-size: 13px !important;
        }

        #room-switcher-nav,
        .room-nav-bar {
          order: 3;
          width: 100% !important;
          max-width: 100% !important;
          display: flex !important;
          flex-wrap: nowrap !important;
          overflow-x: auto !important;
          gap: 6px !important;
          padding: 2px 0 !important;
          -webkit-overflow-scrolling: touch;
        }

        .room-tab-btn {
          flex: 0 0 auto !important;
          min-height: 36px !important;
          padding: 6px 11px !important;
          font-size: 11.5px !important;
          white-space: nowrap !important;
        }

        .currencies-group {
          gap: 4px !important;
          flex-wrap: wrap !important;
        }

        .currency-pill {
          padding: 3px 7px !important;
          font-size: 11px !important;
        }

        footer,
        #bottom-dock,
        .bottom-dock {
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100vw !important;
          padding: 6px 8px calc(6px + env(safe-area-inset-bottom)) !important;
          overflow-x: auto !important;
          -webkit-overflow-scrolling: touch;
        }

        .action-dock,
        .dock-scroll,
        .actions-row {
          display: flex !important;
          flex-wrap: nowrap !important;
          gap: 6px !important;
          width: max-content !important;
          min-width: 100% !important;
        }

        .action-btn {
          flex: 0 0 auto !important;
          min-width: 58px !important;
          min-height: 44px !important;
          padding: 5px 8px !important;
          font-size: 10.5px !important;
        }

        .action-btn .btn-emoji {
          font-size: 17px !important;
        }

        #mlc-tv-btn,
        #mlc-painting-btn,
        #mlc-lamp-btn {
          max-width: calc(100vw - 16px) !important;
          min-height: 36px !important;
          padding: 5px 10px !important;
          font-size: 11px !important;
          white-space: nowrap !important;
        }

        #mlc-bedroom-clock {
          max-width: calc(100vw - 16px) !important;
          padding: 4px 9px !important;
        }

        .modal-box {
          width: 96vw !important;
          max-width: 96vw !important;
          max-height: 90vh !important;
        }

        .mlc-cafe-shell {
          width: 98vw !important;
          max-width: 98vw !important;
          border-radius: 18px !important;
        }

        .mlc-cafe-stage {
          width: 100% !important;
          height: auto !important;
          min-height: 210px !important;
        }

        .mlc-spot20-grid {
          grid-template-columns: 1fr !important;
        }

        .mlc-spot20-canvas-box {
          width: 100% !important;
          max-width: 340px !important;
          margin: 0 auto !important;
        }

        .mlc-spot20-btn,
        .mlc-spot20-lvl-btn {
          min-height: 36px !important;
        }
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
      body.mlc-overlay-open #mlc-bedroom-clock {
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
    `;
    document.head.appendChild(style);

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
          '#mlc-shop-modal.open'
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

    function handleViewportChange() {
      try {
        console.log('[mobile_responsive] active, width =', window.innerWidth);
        syncOverlayState();
      } catch (e) {}
    }

    syncOverlayState();
    setInterval(syncOverlayState, 200);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', handleViewportChange);
  } catch (e) {
    console.error('[mobile_responsive]', e);
  }
})();
