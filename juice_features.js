(() => {
  try {
    if (document.getElementById('mlc-dq-btn')) return;

    const QUESTS_KEY = 'mlc_daily_quests_v1';
    const SFX_KEY = 'mlc_juice_sfx';

    let sfxEnabled = localStorage.getItem(SFX_KEY) !== '0';
    let audioCtx = null;

    const style = document.createElement('style');
    style.id = 'mlc-juice-styles';
    style.textContent = `
      @keyframes mlc-float-up {
        0%   { opacity: 1; transform: translate(-50%, 0) scale(0.95); }
        100% { opacity: 0; transform: translate(-50%, -52px) scale(1.12); }
      }
      .mlc-floating-text {
        position: fixed;
        z-index: 9500;
        pointer-events: none;
        font-family: inherit;
        font-size: 14px;
        font-weight: 900;
        color: #EC4899;
        text-shadow: 0 2px 6px rgba(255, 255, 255, 0.95);
        white-space: nowrap;
        animation: mlc-float-up 1.1s ease-out forwards;
      }
      #mlc-cat-bubble {
        position: fixed;
        z-index: 8800;
        pointer-events: none;
        display: none;
        transform: translate(-50%, -100%);
        background: rgba(255, 253, 249, 0.96);
        border: 2px solid #FBCFE8;
        border-radius: 16px;
        padding: 6px 12px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 800;
        color: #9D174D;
        box-shadow: 0 6px 16px rgba(157, 23, 77, 0.14);
        max-width: 210px;
        text-align: center;
      }
      #mlc-dq-btn {
        position: fixed;
        bottom: 214px;
        left: 14px;
        z-index: 8900;
        pointer-events: auto;
        cursor: pointer;
        padding: 6px 12px;
        border-radius: 999px;
        border: 2px solid #DDD6FE;
        background: linear-gradient(135deg, #F5F3FF, #FCE7F3);
        color: #6D28D9;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      }
      #mlc-juice-sfx-btn {
        position: fixed;
        bottom: 214px;
        left: 118px;
        z-index: 8900;
        pointer-events: auto;
        cursor: pointer;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid #FBCFE8;
        background: rgba(255, 253, 249, 0.95);
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.10);
      }
      #mlc-dq-modal {
        position: fixed;
        inset: 0;
        z-index: 9855;
        background: rgba(15, 23, 42, 0.45);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
      }
      #mlc-dq-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-dq-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 24px;
        padding: 20px 22px;
        width: 370px;
        max-width: 94vw;
        text-align: center;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
        font-family: inherit;
      }
      .mlc-dq-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: #FFF8FA;
        border: 2px solid #FBCFE8;
        border-radius: 14px;
        padding: 10px 12px;
        margin-bottom: 8px;
        text-align: left;
      }
    `;
    document.head.appendChild(style);

    // 1. Web Audio API Light Pop Sound + Floating Text
    function playPopChime(freq) {
      try {
        if (!sfxEnabled) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq || 660, now);
        osc.frequency.exponentialRampToValueAtTime((freq || 660) * 1.35, now + 0.11);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
      } catch (e) {}
    }

    function spawnFloatingText(x, y, text, color) {
      try {
        const el = document.createElement('div');
        el.className = 'mlc-floating-text';
        el.textContent = text;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        if (color) el.style.color = color;
        document.body.appendChild(el);
        setTimeout(() => {
          try { el.remove(); } catch (e) {}
        }, 1150);
      } catch (e) {}
    }

    // 2. Daily Quests (saved per YYYY-MM-DD in localStorage)
    function todayStr() {
      return new Date().toISOString().slice(0, 10);
    }

    function loadQuests() {
      const today = todayStr();
      const def = {
        date: today,
        feed: { progress: 0, target: 2, reward: 40, claimed: false, title: '🍗 Cho Miu Miu ăn 2 lần' },
        clean: { progress: 0, target: 1, reward: 35, claimed: false, title: '🧼 Dọn chậu cát hoặc tắm 1 lần' },
        play: { progress: 0, target: 1, reward: 50, claimed: false, title: '🎮 Mở/chơi Khu Vui Chơi 1 lần' }
      };
      try {
        const raw = localStorage.getItem(QUESTS_KEY);
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        if (parsed.date !== today) return def;
        return {
          date: today,
          feed: Object.assign(def.feed, parsed.feed || {}),
          clean: Object.assign(def.clean, parsed.clean || {}),
          play: Object.assign(def.play, parsed.play || {})
        };
      } catch (e) {
        return def;
      }
    }

    function saveQuests(q) {
      try { localStorage.setItem(QUESTS_KEY, JSON.stringify(q)); } catch (e) {}
    }

    let quests = loadQuests();

    function advanceQuest(key, step) {
      try {
        quests = loadQuests();
        const item = quests[key];
        if (!item || item.claimed) return;
        item.progress = Math.min(item.target, (Number(item.progress) || 0) + (step || 1));
        saveQuests(quests);
        if (modal.classList.contains('open')) renderQuestModal();
      } catch (e) {}
    }

    const dqBtn = document.createElement('button');
    dqBtn.id = 'mlc-dq-btn';
    dqBtn.type = 'button';
    dqBtn.textContent = '📋 Nhiệm vụ';
    document.body.appendChild(dqBtn);

    const sfxBtn = document.createElement('button');
    sfxBtn.id = 'mlc-juice-sfx-btn';
    sfxBtn.type = 'button';
    sfxBtn.title = 'Bật/tắt âm thanh phản hồi';
    sfxBtn.textContent = sfxEnabled ? '🔊' : '🔇';
    document.body.appendChild(sfxBtn);

    sfxBtn.onclick = () => {
      try {
        sfxEnabled = !sfxEnabled;
        localStorage.setItem(SFX_KEY, sfxEnabled ? '1' : '0');
        sfxBtn.textContent = sfxEnabled ? '🔊' : '🔇';
        if (sfxEnabled) playPopChime(780);
      } catch (e) {}
    };

    const modal = document.createElement('div');
    modal.id = 'mlc-dq-modal';
    modal.innerHTML = `
      <div class="mlc-dq-card">
        <div style="font-size:34px;margin-bottom:4px;">📋✨🐾</div>
        <h3 style="margin:0 0 6px;color:#6D28D9;font-size:18px;font-weight:900;">Nhiệm Vụ Hằng Ngày</h3>
        <p style="margin:0 0 12px;font-size:12px;color:#64748B;font-weight:700;">Hoàn thành nhiệm vụ nhẹ nhàng để nhận thêm Xu nhé!</p>
        <div id="mlc-dq-list"></div>
        <button id="mlc-dq-close" type="button" style="width:100%;padding:10px;border:none;border-radius:14px;background:#F1F5F9;color:#475569;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;margin-top:6px;">Đóng</button>
      </div>
    `;
    document.body.appendChild(modal);

    function renderQuestModal() {
      try {
        quests = loadQuests();
        const list = document.getElementById('mlc-dq-list');
        if (!list) return;
        list.innerHTML = '';
        ['feed', 'clean', 'play'].forEach(k => {
          const q = quests[k];
          const done = q.progress >= q.target;
          const row = document.createElement('div');
          row.className = 'mlc-dq-row';
          row.innerHTML = `
            <div>
              <div style="font-size:13px;font-weight:900;color:#4A3E3D;">${q.title}</div>
              <div style="font-size:11.5px;font-weight:800;color:#64748B;margin-top:2px;">Tiến độ: ${q.progress}/${q.target} • 🟡 +${q.reward} Xu</div>
            </div>
            <button type="button" style="padding:7px 12px;border:none;border-radius:999px;font-family:inherit;font-size:12px;font-weight:900;cursor:${done && !q.claimed ? 'pointer' : 'default'};background:${q.claimed ? '#CBD5E1' : (done ? 'linear-gradient(135deg,#10B981,#059669)' : '#FBCFE8')};color:${done && !q.claimed ? '#FFF' : (q.claimed ? '#475569' : '#9D174D')};white-space:nowrap;">
              ${q.claimed ? '✅ Đã nhận' : (done ? 'Nhận thưởng' : 'Đang làm')}
            </button>
          `;
          const b = row.querySelector('button');
          if (done && !q.claimed) {
            b.onclick = () => {
              try {
                q.claimed = true;
                saveQuests(quests);
                if (typeof state !== 'undefined' && state) {
                  if (typeof state.addCoins === 'function') state.addCoins(q.reward);
                  if (typeof state.save === 'function') state.save();
                }
                if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
                if (typeof window.MLC_addXP === 'function') window.MLC_addXP(15, 'Nhiệm vụ ngày');
                playPopChime(880);
                if (typeof spawnToast === 'function') spawnToast(`🎁 Hoàn thành nhiệm vụ! +${q.reward} Xu!`);
                renderQuestModal();
              } catch (e) { console.error(e); }
            };
          }
          list.appendChild(row);
        });
      } catch (e) { console.error(e); }
    }

    dqBtn.onclick = () => {
      try {
        renderQuestModal();
        modal.classList.add('open');
      } catch (e) { console.error(e); }
    };
    document.getElementById('mlc-dq-close').onclick = () => modal.classList.remove('open');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('open'); };

    // Attach lightweight click listeners for Floating Text + Quest Progress
    const fxBindings = [
      ['btn-act-feed', '+XP 🍗', '#EC4899', 680, 'feed'],
      ['btn-act-drink', '+XP 💧', '#0EA5E9', 740, null],
      ['btn-act-pet', '💖 ✨', '#F43F5E', 820, null],
      ['btn-act-bath', '+XP 🫧', '#06B6D4', 760, 'clean'],
      ['btn-act-play', '+XP 🪶', '#8B5CF6', 800, null],
      ['btn-act-sleep', '💤 ✨', '#6366F1', 520, null],
      ['mlc-bathroom-litter-hitbox', '✨ 🧹', '#10B981', 780, 'clean'],
      ['btn-open-puzzle', '🎮 ✨', '#EC4899', 720, 'play'],
      ['mlc-mg-open-btn', '🎮 ✨', '#0EA5E9', 720, 'play']
    ];
    fxBindings.forEach(([id, txt, col, freq, questKey]) => {
      try {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('click', (ev) => {
            const r = el.getBoundingClientRect();
            const x = ev.clientX || (r.left + r.width / 2);
            const y = ev.clientY || r.top;
            spawnFloatingText(x, y - 10, txt, col);
            playPopChime(freq);
            if (questKey) advanceQuest(questKey, 1);
          });
        }
      } catch (e) {}
    });

    // Also listen for canvas clicks near cat (petting juice)
    const gcEl = document.getElementById('game-canvas');
    if (gcEl) {
      gcEl.addEventListener('pointerdown', (ev) => {
        try {
          spawnFloatingText(ev.clientX, ev.clientY - 12, '💖 ✨', '#F43F5E');
          playPopChime(840);
        } catch (e) {}
      });
    }

    // 3. Cute Cat Speech Bubble (every 12-18s, auto-hides after 3.5s, pointer-events: none)
    const bubble = document.createElement('div');
    bubble.id = 'mlc-cat-bubble';
    document.body.appendChild(bubble);

    function pickCatLine() {
      try {
        const st = (typeof state !== 'undefined') ? state : window.state;
        const cat = st && (typeof st.getSelectedCat === 'function' ? st.getSelectedCat() : (st.cats && st.cats[0]));
        if (cat) {
          if ((cat.hunger ?? 80) < 45) return 'Meow~ Bụng đói meo rồi Sen ơi! 🐟';
          if ((cat.hygiene ?? 80) < 45) return 'Lông hơi bết rồi, đi tắm thôi! 🧼';
          if ((cat.mood ?? 80) < 50) return 'Chơi với Miu Miu chút đi mà~ 🪶';
        }
        const room = window.currentRoom || (st && st.currentRoom) || 'living';
        const lines = [
          'Meow~ Giáng Sinh ấm áp quá! 🎄',
          'Yêu Sen nhất trên đời luôn! 💖',
          room === 'living' ? 'Ngồi cạnh lò sưởi thích ghê~ 🔥' : 'Hôm nay trời đẹp quá Sen ơi! ✨',
          room === 'garden' ? 'Ngoài vườn có Ông già Noel kìa! 🎅' : 'Meow meow~ 🐾'
        ];
        return lines[Math.floor(Math.random() * lines.length)];
      } catch (e) {
        return 'Meow~ 💖';
      }
    }

    function showCatBubble() {
      try {
        if (!document.hidden && gcEl) {
          const rect = gcEl.getBoundingClientRect();
          const st = (typeof state !== 'undefined') ? state : window.state;
          const cat = st && (typeof st.getSelectedCat === 'function' ? st.getSelectedCat() : (st.cats && st.cats[0]));
          const cx = cat && cat.x ? cat.x : 640;
          const cy = cat && cat.y ? cat.y : 480;
          const bx = rect.left + (cx * rect.width) / 1280;
          const by = rect.top + ((cy - 74) * rect.height) / 700;

          bubble.textContent = pickCatLine();
          bubble.style.left = Math.max(110, Math.min(window.innerWidth - 110, bx)) + 'px';
          bubble.style.top = Math.max(70, by) + 'px';
          bubble.style.display = 'block';

          setTimeout(() => {
            bubble.style.display = 'none';
          }, 3500);
        }
      } catch (e) {}
      const nextDelay = 12000 + Math.floor(Math.random() * 6000);
      setTimeout(showCatBubble, nextDelay);
    }

    setTimeout(showCatBubble, 5000);
  } catch (e) {
    console.error('juice_features.js error:', e);
  }
})();

