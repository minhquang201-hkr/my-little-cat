(() => {
  try {
    if (document.getElementById('mlc-care-food-btn')) return;

    const LITTER_KEY = 'mlc_litter_clean';

    const FOODS = [
      { id: 'kibble', icon: '🥣', name: 'Hạt giòn dinh dưỡng', price: 15, hunger: 20, mood: 5, xp: 12 },
      { id: 'fish', icon: '🐟', name: 'Cá hồi tươi', price: 30, hunger: 35, mood: 12, xp: 18 },
      { id: 'pate', icon: '🥫', name: 'Pate sốt cá ngừ', price: 35, hunger: 40, mood: 15, xp: 20 },
      { id: 'milk', icon: '🥛', name: 'Sữa dê ấm', price: 20, hunger: 18, mood: 15, xp: 12 },
      { id: 'shrimp', icon: '🍤', name: 'Tôm luộc bóc vỏ', price: 45, hunger: 45, mood: 20, xp: 24 },
      { id: 'treat', icon: '🍡', name: 'Súp thưởng Catnip', price: 25, hunger: 15, mood: 25, xp: 15 }
    ];

    const style = document.createElement('style');
    style.id = 'mlc-care-styles';
    style.textContent = `
      .mlc-care-pill {
        position: fixed;
        left: 14px;
        z-index: 8900;
        pointer-events: auto;
        cursor: pointer;
        padding: 6px 12px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      }
      #mlc-care-food-btn {
        bottom: 134px;
        border: 2px solid #FDE68A;
        background: linear-gradient(135deg, #FFFBEB, #FEF3C7);
        color: #B45309;
      }
      #mlc-care-litter-btn {
        bottom: 174px;
        border: 2px solid #A7F3D0;
        background: linear-gradient(135deg, #ECFDF5, #D1FAE5);
        color: #065F46;
      }
      .mlc-care-modal {
        position: fixed;
        inset: 0;
        z-index: 9840;
        background: rgba(15, 23, 42, 0.45);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
      }
      .mlc-care-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-care-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 24px;
        padding: 20px 22px;
        width: 390px;
        max-width: 94vw;
        text-align: center;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
        font-family: inherit;
      }
      .mlc-food-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        margin: 10px 0 12px;
      }
      .mlc-food-item {
        background: #FFF8FA;
        border: 2px solid #FBCFE8;
        border-radius: 14px;
        padding: 8px;
        cursor: pointer;
        text-align: center;
        font-family: inherit;
      }
      .mlc-food-item:hover {
        background: #FFF1F2;
      }
    `;
    document.head.appendChild(style);

    const foodBtn = document.createElement('button');
    foodBtn.id = 'mlc-care-food-btn';
    foodBtn.type = 'button';
    foodBtn.className = 'mlc-care-pill';
    foodBtn.textContent = '🍽️ Thực đơn';
    document.body.appendChild(foodBtn);

    const litterBtn = document.createElement('button');
    litterBtn.id = 'mlc-care-litter-btn';
    litterBtn.type = 'button';
    litterBtn.className = 'mlc-care-pill';
    litterBtn.textContent = '🪣 Chậu cát';
    document.body.appendChild(litterBtn);

    // Food Menu Modal
    const foodModal = document.createElement('div');
    foodModal.id = 'mlc-care-food-modal';
    foodModal.className = 'mlc-care-modal';
    foodModal.innerHTML = `
      <div class="mlc-care-card">
        <div style="font-size:32px;margin-bottom:4px;">🍽️🐟🥛</div>
        <h3 style="margin:0 0 4px;color:#9D174D;font-size:18px;font-weight:900;">Thực Đơn Đồ Ăn Mèo</h3>
        <div id="mlc-food-coins" style="font-size:12.5px;font-weight:800;color:#B45309;margin-bottom:6px;">🟡 Xu hiện có: 0</div>
        <div class="mlc-food-grid" id="mlc-food-grid"></div>
        <button id="mlc-food-close" type="button" style="width:100%;padding:10px;border:none;border-radius:14px;background:#F1F5F9;color:#475569;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;">Đóng</button>
      </div>
    `;
    document.body.appendChild(foodModal);

    // Litter Box Modal
    const litterModal = document.createElement('div');
    litterModal.id = 'mlc-care-litter-modal';
    litterModal.className = 'mlc-care-modal';
    litterModal.innerHTML = `
      <div class="mlc-care-card">
        <div style="font-size:36px;margin-bottom:4px;">🪣🐱✨</div>
        <h3 style="margin:0 0 6px;color:#065F46;font-size:18px;font-weight:900;">Chậu Cát Vệ Sinh</h3>
        <p id="mlc-litter-status" style="margin:0 0 10px;font-size:13.5px;font-weight:800;color:#334155;">Độ sạch chậu cát: 100%</p>
        <div style="width:100%;height:12px;border-radius:999px;background:#E2E8F0;overflow:hidden;margin-bottom:14px;">
          <div id="mlc-litter-bar" style="height:100%;width:100%;background:linear-gradient(90deg,#34D399,#10B981);transition:width 0.25s;"></div>
        </div>
        <button id="mlc-litter-use" type="button" style="width:100%;padding:10px;border:none;border-radius:14px;background:linear-gradient(135deg,#38BDF8,#0EA5E9);color:#FFF;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;margin-bottom:8px;">🐱 Cho bé đi vệ sinh (+10 XP)</button>
        <button id="mlc-litter-clean" type="button" style="width:100%;padding:10px;border:none;border-radius:14px;background:linear-gradient(135deg,#34D399,#10B981);color:#FFF;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;margin-bottom:8px;">🧹 Dọn sạch chậu cát (+10 Xu, +15 XP)</button>
        <button id="mlc-litter-close" type="button" style="width:100%;padding:10px;border:none;border-radius:14px;background:#F1F5F9;color:#475569;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;">Đóng</button>
      </div>
    `;
    document.body.appendChild(litterModal);

    function getLitterClean() {
      const raw = localStorage.getItem(LITTER_KEY);
      return raw === null ? 100 : Math.max(0, Math.min(100, Number(raw) || 0));
    }

    function setLitterClean(val) {
      const v = Math.max(0, Math.min(100, val));
      localStorage.setItem(LITTER_KEY, String(v));
      const st = document.getElementById('mlc-litter-status');
      const bar = document.getElementById('mlc-litter-bar');
      if (st) st.textContent = `Độ sạch chậu cát: ${v}%` + (v <= 30 ? ' (Cần dọn ngay!)' : '');
      if (bar) {
        bar.style.width = v + '%';
        bar.style.background = v <= 30 ? '#EF4444' : 'linear-gradient(90deg,#34D399,#10B981)';
      }
    }

    function renderFoodMenu() {
      try {
        const st = (typeof state !== 'undefined') ? state : window.state;
        const coinsEl = document.getElementById('mlc-food-coins');
        if (coinsEl) coinsEl.textContent = `🟡 Xu hiện có: ${st ? Number(st.coins) || 0 : 0}`;

        const grid = document.getElementById('mlc-food-grid');
        if (!grid) return;
        grid.innerHTML = '';
        FOODS.forEach(item => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'mlc-food-item';
          card.innerHTML = `
            <div style="font-size:26px;">${item.icon}</div>
            <div style="font-size:12px;font-weight:900;color:#831843;margin:3px 0;">${item.name}</div>
            <div style="font-size:11px;font-weight:700;color:#64748B;">+${item.hunger} No • +${item.mood} Vui</div>
            <div style="font-size:11.5px;font-weight:900;color:#B45309;margin-top:3px;">🟡 ${item.price} Xu</div>
          `;
          card.onclick = () => {
            try {
              const curState = (typeof state !== 'undefined') ? state : window.state;
              if (curState && (Number(curState.coins) || 0) < item.price) {
                if (typeof spawnToast === 'function') spawnToast(`⚠️ Cần ${item.price} Xu để mua ${item.name}!`);
                return;
              }
              if (curState) {
                curState.coins = Math.max(0, (Number(curState.coins) || 0) - item.price);
                const cat = typeof curState.getSelectedCat === 'function' ? curState.getSelectedCat() : (curState.cats && curState.cats[0]);
                if (cat) {
                  cat.hunger = Math.min(100, (Number(cat.hunger) || 0) + item.hunger);
                  cat.mood = Math.min(100, (Number(cat.mood) || 0) + item.mood);
                }
                if (typeof curState.save === 'function') curState.save();
              }
              if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
              if (typeof updateHudUI === 'function') updateHudUI();
              if (typeof window.MLC_addXP === 'function') window.MLC_addXP(item.xp, `Cho ăn ${item.name}`);
              if (typeof spawnToast === 'function') spawnToast(`${item.icon} Bé mèo đã ăn ${item.name} (+${item.xp} XP)!`);
              renderFoodMenu();
            } catch (e) { console.error(e); }
          };
          grid.appendChild(card);
        });
      } catch (e) { console.error(e); }
    }

    foodBtn.onclick = () => {
      try {
        renderFoodMenu();
        foodModal.classList.add('open');
      } catch (e) { console.error(e); }
    };
    document.getElementById('mlc-food-close').onclick = () => foodModal.classList.remove('open');
    foodModal.onclick = (e) => { if (e.target === foodModal) foodModal.classList.remove('open'); };

    litterBtn.onclick = () => {
      try {
        setLitterClean(getLitterClean());
        litterModal.classList.add('open');
      } catch (e) { console.error(e); }
    };
    document.getElementById('mlc-litter-close').onclick = () => litterModal.classList.remove('open');
    litterModal.onclick = (e) => { if (e.target === litterModal) litterModal.classList.remove('open'); };

    document.getElementById('mlc-litter-use').onclick = () => {
      try {
        const nextClean = getLitterClean() - 25;
        setLitterClean(nextClean);
        const curState = (typeof state !== 'undefined') ? state : window.state;
        if (curState) {
          const cat = typeof curState.getSelectedCat === 'function' ? curState.getSelectedCat() : (curState.cats && curState.cats[0]);
          if (cat) cat.mood = Math.min(100, (Number(cat.mood) || 0) + 15);
          if (typeof curState.save === 'function') curState.save();
        }
        if (typeof updateHudUI === 'function') updateHudUI();
        if (typeof window.MLC_addXP === 'function') window.MLC_addXP(10, 'Đi vệ sinh');
        if (typeof spawnToast === 'function') spawnToast('🐱 Bé mèo đã đi vệ sinh xong (+10 XP)!');
      } catch (e) { console.error(e); }
    };

    document.getElementById('mlc-litter-clean').onclick = () => {
      try {
        setLitterClean(100);
        const curState = (typeof state !== 'undefined') ? state : window.state;
        if (curState) {
          if (typeof curState.addCoins === 'function') curState.addCoins(10);
          const cat = typeof curState.getSelectedCat === 'function' ? curState.getSelectedCat() : (curState.cats && curState.cats[0]);
          if (cat) cat.hygiene = Math.min(100, (Number(cat.hygiene) || 0) + 15);
          if (typeof curState.save === 'function') curState.save();
        }
        if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
        if (typeof updateHudUI === 'function') updateHudUI();
        if (typeof window.MLC_addXP === 'function') window.MLC_addXP(15, 'Dọn chậu cát');
        if (typeof spawnToast === 'function') spawnToast('🧹 Chậu cát sạch bong! +10 Xu & +15 XP!');
      } catch (e) { console.error(e); }
    };
    // 3. Bathroom Litter Box & Pink Scoop Expanded Hitbox (ONLY visible in bathroom)
    const bathHitbox = document.createElement('button');
    bathHitbox.id = 'mlc-bathroom-litter-hitbox';
    bathHitbox.type = 'button';
    bathHitbox.title = 'Bấm để sử dụng / xúc dọn chậu cát';
    bathHitbox.style.cssText = 'position:fixed;display:none;pointer-events:none;z-index:8950;background:transparent;border:none;padding:0;margin:0;cursor:pointer;';
    bathHitbox.innerHTML = `
      <span id="mlc-bath-scoop-pill" style="display:none;position:absolute;right:-16px;bottom:-6px;padding:4px 10px;border-radius:999px;background:linear-gradient(135deg,#F472B6,#EC4899);color:#FFF;font-family:inherit;font-size:11px;font-weight:900;white-space:nowrap;box-shadow:0 4px 10px rgba(236,72,153,0.35);border:1.5px solid #FFF;pointer-events:auto;cursor:pointer;">🧹 Bấm Xúc Dọn (+30 Xu)</span>
    `;
    document.body.appendChild(bathHitbox);

    function syncBathroomHitbox() {
      try {
        const room = window.currentRoom || ((typeof state !== 'undefined' && state) ? state.currentRoom : 'living');
        const gc = document.getElementById('game-canvas');
        if (room !== 'bathroom' || !gc) {
          bathHitbox.style.display = 'none';
          bathHitbox.style.pointerEvents = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(gc) : gc.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const sx = rect.width / 1280;
        const sy = rect.height / 700;
        // Covers entire litter box (175..365, 465..590) including pink scoop & label
        bathHitbox.style.left = (rect.left + 175 * sx) + 'px';
        bathHitbox.style.top = (rect.top + 465 * sy) + 'px';
        bathHitbox.style.width = (190 * sx) + 'px';
        bathHitbox.style.height = (125 * sy) + 'px';
        bathHitbox.style.display = 'block';
        bathHitbox.style.pointerEvents = 'auto';

        const curState = (typeof state !== 'undefined') ? state : window.state;
        const cat = curState && (typeof curState.getSelectedCat === 'function' ? curState.getSelectedCat() : (curState.cats && curState.cats[0]));
        const pill = document.getElementById('mlc-bath-scoop-pill');
        if (pill) {
          pill.style.display = (cat && cat.litterDirty) ? 'inline-block' : 'none';
        }
      } catch (e) { console.error(e); }
    }

    bathHitbox.onclick = (e) => {
      try {
        e.stopPropagation();
        const curState = (typeof state !== 'undefined') ? state : window.state;
        const cat = curState && (typeof curState.getSelectedCat === 'function' ? curState.getSelectedCat() : (curState.cats && curState.cats[0]));
        if (!curState || !cat) return;

        if (cat.litterDirty) {
          cat.litterDirty = false;
          cat.mood = Math.min(100, (Number(cat.mood) || 80) + 15);
          cat.hygiene = Math.min(100, (Number(cat.hygiene) || 80) + 20);
          if (typeof curState.addCoins === 'function') curState.addCoins(30);
          if (typeof curState.addHearts === 'function') curState.addHearts(20);
          setLitterClean(100);
          if (typeof curState.save === 'function') curState.save();
          if (typeof invalidateBgCache === 'function') invalidateBgCache();
          if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
          if (typeof updateHudUI === 'function') updateHudUI();
          if (typeof sound !== 'undefined' && sound && sound.playCoin) sound.playCoin();
          if (typeof spawnParticles === 'function') spawnParticles(245, 515, 'sparkle', 8);
          if (typeof window.MLC_addXP === 'function') window.MLC_addXP(15, 'Dọn chậu cát');
          if (typeof spawnToast === 'function') spawnToast('🧹 Đã xúc dọn sạch chậu cát! (+30 Xu, +20 Tim)');
        } else {
          cat.x = 245;
          cat.y = 515;
          cat.bladder = 0;
          cat.litterDirty = true;
          cat.animState = 'idle';
          setLitterClean(Math.max(0, getLitterClean() - 25));
          if (typeof curState.save === 'function') curState.save();
          if (typeof invalidateBgCache === 'function') invalidateBgCache();
          if (typeof sound !== 'undefined' && sound && sound.playPop) sound.playPop();
          if (typeof spawnParticles === 'function') spawnParticles(245, 505, 'puzzle_star', 6);
          if (typeof window.MLC_addXP === 'function') window.MLC_addXP(10, 'Đi vệ sinh');
          if (typeof spawnToast === 'function') spawnToast(`🧻 ${cat.name || 'Bé mèo'} đã đi vệ sinh! Bấm vào xẻng/nút hồng để dọn sạch (+30 Xu)!`);
        }
        syncBathroomHitbox();
      } catch (err) { console.error('bathHitbox click error:', err); }
    };

    syncBathroomHitbox();
    setInterval(syncBathroomHitbox, 750);
    window.addEventListener('resize', syncBathroomHitbox);
  } catch (e) {
    console.error('care_interactive.js error:', e);
  }
})();

