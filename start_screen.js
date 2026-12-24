(function () {
  try {
    if (document.getElementById('mlc-start-screen')) return;

    const style = document.createElement('style');
    style.textContent = `
      #mlc-start-screen {
        position: fixed; inset: 0; z-index: 9999;
        background: linear-gradient(135deg, #ffe4ec, #e0f2fe);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-family: system-ui, -apple-system, sans-serif; color: #334155;
      }
      .mlc-card {
        background: #fff; padding: 28px 32px; border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.08); text-align: center; width: 320px; max-width: 90vw;
      }
      .mlc-title { margin: 0 0 18px; font-size: 24px; color: #ec4899; }
      .mlc-btn {
        display: block; width: 100%; margin: 10px 0; padding: 12px 16px;
        border: none; border-radius: 12px; font-size: 15px; font-weight: 600;
        cursor: pointer; background: #f1f5f9; color: #334155;
      }
      .mlc-btn-primary { background: #ec4899; color: #fff; }
      .mlc-btn-danger { background: #fee2e2; color: #b91c1c; margin-top: 14px; }
      .mlc-modal {
        position: fixed; inset: 0; z-index: 10010;
        background: rgba(15, 23, 42, 0.35);
        display: none; align-items: center; justify-content: center;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #mlc-gear-btn {
        position: fixed; top: 12px; right: 12px; z-index: 9000;
        width: 40px; height: 40px; border-radius: 50%;
        border: 1px solid #e2e8f0; background: #fff; font-size: 18px;
        cursor: pointer; display: none; box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      }
      .mlc-row {
        display: flex; justify-content: space-between; align-items: center;
        margin: 10px 0; font-size: 14px; text-align: left;
      }
      .mlc-input {
        width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1;
        border-radius: 10px; box-sizing: border-box; margin: 10px 0; font-size: 14px;
      }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div id="mlc-start-screen">
        <div class="mlc-card">
          <h1 class="mlc-title">MY LITTLE CAT 🐾</h1>
          <button id="mlc-btn-play" class="mlc-btn mlc-btn-primary">▶ BẮT ĐẦU</button>
          <button id="mlc-btn-about" class="mlc-btn">📖 Giới thiệu game</button>
          <button id="mlc-btn-settings" class="mlc-btn">⚙️ Cài đặt</button>
        </div>
      </div>

      <div id="mlc-login-modal" class="mlc-modal">
        <div class="mlc-card">
          <h2 style="margin:0 0 8px;font-size:18px;">Tạo Nickname</h2>
          <input id="mlc-nickname-input" class="mlc-input" placeholder="Nhập tên của bạn..." maxlength="20" />
          <button id="mlc-login-save" class="mlc-btn mlc-btn-primary">Xác nhận & Vào Game</button>
          <button id="mlc-login-close" class="mlc-btn">Đóng</button>
        </div>
      </div>

      <div id="mlc-about-modal" class="mlc-modal">
        <div class="mlc-card">
          <h2 style="margin:0 0 8px;font-size:18px;">Giới thiệu game</h2>
          <p style="font-size:14px;line-height:1.5;color:#475569;margin:0 0 14px;">
            Chăm sóc bé mèo Miu Miu qua 4 phòng (Phòng Khách, Phòng Ngủ, Phòng Tắm, Sân Vườn) cùng 15 màn Mini-game vui nhộn!
          </p>
          <button id="mlc-about-close" class="mlc-btn mlc-btn-primary">Đóng</button>
        </div>
      </div>

      <div id="mlc-settings-modal" class="mlc-modal">
        <div class="mlc-card">
          <h2 style="margin:0 0 12px;font-size:18px;">⚙️ Cài đặt</h2>
          <div class="mlc-row">
            <span>Ngôn ngữ</span>
            <select id="mlc-set-lang" style="padding:4px 8px;border-radius:8px;border:1px solid #cbd5e1;">
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </div>
          <div class="mlc-row"><span>Âm thanh SFX</span><input id="mlc-set-sfx" type="checkbox" checked /></div>
          <div class="mlc-row"><span>Tiếng mèo</span><input id="mlc-set-meow" type="checkbox" checked /></div>
          <div class="mlc-row"><span>Nhạc nền</span><input id="mlc-set-bgm" type="checkbox" checked /></div>
          <button id="mlc-set-save" class="mlc-btn mlc-btn-primary">Lưu & Đóng</button>
          <button id="mlc-set-logout" class="mlc-btn mlc-btn-danger">🚪 Đăng xuất / Về màn hình chính</button>
        </div>
      </div>

      <button id="mlc-gear-btn" title="Cài đặt">⚙️</button>
    `;
    document.body.appendChild(wrap);

    const startScreen = document.getElementById('mlc-start-screen');
    const loginModal = document.getElementById('mlc-login-modal');
    const aboutModal = document.getElementById('mlc-about-modal');
    const settingsModal = document.getElementById('mlc-settings-modal');
    const gearBtn = document.getElementById('mlc-gear-btn');

    const enterGame = () => {
      startScreen.style.display = 'none';
      startScreen.style.pointerEvents = 'none';
      gearBtn.style.display = 'block';
    };

    const showStartScreen = () => {
      settingsModal.style.display = 'none';
      loginModal.style.display = 'none';
      aboutModal.style.display = 'none';
      startScreen.style.display = 'flex';
      startScreen.style.pointerEvents = 'auto';
      gearBtn.style.display = 'none';
    };

    const langEl = document.getElementById('mlc-set-lang');
    const sfxEl = document.getElementById('mlc-set-sfx');
    const meowEl = document.getElementById('mlc-set-meow');
    const bgmEl = document.getElementById('mlc-set-bgm');

    langEl.value = localStorage.getItem('mlc_lang') || 'vi';
    sfxEl.checked = localStorage.getItem('mlc_sfx') !== '0';
    meowEl.checked = localStorage.getItem('mlc_meow') !== '0';
    bgmEl.checked = localStorage.getItem('mlc_bgm') !== '0';

    document.getElementById('mlc-btn-play').onclick = () => {
      if (!localStorage.getItem('playerNickname')) {
        loginModal.style.display = 'flex';
      } else {
        enterGame();
      }
    };

    document.getElementById('mlc-login-save').onclick = () => {
      const name = document.getElementById('mlc-nickname-input').value.trim();
      if (name) {
        localStorage.setItem('playerNickname', name);
        loginModal.style.display = 'none';
        enterGame();
      }
    };
    document.getElementById('mlc-login-close').onclick = () => { loginModal.style.display = 'none'; };

    document.getElementById('mlc-btn-about').onclick = () => { aboutModal.style.display = 'flex'; };
    document.getElementById('mlc-about-close').onclick = () => { aboutModal.style.display = 'none'; };

    document.getElementById('mlc-btn-settings').onclick = () => { settingsModal.style.display = 'flex'; };
    gearBtn.onclick = () => { settingsModal.style.display = 'flex'; };

    document.getElementById('mlc-set-save').onclick = () => {
      localStorage.setItem('mlc_lang', langEl.value);
      localStorage.setItem('mlc_sfx', sfxEl.checked ? '1' : '0');
      localStorage.setItem('mlc_meow', meowEl.checked ? '1' : '0');
      localStorage.setItem('mlc_bgm', bgmEl.checked ? '1' : '0');
      settingsModal.style.display = 'none';
    };

    document.getElementById('mlc-set-logout').onclick = () => {
      showStartScreen();
    };
  } catch (err) {
    console.error('start_screen.js error:', err);
  }
})();
