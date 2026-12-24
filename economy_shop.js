(() => {
  try {
    if (document.getElementById('mlc-econ-modal')) return;

    const ECON_KEY = 'mlc_cat_economy_v1';

    const RARITY_STYLE = {
      common:    { label: 'Phổ thông',   bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' },
      rare:      { label: 'Hiếm',        bg: '#E0F2FE', color: '#0369A1', border: '#7DD3FC' },
      epic:      { label: 'Sử thi',      bg: '#F3E8FF', color: '#7C3AED', border: '#C4B5FD' },
      legendary: { label: 'Huyền thoại', bg: '#FEF3C7', color: '#B45309', border: '#FCD34D' }
    };

    const ACCESSORIES = [
      { id: 'pink_bow',   icon: '🎀', name: 'Nơ hồng',               price: 150,  rarity: 'common',    offsetY: -18 },
      { id: 'wool_scarf', icon: '🧣', name: 'Khăn quàng len',        price: 200,  rarity: 'common',    offsetY: -12 },
      { id: 'gold_bell',  icon: '🔔', name: 'Chuông cổ vàng',        price: 250,  rarity: 'common',    offsetY: -10 },
      { id: 'bunny_band', icon: '🐰', name: 'Băng đô tai thỏ',       price: 300,  rarity: 'common',    offsetY: -48 },
      { id: 'sunglasses', icon: '🕶️', name: 'Kính râm ngầu',         price: 600,  rarity: 'rare',      offsetY: -32 },
      { id: 'noel_hat',   icon: '🎅', name: 'Mũ Noel phát sáng',     price: 850,  rarity: 'rare',      offsetY: -50 },
      { id: 'gaming_hs',  icon: '🎧', name: 'Tai nghe gaming',       price: 1000, rarity: 'rare',      offsetY: -38 },
      { id: 'pilot_hat',  icon: '🧢', name: 'Mũ phi công',           price: 1200, rarity: 'rare',      offsetY: -48 },
      { id: 'hp_glasses', icon: '👓', name: 'Kính tròn Harry Potter',price: 1400, rarity: 'rare',      offsetY: -32 },
      { id: 'witch_cape', icon: '🧙', name: 'Áo choàng phù thủy',    price: 2200, rarity: 'epic',      offsetY: -46 },
      { id: 'angel_wing', icon: '🪽', name: 'Cánh thiên thần mini',  price: 2800, rarity: 'epic',      offsetY: -22 },
      { id: 'mini_vest',  icon: '🤵', name: 'Vest quý ông mini',     price: 3200, rarity: 'epic',      offsetY: -16 },
      { id: 'princess_d', icon: '👗', name: 'Váy công chúa ren',     price: 3500, rarity: 'epic',      offsetY: -14 },
      { id: 'crown',      icon: '👑', name: 'Vương miện Hoàng Gia',  price: 5000, rarity: 'legendary', offsetY: -52 },
      { id: 'space_suit', icon: '🚀', name: 'Bộ Giáp Mèo Vũ Trụ',    price: 7500, rarity: 'legendary', offsetY: -26 },
      { id: 'phoenix_au', icon: '🔥', name: 'Hào quang Phượng Hoàng',price: 9000, rarity: 'legendary', offsetY: -44 }
    ];

    const CAT_BREEDS = [
      { id: 'classic_tabby', icon: '🐱', name: 'Mèo Mướp Classic',        price: 0,     rarity: 'common',    bonus: 0,  aura: '' },
      { id: 'black_lucky',   icon: '🐈‍⬛', name: 'Mèo Đen May Mắn',        price: 600,   rarity: 'common',    bonus: 5,  aura: '✨' },
      { id: 'calico_lucky',  icon: '🐈', name: 'Mèo Tam Thể',             price: 1200,  rarity: 'rare',      bonus: 10, aura: '🍀' },
      { id: 'munchkin',      icon: '🐾', name: 'Mèo Munchkin Chân Ngắn',  price: 1800,  rarity: 'rare',      bonus: 15, aura: '🌸' },
      { id: 'british_blue',  icon: '😺', name: 'Mèo Anh Lông Ngắn Xám',   price: 2500,  rarity: 'epic',      bonus: 20, aura: '💎' },
      { id: 'persian_white', icon: '🤍', name: 'Mèo Ba Tư Trắng Muốt',    price: 3200,  rarity: 'epic',      bonus: 25, aura: '❄️' },
      { id: 'ragdoll_blue',  icon: '😻', name: 'Mèo Ragdoll Mắt Xanh',    price: 4500,  rarity: 'epic',      bonus: 30, aura: '💠' },
      { id: 'bengal_spot',   icon: '🐆', name: 'Mèo Bengal Báo Đốm',      price: 6000,  rarity: 'legendary', bonus: 35, aura: '⚡' },
      { id: 'sphynx_royal',  icon: '👑', name: 'Mèo Sphinx Hoàng Tộc',    price: 8000,  rarity: 'legendary', bonus: 40, aura: '🔱' },
      { id: 'golden_vip',    icon: '🦁', name: 'Mèo Thần Tài Vàng VIP',   price: 10000, rarity: 'legendary', bonus: 50, aura: '🌟🪙🌟' }
    ];

    const OWNER_OUTFITS = [
      { id: 'basic_tee',   icon: '👕', name: 'Áo thun trắng cơ bản',   price: 0,    rarity: 'common' },
      { id: 'hoodie_pas',  icon: '🧥', name: 'Hoodie Pastel',          price: 300,  rarity: 'common' },
      { id: 'xmas_sweat',  icon: '🎄', name: 'Áo len Giáng Sinh',      price: 500,  rarity: 'rare' },
      { id: 'bear_pyjama', icon: '🧸', name: 'Set Pyjama Gấu',         price: 750,  rarity: 'rare' },
      { id: 'jp_uniform',  icon: '🎒', name: 'Đồng phục Học sinh Nhật',price: 1200, rarity: 'rare' },
      { id: 'bomber_jkt',  icon: '🕶️', name: 'Áo khoác Bomber',        price: 1800, rarity: 'epic' },
      { id: 'gentle_vest', icon: '🤵', name: 'Vest Lịch lãm',          price: 2500, rarity: 'epic' },
      { id: 'ao_dai',      icon: '🌺', name: 'Áo dài truyền thống',    price: 3500, rarity: 'epic' },
      { id: 'astronaut',   icon: '👩‍🚀', name: 'Bộ Phi hành gia',        price: 5500, rarity: 'legendary' },
      { id: 'royal_robe',  icon: '👑', name: 'Lễ phục Hoàng Gia',      price: 8500, rarity: 'legendary' }
    ];

    const FOODS = [
      { id: 'warm_milk',    icon: '🥛', name: 'Sữa ấm',        price: 20, desc: '+18 No • +10 Vui', hunger: 18, energy: 5,  mood: 10 },
      { id: 'grilled_fish', icon: '🐟', name: 'Cá nướng',      price: 45, desc: '+30 No bụng',      hunger: 30, energy: 5,  mood: 8 },
      { id: 'salmon_pate',  icon: '🥫', name: 'Pate cá hồi',   price: 65, desc: '+38 No • +15 Vui', hunger: 38, energy: 8,  mood: 15 },
      { id: 'energy_med',   icon: '💊', name: 'Thuốc hồi lực', price: 75, desc: '+50 Thể lực',      hunger: 0,  energy: 50, mood: 10 },
      { id: 'cake',         icon: '🍰', name: 'Bánh kem',      price: 90, desc: '+40 No • +25 Vui', hunger: 40, energy: 10, mood: 25 }
    ];

    const THEMES = [
      { id: 'pink_pastel',  icon: '🌸', name: 'Hồng Pastel',       price: 0,    rarity: 'common',    bg: 'linear-gradient(135deg, #FDE7E7 0%, #FFF3E2 50%, #E8F5E9 100%)' },
      { id: 'star_night',   icon: '🌌', name: 'Đêm Sao',           price: 800,  rarity: 'rare',      bg: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4C1D95 100%)' },
      { id: 'green_forest', icon: '🌿', name: 'Rừng Xanh',         price: 1500, rarity: 'epic',      bg: 'linear-gradient(135deg, #DCFCE7 0%, #A7F3D0 50%, #D1FAE5 100%)' },
      { id: 'cozy_xmas',    icon: '🎄', name: 'Giáng Sinh Ấm',     price: 2200, rarity: 'epic',      bg: 'linear-gradient(135deg, #FEE2E2 0%, #FEF3C7 50%, #DCFCE7 100%)' },
      { id: 'sunny_beach',  icon: '🏖️', name: 'Bãi Biển Nắng',     price: 3000, rarity: 'epic',      bg: 'linear-gradient(135deg, #DBEAFE 0%, #BAE6FD 50%, #FEF08A 100%)' },
      { id: 'royal_castle', icon: '🏰', name: 'Lâu Đài Hoàng Gia', price: 5000, rarity: 'legendary', bg: 'linear-gradient(135deg, #FEF9C3 0%, #FCE7F3 50%, #EDE9FE 100%)' }
    ];

    function loadEcon() {
      const def = {
        coins: 100,
        checkinDate: '',
        bag: { warm_milk: 0, grilled_fish: 0, salmon_pate: 0, energy_med: 0, cake: 0 },
        ownedAcc: [],
        equippedAcc: '',
        ownedBreeds: ['classic_tabby'],
        activeBreed: 'classic_tabby',
        ownedOwnerOutfits: ['basic_tee'],
        activeOwnerOutfit: 'basic_tee',
        ownedThemes: ['pink_pastel'],
        activeTheme: 'pink_pastel'
      };
      try {
        const raw = localStorage.getItem(ECON_KEY);
        if (!raw) return def;
        const p = JSON.parse(raw);
        return {
          coins: Math.max(0, Number(p.coins ?? 100)),
          checkinDate: p.checkinDate || '',
          bag: Object.assign(def.bag, p.bag || {}),
          ownedAcc: Array.isArray(p.ownedAcc) ? p.ownedAcc : [],
          equippedAcc: p.equippedAcc || '',
          ownedBreeds: Array.isArray(p.ownedBreeds) ? p.ownedBreeds : ['classic_tabby'],
          activeBreed: p.activeBreed || 'classic_tabby',
          ownedOwnerOutfits: Array.isArray(p.ownedOwnerOutfits) ? p.ownedOwnerOutfits : ['basic_tee'],
          activeOwnerOutfit: p.activeOwnerOutfit || 'basic_tee',
          ownedThemes: Array.isArray(p.ownedThemes) ? p.ownedThemes : ['pink_pastel'],
          activeTheme: p.activeTheme || 'pink_pastel'
        };
      } catch (e) {
        return def;
      }
    }

    function saveEcon(d) {
      try { localStorage.setItem(ECON_KEY, JSON.stringify(d)); } catch (e) {}
    }

    let econ = loadEcon();

    function getCoinMultiplier() {
      const br = CAT_BREEDS.find(b => b.id === econ.activeBreed);
      return 1 + ((br ? br.bonus : 0) / 100);
    }

    function syncMainGameCoins() {
      try {
        if (typeof state !== 'undefined' && state) {
          state.coins = econ.coins;
          if (typeof state.save === 'function') state.save();
        }
        if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
      } catch (e) {}
    }

    function floatCoinText(text, color) {
      try {
        const el = document.createElement('div');
        el.textContent = text;
        el.style.cssText = `position:fixed;right:28px;bottom:126px;z-index:100050;pointer-events:none;font-family:inherit;font-size:15px;font-weight:900;color:${color};text-shadow:0 2px 6px rgba(255,255,255,0.95);transition:transform 0.9s ease,opacity 0.9s ease;`;
        document.body.appendChild(el);
        requestAnimationFrame(() => {
          el.style.transform = 'translateY(-44px)';
          el.style.opacity = '0';
        });
        setTimeout(() => { try { el.remove(); } catch (e) {} }, 950);
      } catch (e) {}
    }

    window.CatEconomy = {
      getCoins: () => econ.coins,
      addCoins: (n, reason) => {
        try {
          const base = Math.max(0, Number(n) || 0);
          const add = Math.round(base * getCoinMultiplier());
          if (add <= 0) return econ.coins;
          econ.coins += add;
          saveEcon(econ);
          syncMainGameCoins();
          floatCoinText(`+${add} 🪙`, '#059669');
          updateCoinViews();
          return econ.coins;
        } catch (e) { return econ.coins; }
      },
      spendCoins: (n, reason) => {
        try {
          const cost = Math.max(0, Math.round(Number(n) || 0));
          if (econ.coins < cost) return false;
          econ.coins -= cost;
          saveEcon(econ);
          syncMainGameCoins();
          if (cost > 0) floatCoinText(`-${cost} 🪙`, '#E11D48');
          updateCoinViews();
          return true;
        } catch (e) { return false; }
      }
    };

    function applyTheme(themeId) {
      try {
        const th = THEMES.find(t => t.id === themeId) || THEMES[0];
        document.body.style.background = th.bg;
      } catch (e) {}
    }

    const style = document.createElement('style');
    style.id = 'mlc-econ-styles';
    style.textContent = `
      @keyframes mlc-vip-glow {
        0%, 100% { filter: drop-shadow(0 0 6px rgba(250, 204, 21, 0.85)); transform: translate(-50%, -50%) scale(1); }
        50%      { filter: drop-shadow(0 0 14px rgba(245, 158, 11, 1)); transform: translate(-50%, -50%) scale(1.08); }
      }
      #mlc-cat-cosmetic-overlay {
        position: fixed;
        z-index: 8840;
        pointer-events: none;
        display: none;
        flex-direction: column;
        align-items: center;
        transform: translate(-50%, -50%);
      }
      #mlc-cat-cosmetic-overlay.vip {
        animation: mlc-vip-glow 1.8s ease-in-out infinite;
      }
      #mlc-owner-outfit-badge {
        position: fixed;
        left: 14px;
        bottom: 254px;
        z-index: 8840;
        pointer-events: none;
        background: rgba(255, 253, 249, 0.94);
        border: 1.5px solid #FBCFE8;
        border-radius: 999px;
        padding: 4px 10px;
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        color: #831843;
        box-shadow: 0 3px 10px rgba(0,0,0,0.08);
      }
      #mlc-econ-modal {
        position: fixed;
        inset: 0;
        z-index: 100030;
        background: rgba(15, 23, 42, 0.54);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        pointer-events: none;
      }
      #mlc-econ-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-econ-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 22px;
        padding: 14px 16px;
        width: 490px;
        max-width: 96vw;
        max-height: 92vh;
        display: flex;
        flex-direction: column;
        box-shadow: 0 22px 55px rgba(15, 23, 42, 0.28);
        font-family: inherit;
      }
      .mlc-econ-tabs {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
        margin: 10px 0;
      }
      .mlc-econ-tab {
        border: 1.5px solid #FBCFE8;
        background: #FFF;
        color: #831843;
        border-radius: 999px;
        padding: 6px 4px;
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .mlc-econ-tab.active {
        background: #EC4899;
        color: #FFF;
        border-color: #EC4899;
      }
      .mlc-econ-body {
        overflow-y: auto;
        flex: 1;
        padding: 2px;
      }
      .mlc-econ-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
      .mlc-econ-sec-title {
        font-size: 12.5px;
        font-weight: 900;
        color: #9D174D;
        text-align: left;
        margin: 8px 0 6px;
      }
      .mlc-econ-item {
        background: #FFF8FA;
        border: 2px solid #FBCFE8;
        border-radius: 14px;
        padding: 9px 8px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 5px;
        text-align: center;
      }
      .mlc-rarity-badge {
        display: inline-block;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
      }
      .mlc-prog-wrap {
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: #E2E8F0;
        overflow: hidden;
        margin-top: 3px;
      }
      .mlc-prog-fill {
        height: 100%;
        background: linear-gradient(90deg, #F59E0B, #EC4899);
      }
      .mlc-econ-btn {
        border: none;
        border-radius: 10px;
        padding: 6px 8px;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);

    const catOverlay = document.createElement('div');
    catOverlay.id = 'mlc-cat-cosmetic-overlay';
    document.body.appendChild(catOverlay);

    const ownerBadge = document.createElement('div');
    ownerBadge.id = 'mlc-owner-outfit-badge';
    document.body.appendChild(ownerBadge);

    const modal = document.createElement('div');
    modal.id = 'mlc-econ-modal';
    modal.innerHTML = `
      <div class="mlc-econ-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-size:16px;font-weight:900;color:#9D174D;">🛍️ Cửa Hàng Mèo Cưng</span>
          <button id="mlc-econ-close" type="button" style="border:none;border-radius:999px;padding:5px 12px;background:#FFF1F2;color:#9D174D;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;">✕ Đóng</button>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;background:#FFFBEB;border:1.5px solid #FDE68A;border-radius:12px;padding:7px 10px;margin-top:8px;gap:6px;flex-wrap:wrap;">
          <span id="mlc-econ-wallet" style="font-size:13.5px;font-weight:900;color:#B45309;">🪙 100 Xu</span>
          <button id="mlc-econ-checkin" type="button" class="mlc-econ-btn" style="background:linear-gradient(135deg,#10B981,#059669);color:#FFF;">🎁 Điểm danh (+80 Xu)</button>
        </div>

        <div class="mlc-econ-tabs">
          <button type="button" class="mlc-econ-tab active" data-tab="acc">🎀 Phụ Kiện</button>
          <button type="button" class="mlc-econ-tab" data-tab="breeds">🐱 Shop Mèo</button>
          <button type="button" class="mlc-econ-tab" data-tab="owner">👗 Áo Chủ</button>
          <button type="button" class="mlc-econ-tab" data-tab="food_theme">🍗 Ăn &amp; Phòng</button>
        </div>

        <div id="mlc-econ-body" class="mlc-econ-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    let activeTab = 'acc';

    function todayStr() {
      return new Date().toISOString().slice(0, 10);
    }

    function fmtNum(n) {
      return Number(n).toLocaleString('en-US');
    }

    function syncOwnerBadge() {
      try {
        const o = OWNER_OUTFITS.find(x => x.id === econ.activeOwnerOutfit) || OWNER_OUTFITS[0];
        ownerBadge.textContent = `👤 Chủ: ${o.icon} ${o.name}`;
      } catch (e) {}
    }

    function updateCoinViews() {
      const w = document.getElementById('mlc-econ-wallet');
      const bonusPct = Math.round((getCoinMultiplier() - 1) * 100);
      if (w) w.textContent = `🪙 ${fmtNum(econ.coins)} Xu` + (bonusPct > 0 ? ` (+${bonusPct}%)` : '');
      const ci = document.getElementById('mlc-econ-checkin');
      if (ci) {
        const done = econ.checkinDate === todayStr();
        ci.textContent = done ? '✅ Đã điểm danh hôm nay' : '🎁 Điểm danh (+80 Xu)';
        ci.disabled = done;
        ci.style.background = done ? '#94A3B8' : 'linear-gradient(135deg,#10B981,#059669)';
        ci.style.cursor = done ? 'default' : 'pointer';
      }
      syncOwnerBadge();
    }

    function useFoodItem(item) {
      if ((econ.bag[item.id] || 0) <= 0) return;
      econ.bag[item.id]--;
      saveEcon(econ);
      if (typeof state !== 'undefined' && state) {
        const cat = typeof state.getSelectedCat === 'function' ? state.getSelectedCat() : (state.cats && state.cats[0]);
        if (cat) {
          cat.hunger = Math.min(100, (Number(cat.hunger) || 0) + item.hunger);
          cat.energy = Math.min(100, (Number(cat.energy) || 0) + item.energy);
          cat.mood = Math.min(100, (Number(cat.mood) || 0) + item.mood);
        }
        if (typeof state.save === 'function') state.save();
      }
      if (typeof updateHudUI === 'function') updateHudUI();
      if (typeof window.MLC_addXP === 'function') window.MLC_addXP(10, item.name);
      if (typeof spawnToast === 'function') spawnToast(`${item.icon} Đã dùng ${item.name}!`);
      renderShopGrid();
    }

    function buildProgressBlock(price) {
      const pct = Math.min(100, Math.floor((econ.coins / price) * 100));
      const miss = Math.max(0, price - econ.coins);
      return `
        <div style="font-size:10px;font-weight:800;color:#64748B;">${fmtNum(econ.coins)} / ${fmtNum(price)} Xu — ${pct}%</div>
        <div class="mlc-prog-wrap"><div class="mlc-prog-fill" style="width:${pct}%;"></div></div>
        <button type="button" class="mlc-econ-btn" disabled style="background:#CBD5E1;color:#475569;cursor:not-allowed;margin-top:4px;">Thiếu ${fmtNum(miss)} Xu</button>
      `;
    }

    function renderShopGrid() {
      updateCoinViews();
      const body = document.getElementById('mlc-econ-body');
      if (!body) return;
      body.innerHTML = '';

      if (activeTab === 'acc') {
        const grid = document.createElement('div');
        grid.className = 'mlc-econ-grid';
        ACCESSORIES.forEach(acc => {
          const rs = RARITY_STYLE[acc.rarity] || RARITY_STYLE.common;
          const owned = econ.ownedAcc.includes(acc.id);
          const equipped = econ.equippedAcc === acc.id;
          const canBuy = econ.coins >= acc.price;
          const card = document.createElement('div');
          card.className = 'mlc-econ-item';
          card.style.borderColor = rs.border;
          card.innerHTML = `
            <div>
              <span class="mlc-rarity-badge" style="background:${rs.bg};color:${rs.color};">${rs.label}</span>
              <div style="font-size:28px;margin:3px 0;">${acc.icon}</div>
              <div style="font-size:12px;font-weight:900;color:#831843;">${acc.name}</div>
            </div>
            ${owned
              ? `<button type="button" class="mlc-econ-btn btn-act" style="background:${equipped ? '#10B981' : '#38BDF8'};color:#FFF;">${equipped ? 'Đang dùng' : 'Trang bị'}</button>`
              : (canBuy
                ? `<button type="button" class="mlc-econ-btn btn-act" style="background:#EC4899;color:#FFF;">Mua (${fmtNum(acc.price)} Xu)</button>`
                : buildProgressBlock(acc.price))
            }
          `;
          const actBtn = card.querySelector('.btn-act');
          if (actBtn) {
            actBtn.onclick = () => {
              if (!owned) {
                if (!window.CatEconomy.spendCoins(acc.price, acc.name)) return;
                econ.ownedAcc.push(acc.id);
                econ.equippedAcc = acc.id;
              } else {
                econ.equippedAcc = equipped ? '' : acc.id;
              }
              saveEcon(econ);
              renderShopGrid();
            };
          }
          grid.appendChild(card);
        });
        body.appendChild(grid);
      } else if (activeTab === 'breeds') {
        const grid = document.createElement('div');
        grid.className = 'mlc-econ-grid';
        CAT_BREEDS.forEach(br => {
          const rs = RARITY_STYLE[br.rarity] || RARITY_STYLE.common;
          const owned = br.price === 0 || econ.ownedBreeds.includes(br.id);
          const active = econ.activeBreed === br.id;
          const canBuy = econ.coins >= br.price;
          const card = document.createElement('div');
          card.className = 'mlc-econ-item';
          card.style.borderColor = rs.border;
          card.innerHTML = `
            <div>
              <span class="mlc-rarity-badge" style="background:${rs.bg};color:${rs.color};">${rs.label}</span>
              <div style="font-size:28px;margin:3px 0;">${br.icon}</div>
              <div style="font-size:12px;font-weight:900;color:#831843;">${br.name}</div>
              <div style="font-size:10.5px;font-weight:800;color:#059669;">${br.bonus > 0 ? `+${br.bonus}% Xu kiếm được` : 'Mặc định'}</div>
            </div>
            ${owned
              ? `<button type="button" class="mlc-econ-btn btn-act" style="background:${active ? '#10B981' : '#8B5CF6'};color:#FFF;">${active ? 'Đang dùng' : 'Trang bị'}</button>`
              : (canBuy
                ? `<button type="button" class="mlc-econ-btn btn-act" style="background:#EC4899;color:#FFF;">Mua (${fmtNum(br.price)} Xu)</button>`
                : buildProgressBlock(br.price))
            }
          `;
          const actBtn = card.querySelector('.btn-act');
          if (actBtn) {
            actBtn.onclick = () => {
              if (!owned) {
                if (!window.CatEconomy.spendCoins(br.price, br.name)) return;
                econ.ownedBreeds.push(br.id);
              }
              econ.activeBreed = br.id;
              saveEcon(econ);
              renderShopGrid();
            };
          }
          grid.appendChild(card);
        });
        body.appendChild(grid);
      } else if (activeTab === 'owner') {
        const grid = document.createElement('div');
        grid.className = 'mlc-econ-grid';
        OWNER_OUTFITS.forEach(o => {
          const rs = RARITY_STYLE[o.rarity] || RARITY_STYLE.common;
          const owned = o.price === 0 || econ.ownedOwnerOutfits.includes(o.id);
          const active = econ.activeOwnerOutfit === o.id;
          const canBuy = econ.coins >= o.price;
          const card = document.createElement('div');
          card.className = 'mlc-econ-item';
          card.style.borderColor = rs.border;
          card.innerHTML = `
            <div>
              <span class="mlc-rarity-badge" style="background:${rs.bg};color:${rs.color};">${rs.label}</span>
              <div style="font-size:28px;margin:3px 0;">${o.icon}</div>
              <div style="font-size:12px;font-weight:900;color:#831843;">${o.name}</div>
            </div>
            ${owned
              ? `<button type="button" class="mlc-econ-btn btn-act" style="background:${active ? '#10B981' : '#0EA5E9'};color:#FFF;">${active ? 'Đang dùng' : 'Trang bị'}</button>`
              : (canBuy
                ? `<button type="button" class="mlc-econ-btn btn-act" style="background:#EC4899;color:#FFF;">Mua (${fmtNum(o.price)} Xu)</button>`
                : buildProgressBlock(o.price))
            }
          `;
          const actBtn = card.querySelector('.btn-act');
          if (actBtn) {
            actBtn.onclick = () => {
              if (!owned) {
                if (!window.CatEconomy.spendCoins(o.price, o.name)) return;
                econ.ownedOwnerOutfits.push(o.id);
              }
              econ.activeOwnerOutfit = o.id;
              saveEcon(econ);
              renderShopGrid();
            };
          }
          grid.appendChild(card);
        });
        body.appendChild(grid);
      } else {
        const fTitle = document.createElement('div');
        fTitle.className = 'mlc-econ-sec-title';
        fTitle.textContent = '🍗 Đồ Ăn & Thuốc Chăm Sóc';
        body.appendChild(fTitle);

        const fGrid = document.createElement('div');
        fGrid.className = 'mlc-econ-grid';
        FOODS.forEach(it => {
          const qty = econ.bag[it.id] || 0;
          const canBuy = econ.coins >= it.price;
          const card = document.createElement('div');
          card.className = 'mlc-econ-item';
          card.innerHTML = `
            <div>
              <div style="font-size:26px;">${it.icon}</div>
              <div style="font-size:12.5px;font-weight:900;color:#831843;">${it.name}</div>
              <div style="font-size:11px;font-weight:700;color:#64748B;">${it.desc} • Túi: <b>x${qty}</b></div>
            </div>
            <div style="display:flex;gap:4px;margin-top:4px;">
              <button type="button" class="mlc-econ-btn btn-buy-food" ${canBuy ? '' : 'disabled'} style="flex:1;background:${canBuy ? '#EC4899' : '#CBD5E1'};color:${canBuy ? '#FFF' : '#475569'};cursor:${canBuy ? 'pointer' : 'not-allowed'};">${it.price} Xu</button>
              ${qty > 0 ? '<button type="button" class="mlc-econ-btn btn-use-food" style="flex:1;background:#10B981;color:#FFF;">Dùng ngay</button>' : ''}
            </div>
          `;
          if (canBuy) {
            card.querySelector('.btn-buy-food').onclick = () => {
              if (!window.CatEconomy.spendCoins(it.price, it.name)) return;
              econ.bag[it.id] = (econ.bag[it.id] || 0) + 1;
              saveEcon(econ);
              renderShopGrid();
            };
          }
          const useBtn = card.querySelector('.btn-use-food');
          if (useBtn) useBtn.onclick = () => useFoodItem(it);
          fGrid.appendChild(card);
        });
        body.appendChild(fGrid);

        const tTitle = document.createElement('div');
        tTitle.className = 'mlc-econ-sec-title';
        tTitle.textContent = '🏡 Chủ Đề Phòng';
        body.appendChild(tTitle);

        const tGrid = document.createElement('div');
        tGrid.className = 'mlc-econ-grid';
        THEMES.forEach(th => {
          const rs = RARITY_STYLE[th.rarity] || RARITY_STYLE.common;
          const owned = th.price === 0 || econ.ownedThemes.includes(th.id);
          const active = econ.activeTheme === th.id;
          const canBuy = econ.coins >= th.price;
          const card = document.createElement('div');
          card.className = 'mlc-econ-item';
          card.style.borderColor = rs.border;
          card.innerHTML = `
            <div>
              <span class="mlc-rarity-badge" style="background:${rs.bg};color:${rs.color};">${rs.label}</span>
              <div style="font-size:28px;margin:3px 0;">${th.icon}</div>
              <div style="font-size:12px;font-weight:900;color:#831843;">${th.name}</div>
            </div>
            ${owned
              ? `<button type="button" class="mlc-econ-btn btn-act" style="background:${active ? '#10B981' : '#8B5CF6'};color:#FFF;">${active ? 'Đang dùng' : 'Trang bị'}</button>`
              : (canBuy
                ? `<button type="button" class="mlc-econ-btn btn-act" style="background:#EC4899;color:#FFF;">Mua (${fmtNum(th.price)} Xu)</button>`
                : buildProgressBlock(th.price))
            }
          `;
          const actBtn = card.querySelector('.btn-act');
          if (actBtn) {
            actBtn.onclick = () => {
              if (!owned) {
                if (!window.CatEconomy.spendCoins(th.price, th.name)) return;
                econ.ownedThemes.push(th.id);
              }
              econ.activeTheme = th.id;
              saveEcon(econ);
              applyTheme(th.id);
              renderShopGrid();
            };
          }
          tGrid.appendChild(card);
        });
        body.appendChild(tGrid);
      }
    }

    function syncCatCosmeticOverlay() {
      try {
        const acc = ACCESSORIES.find(a => a.id === econ.equippedAcc);
        const br = CAT_BREEDS.find(b => b.id === econ.activeBreed);
        const gc = document.getElementById('game-canvas');
        if ((!acc && (!br || !br.aura)) || !gc) {
          catOverlay.style.display = 'none';
          return;
        }
        const rect = gc.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const st = (typeof state !== 'undefined') ? state : window.state;
        const cat = st && (typeof st.getSelectedCat === 'function' ? st.getSelectedCat() : (st.cats && st.cats[0]));
        const cx = cat && cat.x ? cat.x : 640;
        const cy = (cat && cat.y ? cat.y : 480) + (acc ? acc.offsetY : -38);

        catOverlay.style.left = (rect.left + (cx * rect.width) / 1280) + 'px';
        catOverlay.style.top = (rect.top + (cy * rect.height) / 700) + 'px';
        catOverlay.innerHTML =
          (acc ? `<div style="font-size:24px;line-height:1;">${acc.icon}</div>` : '') +
          (br && br.aura ? `<div style="font-size:14px;line-height:1;margin-top:2px;">${br.aura}</div>` : '');
        catOverlay.classList.toggle('vip', br && br.id === 'golden_vip');
        catOverlay.style.display = 'flex';
      } catch (e) {}
    }

    function openEconShop() {
      try {
        renderShopGrid();
        modal.classList.add('open');
      } catch (e) { console.error('[economy_shop]', e); }
    }

    const existingShopBtn = document.getElementById('btn-open-shop');
    if (existingShopBtn) {
      existingShopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openEconShop();
      }, true);
    }
    window.openShop = openEconShop;

    [['btn-act-pet', 5], ['btn-act-bath', 15], ['btn-act-play', 12], ['btn-act-feed', 8]].forEach(([id, amt]) => {
      try {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', () => window.CatEconomy.addCoins(amt, 'Chăm sóc mèo'));
      } catch (e) {}
    });

    const closeBtn = document.getElementById('mlc-econ-close');
    if (closeBtn) closeBtn.onclick = () => modal.classList.remove('open');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('open'); };

    modal.querySelectorAll('.mlc-econ-tab').forEach(tab => {
      tab.onclick = () => {
        activeTab = tab.getAttribute('data-tab');
        modal.querySelectorAll('.mlc-econ-tab').forEach(t => t.classList.toggle('active', t === tab));
        renderShopGrid();
      };
    });

    const checkinBtn = document.getElementById('mlc-econ-checkin');
    if (checkinBtn) {
      checkinBtn.onclick = () => {
        const today = todayStr();
        if (econ.checkinDate === today) return;
        econ.checkinDate = today;
        saveEcon(econ);
        window.CatEconomy.addCoins(80, 'Điểm danh hằng ngày');
        renderShopGrid();
      };
    }

    applyTheme(econ.activeTheme);
    syncMainGameCoins();
    syncOwnerBadge();
    syncCatCosmeticOverlay();
    setInterval(syncCatCosmeticOverlay, 250);
  } catch (e) {
    console.error('[economy_shop]', e);
  }
})();
