(() => {
  try {
    if (window.__mlcMobileResponsiveInitialized) return;
    window.__mlcMobileResponsiveInitialized = true;

    console.log('[mobile_responsive] active, width =', window.innerWidth);

    const style = document.createElement('style');
    style.id = 'mlc-mobile-responsive-style';
    style.textContent = `
      html, body {
        max-width: 100vw;
        overflow-x: hidden;
        box-sizing: border-box;
      }

      /* 1. Điện thoại màn hình dọc (<= 768px, portrait) */
      @media (max-width: 768px) and (orientation: portrait) {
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

        body {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 6px !important;
          padding-bottom: calc(68px + env(safe-area-inset-bottom)) !important;
        }

        /* Hàng 1: Thanh chọn phòng */
        #top-bar {
          position: relative !important;
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100vw !important;
          flex-wrap: wrap !important;
          padding: 6px 8px !important;
          gap: 5px !important;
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
          justify-content: space-between !important;
          gap: 4px !important;
          padding: 2px 0 !important;
        }

        .room-tab-btn {
          flex: 1 1 0 !important;
          min-width: 0 !important;
          min-height: 34px !important;
          padding: 5px 6px !important;
          font-size: 11px !important;
          white-space: nowrap !important;
          text-align: center !important;
        }

        .currencies-group {
          gap: 4px !important;
          flex-wrap: wrap !important;
        }

        .currency-pill {
          padding: 3px 7px !important;
          font-size: 11px !important;
        }

        /* Hàng 2: Khung cảnh phòng game */
        #game-canvas {
          position: relative !important;
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100vw !important;
          height: auto !important;
          margin: 0 auto !important;
          object-fit: contain !important;
        }

        /* Hàng 3: Tách gọn các cụm HUD phụ bên dưới canvas, không chồng chéo */
        #cat-hud {
          position: static !important;
          width: calc(100% - 16px) !important;
          max-width: 100% !important;
          margin: 4px auto !important;
          transform: none !important;
        }

        #toy-toolbar {
          position: static !important;
          width: calc(100% - 16px) !important;
          max-width: 100% !important;
          margin: 2px auto !important;
          display: flex !important;
          flex-wrap: wrap !important;
          justify-content: center !important;
          gap: 6px !important;
          transform: none !important;
        }

        #mlc-growth-badge,
        #mlc-dq-btn,
        #mlc-juice-sfx-btn,
        #mlc-care-litter-btn,
        #mlc-care-food-btn {
          position: static !important;
          display: inline-flex !important;
          margin: 3px 4px !important;
          transform: none !important;
          min-height: 34px !important;
          align-items: center !important;
        }

        /* Phòng Ngủ: thu nhỏ đồng hồ & nút Tắt đèn về góc trên phải */
        #mlc-bedroom-clock,
        #mlc-lamp-btn {
          transform: scale(0.75) !important;
          transform-origin: top right !important;
        }

        #mlc-tv-btn,
        #mlc-painting-btn {
          max-width: calc(100vw - 16px) !important;
          min-height: 34px !important;
          padding: 4px 9px !important;
          font-size: 11px !important;
          white-space: nowrap !important;
        }

        /* Hàng 4: Thanh hành động ghim gọn ở đáy */
        footer,
        #bottom-dock,
        .bottom-dock {
          position: fixed !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          z-index: 900 !important;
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
          min-width: 56px !important;
          min-height: 42px !important;
          padding: 4px 7px !important;
          font-size: 10px !important;
        }

        .action-btn .btn-emoji {
          font-size: 16px !important;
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

      /* 2. Điện thoại xoay ngang (Landscape, max-height: 550px) */
      @media (orientation: landscape) and (max-height: 550px) {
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
          max-height: 100dvh !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }

        #top-bar {
          padding: 3px calc(10px + env(safe-area-inset-right)) 3px calc(10px + env(safe-area-inset-left)) !important;
          gap: 4px !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
        }

        .brand-group .brand-title {
          font-size: 12px !important;
        }

        #room-switcher-nav,
        .room-nav-bar {
          order: 0 !important;
          width: auto !important;
          max-width: 48vw !important;
          flex-wrap: nowrap !important;
          overflow-x: auto !important;
          gap: 4px !important;
        }

        .room-tab-btn {
          min-height: 28px !important;
          padding: 3px 8px !important;
          font-size: 10.5px !important;
          white-space: nowrap !important;
        }

        .currency-pill {
          padding: 2px 6px !important;
          font-size: 10.5px !important;
        }

        #game-canvas {
          min-width: 0 !important;
          width: auto !important;
          max-width: calc(100vw - env(safe-area-inset-left) - env(safe-area-inset-right)) !important;
          height: auto !important;
          max-height: calc(100dvh - 86px) !important;
          margin: 0 auto !important;
          display: block !important;
          object-fit: contain !important;
        }

        footer,
        #bottom-dock,
        .bottom-dock {
          padding: 3px calc(10px + env(safe-area-inset-right)) calc(3px + env(safe-area-inset-bottom)) calc(10px + env(safe-area-inset-left)) !important;
          overflow-x: auto !important;
        }

        .action-btn {
          min-width: 50px !important;
          min-height: 32px !important;
          padding: 2px 6px !important;
          font-size: 9.5px !important;
        }

        .action-btn .btn-emoji {
          font-size: 14px !important;
        }

        .mlc-spot20-grid {
          grid-template-columns: 1fr 1fr !important;
        }

        .mlc-spot20-canvas-box {
          max-width: 220px !important;
        }
      }

      /* 3. iPad / Máy tính bảng (768px <= width <= 1024px) */
      @media (min-width: 768px) and (max-width: 1024px) {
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
          width: 100% !important;
          max-width: 100vw !important;
          height: auto !important;
          max-height: 74vh !important;
          object-fit: contain !important;
        }

        #top-bar {
          padding: 8px 14px !important;
          gap: 8px !important;
          flex-wrap: wrap !important;
        }

        .room-tab-btn {
          min-height: 36px !important;
          padding: 6px 12px !important;
          font-size: 12px !important;
          white-space: nowrap !important;
        }

        footer,
        #bottom-dock,
        .bottom-dock {
          width: 100% !important;
          max-width: 100vw !important;
          padding: 8px 12px calc(8px + env(safe-area-inset-bottom)) !important;
          overflow-x: auto !important;
        }

        .action-btn {
          min-height: 46px !important;
          padding: 6px 10px !important;
          font-size: 11.5px !important;
          white-space: nowrap !important;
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
      body.mlc-overlay-open #mlc-bedroom-clock,
      body.mlc-overlay-open #mlc-xmas-gift-box {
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

    function handleViewportChange() {
      try {
        console.log('[mobile_responsive] active, width =', window.innerWidth);
        syncOverlayState();
      } catch (e) {}
    }

    syncOverlayState();
    setInterval(syncOverlayState, 200);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', () => {
      handleViewportChange();
      setTimeout(handleViewportChange, 150);
    });
  } catch (e) {
    console.error('[mobile_responsive]', e);
  }
})();
