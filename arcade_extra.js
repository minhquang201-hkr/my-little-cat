(() => {
  try {
    if (document.getElementById('mlc-ax-modal')) return;

    const BEST_KEY = 'mlc_arcade_extra_bests';

    function loadBests() {
      try {
        const raw = localStorage.getItem(BEST_KEY);
        return raw ? JSON.parse(raw) : { s13: 0, s14: 0, s15: 0, s16: 0 };
      } catch (e) {
        return { s13: 0, s14: 0, s15: 0, s16: 0 };
      }
    }

    function saveBest(key, val) {
      try {
        const b = loadBests();
        if (val > (Number(b[key]) || 0)) {
          b[key] = val;
          localStorage.setItem(BEST_KEY, JSON.stringify(b));
        }
        return b;
      } catch (e) {
        return loadBests();
      }
    }

    function grantCoinsAndXp(coins, xp, label) {
      try {
        const c = Math.max(0, Math.round(coins));
        if (c > 0 && typeof state !== 'undefined' && state) {
          if (typeof state.addCoins === 'function') state.addCoins(c);
          if (typeof state.save === 'function') state.save();
        }
        if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
        if (xp > 0 && typeof window.MLC_addXP === 'function') {
          window.MLC_addXP(xp, label);
        }
      } catch (e) { console.error(e); }
    }

    const style = document.createElement('style');
    style.id = 'mlc-ax-styles';
    style.textContent = `
      #mlc-ax-modal {
        position: fixed;
        inset: 0;
        z-index: 9900;
        background: rgba(15, 23, 42, 0.5);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
      }
      #mlc-ax-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-ax-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 24px;
        padding: 18px 20px;
        width: 420px;
        max-width: 95vw;
        text-align: center;
        box-shadow: 0 22px 55px rgba(15, 23, 42, 0.28);
        font-family: inherit;
      }
      .mlc-ax-hud {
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
      .mlc-ax-footer {
        display: flex;
        gap: 10px;
        margin-top: 10px;
      }
      .mlc-ax-btn {
        flex: 1;
        padding: 10px 14px;
        border: none;
        border-radius: 14px;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .mlc-ax-gift-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        margin: 14px 0;
      }
      .mlc-ax-gift-box {
        background: linear-gradient(135deg, #FFF1F2, #FEF3C7);
        border: 2px solid #FBCFE8;
        border-radius: 18px;
        padding: 18px 8px;
        font-size: 38px;
        cursor: pointer;
        transition: transform 0.15s ease;
      }
      .mlc-ax-gift-box:hover {
        transform: translateY(-3px);
      }
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.id = 'mlc-ax-modal';
    modal.innerHTML = `
      <div class="mlc-ax-card">
        <h3 id="mlc-ax-title" style="margin:0 0 8px;color:#9D174D;font-size:17px;font-weight:900;">🎮 Mini-Game</h3>
        <div class="mlc-ax-hud">
          <span id="mlc-ax-stat1">🏆 Điểm: 0</span>
          <span id="mlc-ax-stat2" style="color:#0369A1;">✨ Combo: 0</span>
          <span id="mlc-ax-stat3" style="color:#D97706;">⏱️ 30s</span>
        </div>
        <canvas id="mlc-ax-canvas" width="380" height="260" style="width:100%;border-radius:16px;border:2px solid #FBCFE8;background:#FFFDF8;touch-action:none;cursor:pointer;"></canvas>
        <div id="mlc-ax-gift-wrap" style="display:none;"></div>
        <div id="mlc-ax-hint" style="font-size:12px;color:#64748B;font-weight:700;margin-top:6px;"></div>
        <div class="mlc-ax-footer">
          <button id="mlc-ax-replay" type="button" class="mlc-ax-btn" style="background:linear-gradient(135deg,#F472B6,#FB7185);color:#FFF;">🔄 Chơi lại</button>
          <button id="mlc-ax-exit" type="button" class="mlc-ax-btn" style="background:#F1F5F9;color:#475569;">✖ Thoát</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const cv = document.getElementById('mlc-ax-canvas');
    const cCtx = cv.getContext('2d');
    const giftWrap = document.getElementById('mlc-ax-gift-wrap');

    let currentStage = 13;
    let rafId = null;
    let timerId = null;
    let keyHandler = null;

    function stopExtraGame() {
      try {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        if (timerId) { clearInterval(timerId); timerId = null; }
        if (keyHandler) {
          window.removeEventListener('keydown', keyHandler);
          keyHandler = null;
        }
        cv.onpointerdown = null;
      } catch (e) { console.error(e); }
    }

    function finishRound(bestKey, val, coins, xp, label, msg) {
      try {
        stopExtraGame();
        saveBest(bestKey, val);
        grantCoinsAndXp(coins, xp, label);
        document.getElementById('mlc-ax-hint').innerHTML = `<b style="color:#059669;">${msg} (+${coins} Xu${xp ? `, +${xp} XP` : ''})</b>`;
        appendExtraCards();
      } catch (e) { console.error(e); }
    }

    // ---- MÀN 13: MÈO GÕ PHÍM NHẠC (30s) ----
    function startPianoGame() {
      stopExtraGame();
      currentStage = 13;
      cv.style.display = 'block';
      giftWrap.style.display = 'none';
      document.getElementById('mlc-ax-title').textContent = '🎹 Màn 13: Mèo Gõ Phím Nhạc';
      document.getElementById('mlc-ax-hint').textContent = 'Bấm 4 làn dưới hoặc phím A / S / D / F khi nốt rơi vào vùng hồng!';

      let score = 0;
      let combo = 0;
      let timeLeft = 30;
      let tick = 0;
      const lanes = ['A', 'S', 'D', 'F'];
      const notes = [];
      const laneW = cv.width / 4;

      function updateHud() {
        document.getElementById('mlc-ax-stat1').textContent = `🏆 Điểm: ${score}`;
        document.getElementById('mlc-ax-stat2').textContent = `🔥 Combo: ${combo}`;
        document.getElementById('mlc-ax-stat3').textContent = `⏱️ ${timeLeft}s`;
      }
      updateHud();

      function hitLane(laneIdx) {
        if (timeLeft <= 0) return;
        let hitIdx = -1;
        for (let i = 0; i < notes.length; i++) {
          if (notes[i].lane === laneIdx && notes[i].y >= 175 && notes[i].y <= 250) {
            hitIdx = i;
            break;
          }
        }
        if (hitIdx >= 0) {
          notes.splice(hitIdx, 1);
          combo++;
          score += 10 + Math.min(20, combo * 2);
          if (typeof sound !== 'undefined' && sound && sound.playPop) sound.playPop();
        } else {
          combo = 0;
        }
        updateHud();
      }

      cv.onpointerdown = (e) => {
        const rect = cv.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (cv.width / rect.width);
        hitLane(Math.max(0, Math.min(3, Math.floor(x / laneW))));
      };
      keyHandler = (e) => {
        const k = (e.key || '').toUpperCase();
        const idx = lanes.indexOf(k);
        if (idx >= 0) hitLane(idx);
      };
      window.addEventListener('keydown', keyHandler);

      timerId = setInterval(() => {
        timeLeft--;
        updateHud();
        if (timeLeft <= 0) {
          const coins = Math.max(10, Math.round(score / 3));
          finishRound('s13', score, coins, 20, 'Mèo Gõ Phím Nhạc', `Hoàn thành! Điểm ${score}`);
        }
      }, 1000);

      function loop() {
        if (currentStage !== 13 || timeLeft <= 0) return;
        tick++;
        if (tick % 28 === 0) {
          notes.push({ lane: Math.floor(Math.random() * 4), y: -26, pink: Math.random() < 0.4 });
        }
        cCtx.clearRect(0, 0, cv.width, cv.height);

        // Draw 4 lanes & hit bar
        for (let i = 0; i < 4; i++) {
          cCtx.fillStyle = i % 2 === 0 ? '#FFF1F2' : '#FDF2F8';
          cCtx.fillRect(i * laneW, 0, laneW, cv.height);
          cCtx.strokeStyle = '#FBCFE8';
          cCtx.strokeRect(i * laneW, 0, laneW, cv.height);
        }
        cCtx.fillStyle = 'rgba(244, 114, 182, 0.25)';
        cCtx.fillRect(0, 195, cv.width, 40);

        for (let i = notes.length - 1; i >= 0; i--) {
          const n = notes[i];
          n.y += 3.2;
          cCtx.fillStyle = n.pink ? '#EC4899' : '#334155';
          cCtx.beginPath();
          cCtx.roundRect(n.lane * laneW + 10, n.y, laneW - 20, 26, 8);
          cCtx.fill();
          if (n.y > cv.height) {
            notes.splice(i, 1);
            combo = 0;
            updateHud();
          }
        }

        // Lane labels
        cCtx.font = 'bold 14px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.fillStyle = '#9D174D';
        for (let i = 0; i < 4; i++) {
          cCtx.fillText(lanes[i], i * laneW + laneW / 2, 220);
        }
        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }

    // ---- MÀN 14: MÈO CHẠY VƯỢT RÀO ----
    function startRunnerGame() {
      stopExtraGame();
      currentStage = 14;
      cv.style.display = 'block';
      giftWrap.style.display = 'none';
      document.getElementById('mlc-ax-title').textContent = '🏃 Màn 14: Mèo Chạy Vượt Rào';
      document.getElementById('mlc-ax-hint').textContent = 'Bấm chuột / chạm hoặc nhấn Space để mèo nhảy qua hộp quà & bụi cây!';

      let meters = 0;
      let catY = 205;
      let vy = 0;
      let speed = 4.0;
      let tick = 0;
      let alive = true;
      const obstacles = [];

      function updateHud() {
        document.getElementById('mlc-ax-stat1').textContent = `📏 Quãng đường: ${meters}m`;
        document.getElementById('mlc-ax-stat2').textContent = `⚡ Tốc độ: ${speed.toFixed(1)}x`;
        document.getElementById('mlc-ax-stat3').textContent = alive ? '🐱 Đang chạy' : '💥 Va chạm';
      }
      updateHud();

      function jump() {
        if (alive && catY >= 204) {
          vy = -10.8;
          if (typeof sound !== 'undefined' && sound && sound.playPop) sound.playPop();
        }
      }
      cv.onpointerdown = jump;
      keyHandler = (e) => { if (e.code === 'Space') { e.preventDefault(); jump(); } };
      window.addEventListener('keydown', keyHandler);

      timerId = setInterval(() => {
        if (!alive) return;
        meters += 3;
        speed = Math.min(7.5, speed + 0.08);
        updateHud();
      }, 250);

      function loop() {
        if (currentStage !== 14 || !alive) return;
        tick++;
        if (tick % 65 === 0) {
          obstacles.push({ x: cv.width + 20, icon: Math.random() < 0.5 ? '🎁' : '🌿' });
        }

        vy += 0.55;
        catY = Math.min(205, catY + vy);

        cCtx.clearRect(0, 0, cv.width, cv.height);
        // Sky & ground
        cCtx.fillStyle = '#E0F2FE';
        cCtx.fillRect(0, 0, cv.width, 225);
        cCtx.fillStyle = '#86EFAC';
        cCtx.fillRect(0, 225, cv.width, 35);

        // Draw Cat
        cCtx.font = '32px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('🐱', 70, catY);

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const ob = obstacles[i];
          ob.x -= speed;
          cCtx.font = '28px sans-serif';
          cCtx.fillText(ob.icon, ob.x, 210);

          if (Math.abs(ob.x - 70) < 22 && Math.abs(catY - 205) < 22) {
            alive = false;
            updateHud();
            const coins = Math.max(10, Math.round(meters / 2));
            finishRound('s14', meters, coins, 20, 'Mèo Chạy Vượt Rào', `Chạy được ${meters}m!`);
            return;
          }
          if (ob.x < -30) obstacles.splice(i, 1);
        }
        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }

    // ---- MÀN 15: THÁP BÁNH MÈO ----
    function startCakeTowerGame() {
      stopExtraGame();
      currentStage = 15;
      cv.style.display = 'block';
      giftWrap.style.display = 'none';
      document.getElementById('mlc-ax-title').textContent = '🍰 Màn 15: Tháp Bánh Mèo';
      document.getElementById('mlc-ax-hint').textContent = 'Bấm chuột / chạm hoặc Space để thả lát bánh chồng khít lên tầng dưới!';

      let score = 0;
      let floors = 1;
      let active = true;
      const stack = [{ x: 130, w: 120, col: '#F9A8D4' }];
      const colors = ['#F9A8D4', '#FDE68A', '#A7F3D0', '#BAE6FD', '#DDD6FE'];
      let mover = { x: 40, w: 120, dir: 1, speed: 3.1 };

      function updateHud() {
        document.getElementById('mlc-ax-stat1').textContent = `🏆 Điểm: ${score}`;
        document.getElementById('mlc-ax-stat2').textContent = `🍰 Tầng: ${floors}`;
        document.getElementById('mlc-ax-stat3').textContent = active ? 'Đang xếp' : 'Xong!';
      }
      updateHud();

      function dropCake() {
        if (!active) return;
        const top = stack[stack.length - 1];
        const left = Math.max(top.x, mover.x);
        const right = Math.min(top.x + top.w, mover.x + mover.w);
        const overlap = right - left;
        if (overlap <= 6) {
          active = false;
          updateHud();
          const coins = Math.max(10, score);
          finishRound('s15', score, coins, 20, 'Tháp Bánh Mèo', `Xếp ${floors} tầng (${score} điểm)!`);
          return;
        }
        const perfect = Math.abs(mover.x - top.x) <= 6;
        const newW = perfect ? top.w : overlap;
        const newX = perfect ? top.x : left;
        stack.push({ x: newX, w: newW, col: colors[stack.length % colors.length] });
        floors++;
        score += perfect ? 20 : 10;
        if (typeof sound !== 'undefined' && sound && sound.playPop) sound.playPop();
        mover = { x: 10, w: newW, dir: 1, speed: Math.min(6.2, mover.speed + 0.18) };
        updateHud();
      }

      cv.onpointerdown = dropCake;
      keyHandler = (e) => { if (e.code === 'Space') { e.preventDefault(); dropCake(); } };
      window.addEventListener('keydown', keyHandler);

      function loop() {
        if (currentStage !== 15 || !active) return;
        mover.x += mover.dir * mover.speed;
        if (mover.x <= 10) { mover.x = 10; mover.dir = 1; }
        if (mover.x + mover.w >= cv.width - 10) { mover.x = cv.width - 10 - mover.w; mover.dir = -1; }

        cCtx.clearRect(0, 0, cv.width, cv.height);
        const viewOffset = Math.max(0, (stack.length - 7) * 24);

        for (let i = 0; i < stack.length; i++) {
          const b = stack[i];
          const y = cv.height - 28 - i * 24 + viewOffset;
          cCtx.fillStyle = b.col;
          cCtx.beginPath();
          cCtx.roundRect(b.x, y, b.w, 22, 6);
          cCtx.fill();
        }
        const moverY = cv.height - 28 - stack.length * 24 + viewOffset;
        cCtx.fillStyle = '#FB7185';
        cCtx.beginPath();
        cCtx.roundRect(mover.x, moverY, mover.w, 22, 6);
        cCtx.fill();

        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }

    // ---- MÀN 16: MỞ HỘP QUÀ BÍ MẬT ----
    function startMysteryGiftGame() {
      stopExtraGame();
      currentStage = 16;
      cv.style.display = 'none';
      giftWrap.style.display = 'block';
      document.getElementById('mlc-ax-title').textContent = '🎁 Màn 16: Mở Hộp Quà Bí Mật';
      document.getElementById('mlc-ax-stat1').textContent = '🎁 Chọn 1 trong 3 hộp';
      document.getElementById('mlc-ax-stat2').textContent = '✨ May mắn';
      document.getElementById('mlc-ax-stat3').textContent = 'Noel 2026';
      document.getElementById('mlc-ax-hint').textContent = 'Bấm chọn 1 hộp quà bất kỳ để nhận phần thưởng bí mật!';

      let picked = false;
      const prizes = [
        { icon: '🟡', text: '+60 Xu Vàng', coins: 60, xp: 15 },
        { icon: '💎', text: '+100 Xu & +30 XP', coins: 100, xp: 30 },
        { icon: '🐟', text: '+45 Xu & Cá Hồi Ngon', coins: 45, xp: 25, feed: true }
      ].sort(() => Math.random() - 0.5);

      giftWrap.innerHTML = '<div class="mlc-ax-gift-grid">' +
        ['🎁', '🎀', '🎄'].map((ic, idx) => `<button type="button" class="mlc-ax-gift-box" data-idx="${idx}">${ic}</button>`).join('') +
        '</div>';

      giftWrap.querySelectorAll('.mlc-ax-gift-box').forEach(btn => {
        btn.onclick = () => {
          if (picked) return;
          picked = true;
          const idx = Number(btn.getAttribute('data-idx'));
          const p = prizes[idx];
          btn.innerHTML = `<div style="font-size:32px;">${p.icon}</div><div style="font-size:11px;font-weight:900;color:#9D174D;">${p.text}</div>`;
          if (p.feed && typeof state !== 'undefined' && state) {
            const cat = typeof state.getSelectedCat === 'function' ? state.getSelectedCat() : (state.cats && state.cats[0]);
            if (cat) cat.hunger = Math.min(100, (Number(cat.hunger) || 0) + 25);
            if (typeof updateHudUI === 'function') updateHudUI();
          }
          const b = loadBests();
          finishRound('s16', (Number(b.s16) || 0) + 1, p.coins, p.xp, 'Mở Hộp Quà Bí Mật', `Mở trúng: ${p.text}!`);
        };
      });
    }

    function openExtraStage(num) {
      try {
        modal.classList.add('open');
        if (num === 13) startPianoGame();
        else if (num === 14) startRunnerGame();
        else if (num === 15) startCakeTowerGame();
        else startMysteryGiftGame();
      } catch (e) { console.error(e); }
    }

    document.getElementById('mlc-ax-replay').onclick = () => openExtraStage(currentStage);
    document.getElementById('mlc-ax-exit').onclick = () => {
      stopExtraGame();
      modal.classList.remove('open');
    };
    modal.onclick = (e) => {
      if (e.target === modal) {
        stopExtraGame();
        modal.classList.remove('open');
      }
    };

    function appendExtraCards() {
      try {
        const menu = document.getElementById('hub-view-menu');
        if (!menu || menu.querySelector('[data-arcade-extra="1"]')) return;
        const b = loadBests();
        const extraStages = [
          { num: 13, icon: '🎹', title: 'Mèo Gõ Phím Nhạc', bg: '#FCE7F3', border: '#FBCFE8', best: `${b.s13 || 0}đ` },
          { num: 14, icon: '🏃', title: 'Mèo Chạy Vượt Rào', bg: '#DCFCE7', border: '#A7F3D0', best: `${b.s14 || 0}m` },
          { num: 15, icon: '🍰', title: 'Tháp Bánh Mèo', bg: '#FEF3C7', border: '#FDE68A', best: `${b.s15 || 0}đ` },
          { num: 16, icon: '🎁', title: 'Mở Hộp Quà Bí Mật', bg: '#E0F2FE', border: '#BAE6FD', best: `${b.s16 || 0} lần` }
        ];
        extraStages.forEach(st => {
          const card = document.createElement('div');
          card.className = 'arcade-game-card';
          card.setAttribute('data-arcade-extra', '1');
          card.style.background = st.bg;
          card.style.borderColor = st.border;
          card.style.padding = '10px';
          card.innerHTML = `
            <div>
              <div style="font-size:0.68rem; font-weight:900; color:#BE185D; background:rgba(255,255,255,0.85); display:inline-block; padding:2px 8px; border-radius:999px; margin-bottom:4px;">Màn ${st.num}</div>
              <div class="arcade-card-icon" style="font-size:1.75rem;">${st.icon}</div>
              <div class="arcade-card-title" style="font-size:0.84rem; font-weight:900; color:#4A3E3D; margin-bottom:3px;">${st.title}</div>
              <div class="arcade-card-meta" style="font-size:0.72rem; color:#64748B; margin-bottom:8px;">🏆 Kỷ lục: <b>${st.best}</b></div>
            </div>
            <button type="button" class="btn-buy" style="width:100%; padding:6px 10px; font-size:0.78rem; background:#F472B6;">Chơi</button>
          `;
          card.querySelector('button').onclick = () => openExtraStage(st.num);
          menu.appendChild(card);
        });
      } catch (e) { console.error('appendExtraCards error:', e); }
    }

    let appendTimer = null;
    function scheduleAppendExtraCards() {
      try {
        if (appendTimer) clearTimeout(appendTimer);
        appendTimer = setTimeout(() => {
          appendTimer = null;
          appendExtraCards();
        }, 60);
      } catch (e) { console.error(e); }
    }

    const puzzleBtn = document.getElementById('btn-open-puzzle');
    if (puzzleBtn) {
      puzzleBtn.addEventListener('click', scheduleAppendExtraCards);
    }
    const mgModalEl = document.getElementById('modal-minigames');
    if (mgModalEl) {
      mgModalEl.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('button')) {
          scheduleAppendExtraCards();
        }
      });
    }
  } catch (e) {
    console.error('arcade_extra.js error:', e);
  }
})();

