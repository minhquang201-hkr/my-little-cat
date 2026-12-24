(() => {
  try {
    if (window.__mlcCatCafeInitialized) return;
    window.__mlcCatCafeInitialized = true;

    const style = document.createElement('style');
    style.id = 'mlc-cat-cafe-style';
    style.textContent = `
      @keyframes mlc-cafe-steam {
        0% { transform: translateY(4px) scale(0.9); opacity: 0; }
        40% { opacity: 0.78; }
        100% { transform: translateY(-16px) scale(1.15); opacity: 0; }
      }
      @keyframes mlc-cafe-breathe {
        0%, 100% { transform: scaleY(1); }
        50% { transform: scaleY(1.035); }
      }
      @keyframes mlc-cafe-tail {
        0%, 100% { transform: rotate(-7deg); }
        50% { transform: rotate(10deg); }
      }
      @keyframes mlc-cafe-ear {
        0%, 88%, 100% { transform: rotate(0deg); }
        92% { transform: rotate(-7deg); }
        96% { transform: rotate(5deg); }
      }
      @keyframes mlc-cafe-blink {
        0%, 92%, 100% { transform: scaleY(1); }
        96% { transform: scaleY(0.12); }
      }
      @keyframes mlc-cafe-lamp-pulse {
        0%, 100% { opacity: 0.72; }
        50% { opacity: 1; }
      }
      @keyframes mlc-cafe-pot-tilt {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(-8deg); }
      }
      @keyframes mlc-toy-roll {
        0% { transform: translate(-50%, -50%) translateX(0) rotate(0deg); }
        35% { transform: translate(-50%, -50%) translateX(28px) rotate(180deg); }
        70% { transform: translate(-50%, -50%) translateX(-18px) rotate(-110deg); }
        100% { transform: translate(-50%, -50%) translateX(0) rotate(0deg); }
      }
      @keyframes mlc-toy-swing {
        0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
        25% { transform: translate(-50%, -50%) rotate(-18deg); }
        65% { transform: translate(-50%, -50%) rotate(16deg); }
      }
      @keyframes mlc-toy-scurry {
        0% { transform: translate(-50%, -50%) translateX(0); }
        40% { transform: translate(-50%, -50%) translateX(-34px) translateY(-4px); }
        75% { transform: translate(-50%, -50%) translateX(16px); }
        100% { transform: translate(-50%, -50%) translateX(0); }
      }
      @keyframes mlc-cafe-float-heart {
        0% { transform: translate(-50%, 0) scale(0.75); opacity: 1; }
        100% { transform: translate(-50%, -44px) scale(1.25); opacity: 0; }
      }
      #mlc-cat-cafe-modal {
        position: fixed;
        inset: 0;
        z-index: 100050;
        background: rgba(28, 18, 12, 0.72);
        backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 12px;
        pointer-events: none;
        font-family: 'Quicksand', 'Nunito', sans-serif;
      }
      #mlc-cat-cafe-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-cafe-shell {
        width: 100%;
        max-width: 920px;
        background: #FFFDF8;
        border: 3px solid #FDE68A;
        border-radius: 24px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .mlc-cafe-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px;
        background: linear-gradient(135deg, #FEF3C7, #FDE68A);
        border-bottom: 2px solid #FCD34D;
      }
      .mlc-cafe-title {
        margin: 0;
        font-size: 17px;
        font-weight: 900;
        color: #78350F;
      }
      .mlc-cafe-back {
        border: 2px solid #F59E0B;
        background: #FFFBEB;
        color: #92400E;
        border-radius: 999px;
        padding: 6px 15px;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
        font-family: inherit;
        transition: transform 0.15s ease;
      }
      .mlc-cafe-back:hover {
        transform: scale(1.04);
      }
      .mlc-cafe-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        min-height: 320px;
        max-height: 75vh;
        overflow: hidden;
        background: #3E2723;
        user-select: none;
      }
      .mlc-cafe-bg-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .mlc-cafe-lamp-glow {
        animation: mlc-cafe-lamp-pulse 3.2s ease-in-out infinite;
      }
      .mlc-cafe-steam {
        animation: mlc-cafe-steam 2.2s ease-out infinite;
        transform-box: fill-box;
        transform-origin: center;
      }
      .mlc-cafe-item {
        position: absolute;
        transform: translate(-50%, -50%);
        cursor: pointer;
        pointer-events: auto;
        transition: left 0.9s ease-in-out, top 0.9s ease-in-out, transform 0.16s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .mlc-cafe-item:hover {
        filter: drop-shadow(0 4px 10px rgba(251, 191, 36, 0.45));
      }
      .mlc-cafe-cat-body {
        animation: mlc-cafe-breathe 2.6s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: bottom center;
      }
      .mlc-cafe-tail {
        animation: mlc-cafe-tail 2.1s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: left center;
      }
      .mlc-cafe-ear {
        animation: mlc-cafe-ear 4.5s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: bottom center;
      }
      .mlc-cafe-eye {
        animation: mlc-cafe-blink 4.2s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: center;
      }
      .mlc-cafe-pot {
        animation: mlc-cafe-pot-tilt 2.8s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: bottom left;
      }
      .mlc-toy-rolling {
        animation: mlc-toy-roll 0.9s ease-in-out;
      }
      .mlc-toy-swinging {
        animation: mlc-toy-swing 0.85s ease-in-out;
      }
      .mlc-toy-scurrying {
        animation: mlc-toy-scurry 0.9s ease-in-out;
      }
      .mlc-cafe-bubble {
        position: absolute;
        z-index: 30;
        pointer-events: none;
        transform: translate(-50%, -100%);
        background: #FFFDF9;
        color: #78350F;
        border: 2px solid #F59E0B;
        border-radius: 14px;
        padding: 5px 11px;
        font-size: 12px;
        font-weight: 800;
        white-space: nowrap;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.2);
      }
      .mlc-cafe-heart {
        position: absolute;
        z-index: 35;
        pointer-events: none;
        font-size: 18px;
        animation: mlc-cafe-float-heart 0.95s ease-out forwards;
      }
      .mlc-cafe-card-btn {
        width: 100%;
        padding: 9px 14px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #D97706, #B45309);
        color: #FFFFFF;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }
      @media (max-width: 640px) {
        .mlc-cafe-title { font-size: 14px; }
        .mlc-cafe-back { padding: 5px 11px; font-size: 11.5px; }
        .mlc-cafe-bubble { font-size: 10.5px; padding: 4px 8px; }
      }
    `;
    document.head.appendChild(style);

    function ownerSvg() {
      return `
        <svg width="96" height="118" viewBox="0 0 96 118" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g class="mlc-cafe-cat-body">
            <!-- Tóc sau -->
            <ellipse cx="48" cy="34" rx="22" ry="22" fill="#4A2C1D"/>
            <circle cx="48" cy="14" r="9" fill="#4A2C1D"/>
            <!-- Nơ nhỏ trên tóc -->
            <path d="M40 16 L48 19 L40 22 Z" fill="#F472B6"/>
            <path d="M56 16 L48 19 L56 22 Z" fill="#F472B6"/>
            <circle cx="48" cy="19" r="2.5" fill="#BE185D"/>
            <!-- Thân áo & tạp dề cà phê -->
            <path d="M26 70 C26 56 36 52 48 52 C60 52 70 56 70 70 L73 108 L23 108 Z" fill="#FFFBEB" stroke="#78350F" stroke-width="1.8"/>
            <path d="M31 66 L65 66 L68 108 L28 108 Z" fill="#92400E" stroke="#451A03" stroke-width="1.6"/>
            <rect x="38" y="80" width="20" height="14" rx="3" fill="#B45309" stroke="#451A03" stroke-width="1.2"/>
            <!-- Khuôn mặt -->
            <circle cx="48" cy="36" r="17" fill="#FFE0C2" stroke="#78350F" stroke-width="1.6"/>
            <path d="M31 33 C33 22 44 18 55 21 C61 23 64 28 65 34 C59 27 42 26 31 33 Z" fill="#4A2C1D"/>
            <!-- Mắt chớp tự nhiên & má hồng -->
            <circle cx="41.5" cy="36" r="2.3" fill="#291A11" class="mlc-cafe-eye"/>
            <circle cx="54.5" cy="36" r="2.3" fill="#291A11" class="mlc-cafe-eye"/>
            <ellipse cx="37" cy="40" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.65"/>
            <ellipse cx="59" cy="40" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.65"/>
            <path d="M44 43 Q48 46.5 52 43" stroke="#9A3412" stroke-width="1.6" stroke-linecap="round"/>
            <!-- Tay & bình pha cà phê -->
            <g class="mlc-cafe-pot">
              <path d="M63 72 L78 72 L76 88 L64 88 Z" fill="#D97706" stroke="#451A03" stroke-width="1.5"/>
              <path d="M78 75 C83 75 83 84 77 84" stroke="#451A03" stroke-width="1.8" fill="none"/>
              <path d="M63 74 L57 71" stroke="#451A03" stroke-width="2" stroke-linecap="round"/>
            </g>
          </g>
        </svg>
      `;
    }

    function catSvg({ fur, belly, ear, eye, stripe, scale = 1, sleeping = false }) {
      const w = Math.round(76 * scale);
      const h = Math.round(68 * scale);
      if (sleeping) {
        return `
          <svg width="${w}" height="${h}" viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="40" cy="60" rx="28" ry="6" fill="rgba(0,0,0,0.2)"/>
            <g class="mlc-cafe-cat-body">
              <ellipse cx="40" cy="46" rx="24" ry="15" fill="${fur}" stroke="#4A3222" stroke-width="1.6"/>
              <path d="M58 49 C68 47 72 40 65 37" stroke="${fur}" stroke-width="6" stroke-linecap="round" class="mlc-cafe-tail"/>
              <circle cx="28" cy="42" r="13" fill="${fur}" stroke="#4A3222" stroke-width="1.6"/>
              <polygon points="18,34 21,22 28,31" fill="${fur}" stroke="#4A3222" stroke-width="1.4" class="mlc-cafe-ear"/>
              <polygon points="29,31 36,22 38,34" fill="${fur}" stroke="#4A3222" stroke-width="1.4" class="mlc-cafe-ear"/>
              <path d="M22 43 Q25 46 28 43 M31 43 Q34 46 37 43" stroke="#3B2314" stroke-width="1.6" stroke-linecap="round"/>
              <circle cx="29" cy="46" r="1.6" fill="#FB7185"/>
            </g>
          </svg>
        `;
      }
      return `
        <svg width="${w}" height="${h}" viewBox="0 0 80 72" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="40" cy="65" rx="24" ry="5.5" fill="rgba(0,0,0,0.22)"/>
          <path d="M54 54 C67 51 70 38 63 32" stroke="${fur}" stroke-width="6.5" stroke-linecap="round" class="mlc-cafe-tail"/>
          <g class="mlc-cafe-cat-body">
            <ellipse cx="40" cy="48" rx="19" ry="16" fill="${fur}" stroke="#4A3222" stroke-width="1.6"/>
            <ellipse cx="40" cy="51" rx="11" ry="11" fill="${belly}"/>
            <circle cx="40" cy="27" r="16" fill="${fur}" stroke="#4A3222" stroke-width="1.6"/>
            <g class="mlc-cafe-ear">
              <polygon points="26,18 28,4 37,13" fill="${fur}" stroke="#4A3222" stroke-width="1.5"/>
              <polygon points="28,15 30,8 35,13" fill="${ear}"/>
            </g>
            <g class="mlc-cafe-ear">
              <polygon points="54,18 52,4 43,13" fill="${fur}" stroke="#4A3222" stroke-width="1.5"/>
              <polygon points="52,15 50,8 45,13" fill="${ear}"/>
            </g>
            ${stripe ? `<path d="M36 13 L40 18 L44 13" stroke="${stripe}" stroke-width="2" stroke-linecap="round"/>` : ''}
            <g class="mlc-cafe-eye">
              <circle cx="34" cy="27" r="2.7" fill="${eye}"/>
              <circle cx="46" cy="27" r="2.7" fill="${eye}"/>
              <circle cx="34.8" cy="26" r="0.9" fill="#FFFFFF"/>
              <circle cx="46.8" cy="26" r="0.9" fill="#FFFFFF"/>
            </g>
            <polygon points="38.5,31 41.5,31 40,33" fill="#FB7185"/>
            <path d="M37 34 Q40 36.5 43 34" stroke="#4A3222" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;
    }

    function cupSvg(color, foamColor, heart = false) {
      return `
        <svg width="40" height="44" viewBox="0 0 40 44" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path class="mlc-cafe-steam" d="M14 12 C12 8 16 5 14 2" stroke="rgba(255,255,255,0.85)" stroke-width="1.8" stroke-linecap="round"/>
          <path class="mlc-cafe-steam" d="M23 12 C21 8 25 5 23 2" stroke="rgba(255,255,255,0.85)" stroke-width="1.8" stroke-linecap="round" style="animation-delay:0.8s"/>
          <ellipse cx="20" cy="39" rx="14" ry="3.5" fill="rgba(0,0,0,0.2)"/>
          <path d="M9 19 L31 19 L28 36 C27.5 38 12.5 38 12 36 Z" fill="${color}" stroke="#5C3A21" stroke-width="1.5"/>
          <path d="M30 22 C35 22 35 30 29 31" stroke="#5C3A21" stroke-width="2" fill="none"/>
          <ellipse cx="20" cy="19" rx="11" ry="3.8" fill="${foamColor}" stroke="#5C3A21" stroke-width="1.3"/>
          ${heart ? '<path d="M17.5 18.8 C17.5 17.5 20 17 20 18.4 C20 17 22.5 17.5 22.5 18.8 C22.5 20.2 20 21.4 20 21.4 C20 21.4 17.5 20.2 17.5 18.8 Z" fill="#E11D48"/>' : ''}
        </svg>
      `;
    }

    function toySvg(type) {
      if (type === 'yarn') {
        return `
          <svg width="42" height="36" viewBox="0 0 42 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="21" cy="31" rx="13" ry="3.5" fill="rgba(0,0,0,0.2)"/>
            <path d="M4 28 Q10 22 15 27" stroke="#F43F5E" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="23" cy="19" r="12" fill="#FB7185" stroke="#9F1239" stroke-width="1.5"/>
            <path d="M14 14 Q23 19 32 14 M13 21 Q23 26 33 20 M18 9 Q24 19 19 29" stroke="#FFE4E6" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
        `;
      }
      if (type === 'bell') {
        return `
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="18" cy="31" rx="11" ry="3" fill="rgba(0,0,0,0.2)"/>
            <circle cx="18" cy="18" r="11" fill="#38BDF8" stroke="#0369A1" stroke-width="1.5"/>
            <path d="M7 18 Q18 12 29 18" stroke="#FACC15" stroke-width="2.8" fill="none"/>
            <circle cx="18" cy="22" r="2.5" fill="#FEF08A"/>
          </svg>
        `;
      }
      if (type === 'wand') {
        return `
          <svg width="56" height="58" viewBox="0 0 56 58" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="10" y1="52" x2="38" y2="12" stroke="#D97706" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M38 12 Q45 20 44 29" stroke="#FDE68A" stroke-width="1.4" fill="none"/>
            <ellipse cx="44" cy="34" rx="5" ry="9" transform="rotate(-15 44 34)" fill="#F472B6" stroke="#BE185D" stroke-width="1.2"/>
            <ellipse cx="47" cy="32" rx="4" ry="7" transform="rotate(15 47 32)" fill="#38BDF8" stroke="#0369A1" stroke-width="1.1"/>
          </svg>
        `;
      }
      return `
        <svg width="44" height="32" viewBox="0 0 44 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="22" cy="27" rx="14" ry="3" fill="rgba(0,0,0,0.2)"/>
          <path d="M34 20 Q42 15 40 23" stroke="#FDA4AF" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="21" cy="19" rx="13" ry="8" fill="#CBD5E1" stroke="#475569" stroke-width="1.4"/>
          <circle cx="14" cy="12" r="4" fill="#E2E8F0" stroke="#475569" stroke-width="1.2"/>
          <circle cx="11" cy="18" r="1.4" fill="#1E293B"/>
          <circle cx="8" cy="20" r="1.5" fill="#FB7185"/>
        </svg>
      `;
    }

    const CATS = [
      { id: 'c1', name: 'Béo Cam', x: 22, y: 73, quote: 'Cho xin cá đi! Meo~', fur: '#FB923C', belly: '#FFEDD5', ear: '#FDBA74', eye: '#1F2937', stripe: '#C2410C', scale: 1.25 },
      { id: 'c2', name: 'Xám Bông', x: 77, y: 73, quote: 'Grừ grừ~ Êm quá...', fur: '#94A3B8', belly: '#E2E8F0', ear: '#CBD5E1', eye: '#F59E0B', scale: 1.22 },
      { id: 'c3', name: 'Tam Thể', x: 46, y: 58, minX: 40, maxX: 54, roam: true, quote: 'Meo~ Vuốt ve nữa đi!', fur: '#FDE68A', belly: '#FFFFFF', ear: '#FCA5A5', eye: '#1F2937', stripe: '#B45309', scale: 1.0 },
      { id: 'c4', name: 'Mun Mắt Vàng', x: 84, y: 39, quote: 'Meow~ Quán ấm ghê!', fur: '#334155', belly: '#475569', ear: '#64748B', eye: '#FACC15', scale: 0.98 },
      { id: 'c5', name: 'Xiêm Socola', x: 16, y: 52, quote: 'Cà phê thơm quá meo~', fur: '#F5E6D3', belly: '#FFFBF5', ear: '#78350F', eye: '#38BDF8', stripe: '#78350F', scale: 0.96 },
      { id: 'c6', name: 'Bông Tuyết', x: 58, y: 79, minX: 48, maxX: 66, roam: true, quote: 'Miu miu~ Bé nhỏ xíu nè!', fur: '#FFFFFF', belly: '#FFF1F2', ear: '#FBCFE8', eye: '#EC4899', scale: 0.72 },
      { id: 'c7', name: 'Nắng Nhỏ', x: 70, y: 54, quote: 'Khò khò... ấm quá~', fur: '#FBBF24', belly: '#FEF3C7', ear: '#FDE68A', eye: '#1F2937', scale: 0.76, sleeping: true },
      { id: 'c8', name: 'Dâu Kem', x: 35, y: 80, minX: 28, maxX: 44, roam: true, quote: 'Meo meo! Chơi với bé đi!', fur: '#FBCFE8', belly: '#FFFDF9', ear: '#F472B6', eye: '#1F2937', scale: 0.74 }
    ];

    const CUPS = [
      { id: 'cup1', name: 'Cà phê sữa', x: 31, y: 63, quote: 'Cà phê sữa đậm đà~ ☕', color: '#D97706', foam: '#FDE68A', heart: false },
      { id: 'cup2', name: 'Latte Trái Tim', x: 52, y: 66, quote: 'Latte ngọt ngào quá~ 💖', color: '#FFFDF9', foam: '#E7C8A0', heart: true },
      { id: 'cup3', name: 'Matcha Đá', x: 66, y: 68, quote: 'Matcha mát lạnh! 🍵', color: '#86EFAC', foam: '#DCFCE7', heart: false },
      { id: 'cup4', name: 'Cappuccino', x: 24, y: 40, quote: 'Thơm nức mũi meo~ ✨', color: '#FDE68A', foam: '#FFFBEB', heart: true }
    ];

    const TOYS = [
      { id: 'toy_yarn', name: 'Cuộn len hồng', type: 'yarn', anim: 'mlc-toy-rolling', x: 42, y: 89, quote: 'Lăn tròn vui quá meo~ 🧶' },
      { id: 'toy_bell', name: 'Bóng chuông', type: 'bell', anim: 'mlc-toy-rolling', x: 54, y: 89, quote: 'Leng keng! Bắt lấy bóng! 🔔' },
      { id: 'toy_wand', name: 'Cần câu lông vũ', type: 'wand', anim: 'mlc-toy-swinging', x: 85, y: 61, quote: 'Vù vù~ Mèo thích mê! 🪶' },
      { id: 'toy_mouse', name: 'Chuột vải đồ chơi', type: 'mouse', anim: 'mlc-toy-scurrying', x: 68, y: 89, quote: 'Chít chít! Đuổi theo nào! 🐭' }
    ];

    const OWNER_GREETINGS = [
      'Chào bạn đến Quán Cà Phê Mèo! ☕',
      'Mấy bé hôm nay ngoan lắm nè~ 💕',
      'Bạn thử bấm đồ chơi chơi với các bé đi!'
    ];

    const modal = document.createElement('div');
    modal.id = 'mlc-cat-cafe-modal';
    modal.innerHTML = `
      <div class="mlc-cafe-shell" role="dialog" aria-modal="true" aria-label="Quán Cà Phê Mèo">
        <div class="mlc-cafe-header">
          <h3 class="mlc-cafe-title">☕ Quán Cà Phê Mèo — Cat Café</h3>
          <button type="button" class="mlc-cafe-back" id="mlc-cafe-back-btn">← Về nhà</button>
        </div>
        <div class="mlc-cafe-stage" id="mlc-cafe-stage">
          <svg class="mlc-cafe-bg-svg" viewBox="0 0 960 540" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="cafe-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FDE8C8"/>
                <stop offset="100%" stop-color="#F5CFA0"/>
              </linearGradient>
              <linearGradient id="cafe-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#C68B59"/>
                <stop offset="100%" stop-color="#8D5524"/>
              </linearGradient>
              <radialGradient id="cafe-lamp-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="rgba(254,240,138,0.6)"/>
                <stop offset="100%" stop-color="rgba(254,240,138,0)"/>
              </radialGradient>
            </defs>
            <rect width="960" height="310" fill="url(#cafe-wall)"/>
            <rect y="310" width="960" height="230" fill="url(#cafe-floor)"/>
            <line x1="0" y1="310" x2="960" y2="310" stroke="#7C4A2D" stroke-width="4"/>

            <rect x="330" y="55" width="260" height="165" rx="14" fill="#BAE6FD" stroke="#8D5524" stroke-width="8"/>
            <line x1="460" y1="55" x2="460" y2="220" stroke="#8D5524" stroke-width="6"/>
            <line x1="330" y1="138" x2="590" y2="138" stroke="#8D5524" stroke-width="6"/>
            <circle cx="385" cy="105" r="22" fill="#FEF08A" opacity="0.85"/>

            <line x1="220" y1="0" x2="220" y2="70" stroke="#5C3A21" stroke-width="3"/>
            <circle class="mlc-cafe-lamp-glow" cx="220" cy="100" r="68" fill="url(#cafe-lamp-glow)"/>
            <path d="M196 70 L244 70 L254 92 L186 92 Z" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>

            <line x1="690" y1="0" x2="690" y2="70" stroke="#5C3A21" stroke-width="3"/>
            <circle class="mlc-cafe-lamp-glow" cx="690" cy="100" r="68" fill="url(#cafe-lamp-glow)" style="animation-delay:1.4s"/>
            <path d="M666 70 L714 70 L724 92 L656 92 Z" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>

            <rect x="35" y="235" width="225" height="105" rx="10" fill="#78350F" stroke="#451A03" stroke-width="3"/>
            <rect x="25" y="225" width="245" height="18" rx="6" fill="#B45309" stroke="#451A03" stroke-width="2"/>

            <rect x="780" y="160" width="16" height="190" fill="#D97706" stroke="#78350F" stroke-width="2"/>
            <rect x="730" y="155" width="120" height="16" rx="8" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
            <rect x="745" y="235" width="105" height="14" rx="7" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>
            <ellipse cx="790" cy="350" rx="75" ry="18" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>

            <ellipse cx="305" cy="378" rx="85" ry="26" fill="#D97706" stroke="#78350F" stroke-width="3"/>
            <rect x="295" y="395" width="20" height="55" fill="#78350F"/>
            <ellipse cx="560" cy="390" rx="105" ry="30" fill="#D97706" stroke="#78350F" stroke-width="3"/>
            <rect x="550" y="410" width="20" height="55" fill="#78350F"/>

            <ellipse cx="672" cy="312" rx="46" ry="14" fill="#FBCFE8" stroke="#EC4899" stroke-width="2"/>
            <ellipse cx="230" cy="422" rx="52" ry="16" fill="#FED7AA" stroke="#EA580C" stroke-width="2"/>
            <ellipse cx="730" cy="422" rx="52" ry="16" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/>
          </svg>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const stage = document.getElementById('mlc-cafe-stage');

    function spawnEffect(xPct, yPct, text) {
      const bubble = document.createElement('div');
      bubble.className = 'mlc-cafe-bubble';
      bubble.style.left = `${xPct}%`;
      bubble.style.top = `${Math.max(12, yPct - 7)}%`;
      bubble.textContent = text;
      stage.appendChild(bubble);

      const heart = document.createElement('div');
      heart.className = 'mlc-cafe-heart';
      heart.style.left = `${xPct}%`;
      heart.style.top = `${yPct}%`;
      heart.textContent = '❤️';
      stage.appendChild(heart);

      setTimeout(() => {
        bubble.remove();
        heart.remove();
      }, 1600);
    }

    // Cô Chủ Quán đứng sau quầy pha chế bên trái
    let greetIdx = 0;
    const ownerEl = document.createElement('div');
    ownerEl.className = 'mlc-cafe-item';
    ownerEl.style.left = '14%';
    ownerEl.style.top = '36%';
    ownerEl.style.zIndex = '5';
    ownerEl.title = 'Cô Chủ Quán (Bấm để chào)';
    ownerEl.innerHTML = ownerSvg();
    ownerEl.addEventListener('click', (e) => {
      e.stopPropagation();
      spawnEffect(14, 34, `Cô Chủ: ${OWNER_GREETINGS[greetIdx % OWNER_GREETINGS.length]}`);
      greetIdx += 1;
    });
    stage.appendChild(ownerEl);

    CUPS.forEach((cup) => {
      const el = document.createElement('div');
      el.className = 'mlc-cafe-item';
      el.style.left = `${cup.x}%`;
      el.style.top = `${cup.y}%`;
      el.style.zIndex = '10';
      el.title = cup.name;
      el.innerHTML = cupSvg(cup.color, cup.foam, cup.heart);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        spawnEffect(cup.x, cup.y, `${cup.name}: ${cup.quote}`);
      });
      stage.appendChild(el);
    });

    const catNodes = new Map();
    CATS.forEach((c) => {
      const el = document.createElement('div');
      el.className = 'mlc-cafe-item';
      el.style.left = `${c.x}%`;
      el.style.top = `${c.y}%`;
      el.style.zIndex = '12';
      el.title = `${c.name} (Bấm để vuốt ve)`;
      el.innerHTML = catSvg(c);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        spawnEffect(c.x, c.y, `${c.name}: ${c.quote}`);
      });
      stage.appendChild(el);
      catNodes.set(c.id, { data: c, el, dir: 1 });
    });

    TOYS.forEach((toy) => {
      const el = document.createElement('div');
      el.className = 'mlc-cafe-item';
      el.style.left = `${toy.x}%`;
      el.style.top = `${toy.y}%`;
      el.style.zIndex = '14';
      el.title = `${toy.name} (Bấm để chơi)`;
      el.innerHTML = toySvg(toy.type);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        el.classList.remove(toy.anim);
        void el.offsetWidth;
        el.classList.add(toy.anim);
        spawnEffect(toy.x, toy.y, toy.quote);

        // Các chú mèo gần đồ chơi quay đầu / tiến nhẹ lại gần và thả tim
        catNodes.forEach(({ data, el: cEl }) => {
          const dist = Math.hypot(data.x - toy.x, data.y - toy.y);
          if (dist < 28 && !data.sleeping) {
            const faceLeft = toy.x < data.x;
            data.x = data.x + (toy.x - data.x) * 0.25;
            cEl.style.left = `${data.x.toFixed(1)}%`;
            cEl.style.transform = `translate(-50%, -50%) scaleX(${faceLeft ? -1 : 1})`;
            setTimeout(() => {
              spawnEffect(data.x, data.y, `${data.name}: Meo~ ❤️`);
            }, 220);
          }
        });
      });
      stage.appendChild(el);
    });

    let roamTimer = null;
    function startRoaming() {
      clearInterval(roamTimer);
      roamTimer = setInterval(() => {
        if (!modal.classList.contains('open')) return;
        catNodes.forEach((entry) => {
          const { data, el } = entry;
          if (!data.roam) return;
          const step = (2 + Math.random() * 2.5) * entry.dir;
          data.x += step;
          if (data.x >= data.maxX) {
            data.x = data.maxX;
            entry.dir = -1;
          } else if (data.x <= data.minX) {
            data.x = data.minX;
            entry.dir = 1;
          }
          el.style.left = `${data.x.toFixed(1)}%`;
          el.style.transform = `translate(-50%, -50%) scaleX(${entry.dir < 0 ? -1 : 1})`;
        });
      }, 1500);
    }

    function openCatCafe() {
      const friendsModal = document.getElementById('modal-friends');
      if (friendsModal) friendsModal.classList.remove('active', 'open');
      modal.classList.add('open');
      startRoaming();
    }

    function closeCatCafe() {
      modal.classList.remove('open');
      clearInterval(roamTimer);
      roamTimer = null;
    }

    document.getElementById('mlc-cafe-back-btn').addEventListener('click', closeCatCafe);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCatCafe();
    });

    function injectCafeCard() {
      try {
        const list = document.getElementById('friends-list');
        if (!list || document.getElementById('mlc-visit-cat-cafe-card')) return;
        const card = document.createElement('div');
        card.id = 'mlc-visit-cat-cafe-card';
        card.className = 'visit-loc-card';
        card.style.cssText = 'border: 2px solid #F59E0B; background: linear-gradient(135deg, #FFFBEB, #FEF3C7);';
        card.innerHTML = `
          <div style="font-size:28px;margin-bottom:4px;">☕🐱</div>
          <div style="font-weight:900;font-size:15px;color:#92400E;margin-bottom:4px;">Quán Cà Phê Mèo</div>
          <div style="font-size:12px;color:#78350F;margin-bottom:10px;line-height:1.4;">
            Cô chủ quán thân thiện, 4 đồ chơi mèo &amp; 8 chú mèo to/nhỏ đủ màu sắc!
          </div>
          <button type="button" class="mlc-cafe-card-btn" id="mlc-open-cat-cafe-btn">☕ Vào Quán Ngay</button>
        `;
        list.appendChild(card);
        document.getElementById('mlc-open-cat-cafe-btn').addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openCatCafe();
        });
      } catch (e) {}
    }

    if (typeof window.openVisitModal === 'function' && !window.openVisitModal.__mlcCafeHooked) {
      const origOpen = window.openVisitModal;
      const wrapped = function () {
        const res = origOpen.apply(this, arguments);
        setTimeout(injectCafeCard, 25);
        return res;
      };
      wrapped.__mlcCafeHooked = true;
      window.openVisitModal = wrapped;
    }

    const friendsBtn = document.getElementById('btn-open-friends');
    if (friendsBtn) {
      friendsBtn.addEventListener('click', () => {
        setTimeout(injectCafeCard, 40);
      });
    }
  } catch (e) {
    console.error('[cat_cafe]', e);
  }
})();
