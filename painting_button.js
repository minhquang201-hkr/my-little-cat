(() => {
  try {
    if (window.__mlcPaintingBtnInitialized) return;
    window.__mlcPaintingBtnInitialized = true;

    const style = document.createElement('style');
    style.id = 'mlc-painting-btn-style';
    style.textContent = `
      @keyframes mlc-painting-float {
        0%, 100% { transform: translate(-50%, -50%) translateY(0px); }
        50% { transform: translate(-50%, -50%) translateY(-3px); }
      }
      #mlc-painting-btn {
        position: fixed;
        z-index: 45;
        pointer-events: none;
        cursor: pointer;
        padding: 5px 12px;
        border-radius: 999px;
        border: 2px solid #FDE68A;
        background: linear-gradient(135deg, #FFFBEB, #FCE7F3);
        color: #92400E;
        font-family: 'Quicksand', 'Nunito', sans-serif;
        font-size: 12px;
        font-weight: 900;
        white-space: nowrap;
        display: none;
        align-items: center;
        gap: 5px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        transform: translate(-50%, -50%);
        animation: mlc-painting-float 2.6s ease-in-out infinite;
        -webkit-tap-highlight-color: transparent;
      }
      #mlc-painting-btn:hover,
      #mlc-painting-btn:active {
        filter: brightness(1.03);
        box-shadow: 0 6px 14px rgba(245, 158, 11, 0.35);
      }
      @media (max-width: 600px) {
        #mlc-painting-btn {
          padding: 3px 8px;
          font-size: 10.5px;
        }
      }
    `;
    document.head.appendChild(style);

    const btn = document.createElement('button');
    btn.id = 'mlc-painting-btn';
    btn.type = 'button';
    btn.title = 'Đổi ảnh trên bức tranh';
    btn.innerHTML = '<span>🖼️</span><span>Đổi ảnh</span>';
    document.body.appendChild(btn);

    function getActiveRoom() {
      try {
        if (typeof window.currentRoom === 'string' && window.currentRoom) return window.currentRoom;
        if (window.state && typeof window.state.currentRoom === 'string') return window.state.currentRoom;
        const activeBtn = document.querySelector('.room-btn.active, [data-room].active');
        if (activeBtn && activeBtn.dataset && activeBtn.dataset.room) return activeBtn.dataset.room;
      } catch (e) {}
      return 'living';
    }

    function syncPaintingBtn() {
      try {
        const room = getActiveRoom();
        const isLiving = room === 'living' || room === 'living_room';
        const gc = document.getElementById('game-canvas') || document.querySelector('canvas');
        if (!isLiving || !gc) {
          btn.style.display = 'none';
          btn.style.pointerEvents = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(gc) : gc.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) {
          btn.style.display = 'none';
          btn.style.pointerEvents = 'none';
          return;
        }
        // Đặt ở mép trên bức tranh (pX = 670, top = 62 trên canvas 1280x700)
        const x = rect.left + (670 * rect.width) / 1280;
        const y = rect.top + (62 * rect.height) / 700;
        btn.style.left = `${Math.round(x)}px`;
        btn.style.top = `${Math.round(y)}px`;
        btn.style.display = 'inline-flex';
        btn.style.pointerEvents = 'auto';
      } catch (e) {}
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        if (typeof window.triggerPaintingSwitch === 'function') {
          window.triggerPaintingSwitch();
          return;
        }
        const gc = document.getElementById('game-canvas') || document.querySelector('canvas');
        if (gc) {
          const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(gc) : gc.getBoundingClientRect();
          const cx = rect.left + (670 * rect.width) / 1280;
          const cy = rect.top + (175 * rect.height) / 700;
          gc.dispatchEvent(new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            clientX: cx,
            clientY: cy
          }));
        }
      } catch (err) {
        console.error('[painting_button]', err);
      }
    });

    syncPaintingBtn();
    window.addEventListener('resize', syncPaintingBtn);
    setInterval(syncPaintingBtn, 750);
  } catch (e) {
    console.error('[painting_button]', e);
  }
})();

