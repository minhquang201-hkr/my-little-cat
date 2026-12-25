(() => {
  try {
    if (window.__mlcLivingSofaInitialized) return;
    window.__mlcLivingSofaInitialized = true;

    function buildSofaSvg() {
      return `
        <svg class="mlc-sofa-svg" width="210" height="128" viewBox="0 0 210 128" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Ghế sofa phòng khách">
          <defs>
            <radialGradient id="sofa-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="rgba(40,26,16,0.30)"/>
              <stop offset="72%" stop-color="rgba(40,26,16,0.12)"/>
              <stop offset="100%" stop-color="rgba(40,26,16,0)"/>
            </radialGradient>
            <linearGradient id="sofa-back" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stop-color="#fbf3e6"/>
              <stop offset="55%" stop-color="#ead7bc"/>
              <stop offset="100%" stop-color="#cfb491"/>
            </linearGradient>
            <linearGradient id="sofa-seat" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stop-color="#fff8ee"/>
              <stop offset="60%" stop-color="#eeddc4"/>
              <stop offset="100%" stop-color="#d4b996"/>
            </linearGradient>
            <linearGradient id="sofa-arm" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f6ead7"/>
              <stop offset="60%" stop-color="#e1c9a8"/>
              <stop offset="100%" stop-color="#c3a47e"/>
            </linearGradient>
            <linearGradient id="sofa-base" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#d8be9c"/>
              <stop offset="100%" stop-color="#b4926c"/>
            </linearGradient>
            <linearGradient id="pillow-cream" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef3c7"/>
              <stop offset="100%" stop-color="#f59e0b"/>
            </linearGradient>
            <linearGradient id="pillow-lfc" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ef4444"/>
              <stop offset="55%" stop-color="#dc2626"/>
              <stop offset="100%" stop-color="#991b1b"/>
            </linearGradient>
          </defs>

          <!-- Đổ bóng mềm xuống sàn/thảm -->
          <ellipse cx="105" cy="115" rx="92" ry="11" fill="url(#sofa-shadow)"/>

          <!-- Chân gỗ -->
          <path d="M36 99 L46 99 L44 113 C44 114.5 42 115.5 40 115.5 C38 115.5 36.5 114.5 36.5 113 Z" fill="#7c4a2d" stroke="#532f1b" stroke-width="1.2"/>
          <path d="M164 99 L174 99 L173.5 113 C173.5 114.5 172 115.5 170 115.5 C168 115.5 166 114.5 166 113 Z" fill="#7c4a2d" stroke="#532f1b" stroke-width="1.2"/>

          <!-- Tựa lưng êm -->
          <rect x="28" y="20" width="154" height="58" rx="22" fill="url(#sofa-back)" stroke="#a98a67" stroke-width="1.8"/>
          <!-- Đường chia múi tựa lưng -->
          <path d="M105 26 L105 68" stroke="#c3a582" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>
          <circle cx="67" cy="43" r="2.6" fill="#c3a582"/>
          <circle cx="143" cy="43" r="2.6" fill="#c3a582"/>

          <!-- Gối tựa trái (kem vàng ấm) -->
          <g transform="rotate(-11 56 54)">
            <rect x="40" y="38" width="32" height="30" rx="8" fill="url(#pillow-cream)" stroke="#b45309" stroke-width="1.4"/>
            <path d="M51 53 C51 50 56 49 56 52 C56 49 61 50 61 53 C61 56.5 56 59 56 59 C56 59 51 56.5 51 53 Z" fill="#fffbeb" opacity="0.9"/>
          </g>

          <!-- Gối tựa phải (đỏ Liverpool YNWA) -->
          <g transform="rotate(10 153 54)">
            <rect x="136" y="37" width="35" height="31" rx="8" fill="url(#pillow-lfc)" stroke="#7f1d1d" stroke-width="1.4"/>
            <rect x="139" y="40" width="29" height="25" rx="6" fill="none" stroke="rgba(254,226,226,0.45)" stroke-width="1"/>
            <text x="153.5" y="56" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="900" font-family="Quicksand, Nunito, sans-serif" letter-spacing="0.4">YNWA</text>
          </g>

          <!-- Đệm ngồi đôi -->
          <rect x="31" y="64" width="74" height="24" rx="10" fill="url(#sofa-seat)" stroke="#a98a67" stroke-width="1.6"/>
          <rect x="105" y="64" width="74" height="24" rx="10" fill="url(#sofa-seat)" stroke="#a98a67" stroke-width="1.6"/>
          <path d="M38 69 L98 69" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round"/>
          <path d="M112 69 L172 69" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round"/>

          <!-- Khung thân dưới -->
          <rect x="24" y="81" width="162" height="22" rx="9" fill="url(#sofa-base)" stroke="#957554" stroke-width="1.7"/>

          <!-- Tay vịn trái & phải bo tròn -->
          <rect x="14" y="46" width="24" height="53" rx="12" fill="url(#sofa-arm)" stroke="#9c7c5a" stroke-width="1.7"/>
          <path d="M20 53 C24 50 28 50 32 53" stroke="rgba(255,255,255,0.6)" stroke-width="2" stroke-linecap="round"/>
          <rect x="172" y="46" width="24" height="53" rx="12" fill="url(#sofa-arm)" stroke="#9c7c5a" stroke-width="1.7"/>
          <path d="M178 53 C182 50 186 50 190 53" stroke="rgba(255,255,255,0.6)" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `;
    }

    const style = document.createElement('style');
    style.id = 'mlc-living-sofa-style';
    style.textContent = `
      @keyframes mlc-sofa-pop {
        0% { transform: scale(1); }
        45% { transform: scale(1.04) translateY(-2px); }
        100% { transform: scale(1); }
      }
      #mlc-living-sofa {
        position: fixed;
        z-index: 25;
        pointer-events: none;
        display: none;
        flex-direction: column;
        align-items: center;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        transform: translate(-50%, -50%);
      }
      #mlc-living-sofa:hover .mlc-sofa-wrap {
        filter: drop-shadow(0 6px 12px rgba(180, 120, 60, 0.28));
        transform: translateY(-2px);
      }
      #mlc-living-sofa.bouncing .mlc-sofa-wrap {
        animation: mlc-sofa-pop 0.36s ease;
      }
      .mlc-sofa-wrap {
        pointer-events: auto;
        cursor: pointer;
        transition: transform 0.2s ease, filter 0.2s ease;
      }
      .mlc-sofa-svg {
        display: block;
      }
      .mlc-sofa-bubble {
        position: absolute;
        bottom: calc(100% + 4px);
        left: 50%;
        transform: translateX(-50%) translateY(6px);
        background: #fffdf9;
        color: #7c2d12;
        border: 1.5px solid #f59e0b;
        border-radius: 14px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 800;
        white-space: nowrap;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.14);
        font-family: 'Quicksand', 'Nunito', sans-serif;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      .mlc-sofa-bubble::after {
        content: '';
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        border: 6px solid transparent;
        border-top-color: #f59e0b;
      }
      .mlc-sofa-bubble.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      @media (max-width: 600px) {
        .mlc-sofa-svg {
          width: 138px;
          height: 84px;
        }
        .mlc-sofa-bubble {
          font-size: 10.5px;
          padding: 4px 9px;
        }
      }
    `;
    document.head.appendChild(style);

    const sofaEl = document.createElement('div');
    sofaEl.id = 'mlc-living-sofa';
    sofaEl.title = 'Ghế sofa phòng khách';
    sofaEl.innerHTML = `
      <div class="mlc-sofa-bubble" id="mlc-sofa-bubble">Sofa êm quá meo~</div>
      <div class="mlc-sofa-wrap">${buildSofaSvg()}</div>
    `;
    document.body.appendChild(sofaEl);

    const quotes = [
      'Sofa êm quá meo~',
      'Chỗ ngồi xem bóng đá của ông Quang!'
    ];
    let quoteIdx = 0;
    let bubbleTimer = null;

    sofaEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const bubble = document.getElementById('mlc-sofa-bubble');
      if (bubble) {
        bubble.textContent = quotes[quoteIdx % quotes.length];
        quoteIdx += 1;
        bubble.classList.add('show');
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => {
          bubble.classList.remove('show');
        }, 2400);
      }
      sofaEl.classList.remove('bouncing');
      void sofaEl.offsetWidth;
      sofaEl.classList.add('bouncing');
    });

    function getActiveRoom() {
      try {
        if (typeof window.currentRoom === 'string' && window.currentRoom) return window.currentRoom;
        if (window.state && typeof window.state.currentRoom === 'string') return window.state.currentRoom;
        const activeBtn = document.querySelector('.room-btn.active, [data-room].active');
        if (activeBtn && activeBtn.dataset && activeBtn.dataset.room) return activeBtn.dataset.room;
      } catch (e) {}
      return 'living';
    }

    function syncSofaSpot() {
      try {
        const room = getActiveRoom();
        const isLiving = room === 'living' || room === 'living_room';
        if (!isLiving) {
          sofaEl.style.display = 'none';
          return;
        }
        const canvas = document.getElementById('game-canvas') || document.querySelector('canvas');
        if (!canvas) {
          sofaEl.style.display = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(canvas) : canvas.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) {
          sofaEl.style.display = 'none';
          return;
        }
        const x = rect.left + rect.width * (315 / 1280);
        const y = rect.top + rect.height * (435 / 700);
        sofaEl.style.left = `${Math.round(x)}px`;
        sofaEl.style.top = `${Math.round(y)}px`;
        sofaEl.style.display = 'flex';
      } catch (e) {}
    }

    syncSofaSpot();
    window.addEventListener('resize', syncSofaSpot);
    setInterval(syncSofaSpot, 750);
  } catch (e) {
    console.error('[living_sofa]', e);
  }
})();

