(() => {
  try {
    if (window.__mlcBedroomLampInitialized) return;
    window.__mlcBedroomLampInitialized = true;

    const STORAGE_KEY = 'mlc_bedroom_lamp';
    let isLampOn = localStorage.getItem(STORAGE_KEY) !== 'false';
    let trackedRoom = null;

    function getGameState() {
      try {
        if (typeof state !== 'undefined' && state) return state;
        if (window.state) return window.state;
      } catch (e) {}
      return null;
    }

    const style = document.createElement('style');
    style.id = 'mlc-bedroom-lamp-style';
    style.textContent = `
      #mlc-bedroom-darkness {
        position: fixed;
        z-index: 20;
        pointer-events: none;
        display: none;
        background: rgba(10, 12, 35, 0.58);
        border-radius: 14px;
        opacity: 0;
        transition: opacity 0.35s ease;
      }
      #mlc-bedroom-darkness.active {
        opacity: 1;
      }
      #mlc-lamp-glow {
        position: fixed;
        z-index: 22;
        pointer-events: none;
        display: none;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: radial-gradient(circle, rgba(254, 240, 138, 0.48) 0%, rgba(251, 191, 36, 0.2) 45%, rgba(251, 191, 36, 0) 75%);
        transition: opacity 0.3s ease;
      }
      #mlc-lamp-hotspot {
        position: fixed;
        z-index: 40;
        pointer-events: none;
        cursor: pointer;
        display: none;
        transform: translate(-50%, -50%);
        border-radius: 18px;
        background: transparent;
        border: 2px solid transparent;
        transition: box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        -webkit-tap-highlight-color: transparent;
      }
      #mlc-lamp-hotspot:hover,
      #mlc-lamp-hotspot:active {
        border-color: rgba(251, 191, 36, 0.8);
        background: rgba(254, 240, 138, 0.14);
        box-shadow: 0 0 16px rgba(251, 191, 36, 0.48);
      }
      #mlc-lamp-btn {
        position: fixed;
        z-index: 45;
        pointer-events: none;
        cursor: pointer;
        display: none;
        align-items: center;
        gap: 5px;
        padding: 5px 12px;
        border-radius: 999px;
        border: 2px solid #FDE68A;
        background: linear-gradient(135deg, #FFFBEB, #FEF3C7);
        color: #92400E;
        font-family: 'Quicksand', 'Nunito', sans-serif;
        font-size: 12px;
        font-weight: 900;
        white-space: nowrap;
        box-shadow: 0 4px 12px rgba(217, 119, 6, 0.22);
        transform: translate(-50%, -50%);
        transition: transform 0.15s ease, background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
        -webkit-tap-highlight-color: transparent;
      }
      #mlc-lamp-btn.off {
        border-color: #818CF8;
        background: linear-gradient(135deg, #1E1B4B, #312E81);
        color: #FEF08A;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.45);
      }
      #mlc-lamp-btn:hover {
        transform: translate(-50%, -50%) scale(1.05);
      }
      @media (max-width: 600px) {
        #mlc-lamp-btn {
          padding: 3px 9px;
          font-size: 10.5px;
        }
      }
    `;
    document.head.appendChild(style);

    const darknessEl = document.createElement('div');
    darknessEl.id = 'mlc-bedroom-darkness';
    document.body.appendChild(darknessEl);

    const glowEl = document.createElement('div');
    glowEl.id = 'mlc-lamp-glow';
    document.body.appendChild(glowEl);

    const hotspot = document.createElement('div');
    hotspot.id = 'mlc-lamp-hotspot';
    hotspot.title = 'Bấm vào đèn ngủ để Bật/Tắt đèn';
    document.body.appendChild(hotspot);

    const lampBtn = document.createElement('button');
    lampBtn.id = 'mlc-lamp-btn';
    lampBtn.type = 'button';
    document.body.appendChild(lampBtn);

    function updateLampVisuals() {
      lampBtn.classList.toggle('off', !isLampOn);
      lampBtn.innerHTML = isLampOn
        ? '<span>💡</span><span>Tắt đèn</span>'
        : '<span>🌙</span><span>Bật đèn</span>';

      const gs = getGameState();
      if (gs) {
        gs.bedroomLampOn = isLampOn;
      }
    }

    function toggleLamp(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      isLampOn = !isLampOn;
      try {
        localStorage.setItem(STORAGE_KEY, String(isLampOn));
      } catch (err) {}
      console.log('[bedroom_lamp] isLampOn =', isLampOn);

      const gs = getGameState();
      if (gs) {
        gs.bedroomLampOn = isLampOn;
        if (typeof window.invalidateBgCache === 'function') {
          window.invalidateBgCache();
        }
        if (typeof gs.save === 'function') {
          try { gs.save(); } catch (err) {}
        }
      }
      hookRoomSwitch();
    window.addEventListener('DOMContentLoaded', hookRoomSwitch);
    updateLampVisuals();
      syncLampUI();
    }

    ['pointerdown', 'mousedown', 'touchstart'].forEach((evtName) => {
      hotspot.addEventListener(evtName, (e) => {
        e.stopPropagation();
      });
    });
    hotspot.addEventListener('click', toggleLamp);
    lampBtn.addEventListener('click', toggleLamp);

    function getActiveRoom() {
      try {
        if (trackedRoom) return trackedRoom;
        if (typeof window.currentRoom === 'string' && window.currentRoom) return window.currentRoom;
        const gs = getGameState();
        if (gs && typeof gs.currentRoom === 'string' && gs.currentRoom) return gs.currentRoom;
        const activeBtn = document.querySelector('.room-tab-btn.active, .room-btn.active, [data-room].active');
        if (activeBtn) {
          if (activeBtn.dataset && activeBtn.dataset.room) return activeBtn.dataset.room;
          const txt = activeBtn.textContent || '';
          if (txt.includes('Ngủ')) return 'bedroom';
        }
      } catch (e) {}
      return 'living';
    }

    function hookRoomSwitch() {
      try {
        if (typeof window.switchRoom === 'function' && !window.switchRoom.__mlcLampHooked) {
          const origSwitch = window.switchRoom;
          const wrapped = function (roomName) {
            trackedRoom = roomName;
            const res = origSwitch.apply(this, arguments);
            setTimeout(syncLampUI, 20);
            return res;
          };
          wrapped.__mlcLampHooked = true;
          window.switchRoom = wrapped;
        }
        if (typeof window.setRoom === 'function' && !window.setRoom.__mlcLampHooked) {
          const origSet = window.setRoom;
          const wrappedSet = function (roomName) {
            trackedRoom = roomName;
            const res = origSet.apply(this, arguments);
            setTimeout(syncLampUI, 20);
            return res;
          };
          wrappedSet.__mlcLampHooked = true;
          window.setRoom = wrappedSet;
        }
      } catch (e) {}
    }

    function syncLampUI() {
      try {
        const room = getActiveRoom();
        const isBedroom = room === 'bedroom' || room === 'bed';
        const gc = document.getElementById('game-canvas') || document.querySelector('canvas');
        if (!isBedroom || !gc) {
          darknessEl.classList.remove('active');
          darknessEl.style.display = 'none';
          glowEl.style.display = 'none';
          hotspot.style.display = 'none';
          hotspot.style.pointerEvents = 'none';
          lampBtn.style.display = 'none';
          lampBtn.style.pointerEvents = 'none';
          return;
        }
        const rect = gc.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) return;

        const sx = rect.width / 1280;
        const sy = rect.height / 700;

        // Cây đèn ngủ vàng trên tủ đầu giường: lampX = 801, lampY = 352
        hotspot.style.left = `${Math.round(rect.left + 801 * sx)}px`;
        hotspot.style.top = `${Math.round(rect.top + 328 * sy)}px`;
        hotspot.style.width = `${Math.max(46, Math.round(74 * sx))}px`;
        hotspot.style.height = `${Math.max(54, Math.round(92 * sy))}px`;
        hotspot.style.display = 'block';
        hotspot.style.pointerEvents = 'auto';

        // Nút 💡 Tắt đèn / 🌙 Bật đèn đặt gọn ngay trên đầu đèn
        lampBtn.style.left = `${Math.round(rect.left + 801 * sx)}px`;
        lampBtn.style.top = `${Math.round(rect.top + 268 * sy)}px`;
        lampBtn.style.display = 'inline-flex';
        lampBtn.style.pointerEvents = 'auto';

        // Lớp phủ tối dịu mắt khi Tắt đèn
        darknessEl.style.left = `${Math.round(rect.left)}px`;
        darknessEl.style.top = `${Math.round(rect.top)}px`;
        darknessEl.style.width = `${Math.round(rect.width)}px`;
        darknessEl.style.height = `${Math.round(rect.height)}px`;
        if (!isLampOn) {
          darknessEl.style.display = 'block';
          void darknessEl.offsetWidth;
          darknessEl.classList.add('active');
          glowEl.style.display = 'none';
        } else {
          darknessEl.classList.remove('active');
          darknessEl.style.display = 'none';

          glowEl.style.left = `${Math.round(rect.left + 801 * sx)}px`;
          glowEl.style.top = `${Math.round(rect.top + 326 * sy)}px`;
          glowEl.style.width = `${Math.max(110, Math.round(240 * sx))}px`;
          glowEl.style.height = `${Math.max(110, Math.round(240 * sy))}px`;
          glowEl.style.display = 'block';
        }
      } catch (e) {}
    }

    hookRoomSwitch();
    window.addEventListener('DOMContentLoaded', hookRoomSwitch);
    updateLampVisuals();
    syncLampUI();
    window.addEventListener('resize', syncLampUI);
    setInterval(syncLampUI, 250);
  } catch (e) {
    console.error('[bedroom_lamp]', e);
  }
})();

