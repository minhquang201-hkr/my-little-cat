(() => {
  try {
    if (document.getElementById('mlc-dino-modal')) return;

    const PROG_KEY = 'mlc_dino_runner_v1';

    function loadProgress() {
      try {
        const raw = localStorage.getItem(PROG_KEY);
        const p = raw ? JSON.parse(raw) : {};
        return {
          raceUnlocked: Math.max(1, Math.min(12, Number(p.raceUnlocked) || 1)),
          raceBest: Math.max(0, Number(p.raceBest) || 0),
          dinoUnlocked: Math.max(1, Math.min(15, Number(p.dinoUnlocked || p.unlocked) || 1)),
          bestDist: Math.max(0, Number(p.bestDist) || 0)
        };
      } catch (e) {
        return { raceUnlocked: 1, raceBest: 0, dinoUnlocked: 1, bestDist: 0 };
      }
    }

    function saveProgress(p) {
      try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (e) {}
    }

    function giveReward(coins, xp, reason) {
      try {
        if (window.CatEconomy && typeof window.CatEconomy.addCoins === 'function') {
          window.CatEconomy.addCoins(coins);
        } else if (typeof state !== 'undefined' && state) {
          if (typeof state.addCoins === 'function') state.addCoins(coins);
          if (typeof state.save === 'function') state.save();
        }
        if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
        if (typeof window.MLC_addXP === 'function') window.MLC_addXP(xp, reason);
      } catch (e) { console.error(e); }
    }

    const style = document.createElement('style');
    style.id = 'mlc-dino-styles';
    style.textContent = `
      #mlc-dino-modal {
        position: fixed;
        inset: 0;
        z-index: 100020;
        background: rgba(15, 23, 42, 0.52);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        pointer-events: none;
      }
      #mlc-dino-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-dino-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 22px;
        padding: 14px 16px;
        width: 460px;
        max-width: 96vw;
        max-height: 92vh;
        overflow-y: auto;
        text-align: center;
        box-shadow: 0 22px 55px rgba(15, 23, 42, 0.28);
        font-family: inherit;
      }
      .mlc-dino-lvbar {
        display: flex;
        gap: 5px;
        overflow-x: auto;
        white-space: nowrap;
        padding: 4px 2px 8px;
        margin-bottom: 6px;
        scrollbar-width: thin;
      }
      .mlc-dino-lvpill {
        flex-shrink: 0;
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        font-family: inherit;
      }
      .mlc-dino-btn {
        border: none;
        border-radius: 12px;
        padding: 9px 12px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        user-select: none;
      }
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.id = 'mlc-dino-modal';
    modal.innerHTML = `
      <div class="mlc-dino-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span id="mlc-dino-title" style="font-size:15.5px;font-weight:900;color:#9D174D;">🎮 Mini-Game</span>
          <button id="mlc-dino-close" type="button" style="border:none;border-radius:999px;padding:5px 12px;background:#FFF1F2;color:#9D174D;font-family:inherit;font-size:12.5px;font-weight:900;cursor:pointer;">✕ Đóng</button>
        </div>

        <div id="mlc-dino-lvbar" class="mlc-dino-lvbar"></div>

        <div style="display:flex;justify-content:space-between;align-items:center;background:#FFF1F2;border:1.5px solid #FBCFE8;border-radius:12px;padding:7px 12px;margin-bottom:8px;font-size:12.5px;font-weight:900;color:#9D174D;">
          <span id="mlc-dino-stat1">📏 0m</span>
          <span id="mlc-dino-stat2" style="color:#0369A1;">⚡ 1.0x</span>
          <span id="mlc-dino-stat3" style="color:#D97706;">🏆 0</span>
        </div>

        <canvas id="mlc-dino-canvas" width="420" height="220" style="width:100%;border-radius:14px;border:2px solid #FBCFE8;background:#F8FAFC;touch-action:none;cursor:pointer;"></canvas>

        <div id="mlc-dino-msg" style="font-size:12px;font-weight:800;color:#475569;min-height:18px;margin:6px 0;"></div>

        <!-- Mobile controls (swapped by mode) -->
        <div id="mlc-ctrl-dino" style="display:none;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <button id="mlc-dino-jump-btn" type="button" class="mlc-dino-btn" style="background:linear-gradient(135deg,#38BDF8,#0EA5E9);color:#FFF;">Nhảy 🔼</button>
          <button id="mlc-dino-duck-btn" type="button" class="mlc-dino-btn" style="background:linear-gradient(135deg,#A78BFA,#8B5CF6);color:#FFF;">Cúi 🔽</button>
        </div>
        <div id="mlc-ctrl-race" style="display:none;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <button id="mlc-race-left-btn" type="button" class="mlc-dino-btn" style="background:linear-gradient(135deg,#F472B6,#EC4899);color:#FFF;font-size:16px;">◀</button>
          <button id="mlc-race-right-btn" type="button" class="mlc-dino-btn" style="background:linear-gradient(135deg,#F472B6,#EC4899);color:#FFF;font-size:16px;">▶</button>
        </div>

        <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
          <button id="mlc-dino-replay" type="button" class="mlc-dino-btn" style="background:#F472B6;color:#FFF;">🔄 Chơi lại</button>
          <button id="mlc-dino-next" type="button" class="mlc-dino-btn" style="display:none;background:#10B981;color:#FFF;">⏭ Màn tiếp</button>
          <button id="mlc-dino-skip" type="button" class="mlc-dino-btn" style="background:#FEF3C7;color:#B45309;">⏭ Qua màn (Test)</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const cv = document.getElementById('mlc-dino-canvas');
    const cCtx = cv.getContext('2d');

    let activeMode = 'dino'; // 'race' | 'dino'
    let curLv = 1;
    let rafId = null;
    let running = false;
    let ducking = false;
    let keyDownHandler = null;
    let keyUpHandler = null;

    function stopGame() {
      running = false;
      ducking = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (keyDownHandler) { window.removeEventListener('keydown', keyDownHandler); keyDownHandler = null; }
      if (keyUpHandler) { window.removeEventListener('keyup', keyUpHandler); keyUpHandler = null; }
      cv.onpointerdown = null;
    }

    function renderLvBar(total, unlocked, current, onPick) {
      const bar = document.getElementById('mlc-dino-lvbar');
      if (!bar) return;
      bar.innerHTML = '';
      for (let i = 1; i <= total; i++) {
        const ok = i <= unlocked;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mlc-dino-lvpill';
        b.disabled = !ok;
        b.style.cursor = ok ? 'pointer' : 'not-allowed';
        b.style.border = `2px solid ${i === current ? '#EC4899' : (ok ? '#A7F3D0' : '#E2E8F0')}`;
        b.style.background = i === current ? '#FCE7F3' : (ok ? '#ECFDF5' : '#F1F5F9');
        b.style.color = ok ? '#1E293B' : '#94A3B8';
        b.textContent = ok ? `Màn ${i}` : `🔒 ${i}`;
        if (ok) b.onclick = () => onPick(i);
        bar.appendChild(b);
      }
    }

    // ==================== GAME 1: ĐUA XE 3 LÀN (12 MÀN) ====================
    function completeRaceLevel(scoreVal) {
      stopGame();
      const p = loadProgress();
      if (curLv >= p.raceUnlocked && curLv < 12) p.raceUnlocked = curLv + 1;
      if (scoreVal > p.raceBest) p.raceBest = scoreVal;
      saveProgress(p);
      giveReward(30, 15, `Đua Xe 3 Làn Màn ${curLv}`);
      document.getElementById('mlc-dino-msg').innerHTML = `<span style="color:#059669;">🎉 Qua Màn ${curLv}! (+30 Xu, +15 XP)</span>`;
      document.getElementById('mlc-dino-next').style.display = curLv < 12 ? 'inline-block' : 'none';
      renderLvBar(12, p.raceUnlocked, curLv, startRaceLevel);
      injectCards();
    }

    function startRaceLevel(lv) {
      stopGame();
      activeMode = 'race';
      const p = loadProgress();
      curLv = Math.max(1, Math.min(12, lv || p.raceUnlocked));
      const goal = 50 + curLv * 20;
      const baseSpeed = 3.2 + (curLv - 1) * 0.28;
      const spawnGap = Math.max(24, 52 - curLv * 2.2);

      document.getElementById('mlc-ctrl-dino').style.display = 'none';
      document.getElementById('mlc-ctrl-race').style.display = 'grid';
      document.getElementById('mlc-dino-title').textContent = `🏎️ Đua Xe 3 Làn — Màn ${curLv}`;
      document.getElementById('mlc-dino-stat3').textContent = `🏆 ${p.raceBest}đ`;
      document.getElementById('mlc-dino-msg').textContent = 'Phím ◀ / ▶ (A / D) hoặc 2 nút dưới để né xe & ăn Xu 🪙!';
      document.getElementById('mlc-dino-next').style.display = 'none';
      renderLvBar(12, p.raceUnlocked, curLv, startRaceLevel);

      let lane = 1; // 0, 1, 2
      let score = 0;
      let tick = 0;
      let roadOffset = 0;
      const objs = [];
      const roadLeft = 90;
      const laneW = 80;
      const laneCenter = (l) => roadLeft + l * laneW + laneW / 2;
      running = true;

      function moveLeft() { if (running && lane > 0) lane--; }
      function moveRight() { if (running && lane < 2) lane++; }

      keyDownHandler = (e) => {
        if (!modal.classList.contains('open')) return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); moveLeft(); }
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); moveRight(); }
      };
      window.addEventListener('keydown', keyDownHandler);
      document.getElementById('mlc-race-left-btn').onclick = moveLeft;
      document.getElementById('mlc-race-right-btn').onclick = moveRight;

      function loop() {
        if (!running) return;
        tick++;
        roadOffset = (roadOffset + baseSpeed) % 36;

        if (tick % Math.round(spawnGap) === 0) {
          const rLane = Math.floor(Math.random() * 3);
          const isCoin = Math.random() < 0.45;
          const cars = ['🚙', '🚕', '🚓'];
          objs.push({
            lane: rLane,
            y: -24,
            coin: isCoin,
            icon: isCoin ? '🪙' : cars[Math.floor(Math.random() * cars.length)]
          });
        }

        document.getElementById('mlc-dino-stat1').textContent = `🎯 ${score}/${goal}đ`;
        document.getElementById('mlc-dino-stat2').textContent = `⚡ ${(baseSpeed / 3.2).toFixed(1)}x`;

        // Draw Grass & 3-Lane Road
        cCtx.fillStyle = '#A7F3D0';
        cCtx.fillRect(0, 0, cv.width, cv.height);
        cCtx.fillStyle = '#475569';
        cCtx.fillRect(roadLeft, 0, laneW * 3, cv.height);

        // Dashed lane dividers
        cCtx.strokeStyle = '#F8FAFC';
        cCtx.lineWidth = 3;
        cCtx.setLineDash([18, 18]);
        cCtx.lineDashOffset = -roadOffset;
        [1, 2].forEach(div => {
          cCtx.beginPath();
          cCtx.moveTo(roadLeft + div * laneW, 0);
          cCtx.lineTo(roadLeft + div * laneW, cv.height);
          cCtx.stroke();
        });
        cCtx.setLineDash([]);

        // Player Cat Car
        const px = laneCenter(lane);
        const py = cv.height - 34;
        cCtx.font = '30px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('🏎️', px, py);
        cCtx.font = '16px sans-serif';
        cCtx.fillText('🐱', px, py - 14);

        // Obstacles & Coins
        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          o.y += baseSpeed;
          const ox = laneCenter(o.lane);
          cCtx.font = '26px sans-serif';
          cCtx.fillText(o.icon, ox, o.y);

          if (o.lane === lane && Math.abs(o.y - py) < 26) {
            if (o.coin) {
              score += 10;
              objs.splice(i, 1);
              if (typeof sound !== 'undefined' && sound && sound.playCoin) sound.playCoin();
              if (score >= goal) {
                completeRaceLevel(score);
                return;
              }
              continue;
            } else {
              stopGame();
              const pr = loadProgress();
              if (score > pr.raceBest) { pr.raceBest = score; saveProgress(pr); }
              document.getElementById('mlc-dino-stat3').textContent = `🏆 ${pr.raceBest}đ`;
              document.getElementById('mlc-dino-msg').innerHTML = `<span style="color:#E11D48;">💥 Đụng xe cản ở ${score}đ! Bấm Chơi lại nhé!</span>`;
              injectCards();
              return;
            }
          }
          if (o.y > cv.height + 24) objs.splice(i, 1);
        }

        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }

    // ==================== GAME 2: MÈO NHẢY VƯỢT RÀO (15 MÀN) ====================
    function getDinoCfg(lv) {
      return {
        goal: 100 + lv * 25,
        speed: 4.0 + (lv - 1) * 0.25,
        birdChance: lv >= 3 ? Math.min(0.42, 0.14 + (lv - 3) * 0.025) : 0,
        spawnGap: Math.max(46, 82 - lv * 2.1)
      };
    }

    function completeDinoLevel(distVal) {
      stopGame();
      const p = loadProgress();
      if (curLv >= p.dinoUnlocked && curLv < 15) p.dinoUnlocked = curLv + 1;
      if (distVal > p.bestDist) p.bestDist = distVal;
      saveProgress(p);
      giveReward(30, 15, `Mèo Nhảy Vượt Rào Màn ${curLv}`);
      document.getElementById('mlc-dino-msg').innerHTML = `<span style="color:#059669;">🎉 Qua Màn ${curLv}! (+30 Xu, +15 XP)</span>`;
      document.getElementById('mlc-dino-next').style.display = curLv < 15 ? 'inline-block' : 'none';
      renderLvBar(15, p.dinoUnlocked, curLv, startDinoLevel);
      injectCards();
    }

    function startDinoLevel(lv) {
      stopGame();
      activeMode = 'dino';
      const p = loadProgress();
      curLv = Math.max(1, Math.min(15, lv || p.dinoUnlocked));
      const cfg = getDinoCfg(curLv);

      document.getElementById('mlc-ctrl-race').style.display = 'none';
      document.getElementById('mlc-ctrl-dino').style.display = 'grid';
      document.getElementById('mlc-dino-title').textContent = `🐱 Mèo Nhảy Vượt Rào — Màn ${curLv}`;
      document.getElementById('mlc-dino-stat3').textContent = `🏆 ${p.bestDist}m`;
      document.getElementById('mlc-dino-msg').textContent = 'PC: Space / ▲ Nhảy • ▼ Cúi | ĐT: Chạm hoặc bấm nút dưới';
      document.getElementById('mlc-dino-next').style.display = 'none';
      renderLvBar(15, p.dinoUnlocked, curLv, startDinoLevel);

      const GROUND_Y = 178;
      let catY = GROUND_Y;
      let vy = 0;
      let dist = 0;
      let speed = cfg.speed;
      let tick = 0;
      let nextSpawn = 45;
      const obstacles = [];
      running = true;

      function doJump() {
        if (!running) return;
        if (catY >= GROUND_Y - 1 && !ducking) {
          vy = -10.5;
          if (typeof sound !== 'undefined' && sound && sound.playPop) sound.playPop();
        }
      }

      keyDownHandler = (e) => {
        if (!modal.classList.contains('open')) return;
        if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); doJump(); }
        else if (e.code === 'ArrowDown') { e.preventDefault(); ducking = true; }
      };
      keyUpHandler = (e) => { if (e.code === 'ArrowDown') ducking = false; };
      window.addEventListener('keydown', keyDownHandler);
      window.addEventListener('keyup', keyUpHandler);

      cv.onpointerdown = doJump;
      document.getElementById('mlc-dino-jump-btn').onpointerdown = (e) => { e.preventDefault(); doJump(); };
      const duckBtn = document.getElementById('mlc-dino-duck-btn');
      duckBtn.onpointerdown = (e) => { e.preventDefault(); ducking = true; };
      duckBtn.onpointerup = () => { ducking = false; };
      duckBtn.onpointerleave = () => { ducking = false; };
      duckBtn.onpointercancel = () => { ducking = false; };

      function loop() {
        if (!running) return;
        tick++;
        dist += speed * 0.045;
        const distInt = Math.floor(dist);
        speed = Math.min(cfg.speed + 2.2, cfg.speed + dist * 0.004);

        document.getElementById('mlc-dino-stat1').textContent = `📏 ${distInt}m / ${cfg.goal}m`;
        document.getElementById('mlc-dino-stat2').textContent = `⚡ ${(speed / 4.0).toFixed(1)}x`;

        if (distInt >= cfg.goal) {
          completeDinoLevel(distInt);
          return;
        }

        if (tick >= nextSpawn) {
          nextSpawn = tick + cfg.spawnGap + Math.floor(Math.random() * 28);
          const isBird = Math.random() < cfg.birdChance;
          if (isBird) {
            const high = Math.random() < 0.5;
            obstacles.push({ x: cv.width + 24, y: high ? GROUND_Y - 30 : GROUND_Y - 18, w: 26, h: 20, icon: '🦅' });
          } else {
            const icons = ['🌵', '🎁', '🪵'];
            obstacles.push({ x: cv.width + 24, y: GROUND_Y, w: 22, h: 26, icon: icons[Math.floor(Math.random() * icons.length)] });
          }
        }

        vy += 0.56;
        catY = Math.min(GROUND_Y, catY + vy);

        const isNight = Math.floor(dist / 100) % 2 === 1;
        cCtx.fillStyle = isNight ? '#1E1B4B' : '#F8FAFC';
        cCtx.fillRect(0, 0, cv.width, cv.height);
        cCtx.fillStyle = isNight ? '#312E81' : '#E2E8F0';
        cCtx.fillRect(0, GROUND_Y + 12, cv.width, cv.height - (GROUND_Y + 12));
        cCtx.strokeStyle = isNight ? '#6366F1' : '#94A3B8';
        cCtx.lineWidth = 2;
        cCtx.beginPath(); cCtx.moveTo(0, GROUND_Y + 12); cCtx.lineTo(cv.width, GROUND_Y + 12); cCtx.stroke();

        const catX = 64;
        const catH = ducking && catY >= GROUND_Y - 1 ? 18 : 30;
        const catDrawY = ducking && catY >= GROUND_Y - 1 ? GROUND_Y + 4 : catY - 2;
        const legBob = (catY >= GROUND_Y - 1) ? Math.sin(tick * 0.45) * 3 : 0;

        cCtx.save();
        cCtx.font = ducking ? '24px sans-serif' : '30px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('🐱', catX, catDrawY + legBob * 0.3);
        if (catY >= GROUND_Y - 1) {
          cCtx.fillStyle = '#F472B6';
          cCtx.beginPath();
          cCtx.arc(catX - 7 + legBob, GROUND_Y + 11, 3, 0, Math.PI * 2);
          cCtx.arc(catX + 7 - legBob, GROUND_Y + 11, 3, 0, Math.PI * 2);
          cCtx.fill();
        }
        cCtx.restore();

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const ob = obstacles[i];
          ob.x -= speed;
          cCtx.font = '26px sans-serif';
          cCtx.textAlign = 'center';
          cCtx.textBaseline = 'middle';
          cCtx.fillText(ob.icon, ob.x, ob.y);

          if (Math.abs(ob.x - catX) < 18 && (catDrawY + catH / 2) > (ob.y - ob.h / 2 + 4) && (catDrawY - catH / 2) < (ob.y + ob.h / 2 - 4)) {
            stopGame();
            const pr = loadProgress();
            if (distInt > pr.bestDist) { pr.bestDist = distInt; saveProgress(pr); }
            document.getElementById('mlc-dino-stat3').textContent = `🏆 ${pr.bestDist}m`;
            document.getElementById('mlc-dino-msg').innerHTML = `<span style="color:#E11D48;">💥 Va phải ${ob.icon} ở ${distInt}m! Bấm Chơi lại nhé!</span>`;
            injectCards();
            return;
          }
          if (ob.x < -30) obstacles.splice(i, 1);
        }

        rafId = requestAnimationFrame(loop);
      }
      rafId = requestAnimationFrame(loop);
    }

    document.getElementById('mlc-dino-close').onclick = () => { stopGame(); modal.classList.remove('open'); };
    modal.onclick = (e) => { if (e.target === modal) { stopGame(); modal.classList.remove('open'); } };
    document.getElementById('mlc-dino-replay').onclick = () => {
      if (activeMode === 'race') startRaceLevel(curLv); else startDinoLevel(curLv);
    };
    document.getElementById('mlc-dino-next').onclick = () => {
      if (activeMode === 'race') startRaceLevel(Math.min(12, curLv + 1)); else startDinoLevel(Math.min(15, curLv + 1));
    };
    document.getElementById('mlc-dino-skip').onclick = () => {
      if (activeMode === 'race') completeRaceLevel(50 + curLv * 20);
      else completeDinoLevel(getDinoCfg(curLv).goal);
    };

    function injectCards() {
      try {
        const menu = document.getElementById('hub-view-menu');
        if (!menu) return;
        menu.querySelectorAll('[data-runner-pack="1"]').forEach(el => el.remove());
        const p = loadProgress();
        const cards = [
          {
            badge: 'Mới • 12 Màn',
            icon: '🏎️',
            title: 'Đua Xe 3 Làn',
            meta: `Né xe & ăn Xu vàng 🪙<br>🏆 Kỷ lục: <b>${p.raceBest}đ</b> (Màn ${p.raceUnlocked}/12)`,
            bg: '#FEF3C7',
            border: '#FDE68A',
            btnBg: '#F59E0B',
            fn: () => { modal.classList.add('open'); startRaceLevel(); }
          },
          {
            badge: 'Mới • 15 Màn',
            icon: '🦖🐱',
            title: 'Mèo Nhảy Vượt Rào',
            meta: `Kiểu Khủng Long Chrome<br>🏆 Kỷ lục: <b>${p.bestDist}m</b> (Màn ${p.dinoUnlocked}/15)`,
            bg: '#ECFDF5',
            border: '#A7F3D0',
            btnBg: '#10B981',
            fn: () => { modal.classList.add('open'); startDinoLevel(); }
          }
        ];
        cards.forEach(c => {
          const card = document.createElement('div');
          card.className = 'arcade-game-card';
          card.setAttribute('data-runner-pack', '1');
          card.style.background = c.bg;
          card.style.borderColor = c.border;
          card.style.padding = '10px';
          card.innerHTML = `
            <div>
              <div style="font-size:0.68rem; font-weight:900; color:#9D174D; background:rgba(255,255,255,0.85); display:inline-block; padding:2px 8px; border-radius:999px; margin-bottom:4px;">${c.badge}</div>
              <div class="arcade-card-icon" style="font-size:1.75rem;">${c.icon}</div>
              <div class="arcade-card-title" style="font-size:0.84rem; font-weight:900; color:#4A3E3D; margin-bottom:3px;">${c.title}</div>
              <div class="arcade-card-meta" style="font-size:0.70rem; color:#64748B; margin-bottom:8px;">${c.meta}</div>
            </div>
            <button type="button" class="btn-buy" style="width:100%; padding:6px 10px; font-size:0.78rem; background:${c.btnBg};">Chơi</button>
          `;
          card.querySelector('button').onclick = c.fn;
          menu.appendChild(card);
        });
      } catch (e) { console.error('injectCards error:', e); }
    }

    let runnerTimer = null;
    function scheduleInject() {
      try {
        if (runnerTimer) clearTimeout(runnerTimer);
        runnerTimer = setTimeout(() => { runnerTimer = null; injectCards(); }, 70);
      } catch (e) {}
    }

    if (typeof window.openGamesHub === 'function' && !window._runnerHubHooked) {
      window._runnerHubHooked = true;
      const origOpen = window.openGamesHub;
      window.openGamesHub = function () {
        const res = origOpen.apply(this, arguments);
        injectCards();
        return res;
      };
    }
    if (typeof window.backToGamesMenu === 'function' && !window._runnerBackHooked) {
      window._runnerBackHooked = true;
      const origBack = window.backToGamesMenu;
      window.backToGamesMenu = function () {
        const res = origBack.apply(this, arguments);
        injectCards();
        return res;
      };
    }
    if (typeof window.renderHubStages === 'function' && !window._runnerRenderHooked) {
      window._runnerRenderHooked = true;
      const origRender = window.renderHubStages;
      window.renderHubStages = function () {
        const res = origRender.apply(this, arguments);
        injectCards();
        return res;
      };
    }

    const puzzleBtn = document.getElementById('btn-open-puzzle');
    if (puzzleBtn) puzzleBtn.addEventListener('click', scheduleInject);
    const mgModalEl = document.getElementById('modal-minigames');
    if (mgModalEl) {
      mgModalEl.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('button')) scheduleInject();
      });
    }
    injectCards();
  } catch (e) {
    console.error('arcade_runner_pack.js error:', e);
  }
})();
