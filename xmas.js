(function () {
  try {
    if (document.getElementById('xmas-snow-canvas')) return;

    const CLAIM_KEY = 'mlc_xmas_claimed';
    const SNOW_KEY = 'mlc_xmas_snow';
    const TREE_KEY = 'mlc_xmas_tree';

    const style = document.createElement('style');
    style.id = 'xmas-styles';
    style.textContent = `
      #xmas-snow-canvas {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 5;
      }
      #xmas-decor-wrap {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 6;
      }
      #xmas-lights-bar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        display: flex;
        justify-content: space-around;
        padding: 2px 12px;
        pointer-events: none;
      }
      .xmas-bulb {
        width: 10px;
        height: 14px;
        border-radius: 50% 50% 60% 60%;
        pointer-events: none;
        animation: xmas-blink 1.4s infinite alternate;
      }
      .xmas-bulb:nth-child(3n+1) { background: #EF4444; box-shadow: 0 0 8px #EF4444; animation-delay: 0s; }
      .xmas-bulb:nth-child(3n+2) { background: #FACC15; box-shadow: 0 0 8px #FACC15; animation-delay: 0.45s; }
      .xmas-bulb:nth-child(3n)   { background: #22C55E; box-shadow: 0 0 8px #22C55E; animation-delay: 0.9s; }
      @keyframes xmas-blink {
        0% { opacity: 0.45; transform: scale(0.92); }
        100% { opacity: 1; transform: scale(1.08); }
      }
      #xmas-corner-tree {
        position: fixed;
        left: 14px;
        bottom: 90px;
        font-size: 40px;
        line-height: 1;
        pointer-events: none;
        filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.18));
      }
      #xmas-noel-btn {
        position: fixed;
        bottom: 92px;
        right: 14px;
        z-index: 8900;
        pointer-events: auto;
        cursor: pointer;
        padding: 7px 13px;
        border-radius: 999px;
        border: 2px solid #BBF7D0;
        background: linear-gradient(135deg, #FEF2F2, #ECFDF5);
        color: #B91C1C;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      }
      #xmas-modal {
        position: fixed;
        inset: 0;
        z-index: 9800;
        background: rgba(15, 23, 42, 0.45);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
      }
      #xmas-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .xmas-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 24px;
        padding: 22px 24px;
        width: 350px;
        max-width: 92vw;
        text-align: center;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
        font-family: inherit;
      }
      .xmas-btn {
        display: block;
        width: 100%;
        padding: 10px 14px;
        margin-top: 9px;
        border-radius: 14px;
        border: none;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 800;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);

    // 1. Canvas Snow Overlay (40 snowflakes, pointer-events: none, z-index: 5)
    const snowCanvas = document.createElement('canvas');
    snowCanvas.id = 'xmas-snow-canvas';
    document.body.appendChild(snowCanvas);
    const sCtx = snowCanvas.getContext('2d');

    let snowEnabled = localStorage.getItem(SNOW_KEY) !== '0';
    let treeEnabled = localStorage.getItem(TREE_KEY) !== '0';
    let snowRafId = null;

    const FLAKE_COUNT = 40;
    const flakes = [];
    function resizeSnow() {
      try {
        snowCanvas.width = window.innerWidth || 1280;
        snowCanvas.height = window.innerHeight || 720;
      } catch (e) { console.error(e); }
    }
    resizeSnow();
    window.addEventListener('resize', resizeSnow);

    for (let i = 0; i < FLAKE_COUNT; i++) {
      flakes.push({
        x: Math.random() * snowCanvas.width,
        y: Math.random() * snowCanvas.height,
        r: 1.8 + Math.random() * 2.6,
        vy: 0.45 + Math.random() * 0.75,
        vx: -0.25 + Math.random() * 0.5,
        alpha: 0.45 + Math.random() * 0.45
      });
    }

    function tickSnow() {
      try {
        if (!snowEnabled || document.hidden) {
          snowRafId = null;
          return;
        }
        const w = snowCanvas.width;
        const h = snowCanvas.height;
        sCtx.clearRect(0, 0, w, h);
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.vy;
          f.x += f.vx;
          if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
          if (f.x > w + 6) f.x = -6;
          if (f.x < -6) f.x = w + 6;
          sCtx.fillStyle = 'rgba(255, 255, 255, ' + f.alpha + ')';
          sCtx.beginPath();
          sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          sCtx.fill();
        }
        snowRafId = requestAnimationFrame(tickSnow);
      } catch (e) { console.error('xmas snow error:', e); }
    }

    // 2. Corner Tree & Blinking Lights Overlay (pointer-events: none)
    const decorWrap = document.createElement('div');
    decorWrap.id = 'xmas-decor-wrap';
    const lightsBar = document.createElement('div');
    lightsBar.id = 'xmas-lights-bar';
    for (let i = 0; i < 14; i++) {
      const b = document.createElement('span');
      b.className = 'xmas-bulb';
      lightsBar.appendChild(b);
    }
    const cornerTree = document.createElement('div');
    cornerTree.id = 'xmas-corner-tree';
    cornerTree.textContent = '🎄';
    decorWrap.appendChild(lightsBar);
    decorWrap.appendChild(cornerTree);
    document.body.appendChild(decorWrap);

    // 3. Floating Noel Button
    const noelBtn = document.createElement('button');
    noelBtn.id = 'xmas-noel-btn';
    noelBtn.type = 'button';
    noelBtn.textContent = '🎄 Noel';
    noelBtn.title = 'Sự Kiện Giáng Sinh';
    document.body.appendChild(noelBtn);

    // 4. Christmas Event Popup
    const modal = document.createElement('div');
    modal.id = 'xmas-modal';
    modal.innerHTML = `
      <div class="xmas-card">
        <div style="font-size:38px;margin-bottom:4px;">🎅🎄✨</div>
        <h3 style="margin:0 0 6px;color:#B91C1C;font-size:18px;font-weight:900;">Sự Kiện Giáng Sinh</h3>
        <p style="margin:0 0 12px;font-size:13px;color:#475569;">Chúc bạn &amp; bé mèo mùa Noel ấm áp!</p>
        <button id="xmas-btn-claim" type="button" class="xmas-btn" style="background:linear-gradient(135deg,#EF4444,#EC4899);color:#FFF;">🎁 Điểm Danh Nhận Quà (+100 Xu)</button>
        <button id="xmas-btn-snow" type="button" class="xmas-btn" style="background:#E0F2FE;color:#0369A1;">❄️ Tuyết rơi: Bật</button>
        <button id="xmas-btn-tree" type="button" class="xmas-btn" style="background:#DCFCE7;color:#15803D;">🎄 Cây thông &amp; Đèn: Bật</button>
        <button id="xmas-btn-bell" type="button" class="xmas-btn" style="background:#FEF3C7;color:#B45309;">🔔 Nhạc chuông Giáng sinh: Tắt</button>
        <button id="xmas-btn-close" type="button" class="xmas-btn" style="background:#F1F5F9;color:#475569;margin-top:12px;">Đóng</button>
      </div>
    `;
    document.body.appendChild(modal);

    // 5. Web Audio API Christmas Chime (default OFF)
    let bellTimer = null;
    let bellCtx = null;
    let bellOn = false;
    const jingleNotes = [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25, 0];
    let noteIdx = 0;

    function playChimeStep() {
      try {
        if (!bellOn) return;
        const freq = jingleNotes[noteIdx % jingleNotes.length];
        noteIdx++;
        if (freq > 0) {
          if (!bellCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) bellCtx = new AC();
          }
          if (bellCtx) {
            if (bellCtx.state === 'suspended') bellCtx.resume();
            const now = bellCtx.currentTime;
            const osc = bellCtx.createOscillator();
            const gain = bellCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.connect(gain);
            gain.connect(bellCtx.destination);
            osc.start(now);
            osc.stop(now + 0.36);
          }
        }
      } catch (e) { console.error('xmas bell error:', e); }
    }

    function getTodayStr() {
      return new Date().toISOString().slice(0, 10);
    }

    function syncUI() {
      try {
        snowCanvas.style.display = snowEnabled ? 'block' : 'none';
        if (snowEnabled && !snowRafId) snowRafId = requestAnimationFrame(tickSnow);
        if (!snowEnabled && snowRafId) {
          cancelAnimationFrame(snowRafId);
          snowRafId = null;
        }
        decorWrap.style.display = treeEnabled ? 'block' : 'none';

        const bSnow = document.getElementById('xmas-btn-snow');
        const bTree = document.getElementById('xmas-btn-tree');
        const bBell = document.getElementById('xmas-btn-bell');
        const bClaim = document.getElementById('xmas-btn-claim');

        if (bSnow) bSnow.textContent = snowEnabled ? '❄️ Tuyết rơi: Đang Bật' : '❄️ Tuyết rơi: Đang Tắt';
        if (bTree) bTree.textContent = treeEnabled ? '🎄 Cây thông & Đèn: Đang Bật' : '🎄 Cây thông & Đèn: Đang Tắt';
        if (bBell) bBell.textContent = bellOn ? '🔔 Nhạc chuông Giáng sinh: Đang Phát' : '🔔 Nhạc chuông Giáng sinh: Tắt';

        const claimedToday = localStorage.getItem(CLAIM_KEY) === getTodayStr();
        if (bClaim) {
          if (claimedToday) {
            bClaim.textContent = '✅ Đã Điểm Danh Hôm Nay (+100 Xu)';
            bClaim.disabled = true;
            bClaim.style.background = '#94A3B8';
            bClaim.style.cursor = 'default';
          } else {
            bClaim.textContent = '🎁 Điểm Danh Nhận Quà (+100 Xu)';
            bClaim.disabled = false;
            bClaim.style.background = 'linear-gradient(135deg,#EF4444,#EC4899)';
            bClaim.style.cursor = 'pointer';
          }
        }
      } catch (e) { console.error(e); }
    }

    noelBtn.onclick = function () {
      try {
        syncUI();
        modal.classList.add('open');
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-close').onclick = function () {
      try { modal.classList.remove('open'); } catch (e) { console.error(e); }
    };

    modal.onclick = function (e) {
      try { if (e.target === modal) modal.classList.remove('open'); } catch (e2) { console.error(e2); }
    };

    document.getElementById('xmas-btn-snow').onclick = function () {
      try {
        snowEnabled = !snowEnabled;
        localStorage.setItem(SNOW_KEY, snowEnabled ? '1' : '0');
        syncUI();
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-tree').onclick = function () {
      try {
        treeEnabled = !treeEnabled;
        localStorage.setItem(TREE_KEY, treeEnabled ? '1' : '0');
        syncUI();
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-bell').onclick = function () {
      try {
        bellOn = !bellOn;
        if (bellOn) {
          noteIdx = 0;
          playChimeStep();
          bellTimer = setInterval(playChimeStep, 380);
        } else if (bellTimer) {
          clearInterval(bellTimer);
          bellTimer = null;
        }
        syncUI();
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-claim').onclick = function () {
      try {
        const today = getTodayStr();
        if (localStorage.getItem(CLAIM_KEY) === today) return;
        localStorage.setItem(CLAIM_KEY, today);
        if (typeof state !== 'undefined' && state) {
          if (typeof state.addCoins === 'function') state.addCoins(100);
          if (typeof state.save === 'function') state.save();
        }
        if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
        if (typeof spawnToast === 'function') spawnToast('🎄 Điểm danh Noel thành công! +100 Xu!');
        syncUI();
      } catch (e) { console.error(e); }
    };

    syncUI();
  } catch (e) {
    console.error('xmas.js error:', e);
  }
})();
