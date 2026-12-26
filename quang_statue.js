(() => {
  try {
    if (window.__mlcQuangStatueInitialized) return;
    window.__mlcQuangStatueInitialized = true;

    function buildStatueSvg(heightPx, idPrefix) {
      const p = idPrefix || 'qst';
      const w = Math.round(heightPx * 0.72);
      return `
        <svg class="mlc-quang-svg" width="${w}" height="${heightPx}" viewBox="0 0 180 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Tượng ông Quang">
          <defs>
            <radialGradient id="${p}-ground" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="rgba(30,22,16,0.34)"/>
              <stop offset="70%" stop-color="rgba(30,22,16,0.12)"/>
              <stop offset="100%" stop-color="rgba(30,22,16,0)"/>
            </radialGradient>
            <linearGradient id="${p}-stone-light" x1="25%" y1="10%" x2="85%" y2="95%">
              <stop offset="0%" stop-color="#f2ede4"/>
              <stop offset="50%" stop-color="#dcd5c9"/>
              <stop offset="100%" stop-color="#b4aa9c"/>
            </linearGradient>
            <linearGradient id="${p}-stone-face" x1="28%" y1="15%" x2="80%" y2="90%">
              <stop offset="0%" stop-color="#f5f0e7"/>
              <stop offset="58%" stop-color="#dfd7ca"/>
              <stop offset="100%" stop-color="#b8ae9f"/>
            </linearGradient>
            <linearGradient id="${p}-stone-dark" x1="20%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stop-color="#7a7267"/>
              <stop offset="55%" stop-color="#5d564d"/>
              <stop offset="100%" stop-color="#423d36"/>
            </linearGradient>
            <linearGradient id="${p}-pedestal" x1="15%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stop-color="#ebe5da"/>
              <stop offset="55%" stop-color="#cfc6b7"/>
              <stop offset="100%" stop-color="#a29788"/>
            </linearGradient>
            <linearGradient id="${p}-brass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f6d878"/>
              <stop offset="50%" stop-color="#d4a238"/>
              <stop offset="100%" stop-color="#9e711a"/>
            </linearGradient>
          </defs>

          <!-- Đổ bóng nền -->
          <ellipse cx="90" cy="236" rx="64" ry="11" fill="url(#${p}-ground)"/>

          <!-- Bệ tượng đá cẩm thạch 2.5D -->
          <g>
            <!-- Chân đế dưới -->
            <path d="M34 222 L146 222 L152 232 C152 235 148 237 143 237 L37 237 C32 237 28 235 28 232 Z" fill="url(#${p}-pedestal)" stroke="#8e8374" stroke-width="1.4"/>
            <path d="M40 214 L140 214 L146 222 L34 222 Z" fill="#e5ded2" stroke="#998e7f" stroke-width="1.2"/>
            <!-- Thân bệ giữa -->
            <path d="M48 184 L132 184 L138 214 L42 214 Z" fill="url(#${p}-pedestal)" stroke="#8e8374" stroke-width="1.4"/>
            <!-- Đường vát sáng cạnh trái bệ -->
            <path d="M51 186 L62 186 L58 212 L45 212 Z" fill="rgba(255,255,255,0.28)"/>
            <!-- Bệ trên -->
            <path d="M40 172 L140 172 L135 184 L45 184 Z" fill="#cbc1b2" stroke="#8e8374" stroke-width="1.3"/>
            <rect x="37" y="166" width="106" height="8" rx="3" fill="#eae4d9" stroke="#8e8374" stroke-width="1.3"/>
            <!-- Bảng đồng nhỏ màu vàng -->
            <rect x="64" y="191" width="52" height="16" rx="3.5" fill="url(#${p}-brass)" stroke="#7c5610" stroke-width="1.3"/>
            <circle cx="68.5" cy="199" r="1.4" fill="#6f4b0b"/>
            <circle cx="111.5" cy="199" r="1.4" fill="#6f4b0b"/>
            <line x1="75" y1="197" x2="105" y2="197" stroke="#6f4b0b" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
            <line x1="80" y1="201.5" x2="100" y2="201.5" stroke="#6f4b0b" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
          </g>

          <!-- Vai & áo cổ tròn tượng bán thân -->
          <g>
            <path d="M40 136 C44 121 63 114 90 114 C117 114 136 121 140 136 C141 145 129 162 114 167 C100 170 80 170 66 167 C51 162 39 145 40 136 Z" fill="url(#${p}-stone-light)" stroke="#8e8374" stroke-width="1.5"/>
            <!-- Nếp áo & bóng cổ -->
            <path d="M58 134 C66 146 78 156 85 162" stroke="#a69b8d" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
            <path d="M122 134 C114 146 102 156 95 162" stroke="#9b9082" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
            <!-- Cổ áo tròn -->
            <path d="M68 117 C73 128 107 128 112 117" fill="none" stroke="#94897b" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M71 116 C75 125 105 125 109 116" fill="none" stroke="#f6f2eb" stroke-width="1.4" stroke-linecap="round"/>
            <!-- Cổ -->
            <path d="M76 96 L74 117 C80 123 100 123 106 117 L104 96 Z" fill="url(#${p}-stone-face)" stroke="#9a8f80" stroke-width="1.3"/>
            <path d="M77 101 C84 107 96 107 103 101 C98 109 82 109 77 101 Z" fill="rgba(120,108,95,0.28)"/>
          </g>

          <!-- Tai trái & phải -->
          <g>
            <ellipse cx="52" cy="74" rx="6.5" ry="11.5" transform="rotate(-8 52 74)" fill="#d7cfc2" stroke="#8e8374" stroke-width="1.3"/>
            <path d="M51 69 C49 72 49 77 52 79" stroke="#9a8f80" stroke-width="1.3" stroke-linecap="round"/>
            <ellipse cx="128" cy="74" rx="6.5" ry="11.5" transform="rotate(8 128 74)" fill="#c9c0b2" stroke="#8e8374" stroke-width="1.3"/>
            <path d="M129 69 C131 72 131 77 128 79" stroke="#8e8374" stroke-width="1.3" stroke-linecap="round"/>
          </g>

          <!-- Khuôn mặt tạc đá hiền -->
          <g>
            <path d="M54 61 C54 41 69 30 90 30 C111 30 126 41 126 61 C126 83 115 104 90 107 C65 104 54 83 54 61 Z" fill="url(#${p}-stone-face)" stroke="#8e8374" stroke-width="1.5"/>
            <!-- Hốc mắt nhẹ -->
            <ellipse cx="74" cy="67" rx="10" ry="6.2" fill="rgba(130,118,104,0.18)"/>
            <ellipse cx="106" cy="67" rx="10" ry="6.2" fill="rgba(130,118,104,0.18)"/>
            <!-- Lông mày -->
            <path d="M64 59 C69 56 76 56 82 59" stroke="#625a50" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M98 59 C104 56 111 56 116 59" stroke="#625a50" stroke-width="2.6" stroke-linecap="round"/>
            <!-- Mắt tạc đá -->
            <ellipse cx="74" cy="67" rx="6.2" ry="4.1" fill="#f2ede4" stroke="#766d62" stroke-width="1.2"/>
            <circle cx="74.5" cy="67" r="2.7" fill="#4f4840"/>
            <circle cx="75.5" cy="65.9" r="0.9" fill="#f7f4ee"/>
            <ellipse cx="106" cy="67" rx="6.2" ry="4.1" fill="#f2ede4" stroke="#766d62" stroke-width="1.2"/>
            <circle cx="105.5" cy="67" r="2.7" fill="#4f4840"/>
            <circle cx="106.5" cy="65.9" r="0.9" fill="#f7f4ee"/>
            <!-- Mũi -->
            <path d="M90 64 L88 78 C86 80 87 82 90 82 C93 82 94 80 92 78" fill="none" stroke="#968b7c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Râu quai nón & ria mép tạc nổi cùng tông đá sẫm hơn -->
            <path d="M58 79 C59 95 72 106 90 107 C108 106 121 95 122 79 C119 88 111 97 99 100 C93 101 87 101 81 100 C69 97 61 88 58 79 Z" fill="url(#${p}-stone-dark)" opacity="0.88"/>
            <!-- Ria mép -->
            <path d="M77 88 C81 84 87 84 90 86 C93 84 99 84 103 88 C99 89.5 94 89 90 88.2 C86 89 81 89.5 77 88 Z" fill="#595148"/>
            <!-- Miệng cười hiền -->
            <path d="M82 91 C86 94 94 94 98 91" stroke="#685f55" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M85 94.5 C88 96 92 96 95 94.5" stroke="#dfd7ca" stroke-width="1.2" stroke-linecap="round"/>
          </g>

          <!-- Tóc side part rẽ ngôi lượn sóng -->
          <g>
            <!-- Khối tóc chính -->
            <path d="M51 64 C47 46 54 25 75 18 C92 12 114 16 125 30 C134 40 133 56 128 65 C126 52 121 43 111 39 C104 37 97 38 92 41 C84 48 72 52 62 49 C57 52 54 57 51 64 Z" fill="url(#${p}-stone-dark)" stroke="#3e3932" stroke-width="1.4"/>
            <!-- Lọn tóc rẽ ngôi lượn sóng bên trái -->
            <path d="M56 38 C63 26 81 21 96 27 C91 34 84 42 74 45 C65 48 58 44 56 38 Z" fill="#6b6359" stroke="#453f38" stroke-width="1.2"/>
            <!-- Sóng tóc rủ trước trán -->
            <path d="M77 27 C84 26 91 31 89 39 C87 45 81 49 75 49 C80 44 82 37 77 27 Z" fill="#776e63" stroke="#453f38" stroke-width="1.1"/>
            <!-- Phần tóc side part bên phải -->
            <path d="M97 25 C109 22 123 28 127 42 C119 36 109 35 100 38 C98 33 97 29 97 25 Z" fill="#686056" stroke="#453f38" stroke-width="1.1"/>
            <!-- Đường chải tóc tạo khối -->
            <path d="M62 34 C71 27 83 25 93 29" stroke="#8f8679" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/>
            <path d="M101 29 C110 28 118 32 123 38" stroke="#8f8679" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
          </g>
        </svg>
      `;
    }

    const style = document.createElement('style');
    style.id = 'mlc-quang-statue-style';
    style.textContent = `
      @keyframes mlc-quang-bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @keyframes mlc-quang-sparkle {
        0%, 100% { filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.28)); }
        50% { filter: drop-shadow(0 6px 14px rgba(251, 191, 36, 0.55)); }
      }
      #mlc-quang-spot {
        position: fixed;
        z-index: 30;
        pointer-events: none;
        display: none;
        flex-direction: column;
        align-items: center;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        transform: translate(-50%, -50%);
      }
      #mlc-quang-spot:hover .mlc-quang-svg-wrap,
      #mlc-quang-spot:active .mlc-quang-svg-wrap {
        animation: mlc-quang-bounce 1.2s ease-in-out infinite, mlc-quang-sparkle 1.4s ease-in-out infinite;
      }
      .mlc-quang-svg-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: auto;
        cursor: pointer;
        transition: transform 0.2s ease, filter 0.2s ease;
        filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.26));
      }
      .mlc-quang-svg {
        display: block;
      }
      .mlc-quang-plaque {
        margin-top: 2px;
        pointer-events: auto;
        cursor: pointer;
        background: linear-gradient(135deg, #fffbeb, #fef3c7);
        color: #78350f;
        border: 1.5px solid #f59e0b;
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 11px;
        font-weight: 800;
        white-space: nowrap;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.16);
        font-family: 'Quicksand', 'Nunito', sans-serif;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }
      #mlc-quang-spot:hover .mlc-quang-plaque {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(245, 158, 11, 0.45);
      }

      #mlc-quang-modal {
        position: fixed;
        inset: 0;
        z-index: 100060;
        background: rgba(15, 23, 42, 0.55);
        backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
        font-family: 'Quicksand', 'Nunito', sans-serif;
      }
      #mlc-quang-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-quang-card {
        width: 100%;
        max-width: 440px;
        background: linear-gradient(180deg, #fffdf7 0%, #fff7ed 100%);
        border: 2.5px solid #f59e0b;
        border-radius: 22px;
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.28);
        overflow: hidden;
        color: #451a03;
      }
      .mlc-quang-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px;
        background: linear-gradient(135deg, #fef3c7, #fde68a);
        border-bottom: 1.5px solid #fcd34d;
      }
      .mlc-quang-title {
        margin: 0;
        font-size: 16px;
        font-weight: 800;
        color: #92400e;
      }
      .mlc-quang-close-x {
        border: 1.5px solid #f59e0b;
        background: #fffbeb;
        color: #92400e;
        border-radius: 999px;
        padding: 5px 11px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        font-family: inherit;
      }
      .mlc-quang-body {
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        text-align: center;
      }
      .mlc-quang-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.16));
      }
      .mlc-quang-subtitle {
        font-size: 14px;
        font-weight: 800;
        color: #b45309;
        background: #fef3c7;
        border: 1px solid #fcd34d;
        padding: 5px 12px;
        border-radius: 999px;
      }
      .mlc-quang-bio {
        margin: 0;
        font-size: 13.5px;
        line-height: 1.6;
        color: #57534e;
        background: #ffffff;
        border: 1px solid #fde68a;
        border-radius: 14px;
        padding: 12px 14px;
      }
      .mlc-quang-assets {
        width: 100%;
        font-size: 12.5px;
        font-weight: 700;
        color: #78350f;
        background: #fffbeb;
        border: 1px dashed #f59e0b;
        border-radius: 12px;
        padding: 9px 12px;
      }
      .mlc-quang-motto {
        width: 100%;
        text-align: left;
        background: linear-gradient(135deg, #fef2f2 0%, #fff7ed 100%);
        border: 1.5px solid #fca5a5;
        border-radius: 14px;
        padding: 10px 13px;
      }
      .mlc-quang-motto-title {
        font-size: 13px;
        font-weight: 800;
        color: #b91c1c;
        margin-bottom: 6px;
      }
      .mlc-quang-motto-quote {
        margin: 4px 0;
        font-size: 12.5px;
        line-height: 1.5;
        color: #7f1d1d;
        font-style: italic;
      }
      .mlc-quang-footer {
        padding: 0 16px 16px;
        display: flex;
        justify-content: center;
      }
      .mlc-quang-btn {
        border: none;
        border-radius: 999px;
        padding: 9px 24px;
        font-size: 13.5px;
        font-weight: 800;
        color: #ffffff;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(217, 119, 6, 0.35);
        font-family: inherit;
      }
      @media (max-width: 600px) {
        .mlc-quang-svg {
          width: 72px;
          height: 100px;
        }
        .mlc-quang-plaque {
          font-size: 9.5px;
          padding: 2px 7px;
        }
      }
    `;
    document.head.appendChild(style);

    const spot = document.createElement('div');
    spot.id = 'mlc-quang-spot';
    spot.title = 'Bấm để xem tiểu sử ông Quang';
    spot.innerHTML = `
      <div class="mlc-quang-svg-wrap">${buildStatueSvg(126, 'spot')}</div>
      <div class="mlc-quang-plaque">🗿 TƯỢNG ông Quang, tuổi 201</div>
    `;
    document.body.appendChild(spot);

    const modal = document.createElement('div');
    modal.id = 'mlc-quang-modal';
    modal.innerHTML = `
      <div class="mlc-quang-card" role="dialog" aria-modal="true" aria-labelledby="mlc-quang-title">
        <div class="mlc-quang-head">
          <h3 class="mlc-quang-title" id="mlc-quang-title">📜 Tiểu Sử Ông Hikaru NaKa Quang</h3>
          <button type="button" class="mlc-quang-close-x" id="mlc-quang-close-x">✕ Đóng</button>
        </div>
        <div class="mlc-quang-body">
          <div class="mlc-quang-avatar">${buildStatueSvg(116, 'modal')}</div>
          <div class="mlc-quang-subtitle">Ông Hikaru NaKa Quang — Tuổi 999 • Chủ Ngôi Nhà</div>
          <p class="mlc-quang-bio">
            Ông đi chơi đâu ý bây giờ con cháu không biết. Gia tài này ông để lại cho cháu gái gồm căn nhà, con mèo, và trị giá 139k,...
          </p>
          <div class="mlc-quang-assets">
            Gia tài: 1 căn nhà 🏡 | 1 chú mèo Miu Miu 🐱 | 139k tiền mặt 💰
          </div>
          <div class="mlc-quang-motto">
            <div class="mlc-quang-motto-title">⚽ Châm Ngôn &amp; Tâm Sự Của Ông</div>
            <p class="mlc-quang-motto-quote">• “Liverpool là số 1 — You'll Never Walk Alone! 🔴”</p>
            <p class="mlc-quang-motto-quote">• “Khi đã yêu một ai thật lòng, đâu nói quên là quên phải không...”</p>
          </div>
        </div>
        <div class="mlc-quang-footer">
          <button type="button" class="mlc-quang-btn" id="mlc-quang-close-btn">Đã hiểu</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    function openBioModal() {
      modal.classList.add('open');
    }

    function closeBioModal() {
      modal.classList.remove('open');
    }

    spot.addEventListener('click', (e) => {
      e.stopPropagation();
      openBioModal();
    });

    document.getElementById('mlc-quang-close-x').addEventListener('click', closeBioModal);
    document.getElementById('mlc-quang-close-btn').addEventListener('click', closeBioModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBioModal();
    });

    function getActiveRoom() {
      try {
        if (typeof window.currentRoom === 'string' && window.currentRoom) return window.currentRoom;
        if (window.state && typeof window.state.currentRoom === 'string') return window.state.currentRoom;
        const activeBtn = document.querySelector('.room-btn.active, [data-room].active');
        if (activeBtn && activeBtn.dataset && activeBtn.dataset.room) return activeBtn.dataset.room;
      } catch (e) { }
      return 'living';
    }

    function syncStatueSpot() {
      try {
        const room = getActiveRoom();
        const isLiving = room === 'living' || room === 'living_room';
        if (!isLiving) {
          spot.style.display = 'none';
          return;
        }
        const canvas = document.getElementById('game-canvas') || document.querySelector('canvas');
        if (!canvas) {
          spot.style.display = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(canvas) : canvas.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) {
          spot.style.display = 'none';
          return;
        }
        const x = rect.left + rect.width * (580 / 1280);
        const y = rect.top + rect.height * (395 / 700);
        spot.style.left = `${Math.round(x)}px`;
        spot.style.top = `${Math.round(y)}px`;
        spot.style.display = 'flex';
      } catch (e) { }
    }

    syncStatueSpot();
    window.addEventListener('resize', syncStatueSpot);
    setInterval(syncStatueSpot, 350);
  } catch (e) {
    console.error('[quang_statue]', e);
  }
})();
