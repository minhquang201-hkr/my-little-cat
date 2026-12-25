(() => {
  try {
    if (window.__mlcBedroomClockInitialized) return;
    window.__mlcBedroomClockInitialized = true;

    const FMT_KEY = 'mlc_clock_24h';
    let is24h = localStorage.getItem(FMT_KEY) !== 'false';
    let trackedRoom = null;

    function getGameState() {
      try {
        if (typeof state !== 'undefined' && state) return state;
        if (window.state) return window.state;
      } catch (e) {}
      return null;
    }

    const style = document.createElement('style');
    style.id = 'mlc-bedroom-clock-style';
    style.textContent = `
      #mlc-bedroom-clock {
        position: fixed;
        z-index: 35;
        pointer-events: auto;
        cursor: pointer;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 8px 14px 7px;
        border-radius: 18px;
        border: 2.5px solid #DDD6FE;
        background: linear-gradient(145deg, #4C1D95 0%, #6D28D9 55%, #5B21B6 100%);
        box-shadow: 0 6px 16px rgba(76, 29, 149, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.28);
        transform: translate(-50%, -50%);
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        font-family: 'Quicksand', 'Nunito', sans-serif;
        transition: transform 0.15s ease, box-shadow 0.3s ease, border-color 0.3s ease;
      }
      #mlc-bedroom-clock:hover {
        transform: translate(-50%, -50%) scale(1.04);
      }
      #mlc-bedroom-clock.night-glow {
        border-color: #FDE68A;
        box-shadow: 0 0 20px rgba(253, 224, 71, 0.42), 0 6px 16px rgba(15, 23, 42, 0.55);
      }
      .mlc-clock-top {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 10px;
        font-weight: 800;
        color: #E9D5FF;
        letter-spacing: 0.4px;
        pointer-events: none;
      }
      .mlc-clock-time {
        margin-top: 1px;
        font-size: 19px;
        font-weight: 900;
        line-height: 1.15;
        color: #FEF08A;
        font-variant-numeric: tabular-nums;
        text-shadow: 0 0 8px rgba(254, 240, 138, 0.45);
        pointer-events: none;
      }
      .mlc-clock-ampm {
        font-size: 10px;
        font-weight: 800;
        color: #FDE68A;
        margin-left: 3px;
      }
      .mlc-clock-date {
        margin-top: 2px;
        font-size: 10.5px;
        font-weight: 800;
        color: #F5F3FF;
        opacity: 0.92;
        pointer-events: none;
      }
      @media (max-width: 600px) {
        #mlc-bedroom-clock {
          padding: 5px 10px 5px;
          border-radius: 14px;
        }
        .mlc-clock-time {
          font-size: 14px;
        }
        .mlc-clock-top,
        .mlc-clock-date {
          font-size: 9px;
        }
      }
    `;
    document.head.appendChild(style);

    const clockEl = document.createElement('div');
    clockEl.id = 'mlc-bedroom-clock';
    clockEl.title = 'Bấm để đổi định dạng 24h / 12h';
    clockEl.setAttribute('role', 'button');
    clockEl.innerHTML = `
      <div class="mlc-clock-top"><span>🕰️</span><span id="mlc-clock-mode">24H</span></div>
      <div class="mlc-clock-time" id="mlc-clock-time">00:00:00</div>
      <div class="mlc-clock-date" id="mlc-clock-date">--/--</div>
    `;
    document.body.appendChild(clockEl);

    const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    function pad2(n) {
      return String(n).padStart(2, '0');
    }

    function updateClockText() {
      try {
        const now = new Date();
        let h = now.getHours();
        const m = pad2(now.getMinutes());
        const s = pad2(now.getSeconds());
        let suffix = '';
        if (!is24h) {
          suffix = h >= 12 ? ' PM' : ' AM';
          h = h % 12 || 12;
        }
        const timeEl = document.getElementById('mlc-clock-time');
        const modeEl = document.getElementById('mlc-clock-mode');
        const dateEl = document.getElementById('mlc-clock-date');
        if (timeEl) {
          timeEl.innerHTML = `${pad2(h)}:${m}:${s}${suffix ? `<span class="mlc-clock-ampm">${suffix}</span>` : ''}`;
        }
        if (modeEl) {
          modeEl.textContent = is24h ? '24H' : '12H';
        }
        if (dateEl) {
          const wd = WEEKDAYS[now.getDay()];
          dateEl.textContent = `${wd}, ${pad2(now.getDate())}/${pad2(now.getMonth() + 1)}`;
        }
      } catch (e) {}
    }

    clockEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      is24h = !is24h;
      try {
        localStorage.setItem(FMT_KEY, String(is24h));
      } catch (err) {}
      hookRoomSwitch();
    window.addEventListener('DOMContentLoaded', hookRoomSwitch);
    updateClockText();
    });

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
        if (typeof window.switchRoom === 'function' && !window.switchRoom.__mlcClockHooked) {
          const origSwitch = window.switchRoom;
          const wrapped = function (roomName) {
            trackedRoom = roomName;
            const res = origSwitch.apply(this, arguments);
            setTimeout(syncClockUI, 20);
            return res;
          };
          wrapped.__mlcClockHooked = true;
          window.switchRoom = wrapped;
        }
        if (typeof window.setRoom === 'function' && !window.setRoom.__mlcClockHooked) {
          const origSet = window.setRoom;
          const wrappedSet = function (roomName) {
            trackedRoom = roomName;
            const res = origSet.apply(this, arguments);
            setTimeout(syncClockUI, 20);
            return res;
          };
          wrappedSet.__mlcClockHooked = true;
          window.setRoom = wrappedSet;
        }
      } catch (e) {}
    }

    function syncClockUI() {
      try {
        const room = getActiveRoom();
        const isBedroom = room === 'bedroom' || room === 'bed';
        const gc = document.getElementById('game-canvas') || document.querySelector('canvas');
        if (!isBedroom || !gc) {
          clockEl.style.display = 'none';
          clockEl.style.pointerEvents = 'none';
          return;
        }
        const rect = gc.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) return;

        const sx = rect.width / 1280;
        const sy = rect.height / 700;

        // Đặt ở mảng tường trống phía trên tủ đầu giường & đèn ngủ (x = 805, y = 148)
        clockEl.style.left = `${Math.round(rect.left + 805 * sx)}px`;
        clockEl.style.top = `${Math.round(rect.top + 148 * sy)}px`;
        clockEl.style.display = 'flex';
        clockEl.style.pointerEvents = 'auto';

        // Phát sáng nhẹ khi phòng ngủ tắt đèn
        const gs = getGameState();
        const lampOff = (localStorage.getItem('mlc_bedroom_lamp') === 'false') || (gs && gs.bedroomLampOn === false);
        clockEl.classList.toggle('night-glow', lampOff);
      } catch (e) {}
    }

    hookRoomSwitch();
    window.addEventListener('DOMContentLoaded', hookRoomSwitch);
    updateClockText();
    syncClockUI();
    setInterval(updateClockText, 1000);
    setInterval(syncClockUI, 300);
    window.addEventListener('resize', syncClockUI);
  } catch (e) {
    console.error('[bedroom_clock]', e);
  }
})();

