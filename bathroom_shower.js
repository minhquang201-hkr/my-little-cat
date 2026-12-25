(() => {
  try {
    if (window.__mlcBathroomShowerInitialized) return;
    window.__mlcBathroomShowerInitialized = true;

    let isShowerOn = false;
    let lastGameShowerActive = false;
    let trackedRoom = null;
    let audioCtx = null;
    let noiseSource = null;
    let masterGain = null;
    let foamTimer = null;
    let showerTimer = null;

    console.log('[shower] loaded');

    function getGameState() {
      try {
        if (typeof state !== 'undefined' && state) return state;
        if (window.state) return window.state;
      } catch (e) {}
      return null;
    }

    function startWaterSound() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        stopWaterSound();

        const bufferSize = audioCtx.sampleRate * 2;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        noiseSource = audioCtx.createBufferSource();
        noiseSource.buffer = buffer;
        noiseSource.loop = true;

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1150;
        filter.Q.value = 0.85;

        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        masterGain.gain.exponentialRampToValueAtTime(0.09, audioCtx.currentTime + 0.16);

        noiseSource.connect(filter);
        filter.connect(masterGain);
        masterGain.connect(audioCtx.destination);
        noiseSource.start();
      } catch (e) {}
    }

    function stopWaterSound() {
      try {
        if (noiseSource) {
          noiseSource.stop();
          noiseSource.disconnect();
          noiseSource = null;
        }
        if (masterGain) {
          masterGain.disconnect();
          masterGain = null;
        }
      } catch (e) {}
    }

    const style = document.createElement('style');
    style.id = 'mlc-bathroom-shower-style';
    style.textContent = `
      @keyframes mlc-water-fall {
        0% { stroke-dashoffset: 0; }
        100% { stroke-dashoffset: -40; }
      }
      @keyframes mlc-splash-pop {
        0%, 100% { transform: translateY(0) scale(0.9); opacity: 0.72; }
        50% { transform: translateY(-7px) scale(1.18); opacity: 1; }
      }
      #mlc-bath-foam {
        position: fixed;
        z-index: 25;
        pointer-events: none;
        display: none;
        transform: translate(-50%, -50%);
        transition: opacity 0.25s ease;
      }
      #mlc-shower-stream {
        position: fixed;
        z-index: 35;
        pointer-events: none;
        display: none;
        transform: translate(-50%, 0);
      }
      .mlc-water-line {
        stroke-dasharray: 12 8;
        animation: mlc-water-fall 0.34s linear infinite;
      }
      .mlc-water-drop {
        animation: mlc-splash-pop 0.5s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);

    const foamEl = document.createElement('div');
    foamEl.id = 'mlc-bath-foam';
    foamEl.innerHTML = `
      <svg id="mlc-bath-foam-svg" width="350" height="120" viewBox="0 0 350 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="mlc-foam-puff" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="rgba(255,255,255,0.97)"/>
            <stop offset="70%" stop-color="rgba(240,249,255,0.92)"/>
            <stop offset="100%" stop-color="rgba(186,230,253,0.75)"/>
          </radialGradient>
        </defs>
        <circle cx="52" cy="70" r="24" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="84" cy="62" r="28" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="118" cy="70" r="26" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="152" cy="78" r="23" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="178" cy="80" r="24" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="206" cy="78" r="23" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="238" cy="70" r="26" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="272" cy="62" r="28" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
        <circle cx="302" cy="70" r="24" fill="url(#mlc-foam-puff)" stroke="#E0F2FE" stroke-width="1.5"/>
      </svg>
    `;
    document.body.appendChild(foamEl);

    const streamEl = document.createElement('div');
    streamEl.id = 'mlc-shower-stream';
    streamEl.innerHTML = `
      <svg id="mlc-shower-stream-svg" width="130" height="280" viewBox="0 0 130 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line class="mlc-water-line" x1="42" y1="0" x2="26" y2="262" stroke="rgba(125,211,252,0.9)" stroke-width="2.2" stroke-linecap="round"/>
        <line class="mlc-water-line" x1="50" y1="0" x2="40" y2="266" stroke="rgba(255,255,255,0.88)" stroke-width="2.4" stroke-linecap="round"/>
        <line class="mlc-water-line" x1="58" y1="0" x2="54" y2="268" stroke="rgba(56,189,248,0.9)" stroke-width="2.2" stroke-linecap="round"/>
        <line class="mlc-water-line" x1="65" y1="0" x2="65" y2="268" stroke="rgba(255,255,255,0.9)" stroke-width="2.6" stroke-linecap="round"/>
        <line class="mlc-water-line" x1="72" y1="0" x2="76" y2="268" stroke="rgba(56,189,248,0.9)" stroke-width="2.2" stroke-linecap="round"/>
        <line class="mlc-water-line" x1="80" y1="0" x2="90" y2="266" stroke="rgba(255,255,255,0.88)" stroke-width="2.4" stroke-linecap="round"/>
        <line class="mlc-water-line" x1="88" y1="0" x2="104" y2="262" stroke="rgba(125,211,252,0.9)" stroke-width="2.2" stroke-linecap="round"/>
        <circle class="mlc-water-drop" cx="28" cy="264" r="3.6" fill="rgba(224,242,254,0.92)"/>
        <circle class="mlc-water-drop" cx="48" cy="268" r="4.2" fill="rgba(186,230,253,0.92)" style="animation-delay:0.14s"/>
        <circle class="mlc-water-drop" cx="68" cy="268" r="4.0" fill="rgba(255,255,255,0.92)" style="animation-delay:0.26s"/>
        <circle class="mlc-water-drop" cx="88" cy="268" r="4.0" fill="rgba(186,230,253,0.92)" style="animation-delay:0.18s"/>
        <circle class="mlc-water-drop" cx="102" cy="264" r="3.5" fill="rgba(224,242,254,0.92)" style="animation-delay:0.08s"/>
      </svg>
    `;
    document.body.appendChild(streamEl);

    function stopShower() {
      isShowerOn = false;
      clearTimeout(showerTimer);
      showerTimer = null;
      clearInterval(foamTimer);
      foamTimer = null;
      streamEl.style.display = 'none';
      stopWaterSound();
      const gs = getGameState();
      if (gs) {
        gs.showerActive = false;
        gs.showerTimer = 0;
      }
      lastGameShowerActive = false;
      console.log('[shower] stopped -> isShowerOn =', isShowerOn);
    }

    function startShower() {
      isShowerOn = true;
      console.log('[shower] started -> isShowerOn =', isShowerOn);
      startWaterSound();

      clearInterval(foamTimer);
      foamTimer = setInterval(() => {
        if (!isShowerOn) return;
        const gs = getGameState();
        if (!gs) return;
        const cat = typeof gs.getSelectedCat === 'function' ? gs.getSelectedCat() : null;
        if (!cat) return;
        cat.hygiene = Math.min(100, (cat.hygiene || 0) + 4);
        if ((cat.foam || 0) > 0) {
          cat.foam = Math.max(0, cat.foam - 8);
        }
      }, 200);

      clearTimeout(showerTimer);
      showerTimer = setTimeout(() => {
        stopShower();
      }, 4000);

      syncShowerUI();
    }

    function toggleShower() {
      if (isShowerOn) {
        stopShower();
      } else {
        startShower();
      }
    }

    // 1. Bắt sự kiện click vào bất kỳ nút DOM nào có chữ "Xối Nước" / "Tắt vòi"
    document.addEventListener('click', (e) => {
      try {
        const btn = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!btn) return;
        const txt = (btn.textContent || '').toLowerCase();
        if (txt.includes('xối nước') || txt.includes('tắt vòi')) {
          toggleShower();
        }
      } catch (err) {}
    });

    // 2. Bắt pointerdown trên canvas khi bấm đúng nút "🚿 Xối Nước Tắm" hoặc đầu vòi hoa sen
    document.addEventListener('pointerdown', (e) => {
      try {
        const room = getActiveRoom();
        if (room !== 'bathroom' && room !== 'bath') return;
        const gc = document.getElementById('game-canvas') || document.querySelector('canvas');
        if (!gc || e.target !== gc) return;
        const mapped = (typeof window.mlcMapPoint === 'function') ? window.mlcMapPoint(e, gc) : null;
        const rect = mapped ? mapped.rect : gc.getBoundingClientRect();
        if (!rect || rect.width < 120 || rect.height < 120) return;
        const cx = mapped ? mapped.clientX : e.clientX;
        const cy = mapped ? mapped.clientY : e.clientY;
        const clickX = ((cx - rect.left) * 1280) / rect.width;
        const clickY = ((cy - rect.top) * 700) / rect.height;

        const isRinseBtn = (clickX >= 560 && clickX <= 720 && clickY >= 550 && clickY <= 600);
        const isShowerHead = (clickX >= 610 && clickX <= 670 && clickY >= 130 && clickY <= 185);
        if (isRinseBtn || isShowerHead) {
          if (isShowerOn) {
            e.preventDefault();
            e.stopPropagation();
            stopShower();
          } else {
            startShower();
          }
        }
      } catch (err) {}
    }, true);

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
          if (txt.includes('Tắm')) return 'bathroom';
        }
      } catch (e) {}
      return 'living';
    }

    function hookRoomSwitch() {
      try {
        if (typeof window.switchRoom === 'function' && !window.switchRoom.__mlcShowerHooked) {
          const origSwitch = window.switchRoom;
          const wrapped = function (roomName) {
            trackedRoom = roomName;
            if (roomName !== 'bathroom' && roomName !== 'bath' && isShowerOn) {
              stopShower();
            }
            const res = origSwitch.apply(this, arguments);
            setTimeout(syncShowerUI, 20);
            return res;
          };
          wrapped.__mlcShowerHooked = true;
          window.switchRoom = wrapped;
        }
        if (typeof window.setRoom === 'function' && !window.setRoom.__mlcShowerHooked) {
          const origSet = window.setRoom;
          const wrappedSet = function (roomName) {
            trackedRoom = roomName;
            if (roomName !== 'bathroom' && roomName !== 'bath' && isShowerOn) {
              stopShower();
            }
            const res = origSet.apply(this, arguments);
            setTimeout(syncShowerUI, 20);
            return res;
          };
          wrappedSet.__mlcShowerHooked = true;
          window.setRoom = wrappedSet;
        }
      } catch (e) {}
    }

    function syncShowerUI() {
      try {
        const room = getActiveRoom();
        const isBath = room === 'bathroom' || room === 'bath';
        const overlayOpen = document.body.classList.contains('mlc-overlay-open');
        const gc = document.getElementById('game-canvas') || document.querySelector('canvas');

        if (!isBath || overlayOpen || !gc) {
          if (isShowerOn) stopShower();
          foamEl.style.display = 'none';
          streamEl.style.display = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(gc) : gc.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) return;

        const sx = rect.width / 1280;
        const sy = rect.height / 700;

        // Chỉ bắt khi state.showerActive chuyển từ false -> true
        const gs = getGameState();
        const gameShowerNow = !!(gs && gs.showerActive);
        if (gameShowerNow && !lastGameShowerActive && !isShowerOn) {
          startShower();
        }
        lastGameShowerActive = gameShowerNow;

        // Bọt xà phòng trắng xóa nếu đang tắm hoặc có bọt
        const cat = (gs && typeof gs.getSelectedCat === 'function') ? gs.getSelectedCat() : null;
        const foamVal = cat ? (cat.foam || 0) : 0;
        if (foamVal > 0 || (cat && cat.state === 'BATH')) {
          const foamSvg = document.getElementById('mlc-bath-foam-svg');
          if (foamSvg) {
            foamSvg.setAttribute('width', String(Math.max(150, Math.round(350 * sx))));
            foamSvg.setAttribute('height', String(Math.max(52, Math.round(120 * sy))));
          }
          foamEl.style.left = `${Math.round(rect.left + 640 * sx)}px`;
          foamEl.style.top = `${Math.round(rect.top + 432 * sy)}px`;
          foamEl.style.opacity = String((foamVal > 0 ? Math.max(0.2, Math.min(1, foamVal / 85)) : 0.85).toFixed(2));
          foamEl.style.display = 'block';
        } else {
          foamEl.style.display = 'none';
        }

        // Tia nước xanh trắng phun từ đầu vòi (640, 162) xuống bồn tắm (640, 434)
        if (isShowerOn) {
          const streamSvg = document.getElementById('mlc-shower-stream-svg');
          if (streamSvg) {
            streamSvg.setAttribute('width', String(Math.max(52, Math.round(130 * sx))));
            streamSvg.setAttribute('height', String(Math.max(80, Math.round((436 - 162) * sy))));
          }
          streamEl.style.left = `${Math.round(rect.left + 640 * sx)}px`;
          streamEl.style.top = `${Math.round(rect.top + 162 * sy)}px`;
          streamEl.style.display = 'block';
        } else {
          streamEl.style.display = 'none';
        }
      } catch (e) {}
    }

    hookRoomSwitch();
    window.addEventListener('DOMContentLoaded', hookRoomSwitch);
    syncShowerUI();
    window.addEventListener('resize', syncShowerUI);
    setInterval(syncShowerUI, 750);
  } catch (e) {
    console.error('[bathroom_shower]', e);
  }
})();
