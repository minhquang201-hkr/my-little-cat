(() => {
  try {
    if (document.getElementById('mlc-feed-tray')) return;

    const ECON_KEY = 'mlc_cat_economy_v1';
    const FEED_STATE_KEY = 'mlc_feed_state_v1';

    const FEED_ITEMS = [
      { id: 'warm_milk',    icon: '🥛', name: 'Sữa ấm',       kind: 'food',  gain: 18, coins: 5,  defQty: 2 },
      { id: 'grilled_fish', icon: '🐟', name: 'Cá nướng',     kind: 'food',  gain: 28, coins: 8,  defQty: 2 },
      { id: 'salmon_pate',  icon: '🥫', name: 'Pate cá hồi',  kind: 'food',  gain: 35, coins: 10, defQty: 1 },
      { id: 'cake',         icon: '🍰', name: 'Bánh kem',     kind: 'food',  gain: 38, coins: 10, defQty: 0 },
      { id: 'drumstick',    icon: '🍗', name: 'Đùi gà',       kind: 'food',  gain: 30, coins: 8,  defQty: 2 },
      { id: 'water',        icon: '💧', name: 'Nước lọc mát', kind: 'drink', gain: 30, coins: 5,  defQty: 5 },
      { id: 'fresh_milk',   icon: '🍼', name: 'Sữa tươi',     kind: 'drink', gain: 26, coins: 6,  defQty: 2 }
    ];

    function loadBag() {
      try {
        const raw = localStorage.getItem(ECON_KEY);
        const obj = raw ? JSON.parse(raw) : {};
        if (!obj.bag) obj.bag = {};
        let changed = false;
        FEED_ITEMS.forEach(it => {
          if (obj.bag[it.id] === undefined) {
            obj.bag[it.id] = it.defQty;
            changed = true;
          }
        });
        if (changed) localStorage.setItem(ECON_KEY, JSON.stringify(obj));
        return obj.bag;
      } catch (e) {
        return { warm_milk: 2, grilled_fish: 2, salmon_pate: 1, cake: 0, drumstick: 2, water: 5, fresh_milk: 2 };
      }
    }

    function saveBag(bag) {
      try {
        const raw = localStorage.getItem(ECON_KEY);
        const obj = raw ? JSON.parse(raw) : { coins: 100 };
        obj.bag = bag;
        localStorage.setItem(ECON_KEY, JSON.stringify(obj));
      } catch (e) {}
    }

    function loadFeedState() {
      try {
        const raw = localStorage.getItem(FEED_STATE_KEY);
        const p = raw ? JSON.parse(raw) : {};
        return {
          thirst: p.thirst !== undefined ? Math.max(0, Math.min(100, Number(p.thirst))) : 68,
          lastItem: p.lastItem || '',
          repeatCount: Number(p.repeatCount) || 0
        };
      } catch (e) {
        return { thirst: 68, lastItem: '', repeatCount: 0 };
      }
    }

    function saveFeedState(fs) {
      try { localStorage.setItem(FEED_STATE_KEY, JSON.stringify(fs)); } catch (e) {}
    }

    let feedState = loadFeedState();

    function getCatHunger() {
      try {
        const st = (typeof state !== 'undefined') ? state : window.state;
        const cat = st && (typeof st.getSelectedCat === 'function' ? st.getSelectedCat() : (st.cats && st.cats[0]));
        return cat ? Math.max(0, Math.min(100, Number(cat.hunger ?? 75))) : 75;
      } catch (e) { return 75; }
    }

    function getCatMouthScreenPos() {
      try {
        const gc = document.getElementById('game-canvas');
        if (!gc) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        const rect = gc.getBoundingClientRect();
        const st = (typeof state !== 'undefined') ? state : window.state;
        const cat = st && (typeof st.getSelectedCat === 'function' ? st.getSelectedCat() : (st.cats && st.cats[0]));
        const cx = cat && cat.x ? cat.x : 640;
        const cy = (cat && cat.y ? cat.y : 480) - 18;
        return {
          x: rect.left + (cx * rect.width) / 1280,
          y: rect.top + (cy * rect.height) / 700
        };
      } catch (e) {
        return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      }
    }

    const style = document.createElement('style');
    style.id = 'mlc-feed-styles';
    style.textContent = `
      #mlc-feed-tray {
        position: fixed;
        left: 50%;
        bottom: 80px;
        transform: translateX(-50%);
        z-index: 9000;
        width: 500px;
        max-width: 96vw;
        background: rgba(255, 253, 249, 0.97);
        border: 3px solid #FBCFE8;
        border-radius: 20px;
        padding: 10px 12px;
        box-shadow: 0 14px 36px rgba(15, 23, 42, 0.22);
        display: none;
        pointer-events: none;
        font-family: inherit;
      }
      #mlc-feed-tray.open {
        display: block;
        pointer-events: auto;
      }
      .mlc-feed-bars {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin: 6px 0 8px;
      }
      .mlc-feed-bar-box {
        background: #FFF8FA;
        border: 1.5px solid #FBCFE8;
        border-radius: 10px;
        padding: 5px 8px;
        font-size: 11px;
        font-weight: 800;
        color: #831843;
      }
      .mlc-feed-track {
        height: 6px;
        border-radius: 999px;
        background: #E2E8F0;
        overflow: hidden;
        margin-top: 3px;
      }
      .mlc-feed-list {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding: 4px 2px;
        scrollbar-width: thin;
      }
      .mlc-feed-card {
        flex-shrink: 0;
        width: 78px;
        background: #FFFFFF;
        border: 2px solid #FBCFE8;
        border-radius: 14px;
        padding: 6px 4px;
        text-align: center;
        user-select: none;
        touch-action: none;
        cursor: grab;
      }
      .mlc-feed-card.empty {
        opacity: 0.58;
        cursor: default;
        border-color: #CBD5E1;
      }
      #mlc-feed-drag-ghost {
        position: fixed;
        z-index: 100060;
        pointer-events: none;
        font-size: 36px;
        transform: translate(-50%, -50%);
        display: none;
        filter: drop-shadow(0 4px 8px rgba(0,0,0,0.25));
      }
      #mlc-feed-react-badge {
        position: fixed;
        z-index: 100055;
        pointer-events: none;
        display: none;
        transform: translate(-50%, -100%);
        background: rgba(255, 253, 249, 0.96);
        border: 2px solid #FBCFE8;
        border-radius: 999px;
        padding: 4px 10px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        color: #9D174D;
        white-space: nowrap;
        box-shadow: 0 4px 12px rgba(0,0,0,0.14);
      }
      @keyframes mlc-feed-heart {
        0% { opacity: 1; transform: translate(-50%, 0) scale(0.9); }
        100% { opacity: 0; transform: translate(-50%, -48px) scale(1.25); }
      }
      .mlc-feed-heart-fx {
        position: fixed;
        z-index: 100058;
        pointer-events: none;
        font-size: 20px;
        animation: mlc-feed-heart 0.95s ease-out forwards;
      }
    `;
    document.head.appendChild(style);

    const tray = document.createElement('div');
    tray.id = 'mlc-feed-tray';
    tray.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:13.5px;font-weight:900;color:#9D174D;">🍗 Kéo Thức Ăn / Nước Lên Miệng Mèo</span>
        <button id="mlc-feed-close" type="button" style="border:none;border-radius:999px;padding:3px 9px;background:#FFF1F2;color:#9D174D;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer;">✕</button>
      </div>
      <div class="mlc-feed-bars">
        <div class="mlc-feed-bar-box">
          <div id="mlc-f-hunger-txt">🍗 Độ No: 75%</div>
          <div class="mlc-feed-track"><div id="mlc-f-hunger-fill" style="height:100%;width:75%;background:#F472B6;"></div></div>
        </div>
        <div class="mlc-feed-bar-box">
          <div id="mlc-f-thirst-txt">💧 Đã Khát: 68%</div>
          <div class="mlc-feed-track"><div id="mlc-f-thirst-fill" style="height:100%;width:68%;background:#38BDF8;"></div></div>
        </div>
      </div>
      <div id="mlc-feed-status" style="font-size:11.5px;font-weight:800;color:#059669;margin-bottom:4px;text-align:center;"></div>
      <div id="mlc-feed-list" class="mlc-feed-list"></div>
    `;
    document.body.appendChild(tray);

    const ghost = document.createElement('div');
    ghost.id = 'mlc-feed-drag-ghost';
    document.body.appendChild(ghost);

    const reactBadge = document.createElement('div');
    reactBadge.id = 'mlc-feed-react-badge';
    document.body.appendChild(reactBadge);

    function spawnHeartBurst(x, y) {
      ['❤️', '😋', '✨'].forEach((ic, idx) => {
        const fx = document.createElement('div');
        fx.className = 'mlc-feed-heart-fx';
        fx.textContent = ic;
        fx.style.left = (x + (idx - 1) * 18) + 'px';
        fx.style.top = (y - 10) + 'px';
        document.body.appendChild(fx);
        setTimeout(() => { try { fx.remove(); } catch (e) {} }, 1000);
      });
    }

    function updateBarsAndStatus() {
      const h = Math.round(getCatHunger());
      const t = Math.round(feedState.thirst);
      const hTxt = document.getElementById('mlc-f-hunger-txt');
      const hFill = document.getElementById('mlc-f-hunger-fill');
      const tTxt = document.getElementById('mlc-f-thirst-txt');
      const tFill = document.getElementById('mlc-f-thirst-fill');
      const stEl = document.getElementById('mlc-feed-status');

      if (hTxt) hTxt.textContent = `🍗 Độ No: ${h}%`;
      if (hFill) hFill.style.width = h + '%';
      if (tTxt) tTxt.textContent = `💧 Đã Khát: ${t}%`;
      if (tFill) tFill.style.width = t + '%';
      if (stEl) {
        if (h < 40 || t < 40) {
          stEl.textContent = '😿 Đói/khát quá meo~';
          stEl.style.color = '#E11D48';
        } else if (h > 85 && t > 85) {
          stEl.textContent = '😌 No căng rồi, không ăn nữa đâu~';
          stEl.style.color = '#D97706';
        } else {
          stEl.textContent = '😺 Đang sẵn sàng ăn/uống ngon miệng!';
          stEl.style.color = '#059669';
        }
      }
    }

    function canAcceptItem(item) {
      const val = item.kind === 'drink' ? feedState.thirst : getCatHunger();
      if (val > 85) return { ok: false, msg: '🙅 No căng rồi, không ăn nữa đâu~' };
      if (feedState.lastItem === item.id && feedState.repeatCount >= 3) {
        return { ok: false, msg: '🤢 Ngán món này rồi, đổi món đi~' };
      }
      return { ok: true, msg: '💗 Há miệng! Ngon quá~' };
    }

    function feedCatWith(item, dropX, dropY) {
      const bag = loadBag();
      if ((bag[item.id] || 0) <= 0) return;

      const check = canAcceptItem(item);
      if (!check.ok) {
        if (typeof spawnToast === 'function') spawnToast(check.msg);
        return;
      }

      // Deduct 1 from inventory
      bag[item.id] = Math.max(0, (bag[item.id] || 0) - 1);
      saveBag(bag);

      // Update hunger / thirst / mood
      if (item.kind === 'drink') {
        feedState.thirst = Math.min(100, feedState.thirst + item.gain);
      } else if (typeof state !== 'undefined' && state) {
        const cat = typeof state.getSelectedCat === 'function' ? state.getSelectedCat() : (state.cats && state.cats[0]);
        if (cat) {
          cat.hunger = Math.min(100, (Number(cat.hunger) || 0) + item.gain);
          cat.mood = Math.min(100, (Number(cat.mood) || 0) + 10);
        }
        if (typeof state.save === 'function') state.save();
      }

      if (feedState.lastItem === item.id) feedState.repeatCount++;
      else { feedState.lastItem = item.id; feedState.repeatCount = 1; }
      saveFeedState(feedState);

      if (window.CatEconomy && typeof window.CatEconomy.addCoins === 'function') {
        window.CatEconomy.addCoins(item.coins, item.name);
      }
      if (typeof window.MLC_addXP === 'function') window.MLC_addXP(12, item.name);
      if (typeof updateHudUI === 'function') updateHudUI();
      if (typeof sound !== 'undefined' && sound && sound.playPop) sound.playPop();

      spawnHeartBurst(dropX, dropY);
      if (typeof spawnToast === 'function') spawnToast(`${item.icon} Miu Miu măm ${item.name} ngon lành! (+${item.coins} Xu)`);
      renderTray();
    }

    let draggingItem = null;

    function renderTray() {
      updateBarsAndStatus();
      const list = document.getElementById('mlc-feed-list');
      if (!list) return;
      const bag = loadBag();
      list.innerHTML = '';

      FEED_ITEMS.forEach(item => {
        const qty = Number(bag[item.id]) || 0;
        const card = document.createElement('div');
        card.className = 'mlc-feed-card' + (qty <= 0 ? ' empty' : '');
        card.innerHTML = `
          <div style="font-size:26px;line-height:1.1;">${item.icon}</div>
          <div style="font-size:10.5px;font-weight:900;color:#831843;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name}</div>
          <div style="font-size:10px;font-weight:800;color:${qty > 0 ? '#059669' : '#E11D48'};">${qty > 0 ? `x${qty}` : 'x0 - Hết'}</div>
          ${qty <= 0 ? '<button type="button" class="mlc-feed-buy" style="margin-top:3px;border:none;border-radius:999px;padding:2px 6px;background:#EC4899;color:#FFF;font-size:9.5px;font-weight:800;cursor:pointer;">Mua thêm</button>' : ''}
        `;

        if (qty <= 0) {
          const buyBtn = card.querySelector('.mlc-feed-buy');
          if (buyBtn) {
            buyBtn.onclick = (e) => {
              e.stopPropagation();
              tray.classList.remove('open');
              if (typeof window.openShop === 'function') window.openShop();
            };
          }
        } else {
          card.onpointerdown = (e) => {
            e.preventDefault();
            draggingItem = item;
            ghost.textContent = item.icon;
            ghost.style.left = e.clientX + 'px';
            ghost.style.top = e.clientY + 'px';
            ghost.style.display = 'block';
          };
        }
        list.appendChild(card);
      });
    }

    window.addEventListener('pointermove', (e) => {
      try {
        if (!draggingItem) return;
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
        const mouth = getCatMouthScreenPos();
        const dist = Math.hypot(e.clientX - mouth.x, e.clientY - mouth.y);
        if (dist <= 75) {
          const check = canAcceptItem(draggingItem);
          reactBadge.textContent = check.msg;
          reactBadge.style.left = mouth.x + 'px';
          reactBadge.style.top = (mouth.y - 36) + 'px';
          reactBadge.style.display = 'block';
        } else {
          reactBadge.style.display = 'none';
        }
      } catch (err) {}
    });

    function endDrag(e) {
      try {
        if (!draggingItem) return;
        const item = draggingItem;
        draggingItem = null;
        ghost.style.display = 'none';
        reactBadge.style.display = 'none';

        const mouth = getCatMouthScreenPos();
        const dist = Math.hypot(e.clientX - mouth.x, e.clientY - mouth.y);
        if (dist <= 82) {
          feedCatWith(item, mouth.x, mouth.y);
        }
      } catch (err) {}
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    const feedBtn = document.getElementById('btn-act-feed');
    if (feedBtn) {
      feedBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (tray.classList.contains('open')) {
          tray.classList.remove('open');
        } else {
          renderTray();
          tray.classList.add('open');
        }
      }, true);
    }

    document.getElementById('mlc-feed-close').onclick = () => tray.classList.remove('open');

    // Gentle thirst decay every 15s
    setInterval(() => {
      try {
        if (!document.hidden && feedState.thirst > 0) {
          feedState.thirst = Math.max(0, feedState.thirst - 1);
          saveFeedState(feedState);
          if (tray.classList.contains('open')) updateBarsAndStatus();
        }
      } catch (e) {}
    }, 15000);
  } catch (e) {
    console.error('[feeding_interactive]', e);
  }
})();

