(function () {
  try {
    if (document.getElementById('mlc-mg-open-btn')) return;

    const COINS_BACKUP_KEY = 'mlc_minigame_coins';

    const style = document.createElement('style');
    style.id = 'mlc-minigames-styles';
    style.textContent = `
      #mlc-mg-open-btn {
        position: fixed;
        bottom: 92px;
        left: 14px;
        z-index: 8900;
        pointer-events: auto;
        cursor: pointer;
        padding: 7px 13px;
        border-radius: 999px;
        border: 2px solid #BAE6FD;
        background: linear-gradient(135deg, #E0F2FE, #FCE7F3);
        color: #0369A1;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      }
      #mlc-mg-modal {
        position: fixed;
        inset: 0;
        z-index: 9860;
        background: rgba(15, 23, 42, 0.45);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
      }
      #mlc-mg-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-mg-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 24px;
        padding: 20px 22px;
        width: 380px;
        max-width: 94vw;
        text-align: center;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
        font-family: inherit;
      }
      .mlc-mg-btn {
        display: block;
        width: 100%;
        padding: 10px 14px;
        margin-top: 9px;
        border-radius: 14px;
        border: none;
        font-family: inherit;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
      }
      .mlc-mg-hud {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #FFF1F2;
        border: 1.5px solid #FBCFE8;
        border-radius: 12px;
        padding: 8px 12px;
        margin-bottom: 10px;
        font-size: 13px;
        font-weight: 900;
        color: #9D174D;
      }
      #mlc-mg-whack-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        margin: 8px 0 12px;
      }
      .mlc-whack-hole {
        height: 70px;
        border-radius: 16px;
        border: 2px solid #FDE68A;
        background: #FFFBEB;
        font-size: 28px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        user-select: none;
      }
      .mlc-whack-hole:active {
        transform: scale(0.95);
      }
    `;
    document.head.appendChild(style);

    const openBtn = document.createElement('button');
    openBtn.id = 'mlc-mg-open-btn';
    openBtn.type = 'button';
    openBtn.textContent = '🎮 Mini-game';
    openBtn.title = 'Chơi Mini-game kiếm Xu';
    document.body.appendChild(openBtn);

    const modal = document.createElement('div');
    modal.id = 'mlc-mg-modal';
    modal.innerHTML = `
      <div class="mlc-mg-card">
        <!-- MENU -->
        <div id="mlc-mg-view-menu">
          <div style="font-size:34px;margin-bottom:4px;">🎮🐟🐹</div>
          <h3 style="margin:0 0 6px;color:#9D174D;font-size:18px;font-weight:900;">Mini-Game Kiếm Xu</h3>
          <p style="margin:0 0 12px;font-size:12.5px;color:#64748B;font-weight:700;">Mỗi lượt 30 giây • Tự động nhận Xu &amp; +20 XP!</p>
          <button id="mlc-mg-pick-catch" type="button" class="mlc-mg-btn" style="background:linear-gradient(135deg,#38BDF8,#0EA5E9);color:#FFF;">🐟 Hứng Cá Rơi (30s)</button>
          <button id="mlc-mg-pick-whack" type="button" class="mlc-mg-btn" style="background:linear-gradient(135deg,#F59E0B,#F97316);color:#FFF;">🐹 Đập Chuột 9 Ô (30s)</button>
          <button id="mlc-mg-close-menu" type="button" class="mlc-mg-btn" style="background:#F1F5F9;color:#475569;margin-top:12px;">Đóng</button>
        </div>

        <!-- GAME 1: CATCH FISH -->
        <div id="mlc-mg-view-catch" style="display:none;">
          <div class="mlc-mg-hud">
            <span>🐟 Điểm: <b id="mlc-catch-score">0</b></span>
            <span>⏱️ <b id="mlc-catch-time">30</b>s</span>
          </div>
          <canvas id="mlc-mg-catch-canvas" width="336" height="230" style="width:100%;border-radius:14px;border:2px solid #BAE6FD;background:linear-gradient(180deg,#E0F2FE,#F0F9FF);touch-action:none;cursor:ew-resize;"></canvas>
          <div style="font-size:11.5px;color:#64748B;font-weight:700;margin:6px 0;">Di chuyển chuột / chạm để hứng 🐟 (+5) &amp; 🐠 (+10), né 💣 (-5)</div>
          <button id="mlc-mg-back-catch" type="button" class="mlc-mg-btn" style="background:#F1F5F9;color:#475569;">Đóng</button>
        </div>

        <!-- GAME 2: WHACK A MOLE -->
        <div id="mlc-mg-view-whack" style="display:none;">
          <div class="mlc-mg-hud">
            <span>🐹 Điểm: <b id="mlc-whack-score">0</b></span>
            <span>⏱️ <b id="mlc-whack-time">30</b>s</span>
          </div>
          <div id="mlc-mg-whack-grid"></div>
          <div style="font-size:11.5px;color:#64748B;font-weight:700;margin-bottom:6px;">Bấm nhanh 🐹 (+5) &amp; 👑 (+10), tránh 💣 (-5)!</div>
          <button id="mlc-mg-back-whack" type="button" class="mlc-mg-btn" style="background:#F1F5F9;color:#475569;">Đóng</button>
        </div>

        <!-- RESULT -->
        <div id="mlc-mg-view-result" style="display:none;">
          <div style="font-size:40px;margin-bottom:4px;">🏆✨</div>
          <h3 style="margin:0 0 8px;color:#9D174D;font-size:18px;font-weight:900;">Hết Giờ!</h3>
          <div style="background:#FFF1F2;border:2px solid #FBCFE8;border-radius:14px;padding:12px;margin-bottom:12px;font-size:14px;font-weight:800;color:#831843;">
            <div>🎯 Điểm số: <b id="mlc-res-score">0</b></div>
            <div style="margin-top:4px;color:#B45309;">🟡 Thưởng: +<b id="mlc-res-coins">0</b> Xu &amp; +20 XP</div>
          </div>
          <button id="mlc-mg-replay" type="button" class="mlc-mg-btn" style="background:linear-gradient(135deg,#F472B6,#FB7185);color:#FFF;">🔄 Chơi lại</button>
          <button id="mlc-mg-to-menu" type="button" class="mlc-mg-btn" style="background:#E0F2FE;color:#0369A1;">← Chọn trò khác</button>
          <button id="mlc-mg-close-res" type="button" class="mlc-mg-btn" style="background:#F1F5F9;color:#475569;">Đóng</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    let activeGame = null; // 'catch' | 'whack'
    let catchRafId = null;
    let gameTimerId = null;
    let whackSpawnId = null;

    function stopAll() {
      try {
        if (catchRafId) { cancelAnimationFrame(catchRafId); catchRafId = null; }
        if (gameTimerId) { clearInterval(gameTimerId); gameTimerId = null; }
        if (whackSpawnId) { clearInterval(whackSpawnId); whackSpawnId = null; }
      } catch (e) { console.error(e); }
    }

    function showView(viewId) {
      ['mlc-mg-view-menu', 'mlc-mg-view-catch', 'mlc-mg-view-whack', 'mlc-mg-view-result'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = (id === viewId) ? 'block' : 'none';
      });
    }

    function closeModal() {
      try {
        stopAll();
        modal.classList.remove('open');
      } catch (e) { console.error(e); }
    }

    function awardRewards(score) {
      try {
        const cleanScore = Math.max(0, Number(score) || 0);
        const coins = cleanScore * 2;

        // Backup coins in localStorage
        const prevBackup = Number(localStorage.getItem(COINS_BACKUP_KEY)) || 0;
        localStorage.setItem(COINS_BACKUP_KEY, String(prevBackup + coins));

        // Add coins to main game state
        if (typeof state !== 'undefined' && state) {
          if (typeof state.addCoins === 'function') state.addCoins(coins);
          if (typeof state.save === 'function') state.save();
        }
        if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
        if (typeof window.MLC_addXP === 'function') window.MLC_addXP(20, 'Chơi mini-game');

        document.getElementById('mlc-res-score').textContent = String(cleanScore);
        document.getElementById('mlc-res-coins').textContent = String(coins);
        showView('mlc-mg-view-result');
      } catch (e) { console.error(e); }
    }

    // ---- GAME 1: CATCH FISH (30s) ----
    function startCatchGame() {
      try {
        stopAll();
        activeGame = 'catch';
        showView('mlc-mg-view-catch');

        const cv = document.getElementById('mlc-mg-catch-canvas');
        const cCtx = cv.getContext('2d');
        const scoreEl = document.getElementById('mlc-catch-score');
        const timeEl = document.getElementById('mlc-catch-time');

        let score = 0;
        let timeLeft = 30;
        let basketX = cv.width / 2;
        let items = [];
        let spawnTick = 0;

        scoreEl.textContent = '0';
        timeEl.textContent = '30';

        function setBasketFromClient(clientX) {
          const rect = cv.getBoundingClientRect();
          if (rect.width <= 0) return;
          const x = (clientX - rect.left) * (cv.width / rect.width);
          basketX = Math.max(28, Math.min(cv.width - 28, x));
        }
        cv.onpointermove = function (e) { setBasketFromClient(e.clientX); };
        cv.onpointerdown = function (e) { setBasketFromClient(e.clientX); };

        gameTimerId = setInterval(function () {
          try {
            timeLeft--;
            timeEl.textContent = String(Math.max(0, timeLeft));
            if (timeLeft <= 0) {
              stopAll();
              awardRewards(score);
            }
          } catch (e) { console.error(e); }
        }, 1000);

        function loop() {
          try {
            if (activeGame !== 'catch' || timeLeft <= 0) return;
            spawnTick++;
            if (spawnTick % 26 === 0) {
              const r = Math.random();
              const kind = r < 0.20 ? 'bomb' : (r < 0.42 ? 'gold' : 'fish');
              items.push({
                x: 20 + Math.random() * (cv.width - 40),
                y: -14,
                vy: 2.2 + Math.random() * 1.5,
                kind
              });
            }

            cCtx.clearRect(0, 0, cv.width, cv.height);

            // Update & draw falling items
            for (let i = items.length - 1; i >= 0; i--) {
              const it = items[i];
              it.y += it.vy;
              cCtx.font = '24px sans-serif';
              cCtx.textAlign = 'center';
              cCtx.textBaseline = 'middle';
              cCtx.fillText(it.kind === 'bomb' ? '💣' : (it.kind === 'gold' ? '🐠' : '🐟'), it.x, it.y);

              // Check basket catch
              if (it.y >= cv.height - 34 && it.y <= cv.height - 8 && Math.abs(it.x - basketX) <= 30) {
                score = Math.max(0, score + (it.kind === 'bomb' ? -5 : (it.kind === 'gold' ? 10 : 5)));
                scoreEl.textContent = String(score);
                items.splice(i, 1);
                continue;
              }
              if (it.y > cv.height + 20) items.splice(i, 1);
            }

            // Draw basket
            cCtx.font = '32px sans-serif';
            cCtx.textAlign = 'center';
            cCtx.textBaseline = 'middle';
            cCtx.fillText('🧺', basketX, cv.height - 20);

            catchRafId = requestAnimationFrame(loop);
          } catch (e) { console.error(e); }
        }
        catchRafId = requestAnimationFrame(loop);
      } catch (e) { console.error(e); }
    }

    // ---- GAME 2: WHACK A MOLE (30s) ----
    function startWhackGame() {
      try {
        stopAll();
        activeGame = 'whack';
        showView('mlc-mg-view-whack');

        const grid = document.getElementById('mlc-mg-whack-grid');
        const scoreEl = document.getElementById('mlc-whack-score');
        const timeEl = document.getElementById('mlc-whack-time');

        let score = 0;
        let timeLeft = 30;
        const holes = new Array(9).fill(null);

        scoreEl.textContent = '0';
        timeEl.textContent = '30';

        function renderGrid() {
          grid.innerHTML = '';
          for (let i = 0; i < 9; i++) {
            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'mlc-whack-hole';
            const t = holes[i];
            cell.textContent = t === 'bomb' ? '💣' : (t === 'king' ? '👑' : (t === 'mouse' ? '🐹' : '🕳️'));
            cell.onclick = function () {
              try {
                const cur = holes[i];
                if (!cur) return;
                score = Math.max(0, score + (cur === 'bomb' ? -5 : (cur === 'king' ? 10 : 5)));
                holes[i] = null;
                scoreEl.textContent = String(score);
                renderGrid();
              } catch (e) { console.error(e); }
            };
            grid.appendChild(cell);
          }
        }
        renderGrid();

        whackSpawnId = setInterval(function () {
          try {
            holes.fill(null);
            const count = Math.random() < 0.4 ? 2 : 1;
            for (let k = 0; k < count; k++) {
              const idx = Math.floor(Math.random() * 9);
              const r = Math.random();
              holes[idx] = r < 0.22 ? 'bomb' : (r < 0.38 ? 'king' : 'mouse');
            }
            renderGrid();
          } catch (e) { console.error(e); }
        }, 720);

        gameTimerId = setInterval(function () {
          try {
            timeLeft--;
            timeEl.textContent = String(Math.max(0, timeLeft));
            if (timeLeft <= 0) {
              stopAll();
              awardRewards(score);
            }
          } catch (e) { console.error(e); }
        }, 1000);
      } catch (e) { console.error(e); }
    }

    openBtn.onclick = function () {
      try {
        stopAll();
        showView('mlc-mg-view-menu');
        modal.classList.add('open');
      } catch (e) { console.error(e); }
    };

    document.getElementById('mlc-mg-pick-catch').onclick = startCatchGame;
    document.getElementById('mlc-mg-pick-whack').onclick = startWhackGame;
    document.getElementById('mlc-mg-close-menu').onclick = closeModal;
    document.getElementById('mlc-mg-back-catch').onclick = closeModal;
    document.getElementById('mlc-mg-back-whack').onclick = closeModal;
    document.getElementById('mlc-mg-close-res').onclick = closeModal;
    document.getElementById('mlc-mg-to-menu').onclick = function () {
      stopAll();
      showView('mlc-mg-view-menu');
    };
    document.getElementById('mlc-mg-replay').onclick = function () {
      if (activeGame === 'whack') startWhackGame();
      else startCatchGame();
    };
    modal.onclick = function (e) {
      if (e.target === modal) closeModal();
    };
  } catch (e) {
    console.error('minigames.js error:', e);
  }
})();

