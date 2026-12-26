(() => {
  try {
    if (document.getElementById('mlc-mgp-modal')) return;

    const PROG_KEY = 'mlc_mgp_progress';

    function loadProg() {
      try {
        const raw = localStorage.getItem(PROG_KEY);
        const p = raw ? JSON.parse(raw) : {};
        return {
          xo: Math.max(1, Math.min(20, Number(p.xo) || 1)),
          xoCleared: Array.isArray(p.xoCleared) ? p.xoCleared : [],
          pika: Math.max(1, Math.min(15, Number(p.pika) || 1))
        };
      } catch (e) {
        return { xo: 1, xoCleared: [], pika: 1 };
      }
    }

    function saveProg(p) {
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
    style.id = 'mlc-mgp-styles';
    style.textContent = `
      #mlc-mgp-modal {
        position: fixed;
        inset: 0;
        z-index: 100000;
        background: rgba(15, 23, 42, 0.5);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        pointer-events: none;
      }
      #mlc-mgp-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-mgp-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 22px;
        padding: 14px 16px;
        width: 430px;
        max-width: 96vw;
        max-height: 92vh;
        overflow-y: auto;
        text-align: center;
        box-shadow: 0 22px 55px rgba(15, 23, 42, 0.28);
        font-family: inherit;
      }
      .mlc-mgp-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }
      .mlc-mgp-close {
        border: none;
        border-radius: 999px;
        padding: 5px 12px;
        background: #FFF1F2;
        color: #9D174D;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 900;
        cursor: pointer;
      }
      .mlc-mgp-lvbar {
        display: flex;
        gap: 5px;
        overflow-x: auto;
        white-space: nowrap;
        padding: 4px 2px 8px;
        margin-bottom: 8px;
        scrollbar-width: thin;
      }
      .mlc-mgp-lvpill {
        flex-shrink: 0;
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        font-family: inherit;
      }
      .mlc-mgp-btn {
        border: none;
        border-radius: 12px;
        padding: 8px 12px;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .mlc-xo-lvgrid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 5px;
        margin-bottom: 8px;
        max-height: 145px;
        overflow-y: auto;
        padding: 2px;
      }
      .mlc-xo-lvcard {
        border: 1.5px solid #FBCFE8;
        background: #FFFDF9;
        color: #831843;
        border-radius: 10px;
        padding: 4px 2px;
        font-size: 10px;
        font-weight: 800;
        cursor: pointer;
        line-height: 1.2;
      }
      .mlc-xo-lvcard.active {
        background: linear-gradient(135deg, #EC4899, #F43F5E);
        color: #FFF;
        border-color: transparent;
      }
      .mlc-xo-lvcard.cleared {
        background: #ECFDF5;
        border-color: #6EE7B7;
        color: #065F46;
      }
      .mlc-xo-lvcard.locked {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .mlc-xo-grid {
        display: grid;
        grid-template-columns: repeat(var(--board-size, 3), 1fr);
        gap: 4px;
        margin: 8px auto;
        width: 100%;
        max-width: 330px;
      }
      .mlc-xo-cell {
        aspect-ratio: 1 / 1;
        border-radius: 10px;
        border: 2px solid #FBCFE8;
        background: #FFF8FA;
        font-size: clamp(13px, 3.8vw, 24px);
        font-weight: 900;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        transition: transform 0.1s ease, background 0.15s ease;
      }
      .mlc-xo-cell.win {
        background: #DCFCE7 !important;
        border-color: #22C55E !important;
        box-shadow: 0 0 10px rgba(34, 197, 94, 0.45);
      }
      .mlc-pika-wrap {
        position: relative;
        display: inline-block;
        max-width: 100%;
        margin: 4px auto;
      }
      .mlc-pika-grid {
        display: grid;
        gap: 4px;
        background: #FFF1F2;
        padding: 6px;
        border-radius: 14px;
        border: 2px solid #FBCFE8;
      }
      .mlc-pika-tile {
        width: 100%;
        aspect-ratio: 1;
        border-radius: 8px;
        border: 1.5px solid #FBCFE8;
        background: #FFFFFF;
        font-size: clamp(14px, 3.8vw, 22px);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        user-select: none;
      }
      .mlc-pika-tile.sel {
        border-color: #EC4899;
        background: #FCE7F3;
        transform: scale(1.06);
      }
      .mlc-pika-tile.hint {
        border-color: #F59E0B;
        background: #FEF3C7;
      }
      .mlc-pika-tile.empty {
        visibility: hidden;
        pointer-events: none;
      }
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.id = 'mlc-mgp-modal';
    modal.innerHTML = `
      <div class="mlc-mgp-card">
        <div class="mlc-mgp-head">
          <span id="mlc-mgp-title" style="font-size:16px;font-weight:900;color:#9D174D;">🎮 Trò Chơi Mới</span>
          <button id="mlc-mgp-close" type="button" class="mlc-mgp-close">✕ Đóng</button>
        </div>

        <!-- MENU -->
        <div id="mlc-mgp-menu">
          <p style="margin:0 0 12px;font-size:12.5px;color:#64748B;font-weight:700;">Chọn 1 trong 2 trò chơi trí tuệ để kiếm Xu &amp; XP:</p>
          <button id="mlc-mgp-pick-xo" type="button" class="mlc-mgp-btn" style="width:100%;padding:12px;background:linear-gradient(135deg,#F472B6,#EC4899);color:#FFF;margin-bottom:10px;font-size:14px;">❌⭕ Cờ X/O (20 Màn • Thưởng theo cấp)</button>
          <button id="mlc-mgp-pick-pika" type="button" class="mlc-mgp-btn" style="width:100%;padding:12px;background:linear-gradient(135deg,#38BDF8,#0EA5E9);color:#FFF;font-size:14px;">⚡ Pikachu Nối Hình (15 Màn • +50 Xu, +25 XP)</button>
        </div>

        <!-- GAME 1: X/O (20 MÀN) -->
        <div id="mlc-mgp-xo" style="display:none;">
          <div id="mlc-xo-lvbar" class="mlc-xo-lvgrid"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;font-size:12px;font-weight:800;color:#831843;">
            <span id="mlc-xo-status" style="text-align:left;">Lượt của bạn (❌)</span>
            <span id="mlc-xo-turn-timer" style="white-space:nowrap;color:#E11D48;"></span>
          </div>
          <div id="mlc-xo-grid" class="mlc-xo-grid"></div>
          <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:8px;">
            <button id="mlc-xo-back" type="button" class="mlc-mgp-btn" style="background:#F1F5F9;color:#475569;">← Menu</button>
            <button id="mlc-xo-replay" type="button" class="mlc-mgp-btn" style="background:#F472B6;color:#FFF;">🔄 Chơi lại</button>
            <button id="mlc-xo-skip" type="button" class="mlc-mgp-btn" style="background:#FEF3C7;color:#B45309;">⏭ Qua màn (Test)</button>
          </div>
        </div>

        <!-- GAME 2: PIKACHU -->
        <div id="mlc-mgp-pika" style="display:none;">
          <div id="mlc-pika-lvbar" class="mlc-mgp-lvbar"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;color:#0369A1;margin-bottom:4px;">
            <span id="mlc-pika-info">Màn 1 (4×4)</span>
            <span id="mlc-pika-timer">⏱️ 60s</span>
          </div>
          <div style="width:100%;height:7px;border-radius:999px;background:#E0F2FE;overflow:hidden;margin-bottom:6px;">
            <div id="mlc-pika-bar" style="height:100%;width:100%;background:linear-gradient(90deg,#38BDF8,#0EA5E9);transition:width 0.3s;"></div>
          </div>
          <div class="mlc-pika-wrap" id="mlc-pika-wrap">
            <div id="mlc-pika-grid" class="mlc-pika-grid"></div>
            <svg id="mlc-pika-svg" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;"></svg>
          </div>
          <div id="mlc-pika-msg" style="font-size:12px;font-weight:800;color:#059669;min-height:18px;margin-top:4px;"></div>
          <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px;">
            <button id="mlc-pika-back" type="button" class="mlc-mgp-btn" style="background:#F1F5F9;color:#475569;">← Menu</button>
            <button id="mlc-pika-hint" type="button" class="mlc-mgp-btn" style="background:#FEF3C7;color:#B45309;">💡 Gợi ý</button>
            <button id="mlc-pika-shuffle" type="button" class="mlc-mgp-btn" style="background:#E0F2FE;color:#0369A1;">🔀 Đổi chỗ</button>
            <button id="mlc-pika-skip" type="button" class="mlc-mgp-btn" style="background:#FCE7F3;color:#9D174D;">⏭ Qua màn (Test)</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    let pikaTimerId = null;
    let xoTurnTimerId = null;

    function stopTimers() {
      if (pikaTimerId) { clearInterval(pikaTimerId); pikaTimerId = null; }
      if (xoTurnTimerId) { clearInterval(xoTurnTimerId); xoTurnTimerId = null; }
    }

    function showSection(sec) {
      stopTimers();
      document.getElementById('mlc-mgp-menu').style.display = sec === 'menu' ? 'block' : 'none';
      document.getElementById('mlc-mgp-xo').style.display = sec === 'xo' ? 'block' : 'none';
      document.getElementById('mlc-mgp-pika').style.display = sec === 'pika' ? 'block' : 'none';
      document.getElementById('mlc-mgp-title').textContent =
        sec === 'xo' ? '❌⭕ Cờ X/O (20 Màn)' : (sec === 'pika' ? '⚡ Pikachu Nối Hình (15 Màn)' : '🎮 Trò Chơi Mới');
    }

    function closeModal() {
      stopTimers();
      modal.classList.remove('open');
    }

    function renderLvBar(elId, total, unlocked, current, onPick) {
      const bar = document.getElementById(elId);
      if (!bar) return;
      bar.innerHTML = '';
      for (let i = 1; i <= total; i++) {
        const ok = i <= unlocked;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mlc-mgp-lvpill';
        btn.disabled = !ok;
        btn.style.cursor = ok ? 'pointer' : 'not-allowed';
        btn.style.border = `2px solid ${i === current ? '#EC4899' : (ok ? '#A7F3D0' : '#E2E8F0')}`;
        btn.style.background = i === current ? '#FCE7F3' : (ok ? '#ECFDF5' : '#F1F5F9');
        btn.style.color = ok ? '#1E293B' : '#94A3B8';
        btn.textContent = ok ? `Màn ${i}` : `🔒 ${i}`;
        if (ok) btn.onclick = () => onPick(i);
        bar.appendChild(btn);
      }
    }

    // ==================== GAME 1: CỜ X/O (20 MÀN) ====================
    const LEVELS = [
      { lv: 1, size: 3, win: 3, ai: 'random', turnTime: 0, coins: 20, xp: 12 },
      { lv: 2, size: 3, win: 3, ai: 'random', turnTime: 0, coins: 22, xp: 12 },
      { lv: 3, size: 3, win: 3, ai: 'medium', turnTime: 0, coins: 26, xp: 15 },
      { lv: 4, size: 3, win: 3, ai: 'medium', turnTime: 0, coins: 28, xp: 15 },
      { lv: 5, size: 3, win: 3, ai: 'minimax', turnTime: 0, coins: 50, xp: 25, boss: true },
      { lv: 6, size: 4, win: 3, ai: 'easy_med', turnTime: 0, coins: 32, xp: 18 },
      { lv: 7, size: 4, win: 3, ai: 'easy_med', turnTime: 0, coins: 34, xp: 18 },
      { lv: 8, size: 4, win: 4, ai: 'medium', turnTime: 0, coins: 38, xp: 20 },
      { lv: 9, size: 4, win: 4, ai: 'medium', turnTime: 0, coins: 40, xp: 22 },
      { lv: 10, size: 4, win: 4, ai: 'ab2', turnTime: 0, coins: 65, xp: 35, boss: true },
      { lv: 11, size: 5, win: 4, ai: 'medium', turnTime: 0, coins: 45, xp: 24 },
      { lv: 12, size: 5, win: 4, ai: 'medium', turnTime: 0, coins: 48, xp: 25 },
      { lv: 13, size: 5, win: 4, ai: 'ab2_fork', turnTime: 0, coins: 54, xp: 28 },
      { lv: 14, size: 5, win: 4, ai: 'ab2_fork', turnTime: 0, coins: 58, xp: 30 },
      { lv: 15, size: 5, win: 5, ai: 'ab2_fork', turnTime: 0, coins: 85, xp: 45, boss: true },
      { lv: 16, size: 6, win: 4, ai: 'ab2_fork', turnTime: 15, coins: 64, xp: 32 },
      { lv: 17, size: 6, win: 4, ai: 'ab2_fork', turnTime: 15, coins: 68, xp: 35 },
      { lv: 18, size: 6, win: 5, ai: 'ab3', turnTime: 15, coins: 78, xp: 42 },
      { lv: 19, size: 6, win: 5, ai: 'ab3', turnTime: 15, coins: 82, xp: 45 },
      { lv: 20, size: 7, win: 5, ai: 'boss7', turnTime: 12, coins: 120, xp: 65, boss: true }
    ];

    let xoLv = 1;
    let xoBoard = [];
    let xoSize = 3;
    let xoWinLen = 3;
    let xoOver = false;
    let xoWinCells = [];
    let xoTurnLeft = 0;

    function checkWin(board, row, col, winLen, player) {
      const size = xoSize;
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (const [dr, dc] of dirs) {
        const line = [[row, col]];
        for (let step = 1; step < winLen; step++) {
          const nr = row + dr * step;
          const nc = col + dc * step;
          if (nr < 0 || nr >= size || nc < 0 || nc >= size || board[nr * size + nc] !== player) break;
          line.push([nr, nc]);
        }
        for (let step = 1; step < winLen; step++) {
          const nr = row - dr * step;
          const nc = col - dc * step;
          if (nr < 0 || nr >= size || nc < 0 || nc >= size || board[nr * size + nc] !== player) break;
          line.unshift([nr, nc]);
        }
        if (line.length >= winLen) return line.slice(0, winLen);
      }
      return null;
    }

    function findAnyWin(board, size, winLen, player) {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (board[r * size + c] === player) {
            const w = checkWin(board, r, c, winLen, player);
            if (w) return w;
          }
        }
      }
      return null;
    }

    function getCandidateMoves(board, size, radius) {
      const set = new Set();
      let hasPiece = false;
      for (let i = 0; i < board.length; i++) {
        if (!board[i]) continue;
        hasPiece = true;
        const r = Math.floor(i / size);
        const c = i % size;
        for (let dr = -radius; dr <= radius; dr++) {
          for (let dc = -radius; dc <= radius; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
              const ni = nr * size + nc;
              if (!board[ni]) set.add(ni);
            }
          }
        }
      }
      if (!hasPiece) return [Math.floor(board.length / 2)];
      return Array.from(set);
    }

    function countLineScore(board, size, winLen, sym) {
      let total = 0;
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          for (const [dr, dc] of dirs) {
            const endR = r + dr * (winLen - 1);
            const endC = c + dc * (winLen - 1);
            if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
            let count = 0;
            let blocked = false;
            for (let k = 0; k < winLen; k++) {
              const v = board[(r + dr * k) * size + (c + dc * k)];
              if (v === sym) count++;
              else if (v !== '') { blocked = true; break; }
            }
            if (!blocked && count > 0) {
              total += Math.pow(10, count);
            }
          }
        }
      }
      return total;
    }

    function evalBoard(board, size, winLen) {
      return countLineScore(board, size, winLen, 'O') - countLineScore(board, size, winLen, 'X') * 1.1;
    }

    function minimax3x3(board, isMax, depth) {
      if (findAnyWin(board, 3, 3, 'O')) return 100 - depth;
      if (findAnyWin(board, 3, 3, 'X')) return depth - 100;
      if (board.every(Boolean)) return 0;
      let best = isMax ? -Infinity : Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i]) continue;
        board[i] = isMax ? 'O' : 'X';
        const score = minimax3x3(board, !isMax, depth + 1);
        board[i] = '';
        best = isMax ? Math.max(best, score) : Math.min(best, score);
      }
      return best;
    }

    function alphaBeta(board, size, winLen, depth, alpha, beta, isMax, radius) {
      if (findAnyWin(board, size, winLen, 'O')) return 100000 + depth;
      if (findAnyWin(board, size, winLen, 'X')) return -100000 - depth;
      if (depth <= 0) return evalBoard(board, size, winLen);
      const moves = getCandidateMoves(board, size, radius).slice(0, 12);
      if (moves.length === 0) return 0;
      if (isMax) {
        let v = -Infinity;
        for (const m of moves) {
          board[m] = 'O';
          v = Math.max(v, alphaBeta(board, size, winLen, depth - 1, alpha, beta, false, radius));
          board[m] = '';
          alpha = Math.max(alpha, v);
          if (beta <= alpha) break;
        }
        return v;
      }
      let v = Infinity;
      for (const m of moves) {
        board[m] = 'X';
        v = Math.min(v, alphaBeta(board, size, winLen, depth - 1, alpha, beta, true, radius));
        board[m] = '';
        beta = Math.min(beta, v);
        if (beta <= alpha) break;
      }
      return v;
    }

    function xoAiMove() {
      const cfg = LEVELS[xoLv - 1] || LEVELS[0];
      const empties = xoSize >= 5 ? getCandidateMoves(xoBoard, xoSize, 2) : [];
      if (empties.length === 0) {
        for (let i = 0; i < xoBoard.length; i++) if (!xoBoard[i]) empties.push(i);
      }
      if (empties.length === 0) return -1;

      if (cfg.ai === 'random') {
        return empties[Math.floor(Math.random() * empties.length)];
      }

      // Thắng ngay nếu có
      for (const idx of empties) {
        xoBoard[idx] = 'O';
        const r = Math.floor(idx / xoSize), c = idx % xoSize;
        if (checkWin(xoBoard, r, c, xoWinLen, 'O')) { xoBoard[idx] = ''; return idx; }
        xoBoard[idx] = '';
      }
      // Chặn nước thắng ngay của người chơi
      const shouldBlock = cfg.ai !== 'easy_med' || Math.random() < 0.7;
      if (shouldBlock) {
        for (const idx of empties) {
          xoBoard[idx] = 'X';
          const r = Math.floor(idx / xoSize), c = idx % xoSize;
          if (checkWin(xoBoard, r, c, xoWinLen, 'X')) { xoBoard[idx] = ''; return idx; }
          xoBoard[idx] = '';
        }
      }

      if (cfg.ai === 'minimax') {
        let bestScore = -Infinity, bestMove = empties[0];
        for (const idx of empties) {
          xoBoard[idx] = 'O';
          const sc = minimax3x3(xoBoard, false, 0);
          xoBoard[idx] = '';
          if (sc > bestScore) { bestScore = sc; bestMove = idx; }
        }
        return bestMove;
      }

      if (cfg.ai === 'ab2' || cfg.ai === 'ab2_fork' || cfg.ai === 'ab3' || cfg.ai === 'boss7') {
        const depth = cfg.ai === 'ab3' ? 3 : 2;
        const radius = xoSize >= 6 ? 1 : 2;
        const cand = xoSize >= 5 ? getCandidateMoves(xoBoard, xoSize, radius) : empties;
        const scored = cand.map(idx => {
          xoBoard[idx] = 'O';
          const off = evalBoard(xoBoard, xoSize, xoWinLen);
          xoBoard[idx] = 'X';
          const def = evalBoard(xoBoard, xoSize, xoWinLen);
          xoBoard[idx] = '';
          return { idx, h: off - def };
        }).sort((a, b) => b.h - a.h).slice(0, cfg.ai === 'ab3' ? 10 : 14);

        if (cfg.ai === 'boss7') {
          let bestS = -Infinity, bestM = scored[0].idx;
          for (const item of scored) {
            xoBoard[item.idx] = 'O';
            const sc = alphaBeta(xoBoard, xoSize, xoWinLen, 2, -Infinity, Infinity, false, 1);
            xoBoard[item.idx] = '';
            if (sc > bestS) { bestS = sc; bestM = item.idx; }
          }
          return bestM;
        }

        let bestScore = -Infinity, bestMove = scored[0].idx;
        for (const item of scored) {
          xoBoard[item.idx] = 'O';
          const sc = alphaBeta(xoBoard, xoSize, xoWinLen, depth - 1, -Infinity, Infinity, false, radius);
          xoBoard[item.idx] = '';
          if (sc > bestScore) { bestScore = sc; bestMove = item.idx; }
        }
        return bestMove;
      }

      // Medium / easy_med fallback: ưu tiên ô gần tâm hoặc tạo/chặn chuỗi
      let bestScore = -Infinity, bestMove = empties[0];
      for (const idx of empties) {
        xoBoard[idx] = 'O';
        const sc = evalBoard(xoBoard, xoSize, xoWinLen) + (Math.random() * 4);
        xoBoard[idx] = '';
        if (sc > bestScore) { bestScore = sc; bestMove = idx; }
      }
      return bestMove;
    }

    function renderXoLvGrid(unlocked, cleared) {
      const bar = document.getElementById('mlc-xo-lvbar');
      if (!bar) return;
      bar.innerHTML = '';
      LEVELS.forEach((cfg) => {
        const b = document.createElement('button');
        b.type = 'button';
        const isLocked = cfg.lv > unlocked;
        const isCleared = cleared.includes(cfg.lv);
        b.className = 'mlc-xo-lvcard' +
          (cfg.lv === xoLv ? ' active' : '') +
          (isCleared ? ' cleared' : '') +
          (isLocked ? ' locked' : '');
        const tag = isLocked ? '🔒' : (isCleared ? '✅' : (cfg.boss ? '👑' : '🔓'));
        b.innerHTML = `<div>${tag} M${cfg.lv}</div><div style="font-size:9px;opacity:0.85;">${cfg.size}×${cfg.size}•${cfg.win}</div>`;
        b.disabled = isLocked;
        b.onclick = () => { if (!isLocked) startXoStage(cfg.lv); };
        bar.appendChild(b);
      });
    }

    function renderXoBoard() {
      const grid = document.getElementById('mlc-xo-grid');
      if (!grid) return;
      grid.style.setProperty('--board-size', String(xoSize));
      grid.innerHTML = '';
      const winSet = new Set(xoWinCells.map(([r, c]) => r * xoSize + c));
      xoBoard.forEach((cell, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mlc-xo-cell' + (winSet.has(idx) ? ' win' : '');
        b.textContent = cell === 'X' ? '❌' : (cell === 'O' ? '⭕' : '');
        b.onclick = () => onXoClick(idx);
        grid.appendChild(b);
      });
    }

    function updateXoTurnTimerText() {
      const el = document.getElementById('mlc-xo-turn-timer');
      if (!el) return;
      const cfg = LEVELS[xoLv - 1] || LEVELS[0];
      el.textContent = (!xoOver && cfg.turnTime > 0) ? `⏱️ ${xoTurnLeft}s/lượt` : '';
    }

    function startXoTurnTimer() {
      if (xoTurnTimerId) { clearInterval(xoTurnTimerId); xoTurnTimerId = null; }
      const cfg = LEVELS[xoLv - 1] || LEVELS[0];
      if (!cfg.turnTime || xoOver) {
        updateXoTurnTimerText();
        return;
      }
      xoTurnLeft = cfg.turnTime;
      updateXoTurnTimerText();
      xoTurnTimerId = setInterval(() => {
        if (xoOver) { clearInterval(xoTurnTimerId); xoTurnTimerId = null; return; }
        xoTurnLeft -= 1;
        updateXoTurnTimerText();
        if (xoTurnLeft <= 0) {
          clearInterval(xoTurnTimerId);
          xoTurnTimerId = null;
          // Hết giờ lượt -> AI đi luôn 1 nước
          const aiIdx = xoAiMove();
          if (aiIdx >= 0) {
            xoBoard[aiIdx] = 'O';
            const ar = Math.floor(aiIdx / xoSize), ac = aiIdx % xoSize;
            const aiWin = checkWin(xoBoard, ar, ac, xoWinLen, 'O');
            if (aiWin) {
              xoOver = true;
              xoWinCells = aiWin;
              renderXoBoard();
              document.getElementById('mlc-xo-status').innerHTML = '<span style="color:#E11D48;">⏰ Hết giờ &amp; Mèo AI thắng! Thử lại nhé.</span>';
              return;
            }
          }
          renderXoBoard();
          startXoTurnTimer();
        }
      }, 1000);
    }

    function winXoStage() {
      xoOver = true;
      if (xoTurnTimerId) { clearInterval(xoTurnTimerId); xoTurnTimerId = null; }
      updateXoTurnTimerText();
      const cfg = LEVELS[xoLv - 1] || LEVELS[0];
      const p = loadProg();
      if (!p.xoCleared.includes(xoLv)) p.xoCleared.push(xoLv);
      if (xoLv >= p.xo && xoLv < 20) p.xo = xoLv + 1;
      saveProg(p);
      giveReward(cfg.coins, cfg.xp, `Thắng Cờ X/O Màn ${xoLv}`);
      document.getElementById('mlc-xo-status').innerHTML = `<span style="color:#059669;">🎉 Thắng Màn ${xoLv}! (+${cfg.coins} Xu, +${cfg.xp} XP)</span>`;
      renderXoLvGrid(p.xo, p.xoCleared);
    }

    function onXoClick(idx) {
      if (xoOver || xoBoard[idx]) return;
      xoBoard[idx] = 'X';
      const r = Math.floor(idx / xoSize), c = idx % xoSize;
      const pWin = checkWin(xoBoard, r, c, xoWinLen, 'X');
      if (pWin) {
        xoWinCells = pWin;
        renderXoBoard();
        winXoStage();
        return;
      }
      if (xoBoard.every(Boolean)) {
        xoOver = true;
        if (xoTurnTimerId) { clearInterval(xoTurnTimerId); xoTurnTimerId = null; }
        updateXoTurnTimerText();
        renderXoBoard();
        document.getElementById('mlc-xo-status').textContent = '🤝 Hòa rồi! Bấm Chơi lại nhé.';
        return;
      }
      const aiIdx = xoAiMove();
      if (aiIdx >= 0) {
        xoBoard[aiIdx] = 'O';
        const ar = Math.floor(aiIdx / xoSize), ac = aiIdx % xoSize;
        const aiWin = checkWin(xoBoard, ar, ac, xoWinLen, 'O');
        if (aiWin) {
          xoOver = true;
          xoWinCells = aiWin;
          if (xoTurnTimerId) { clearInterval(xoTurnTimerId); xoTurnTimerId = null; }
          updateXoTurnTimerText();
          renderXoBoard();
          document.getElementById('mlc-xo-status').innerHTML = '<span style="color:#E11D48;">😿 Mèo AI thắng! Thử lại nhé.</span>';
          return;
        }
      }
      renderXoBoard();
      if (xoBoard.every(Boolean)) {
        xoOver = true;
        if (xoTurnTimerId) { clearInterval(xoTurnTimerId); xoTurnTimerId = null; }
        updateXoTurnTimerText();
        document.getElementById('mlc-xo-status').textContent = '🤝 Hòa rồi! Bấm Chơi lại nhé.';
      } else {
        startXoTurnTimer();
      }
    }

    function startXoStage(lv) {
      showSection('xo');
      const p = loadProg();
      xoLv = Math.max(1, Math.min(20, lv || p.xo));
      const cfg = LEVELS[xoLv - 1] || LEVELS[0];
      xoSize = cfg.size;
      xoWinLen = cfg.win;
      xoBoard = new Array(xoSize * xoSize).fill('');
      xoWinCells = [];
      xoOver = false;
      renderXoLvGrid(p.xo, p.xoCleared);
      document.getElementById('mlc-xo-status').textContent = `Màn ${xoLv}/20 (${xoSize}×${xoSize}, ${xoWinLen} ô${cfg.boss ? ' • Boss 👑' : ''}) • Lượt bạn (❌)`;
      renderXoBoard();
      startXoTurnTimer();
    }

    // ==================== GAME 2: PIKACHU NỐI HÌNH (15 MÀN) ====================
    const PIKA_ICONS = ['🐱', '🐟', '🥛', '🧶', '🍓', '🍤', '🎀', '🎄', '🔔', '🎁', '⭐', '🌸', '🍰', '🐾'];
    let pikaLv = 1;
    let pikaRows = 4;
    let pikaCols = 4;
    let pikaGrid = [];
    let pikaSel = null;
    let pikaHints = [];
    let pikaTime = 60;
    let pikaMaxTime = 60;
    let pikaActive = false;

    function getPikaConfig(lv) {
      if (lv <= 4) return { rows: 4, cols: 4, types: 4 + lv, time: 55 };
      if (lv <= 8) return { rows: 4, cols: 6, types: 7 + (lv - 4), time: 75 };
      return { rows: 6, cols: 6, types: Math.min(14, 10 + (lv - 8)), time: 95 };
    }

    function findPikaPath(r1, c1, r2, c2) {
      if (r1 === r2 && c1 === c2) return null;
      if (!pikaGrid[r1] || pikaGrid[r1][c1] !== pikaGrid[r2][c2]) return null;
      const R = pikaRows + 2;
      const C = pikaCols + 2;
      const sr = r1 + 1, sc = c1 + 1;
      const tr = r2 + 1, tc = c2 + 1;

      const isFree = (rr, cc) => {
        if (rr === tr && cc === tc) return true;
        if (rr === 0 || cc === 0 || rr === R - 1 || cc === C - 1) return true;
        return !pikaGrid[rr - 1][cc - 1];
      };

      // BFS with state (r, c, dir, turns) where turns <= 2
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      const visited = Array.from({ length: R }, () => Array.from({ length: C }, () => [9, 9, 9, 9]));
      const queue = [];
      for (let d = 0; d < 4; d++) {
        visited[sr][sc][d] = 0;
        queue.push({ r: sr, c: sc, d, turns: 0, path: [[sr, sc]] });
      }

      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur.r === tr && cur.c === tc) return cur.path;

        for (let nd = 0; nd < 4; nd++) {
          const nt = cur.turns + (nd === cur.d ? 0 : 1);
          if (nt > 2) continue;
          const nr = cur.r + dirs[nd][0];
          const nc = cur.c + dirs[nd][1];
          if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
          if (!isFree(nr, nc)) continue;
          if (visited[nr][nc][nd] <= nt) continue;
          visited[nr][nc][nd] = nt;
          queue.push({ r: nr, c: nc, d: nd, turns: nt, path: cur.path.concat([[nr, nc]]) });
        }
      }
      return null;
    }

    function findAnyPikaPair() {
      const cells = [];
      for (let r = 0; r < pikaRows; r++) {
        for (let c = 0; c < pikaCols; c++) {
          if (pikaGrid[r][c]) cells.push([r, c]);
        }
      }
      for (let i = 0; i < cells.length; i++) {
        for (let j = i + 1; j < cells.length; j++) {
          const [r1, c1] = cells[i];
          const [r2, c2] = cells[j];
          if (pikaGrid[r1][c1] === pikaGrid[r2][c2]) {
            const p = findPikaPath(r1, c1, r2, c2);
            if (p) return { r1, c1, r2, c2, path: p };
          }
        }
      }
      return null;
    }

    function shufflePikaBoard() {
      const rem = [];
      for (let r = 0; r < pikaRows; r++) {
        for (let c = 0; c < pikaCols; c++) {
          if (pikaGrid[r][c]) rem.push(pikaGrid[r][c]);
        }
      }
      if (rem.length === 0) return;
      for (let attempt = 0; attempt < 15; attempt++) {
        rem.sort(() => Math.random() - 0.5);
        let k = 0;
        for (let r = 0; r < pikaRows; r++) {
          for (let c = 0; c < pikaCols; c++) {
            if (pikaGrid[r][c]) pikaGrid[r][c] = rem[k++];
          }
        }
        if (findAnyPikaPair()) break;
      }
      pikaSel = null;
      pikaHints = [];
      renderPikaGrid();
    }

    function drawPikaLine(path) {
      const svg = document.getElementById('mlc-pika-svg');
      const grid = document.getElementById('mlc-pika-grid');
      if (!svg || !grid) return;
      const w = grid.clientWidth;
      const h = grid.clientHeight;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const cellW = w / pikaCols;
      const cellH = h / pikaRows;
      const pts = path.map(([rr, cc]) => {
        const x = Math.max(4, Math.min(w - 4, (cc - 0.5) * cellW));
        const y = Math.max(4, Math.min(h - 4, (rr - 0.5) * cellH));
        return `${x},${y}`;
      }).join(' ');
      svg.innerHTML = `<polyline points="${pts}" fill="none" stroke="#EC4899" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      setTimeout(() => { svg.innerHTML = ''; }, 250);
    }

    function winPikaStage() {
      pikaActive = false;
      stopTimers();
      const p = loadProg();
      if (pikaLv >= p.pika && pikaLv < 15) { p.pika = pikaLv + 1; saveProg(p); }
      giveReward(50, 25, `Thắng Pikachu Màn ${pikaLv}`);
      document.getElementById('mlc-pika-msg').textContent = `🎉 Qua Màn ${pikaLv}! (+50 Xu, +25 XP)`;
      renderLvBar('mlc-pika-lvbar', 15, p.pika, pikaLv, startPikaStage);
    }

    function renderPikaGrid() {
      const grid = document.getElementById('mlc-pika-grid');
      if (!grid) return;
      grid.style.gridTemplateColumns = `repeat(${pikaCols}, minmax(28px, 44px))`;
      grid.innerHTML = '';
      for (let r = 0; r < pikaRows; r++) {
        for (let c = 0; c < pikaCols; c++) {
          const val = pikaGrid[r][c];
          const btn = document.createElement('button');
          btn.type = 'button';
          const isSel = pikaSel && pikaSel.r === r && pikaSel.c === c;
          const isHint = pikaHints.some(h => h.r === r && h.c === c);
          btn.className = 'mlc-pika-tile' + (!val ? ' empty' : '') + (isSel ? ' sel' : '') + (isHint ? ' hint' : '');
          btn.textContent = val || '';
          if (val) btn.onclick = () => onPikaClick(r, c);
          grid.appendChild(btn);
        }
      }
    }

    function onPikaClick(r, c) {
      if (!pikaActive || !pikaGrid[r][c]) return;
      pikaHints = [];
      if (!pikaSel) {
        pikaSel = { r, c };
        renderPikaGrid();
        return;
      }
      if (pikaSel.r === r && pikaSel.c === c) {
        pikaSel = null;
        renderPikaGrid();
        return;
      }
      const path = findPikaPath(pikaSel.r, pikaSel.c, r, c);
      if (path) {
        drawPikaLine(path);
        pikaGrid[pikaSel.r][pikaSel.c] = null;
        pikaGrid[r][c] = null;
        pikaSel = null;
        if (typeof sound !== 'undefined' && sound && sound.playPop) sound.playPop();
        renderPikaGrid();

        const hasLeft = pikaGrid.some(row => row.some(Boolean));
        if (!hasLeft) {
          winPikaStage();
          return;
        }
        if (!findAnyPikaPair()) {
          document.getElementById('mlc-pika-msg').textContent = '🔀 Hết nước! Tự động xáo bài...';
          setTimeout(shufflePikaBoard, 260);
        }
      } else {
        pikaSel = { r, c };
        renderPikaGrid();
      }
    }

    function startPikaStage(lv) {
      showSection('pika');
      const p = loadProg();
      pikaLv = Math.max(1, Math.min(15, lv || p.pika));
      const cfg = getPikaConfig(pikaLv);
      pikaRows = cfg.rows;
      pikaCols = cfg.cols;
      pikaMaxTime = cfg.time;
      pikaTime = cfg.time;
      pikaActive = true;
      pikaSel = null;
      pikaHints = [];

      const total = pikaRows * pikaCols;
      const pairs = total / 2;
      const deck = [];
      for (let i = 0; i < pairs; i++) {
        const icon = PIKA_ICONS[i % cfg.types];
        deck.push(icon, icon);
      }
      deck.sort(() => Math.random() - 0.5);
      pikaGrid = [];
      for (let r = 0; r < pikaRows; r++) {
        pikaGrid.push(deck.slice(r * pikaCols, (r + 1) * pikaCols));
      }
      if (!findAnyPikaPair()) shufflePikaBoard();

      renderLvBar('mlc-pika-lvbar', 15, p.pika, pikaLv, startPikaStage);
      document.getElementById('mlc-pika-info').textContent = `Màn ${pikaLv} (${pikaRows}×${pikaCols})`;
      document.getElementById('mlc-pika-msg').textContent = '';
      document.getElementById('mlc-pika-timer').textContent = `⏱️ ${pikaTime}s`;
      document.getElementById('mlc-pika-bar').style.width = '100%';
      renderPikaGrid();

      pikaTimerId = setInterval(() => {
        if (!pikaActive) return;
        pikaTime--;
        document.getElementById('mlc-pika-timer').textContent = `⏱️ ${Math.max(0, pikaTime)}s`;
        document.getElementById('mlc-pika-bar').style.width = Math.max(0, (pikaTime / pikaMaxTime) * 100) + '%';
        if (pikaTime <= 0) {
          pikaActive = false;
          stopTimers();
          document.getElementById('mlc-pika-msg').innerHTML = '<span style="color:#E11D48;">⏰ Hết giờ! Chọn lại màn để chơi nhé.</span>';
        }
      }, 1000);
    }

    function injectHubCards() {
      try {
        const menu = document.getElementById('hub-view-menu');
        if (!menu || menu.querySelector('[data-mgp-card="1"]')) return;
        const p = loadProg();
        const cards = [
          {
            id: 'xo',
            badge: 'Mới • 20 Màn',
            icon: '❌⭕',
            title: 'Cờ X / O',
            best: `Màn ${p.xo}/20`,
            bg: '#FCE7F3',
            border: '#FBCFE8',
            fn: () => { modal.classList.add('open'); startXoStage(); }
          },
          {
            id: 'pika',
            badge: 'Mới • 15 Màn',
            icon: '⚡',
            title: 'Pikachu Nối Hình',
            best: `Màn ${p.pika}/15`,
            bg: '#E0F2FE',
            border: '#BAE6FD',
            fn: () => { modal.classList.add('open'); startPikaStage(); }
          }
        ];
        cards.forEach(c => {
          const card = document.createElement('div');
          card.className = 'arcade-game-card';
          card.setAttribute('data-mgp-card', '1');
          card.style.background = c.bg;
          card.style.borderColor = c.border;
          card.style.padding = '10px';
          card.innerHTML = `
            <div>
              <div style="font-size:0.68rem; font-weight:900; color:#BE185D; background:rgba(255,255,255,0.85); display:inline-block; padding:2px 8px; border-radius:999px; margin-bottom:4px;">${c.badge}</div>
              <div class="arcade-card-icon" style="font-size:1.75rem;">${c.icon}</div>
              <div class="arcade-card-title" style="font-size:0.84rem; font-weight:900; color:#4A3E3D; margin-bottom:3px;">${c.title}</div>
              <div class="arcade-card-meta" style="font-size:0.72rem; color:#64748B; margin-bottom:8px;">🏆 Tiến độ: <b>${c.best}</b></div>
            </div>
            <button type="button" class="btn-buy" style="width:100%; padding:6px 10px; font-size:0.78rem; background:#F472B6;">Chơi</button>
          `;
          card.querySelector('button').onclick = c.fn;
          menu.appendChild(card);
        });
      } catch (e) { console.error('injectHubCards error:', e); }
    }

    let injectTimer = null;
    function scheduleInjectCards() {
      try {
        if (injectTimer) clearTimeout(injectTimer);
        injectTimer = setTimeout(() => {
          injectTimer = null;
          injectHubCards();
        }, 60);
      } catch (e) { console.error(e); }
    }

    // Hide any extra floating mini-game button outside
    const extraFloatingBtn = document.getElementById('mlc-mg-open-btn');
    if (extraFloatingBtn) extraFloatingBtn.style.display = 'none';

    // Hook openGamesHub & backToGamesMenu synchronously so cards always appear
    if (typeof window.openGamesHub === 'function' && !window._mgpHubHooked) {
      window._mgpHubHooked = true;
      const origOpen = window.openGamesHub;
      window.openGamesHub = function () {
        const res = origOpen.apply(this, arguments);
        injectHubCards();
        return res;
      };
    }
    if (typeof window.backToGamesMenu === 'function' && !window._mgpBackHooked) {
      window._mgpBackHooked = true;
      const origBack = window.backToGamesMenu;
      window.backToGamesMenu = function () {
        const res = origBack.apply(this, arguments);
        injectHubCards();
        return res;
      };
    }
    if (typeof window.renderHubStages === 'function' && !window._mgpRenderHooked) {
      window._mgpRenderHooked = true;
      const origRender = window.renderHubStages;
      window.renderHubStages = function () {
        const res = origRender.apply(this, arguments);
        injectHubCards();
        return res;
      };
    }

    const puzzleBtn = document.getElementById('btn-open-puzzle');
    if (puzzleBtn) {
      puzzleBtn.addEventListener('click', scheduleInjectCards);
    }
    const mgModalEl = document.getElementById('modal-minigames');
    if (mgModalEl) {
      mgModalEl.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('button')) {
          scheduleInjectCards();
        }
      });
    }
    injectHubCards();

    document.getElementById('mlc-mgp-close').onclick = closeModal;
    modal.onclick = (e) => { if (e.target === modal) closeModal(); };

    document.getElementById('mlc-mgp-pick-xo').onclick = () => startXoStage();
    document.getElementById('mlc-mgp-pick-pika').onclick = () => startPikaStage();
    document.getElementById('mlc-xo-back').onclick = () => showSection('menu');
    document.getElementById('mlc-xo-replay').onclick = () => startXoStage(xoLv);
    document.getElementById('mlc-xo-skip').onclick = winXoStage;

    document.getElementById('mlc-pika-back').onclick = () => showSection('menu');
    document.getElementById('mlc-pika-hint').onclick = () => {
      if (!pikaActive) return;
      const pair = findAnyPikaPair();
      if (pair) {
        pikaHints = [{ r: pair.r1, c: pair.c1 }, { r: pair.r2, c: pair.c2 }];
        renderPikaGrid();
      }
    };
    document.getElementById('mlc-pika-shuffle').onclick = () => { if (pikaActive) shufflePikaBoard(); };
    document.getElementById('mlc-pika-skip').onclick = winPikaStage;
  } catch (e) {
    console.error('mini_games_pack.js error:', e);
  }
})();

