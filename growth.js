(function () {
  try {
    if (document.getElementById('mlc-growth-badge')) return;

    const GROWTH_KEY = 'mlc_growth';

    const LEVEL_REWARDS = [
      { id: 'bell_collar', name: '🔔 Vòng cổ chuông vàng' },
      { id: 'pink_bow', name: '🎀 Nơ hồng pastel' },
      { id: 'bear_hat', name: '🧸 Mũ tai gấu bông' },
      { id: 'scarf_warm', name: '🧣 Khăn quàng len ấm' },
      { id: 'sunglasses', name: '🕶️ Kính râm sành điệu' },
      { id: 'daisy_clip', name: '🌼 Kẹp hoa cúc nhỏ' },
      { id: 'duck_bag', name: '🎒 Balo vịt vàng' },
      { id: 'royal_crown', name: '👑 Vương miện Quý Tộc' }
    ];

    function calcXpToNext(lv) {
      return Math.round(100 + (lv - 1) * 35);
    }

    function getStageInfo(lv) {
      if (lv <= 3) return { name: 'Mèo Con', icon: '🐱' };
      if (lv <= 7) return { name: 'Mèo Nhí', icon: '🐈' };
      if (lv <= 12) return { name: 'Mèo Trưởng Thành', icon: '😺' };
      return { name: 'Mèo Quý Tộc', icon: '👑' };
    }

    function loadGrowth() {
      try {
        const raw = localStorage.getItem(GROWTH_KEY);
        const def = { level: 1, xp: 0, xpToNext: 100, unlocked: [] };
        if (!raw) return def;
        const p = JSON.parse(raw);
        return {
          level: Math.max(1, Number(p.level) || 1),
          xp: Math.max(0, Number(p.xp) || 0),
          xpToNext: Math.max(50, Number(p.xpToNext) || calcXpToNext(Number(p.level) || 1)),
          unlocked: Array.isArray(p.unlocked) ? p.unlocked : []
        };
      } catch (e) {
        return { level: 1, xp: 0, xpToNext: 100, unlocked: [] };
      }
    }

    function saveGrowth(data) {
      try {
        localStorage.setItem(GROWTH_KEY, JSON.stringify(data));
      } catch (e) { console.error(e); }
    }

    let growthData = loadGrowth();
    let pendingLevelGift = null;

    const style = document.createElement('style');
    style.id = 'mlc-growth-styles';
    style.textContent = `
      #mlc-growth-badge {
        position: fixed;
        bottom: 136px;
        right: 14px;
        z-index: 8900;
        pointer-events: auto;
        background: rgba(255, 253, 249, 0.95);
        border: 2px solid #FBCFE8;
        border-radius: 16px;
        padding: 6px 11px;
        min-width: 136px;
        box-shadow: 0 4px 12px rgba(157, 23, 77, 0.12);
        font-family: inherit;
        cursor: pointer;
      }
      .mlc-g-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 11.5px;
        font-weight: 900;
        color: #9D174D;
        margin-bottom: 4px;
      }
      .mlc-g-bar-bg {
        width: 100%;
        height: 7px;
        border-radius: 999px;
        background: #FCE7F3;
        overflow: hidden;
      }
      .mlc-g-bar-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #F472B6, #FB7185);
        transition: width 0.25s ease;
      }
      .mlc-g-xp-txt {
        margin-top: 2px;
        font-size: 10px;
        font-weight: 800;
        color: #64748B;
        text-align: right;
      }
      #mlc-levelup-modal {
        position: fixed;
        inset: 0;
        z-index: 9850;
        background: rgba(15, 23, 42, 0.45);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
      }
      #mlc-levelup-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-lv-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 24px;
        padding: 22px 24px;
        width: 340px;
        max-width: 92vw;
        text-align: center;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
        font-family: inherit;
      }
    `;
    document.head.appendChild(style);

    // 1. Compact Level & XP Badge
    const badge = document.createElement('div');
    badge.id = 'mlc-growth-badge';
    badge.title = 'Cấp độ & Kinh nghiệm trưởng thành';
    badge.innerHTML = `
      <div class="mlc-g-top">
        <span id="mlc-g-stage">🐱 Lv.1 • Mèo Con</span>
      </div>
      <div class="mlc-g-bar-bg">
        <div class="mlc-g-bar-fill" id="mlc-g-fill"></div>
      </div>
      <div class="mlc-g-xp-txt" id="mlc-g-xp">0/100 XP</div>
    `;
    document.body.appendChild(badge);

    // 2. Level-Up Celebration Modal
    const modal = document.createElement('div');
    modal.id = 'mlc-levelup-modal';
    modal.innerHTML = `
      <div class="mlc-lv-card">
        <div style="font-size:40px;margin-bottom:4px;">🎉🐱✨</div>
        <h3 id="mlc-lv-title" style="margin:0 0 6px;color:#9D174D;font-size:19px;font-weight:900;">Chúc Mừng Lên Cấp!</h3>
        <p id="mlc-lv-desc" style="margin:0 0 12px;font-size:13.5px;color:#475569;line-height:1.5;font-weight:700;"></p>
        <div id="mlc-lv-reward-box" style="background:#FFF1F2;border:2px solid #FBCFE8;border-radius:14px;padding:10px;margin-bottom:14px;font-size:13px;font-weight:800;color:#BE185D;"></div>
        <button id="mlc-lv-claim" type="button" style="width:100%;padding:11px;border:none;border-radius:14px;background:linear-gradient(135deg,#F472B6,#FB7185);color:#FFF;font-family:inherit;font-size:14px;font-weight:900;cursor:pointer;">🎁 Nhận quà</button>
      </div>
    `;
    document.body.appendChild(modal);

    function renderBadge() {
      try {
        const st = getStageInfo(growthData.level);
        const pct = Math.min(100, Math.round((growthData.xp / growthData.xpToNext) * 100));
        const stageEl = document.getElementById('mlc-g-stage');
        const fillEl = document.getElementById('mlc-g-fill');
        const xpEl = document.getElementById('mlc-g-xp');
        if (stageEl) stageEl.textContent = `${st.icon} Lv.${growthData.level} • ${st.name}`;
        if (fillEl) fillEl.style.width = pct + '%';
        if (xpEl) xpEl.textContent = `${growthData.xp}/${growthData.xpToNext} XP`;
      } catch (e) { console.error(e); }
    }

    function showLevelUpPopup(newLevel, coinsReward, unlockedItem) {
      try {
        const st = getStageInfo(newLevel);
        pendingLevelGift = { coins: coinsReward, item: unlockedItem };
        const titleEl = document.getElementById('mlc-lv-title');
        const descEl = document.getElementById('mlc-lv-desc');
        const boxEl = document.getElementById('mlc-lv-reward-box');
        if (titleEl) titleEl.textContent = `🎉 Lên Cấp Lv.${newLevel}!`;
        if (descEl) descEl.textContent = `Bé mèo đã đạt giai đoạn ${st.icon} ${st.name}!`;
        if (boxEl) {
          boxEl.innerHTML = `🟡 Thưởng: <b>+${coinsReward} Xu</b>` +
            (unlockedItem ? `<br>🎁 Mở khóa: <b>${unlockedItem.name}</b>` : '');
        }
        modal.classList.add('open');
      } catch (e) { console.error(e); }
    }

    window.MLC_addXP = function (amount, reason) {
      try {
        const add = Number(amount) || 0;
        if (add <= 0) return growthData;
        growthData.xp += add;

        let leveledUp = false;
        let totalCoins = 0;
        let latestItem = null;

        while (growthData.xp >= growthData.xpToNext) {
          growthData.xp -= growthData.xpToNext;
          growthData.level += 1;
          growthData.xpToNext = calcXpToNext(growthData.level);
          leveledUp = true;
          totalCoins += 50 * growthData.level;

          const rewardPool = LEVEL_REWARDS.filter(it => !growthData.unlocked.includes(it.id));
          if (rewardPool.length > 0) {
            const pick = rewardPool[0];
            growthData.unlocked.push(pick.id);
            latestItem = pick;
          }
        }

        saveGrowth(growthData);
        renderBadge();

        if (leveledUp) {
          if (typeof sound !== 'undefined' && sound && typeof sound.playFanfare === 'function') {
            sound.playFanfare();
          }
          showLevelUpPopup(growthData.level, totalCoins, latestItem);
        }
        return growthData;
      } catch (e) {
        console.error('MLC_addXP error:', e);
        return growthData;
      }
    };

    document.getElementById('mlc-lv-claim').onclick = function () {
      try {
        if (pendingLevelGift) {
          if (typeof state !== 'undefined' && state) {
            if (typeof state.addCoins === 'function') state.addCoins(pendingLevelGift.coins);
            if (pendingLevelGift.item && Array.isArray(state.unlockedAccessories) && !state.unlockedAccessories.includes(pendingLevelGift.item.id)) {
              state.unlockedAccessories.push(pendingLevelGift.item.id);
            }
            if (typeof state.save === 'function') state.save();
          }
          if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
          if (typeof spawnToast === 'function') {
            spawnToast(`🎁 Đã nhận +${pendingLevelGift.coins} Xu mừng lên cấp Lv.${growthData.level}!`);
          }
          pendingLevelGift = null;
        }
        modal.classList.remove('open');
      } catch (e) { console.error(e); }
    };

    badge.onclick = function () {
      try {
        const st = getStageInfo(growthData.level);
        if (typeof spawnToast === 'function') {
          spawnToast(`${st.icon} Lv.${growthData.level} (${st.name}) • ${growthData.xp}/${growthData.xpToNext} XP • Đã mở ${growthData.unlocked.length} quà`);
        }
      } catch (e) { console.error(e); }
    };

    // Attach lightweight click listeners to existing care buttons
    const careXpMap = [
      ['btn-act-feed', 15, 'Cho ăn'],
      ['btn-act-drink', 10, 'Cho uống'],
      ['btn-act-pet', 10, 'Vuốt ve'],
      ['btn-act-bath', 20, 'Tắm rửa'],
      ['btn-act-play', 20, 'Chơi đùa'],
      ['btn-act-sleep', 15, 'Ru ngủ'],
      ['btn-act-spawn-mouse', 10, 'Thả chuột']
    ];
    careXpMap.forEach(([btnId, xpVal, label]) => {
      try {
        const el = document.getElementById(btnId);
        if (el) {
          el.addEventListener('click', function () {
            window.MLC_addXP(xpVal, label);
          });
        }
      } catch (e) { console.error(e); }
    });

    renderBadge();
  } catch (e) {
    console.error('growth.js error:', e);
  }
})();

