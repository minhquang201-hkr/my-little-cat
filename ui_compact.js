(() => {
  try {
    const hud = document.getElementById('cat-hud');
    if (!hud || document.getElementById('mlc-hud-toggle-btn')) return;

    const COLLAPSE_KEY = 'mlc_hud_collapsed';

    const style = document.createElement('style');
    style.id = 'mlc-ui-compact-styles';
    style.textContent = `
      #cat-hud {
        position: relative;
      }
      #mlc-hud-toggle-btn {
        position: absolute;
        top: 6px;
        right: 6px;
        z-index: 999;
        pointer-events: auto;
        cursor: pointer;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 1.5px solid #FBCFE8;
        background: #FFF1F2;
        color: #9D174D;
        font-size: 11px;
        font-weight: 900;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(157, 23, 77, 0.14);
      }
      #cat-hud .cat-hud-header {
        padding-right: 28px;
      }
      #cat-hud.mlc-collapsed {
        padding: 6px 10px !important;
        min-width: 0 !important;
        width: auto !important;
        max-width: 220px !important;
      }
      #cat-hud.mlc-collapsed .stat-row,
      #cat-hud.mlc-collapsed #hud-age-countdown,
      #cat-hud.mlc-collapsed #cat-switcher-tabs,
      #cat-hud.mlc-collapsed .cat-hud-breed,
      #cat-hud.mlc-collapsed .cat-level-badge,
      #cat-hud.mlc-collapsed #btn-rename-cat {
        display: none !important;
      }
      #cat-hud.mlc-collapsed .cat-hud-header {
        margin-bottom: 0 !important;
        gap: 6px !important;
      }
      #cat-hud.mlc-collapsed .cat-hud-avatar {
        width: 32px !important;
        height: 32px !important;
        font-size: 1.1rem !important;
      }
      #cat-hud.mlc-collapsed .cat-stage-badge {
        display: none !important;
      }
      @media (max-width: 768px) {
        #cat-hud {
          max-width: 230px;
          padding: 8px 10px;
        }
        #btn-room-prev, #btn-room-next {
          top: 68% !important;
          transform: translateY(-50%) !important;
          width: 34px !important;
          height: 34px !important;
          font-size: 18px !important;
        }
        #btn-room-prev {
          left: 4px !important;
        }
        #btn-room-next {
          right: 4px !important;
        }
      }
    `;
    document.head.appendChild(style);

    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'mlc-hud-toggle-btn';
    toggleBtn.type = 'button';
    toggleBtn.title = 'Thu gọn / Mở rộng bảng chỉ số';
    hud.appendChild(toggleBtn);

    function getInitialCollapsed() {
      try {
        const saved = localStorage.getItem(COLLAPSE_KEY);
        if (saved === '1') return true;
        if (saved === '0') return false;
        return (window.innerWidth || 1024) < 600;
      } catch (e) {
        return false;
      }
    }

    let isCollapsed = getInitialCollapsed();

    function applyCollapseState() {
      try {
        hud.classList.toggle('mlc-collapsed', isCollapsed);
        toggleBtn.textContent = isCollapsed ? '▼' : '▲';
        toggleBtn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
      } catch (e) { console.error(e); }
    }

    toggleBtn.addEventListener('click', (e) => {
      try {
        e.stopPropagation();
        isCollapsed = !isCollapsed;
        localStorage.setItem(COLLAPSE_KEY, isCollapsed ? '1' : '0');
        applyCollapseState();
      } catch (err) { console.error(err); }
    });

    applyCollapseState();
  } catch (e) {
    console.error('ui_compact.js error:', e);
  }
})();

