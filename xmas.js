(function () {
  try {
    if (document.getElementById('xmas-snow-canvas')) return;

    const CLAIM_KEY = 'mlc_xmas_claimed';
    const SNOW_KEY = 'mlc_xmas_snow';
    const DECOR_KEY = 'mlc_xmas_tree';
    const OUTFIT_KEY = 'mlc_xmas_outfit';

    const V_W = 1280;
    const V_H = 700;

    const style = document.createElement('style');
    style.id = 'xmas-styles';
    style.textContent = `
      #xmas-snow-canvas, #xmas-room-canvas {
        position: fixed;
        pointer-events: none;
      }
      #xmas-snow-canvas {
        inset: 0;
        width: 100vw;
        height: 100vh;
        z-index: 5;
      }
      #xmas-room-canvas {
        z-index: 6;
      }
      #xmas-fireplace-svg {
        position: fixed;
        z-index: 7;
        pointer-events: none;
        overflow: visible;
        display: none;
      }
      @keyframes xmas-fire-flicker {
        0%   { transform: scaleY(0.92) scaleX(0.98); opacity: 0.88; }
        50%  { transform: scaleY(1.06) scaleX(1.03); opacity: 1; }
        100% { transform: scaleY(0.96) scaleX(0.97); opacity: 0.92; }
      }
      .xmas-flame {
        transform-box: fill-box;
        transform-origin: bottom center;
        animation: xmas-fire-flicker 0.65s ease-in-out infinite alternate;
      }
      #xmas-noel-btn {
        position: fixed;
        bottom: 92px;
        right: 14px;
        z-index: 8900;
        pointer-events: auto;
        cursor: pointer;
        padding: 7px 13px;
        border-radius: 999px;
        border: 2px solid #BBF7D0;
        background: linear-gradient(135deg, #FEF2F2, #ECFDF5);
        color: #B91C1C;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      }
      #xmas-modal {
        position: fixed;
        inset: 0;
        z-index: 9800;
        background: rgba(15, 23, 42, 0.45);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
      }
      #xmas-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .xmas-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 24px;
        padding: 22px 24px;
        width: 355px;
        max-width: 92vw;
        text-align: center;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
        font-family: inherit;
      }
      .xmas-btn {
        display: block;
        width: 100%;
        padding: 10px 14px;
        margin-top: 9px;
        border-radius: 14px;
        border: none;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 800;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);

    // 1. Snow Canvas Overlay (pointer-events: none)
    const snowCanvas = document.createElement('canvas');
    snowCanvas.id = 'xmas-snow-canvas';
    document.body.appendChild(snowCanvas);
    const sCtx = snowCanvas.getContext('2d');

    // 2. Room Decor & Character Outfit Canvas Overlay (pointer-events: none)
    const roomCanvas = document.createElement('canvas');
    roomCanvas.id = 'xmas-room-canvas';
    document.body.appendChild(roomCanvas);
    const rCtx = roomCanvas.getContext('2d');

    // 2b. Living Room Western Fireplace & Chimney SVG Overlay (pointer-events: none)
    const svgNS = 'http://www.w3.org/2000/svg';
    const fireplaceSvg = document.createElementNS(svgNS, 'svg');
    fireplaceSvg.id = 'xmas-fireplace-svg';
    fireplaceSvg.setAttribute('viewBox', `0 0 ${V_W} ${V_H}`);
    fireplaceSvg.setAttribute('preserveAspectRatio', 'none');
    fireplaceSvg.innerHTML = `
      <g style="pointer-events:none;">
        <!-- Brick Chimney -->
        <rect x="975" y="0" width="96" height="280" fill="#B45309" stroke="#78350F" stroke-width="3"/>
        <line x1="975" y1="45" x2="1071" y2="45" stroke="#92400E" stroke-width="2"/>
        <line x1="975" y1="90" x2="1071" y2="90" stroke="#92400E" stroke-width="2"/>
        <line x1="975" y1="135" x2="1071" y2="135" stroke="#92400E" stroke-width="2"/>
        <line x1="975" y1="180" x2="1071" y2="180" stroke="#92400E" stroke-width="2"/>
        <line x1="975" y1="225" x2="1071" y2="225" stroke="#92400E" stroke-width="2"/>
        <!-- Fireplace Body & Wood/Cream Mantel -->
        <rect x="935" y="280" width="176" height="175" rx="8" fill="#9A3412" stroke="#7C2D12" stroke-width="3"/>
        <rect x="922" y="268" width="202" height="20" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>
        <rect x="925" y="446" width="196" height="16" rx="5" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>
        <!-- Firebox Arch & Logs -->
        <path d="M 970 446 L 970 355 Q 1023 318 1076 355 L 1076 446 Z" fill="#1E1B18" stroke="#78350F" stroke-width="3"/>
        <rect x="990" y="425" width="66" height="12" rx="5" fill="#78350F"/>
        <!-- Animated Flickering Fire -->
        <path class="xmas-flame" d="M 1023 360 Q 1054 395 1044 430 Q 1023 438 1002 430 Q 992 395 1023 360 Z" fill="#F97316"/>
        <path class="xmas-flame" style="animation-delay:0.25s;" d="M 1023 378 Q 1042 404 1035 430 Q 1023 435 1011 430 Q 1004 404 1023 378 Z" fill="#FACC15"/>
        <!-- Wreath above mantel -->
        <circle cx="1023" cy="222" r="24" fill="none" stroke="#15803D" stroke-width="9"/>
        <circle cx="1023" cy="222" r="24" fill="none" stroke="#22C55E" stroke-width="4"/>
        <circle cx="1010" cy="204" r="3.5" fill="#EF4444"/>
        <circle cx="1037" cy="208" r="3.5" fill="#EF4444"/>
        <circle cx="1023" cy="246" r="5" fill="#DC2626"/>
        <!-- Red & Green Stockings hanging under mantel -->
        <g transform="translate(955,288)">
          <rect x="0" y="0" width="18" height="28" rx="5" fill="#DC2626"/>
          <rect x="0" y="20" width="26" height="12" rx="6" fill="#DC2626"/>
          <rect x="-2" y="-2" width="22" height="8" rx="3" fill="#FFFFFF"/>
        </g>
        <g transform="translate(1070,288)">
          <rect x="0" y="0" width="18" height="28" rx="5" fill="#16A34A"/>
          <rect x="0" y="20" width="26" height="12" rx="6" fill="#16A34A"/>
          <rect x="-2" y="-2" width="22" height="8" rx="3" fill="#FFFFFF"/>
        </g>
      </g>
    `;
    document.body.appendChild(fireplaceSvg);

    let snowEnabled = localStorage.getItem(SNOW_KEY) !== '0';
    let decorEnabled = localStorage.getItem(DECOR_KEY) !== '0';
    let outfitEnabled = localStorage.getItem(OUTFIT_KEY) !== '0';
    let animRafId = null;

    const MAX_FLAKES = 72;
    const flakes = [];

    function resizeCanvases() {
      try {
        snowCanvas.width = window.innerWidth || 1280;
        snowCanvas.height = window.innerHeight || 720;

        const gameCanvas = document.getElementById('game-canvas');
        if (gameCanvas) {
          const rect = gameCanvas.getBoundingClientRect();
          roomCanvas.style.left = rect.left + 'px';
          roomCanvas.style.top = rect.top + 'px';
          roomCanvas.style.width = rect.width + 'px';
          roomCanvas.style.height = rect.height + 'px';
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          const rw = Math.max(1, Math.round(rect.width * dpr));
          const rh = Math.max(1, Math.round(rect.height * dpr));
          if (roomCanvas.width !== rw || roomCanvas.height !== rh) {
            roomCanvas.width = rw;
            roomCanvas.height = rh;
          }
        }
      } catch (e) { console.error(e); }
    }
    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);

    for (let i = 0; i < MAX_FLAKES; i++) {
      flakes.push({
        x: Math.random() * snowCanvas.width,
        y: Math.random() * snowCanvas.height,
        r: 1.8 + Math.random() * 2.6,
        vy: 0.45 + Math.random() * 0.75,
        vx: -0.25 + Math.random() * 0.5,
        alpha: 0.45 + Math.random() * 0.45
      });
    }

    function detectRoom() {
      try {
        if (window.currentRoom) return window.currentRoom;
        if (typeof state !== 'undefined' && state && state.currentRoom) return state.currentRoom;
      } catch (e) {}
      return 'living';
    }

    // ---- Drawing Helpers for Room Decorations (1280x700 logical coords) ----
    function drawLightsString(c, yTop, colors, t) {
      c.save();
      c.strokeStyle = '#334155';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, yTop);
      for (let x = 0; x <= V_W; x += 80) {
        c.quadraticCurveTo(x + 40, yTop + 18, x + 80, yTop);
      }
      c.stroke();
      for (let i = 0, x = 40; x < V_W; i++, x += 80) {
        const col = colors[i % colors.length];
        const pulse = 0.55 + 0.45 * Math.sin(t * 4 + i * 0.9);
        c.globalAlpha = pulse;
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(x, yTop + 12, 6, 9, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    function drawGiftBox(c, x, y, w, h, boxCol, ribbonCol) {
      c.save();
      c.fillStyle = boxCol;
      c.fillRect(x, y, w, h);
      c.fillStyle = ribbonCol;
      c.fillRect(x + w * 0.42, y, w * 0.16, h);
      c.fillRect(x, y + h * 0.36, w, h * 0.16);
      c.beginPath();
      c.arc(x + w * 0.42, y - 3, 5, 0, Math.PI * 2);
      c.arc(x + w * 0.58, y - 3, 5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    function drawBigChristmasTree(c, cx, baseY, t) {
      c.save();
      // Shadow
      c.fillStyle = 'rgba(0,0,0,0.12)';
      c.beginPath(); c.ellipse(cx, baseY + 8, 62, 14, 0, 0, Math.PI * 2); c.fill();
      // Trunk
      c.fillStyle = '#92400E';
      c.fillRect(cx - 14, baseY - 26, 28, 30);
      // 3 Tree Tiers
      const tiers = [
        { top: baseY - 120, bot: baseY - 24, halfW: 68, col: '#166534' },
        { top: baseY - 195, bot: baseY - 88, halfW: 54, col: '#15803D' },
        { top: baseY - 260, bot: baseY - 165, halfW: 38, col: '#16A34A' }
      ];
      tiers.forEach(tr => {
        c.fillStyle = tr.col;
        c.beginPath();
        c.moveTo(cx, tr.top);
        c.lineTo(cx - tr.halfW, tr.bot);
        c.lineTo(cx + tr.halfW, tr.bot);
        c.closePath();
        c.fill();
      });
      // Golden Star
      c.fillStyle = '#FACC15';
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? 16 : 7;
        const sx = cx + Math.cos(ang) * rad;
        const sy = baseY - 268 + Math.sin(ang) * rad;
        if (i === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
      }
      c.closePath();
      c.fill();
      // Ornaments & Blinking Lights
      const bulbs = [
        [-22, -190, '#EF4444'], [18, -175, '#FACC15'], [-34, -120, '#38BDF8'],
        [28, -110, '#F472B6'], [-42, -52, '#FACC15'], [0, -68, '#EF4444'], [38, -46, '#38BDF8']
      ];
      bulbs.forEach((b, idx) => {
        c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4.5 + idx);
        c.fillStyle = b[2];
        c.beginPath(); c.arc(cx + b[0], baseY + b[1], 6, 0, Math.PI * 2); c.fill();
      });
      c.globalAlpha = 1;
      // Gifts under tree
      drawGiftBox(c, cx - 58, baseY - 22, 34, 28, '#EF4444', '#FACC15');
      drawGiftBox(c, cx + 22, baseY - 18, 30, 24, '#3B82F6', '#FFFFFF');
      drawGiftBox(c, cx - 14, baseY - 14, 26, 20, '#EC4899', '#FDE047');
      c.restore();
    }

    function drawWreath(c, cx, cy, r) {
      c.save();
      c.strokeStyle = '#15803D';
      c.lineWidth = 11;
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#22C55E';
      c.lineWidth = 5;
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
      // Red berries
      c.fillStyle = '#EF4444';
      [0, 1.3, 2.5, 3.8, 5.1].forEach(a => {
        c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.5, 0, Math.PI * 2); c.fill();
      });
      // Red bow at bottom
      c.beginPath();
      c.moveTo(cx, cy + r); c.lineTo(cx - 12, cy + r + 8); c.lineTo(cx - 12, cy + r - 4); c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(cx, cy + r); c.lineTo(cx + 12, cy + r + 8); c.lineTo(cx + 12, cy + r - 4); c.closePath(); c.fill();
      c.restore();
    }

    function drawStocking(c, x, y, tilt) {
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      c.fillStyle = '#DC2626';
      c.beginPath();
      c.roundRect(-10, 0, 20, 30, 6);
      c.roundRect(-10, 22, 30, 14, 7);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.roundRect(-12, -4, 24, 10, 4); c.fill();
      c.restore();
    }

    function drawCandyCane(c, x, y) {
      c.save();
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y + 36);
      c.lineTo(x, y + 10);
      c.arc(x + 9, y + 10, 9, Math.PI, 0, false);
      c.stroke();
      c.strokeStyle = '#EF4444';
      c.setLineDash([6, 6]);
      c.stroke();
      c.restore();
    }

    function drawSnowman(c, cx, baseY, t) {
      c.save();
      c.fillStyle = 'rgba(0,0,0,0.12)';
      c.beginPath(); c.ellipse(cx, baseY + 6, 44, 11, 0, 0, Math.PI * 2); c.fill();
      // Body & Head
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = '#CBD5E1';
      c.lineWidth = 2;
      c.beginPath(); c.arc(cx, baseY - 26, 32, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(cx, baseY - 72, 22, 0, Math.PI * 2); c.fill(); c.stroke();
      // Red Scarf
      c.fillStyle = '#EF4444';
      c.beginPath(); c.roundRect(cx - 20, baseY - 54, 40, 10, 5); c.fill();
      c.beginPath(); c.roundRect(cx + 6, baseY - 50, 10, 26, 4); c.fill();
      // Eyes & Buttons
      c.fillStyle = '#1E293B';
      c.beginPath();
      c.arc(cx - 7, baseY - 76, 2.5, 0, Math.PI * 2);
      c.arc(cx + 7, baseY - 76, 2.5, 0, Math.PI * 2);
      c.arc(cx, baseY - 32, 3, 0, Math.PI * 2);
      c.arc(cx, baseY - 18, 3, 0, Math.PI * 2);
      c.fill();
      // Carrot nose
      c.fillStyle = '#F97316';
      c.beginPath();
      c.moveTo(cx, baseY - 71);
      c.lineTo(cx + 16, baseY - 68);
      c.lineTo(cx, baseY - 65);
      c.closePath();
      c.fill();
      // Red Santa Hat on Snowman
      c.fillStyle = '#DC2626';
      c.beginPath();
      c.moveTo(cx - 18, baseY - 88);
      c.lineTo(cx + 4, baseY - 122);
      c.lineTo(cx + 18, baseY - 88);
      c.closePath();
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.roundRect(cx - 20, baseY - 92, 40, 9, 4); c.fill();
      c.beginPath(); c.arc(cx + 4, baseY - 122, 6, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    function drawSantaHat(c, x, y, scale, dir) {
      c.save();
      c.translate(x, y);
      c.scale((dir || 1) * scale, scale);
      c.fillStyle = '#DC2626';
      c.beginPath();
      c.moveTo(-16, 0);
      c.quadraticCurveTo(-4, -26, 12, -24);
      c.lineTo(16, 0);
      c.closePath();
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.roundRect(-18, -4, 36, 9, 4.5); c.fill();
      c.beginPath(); c.arc(14, -22, 5.5, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    function drawRoomOverlay(t) {
      const gameCanvas = document.getElementById('game-canvas');
      if (!gameCanvas) return;
      const rect = gameCanvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rw = Math.max(1, Math.round(rect.width * dpr));
      const rh = Math.max(1, Math.round(rect.height * dpr));
      if (roomCanvas.width !== rw || roomCanvas.height !== rh) {
        roomCanvas.style.left = rect.left + 'px';
        roomCanvas.style.top = rect.top + 'px';
        roomCanvas.style.width = rect.width + 'px';
        roomCanvas.style.height = rect.height + 'px';
        roomCanvas.width = rw;
        roomCanvas.height = rh;
      }

      rCtx.setTransform(rw / V_W, 0, 0, rh / V_H, 0, 0);
      rCtx.clearRect(0, 0, V_W, V_H);

      const room = detectRoom();
      const isLiving = (room === 'living' || room === 'living_room');
      fireplaceSvg.style.left = rect.left + 'px';
      fireplaceSvg.style.top = rect.top + 'px';
      fireplaceSvg.style.width = rect.width + 'px';
      fireplaceSvg.style.height = rect.height + 'px';
      fireplaceSvg.style.display = (decorEnabled && isLiving) ? 'block' : 'none';

      if (decorEnabled) {
        if (isLiving) {
          drawLightsString(rCtx, 12, ['#FACC15', '#EF4444', '#FACC15', '#EF4444'], t);
          drawWreath(rCtx, 140, 120, 24);
          drawBigChristmasTree(rCtx, 1185, 462, t);
        } else if (room === 'bedroom') {
          drawLightsString(rCtx, 12, ['#FDBA74', '#FACC15', '#FDE68A'], t);
          drawStocking(rCtx, 110, 110, -0.08 + Math.sin(t * 2) * 0.04);
          drawStocking(rCtx, 155, 114, 0.06 - Math.sin(t * 2) * 0.04);
          drawGiftBox(rCtx, 92, 505, 32, 26, '#EC4899', '#FFFFFF');
        } else if (room === 'bathroom') {
          drawWreath(rCtx, 108, 115, 22);
          drawCandyCane(rCtx, 1175, 480);
          drawGiftBox(rCtx, 1125, 495, 26, 22, '#38BDF8', '#FFFFFF');
        } else {
          // garden: soft snow on ground + snowman + garden lights
          rCtx.save();
          rCtx.fillStyle = 'rgba(255, 255, 255, 0.82)';
          rCtx.beginPath();
          rCtx.moveTo(0, 620);
          rCtx.quadraticCurveTo(320, 596, 640, 616);
          rCtx.quadraticCurveTo(960, 636, V_W, 610);
          rCtx.lineTo(V_W, V_H);
          rCtx.lineTo(0, V_H);
          rCtx.closePath();
          rCtx.fill();
          rCtx.restore();
          drawLightsString(rCtx, 14, ['#FACC15', '#22C55E', '#EF4444'], t);
          drawSnowman(rCtx, 130, 612, t);
        }
      }

      // Noel Outfits for Owner & Miu Miu (drawn safely on overlay canvas)
      if (outfitEnabled) {
        const st = (typeof state !== 'undefined') ? state : window.state;
        const ownerVisible = (typeof showOwner !== 'undefined') ? showOwner : !!window.showOwner;
        if (ownerVisible && st && st.owner) {
          const ox = Number(st.owner.x) || 576;
          const oy = Number(st.owner.y) || 476;
          const dir = (st.owner.facing === -1 || st.owner.facing === 'left') ? -1 : 1;
          drawSantaHat(rCtx, ox, oy - 64, 1.05, dir);
          // Red-white Noel scarf & trim
          rCtx.save();
          rCtx.fillStyle = '#DC2626';
          rCtx.beginPath(); rCtx.roundRect(ox - 16, oy - 21, 32, 9, 4); rCtx.fill();
          rCtx.fillStyle = '#FFFFFF';
          rCtx.beginPath(); rCtx.roundRect(ox - 18, oy - 14, 36, 4, 2); rCtx.fill();
          rCtx.restore();
        }
        if (st && Array.isArray(st.cats)) {
          st.cats.forEach((cat, idx) => {
            if (!cat) return;
            const cx = Number(cat.x) || V_W * 0.52;
            const cy = (Number(cat.y) || V_H * 0.70) + (Number(cat.jumpOffsetY) || 0);
            const cScale = Number(cat.scale) || 0.95;
            const dir = cat.lookDirection || 1;
            const isMiuSprite = (typeof window.drawMiuMiuSprite === 'function') && (cat.id === 'cat_default' || cat.uid === 'cat_default' || idx === 0 || (typeof cat.name === 'string' && cat.name.toLowerCase().includes('miu')));
            if (isMiuSprite) {
              const anchor = cat._hatAnchor;
              if (anchor) {
                drawSantaHat(rCtx, cx + anchor.x * cScale, cy + anchor.y * cScale, anchor.scale * cScale, dir);
              } else {
                const sleeping = !!(cat.isSleeping || cat.state === 'SLEEP' || cat.animState === 'curl');
                const isFourLegged = !!cat._isFourLegged;
                const hatX = sleeping
                  ? (cx - 10 * dir * cScale)
                  : (isFourLegged ? (cx + 21 * dir * cScale) : (cx - 1 * dir * cScale));
                const hatY = sleeping
                  ? (cy - 42 * cScale)
                  : (isFourLegged ? (cy - 30 * cScale) : (cy - 66 * cScale));
                drawSantaHat(rCtx, hatX, hatY, (sleeping ? 0.66 : (isFourLegged ? 0.66 : 0.78)) * cScale, dir);
              }
            } else {
              drawSantaHat(rCtx, cx - 2 * dir * cScale, cy - 34 * cScale, 0.78 * cScale, dir);
            }
          });
        }
      }
    }

    function tickAll(ts) {
      try {
        if (document.hidden) {
          animRafId = null;
          return;
        }
        const t = (ts || performance.now()) / 1000;
        const room = detectRoom();

        if (snowEnabled) {
          const w = snowCanvas.width;
          const h = snowCanvas.height;
          const count = room === 'garden' ? 70 : (room === 'bedroom' ? 42 : 38);
          sCtx.clearRect(0, 0, w, h);
          for (let i = 0; i < count; i++) {
            const f = flakes[i];
            f.y += f.vy;
            f.x += f.vx;
            if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
            if (f.x > w + 6) f.x = -6;
            if (f.x < -6) f.x = w + 6;
            sCtx.fillStyle = 'rgba(255, 255, 255, ' + f.alpha + ')';
            sCtx.beginPath();
            sCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            sCtx.fill();
          }
        }

        if (decorEnabled || outfitEnabled) {
          drawRoomOverlay(t);
        } else {
          rCtx.clearRect(0, 0, roomCanvas.width, roomCanvas.height);
        }

        animRafId = requestAnimationFrame(tickAll);
      } catch (e) {
        console.error('xmas tickAll error:', e);
      }
    }

    // 3. Floating Noel Button
    const noelBtn = document.createElement('button');
    noelBtn.id = 'xmas-noel-btn';
    noelBtn.type = 'button';
    noelBtn.textContent = '🎄 Noel';
    noelBtn.title = 'Sự Kiện Giáng Sinh';
    document.body.appendChild(noelBtn);

    // 4. Christmas Event Popup
    const modal = document.createElement('div');
    modal.id = 'xmas-modal';
    modal.innerHTML = `
      <div class="xmas-card">
        <div style="font-size:38px;margin-bottom:4px;">🎅🎄✨</div>
        <h3 style="margin:0 0 6px;color:#B91C1C;font-size:18px;font-weight:900;">Sự Kiện Giáng Sinh</h3>
        <p style="margin:0 0 12px;font-size:13px;color:#475569;">Chúc bạn &amp; bé mèo mùa Noel ấm áp!</p>
        <button id="xmas-btn-claim" type="button" class="xmas-btn" style="background:linear-gradient(135deg,#EF4444,#EC4899);color:#FFF;">🎁 Điểm Danh Nhận Quà (+100 Xu)</button>
        <button id="xmas-btn-snow" type="button" class="xmas-btn" style="background:#E0F2FE;color:#0369A1;">❄️ Tuyết rơi: Bật</button>
        <button id="xmas-btn-tree" type="button" class="xmas-btn" style="background:#DCFCE7;color:#15803D;">🎄 Trang trí Noel 4 phòng: Bật</button>
        <button id="xmas-btn-outfit" type="button" class="xmas-btn" style="background:#FFE4E6;color:#BE123C;">🎅 Trang phục Noel Chủ &amp; Mèo: Bật</button>
        <button id="xmas-btn-bell" type="button" class="xmas-btn" style="background:#FEF3C7;color:#B45309;">🔔 Nhạc chuông Giáng sinh: Tắt</button>
        <button id="xmas-btn-close" type="button" class="xmas-btn" style="background:#F1F5F9;color:#475569;margin-top:12px;">Đóng</button>
      </div>
    `;
    document.body.appendChild(modal);

    // 5. Web Audio API Christmas Chime (default OFF)
    let bellTimer = null;
    let bellCtx = null;
    let bellOn = false;
    const jingleNotes = [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25, 0];
    let noteIdx = 0;

    function playChimeStep() {
      try {
        if (!bellOn) return;
        const freq = jingleNotes[noteIdx % jingleNotes.length];
        noteIdx++;
        if (freq > 0) {
          if (!bellCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) bellCtx = new AC();
          }
          if (bellCtx) {
            if (bellCtx.state === 'suspended') bellCtx.resume();
            const now = bellCtx.currentTime;
            const osc = bellCtx.createOscillator();
            const gain = bellCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.connect(gain);
            gain.connect(bellCtx.destination);
            osc.start(now);
            osc.stop(now + 0.36);
          }
        }
      } catch (e) { console.error('xmas bell error:', e); }
    }

    function getTodayStr() {
      return new Date().toISOString().slice(0, 10);
    }

    function syncUI() {
      try {
        snowCanvas.style.display = snowEnabled ? 'block' : 'none';
        roomCanvas.style.display = (decorEnabled || outfitEnabled) ? 'block' : 'none';
        const curR = detectRoom();
        fireplaceSvg.style.display = (decorEnabled && (curR === 'living' || curR === 'living_room')) ? 'block' : 'none';
        if ((snowEnabled || decorEnabled || outfitEnabled) && !animRafId && !document.hidden) {
          animRafId = requestAnimationFrame(tickAll);
        }

        const bSnow = document.getElementById('xmas-btn-snow');
        const bTree = document.getElementById('xmas-btn-tree');
        const bOutfit = document.getElementById('xmas-btn-outfit');
        const bBell = document.getElementById('xmas-btn-bell');
        const bClaim = document.getElementById('xmas-btn-claim');

        if (bSnow) bSnow.textContent = snowEnabled ? '❄️ Tuyết rơi: Đang Bật' : '❄️ Tuyết rơi: Đang Tắt';
        if (bTree) bTree.textContent = decorEnabled ? '🎄 Trang trí Noel 4 phòng: Đang Bật' : '🎄 Trang trí Noel 4 phòng: Đang Tắt';
        if (bOutfit) bOutfit.textContent = outfitEnabled ? '🎅 Trang phục Noel Chủ & Mèo: Đang Bật' : '🎅 Trang phục Noel Chủ & Mèo: Đang Tắt';
        if (bBell) bBell.textContent = bellOn ? '🔔 Nhạc chuông Giáng sinh: Đang Phát' : '🔔 Nhạc chuông Giáng sinh: Tắt';

        const claimedToday = localStorage.getItem(CLAIM_KEY) === getTodayStr();
        if (bClaim) {
          if (claimedToday) {
            bClaim.textContent = '✅ Đã Điểm Danh Hôm Nay (+100 Xu)';
            bClaim.disabled = true;
            bClaim.style.background = '#94A3B8';
            bClaim.style.cursor = 'default';
          } else {
            bClaim.textContent = '🎁 Điểm Danh Nhận Quà (+100 Xu)';
            bClaim.disabled = false;
            bClaim.style.background = 'linear-gradient(135deg,#EF4444,#EC4899)';
            bClaim.style.cursor = 'pointer';
          }
        }
      } catch (e) { console.error(e); }
    }

    document.addEventListener('visibilitychange', function () {
      try {
        if (!document.hidden && (snowEnabled || decorEnabled || outfitEnabled) && !animRafId) {
          animRafId = requestAnimationFrame(tickAll);
        }
      } catch (e) {}
    });

    noelBtn.onclick = function () {
      try {
        syncUI();
        modal.classList.add('open');
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-close').onclick = function () {
      try { modal.classList.remove('open'); } catch (e) { console.error(e); }
    };

    modal.onclick = function (e) {
      try { if (e.target === modal) modal.classList.remove('open'); } catch (e2) { console.error(e2); }
    };

    document.getElementById('xmas-btn-snow').onclick = function () {
      try {
        snowEnabled = !snowEnabled;
        localStorage.setItem(SNOW_KEY, snowEnabled ? '1' : '0');
        syncUI();
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-tree').onclick = function () {
      try {
        decorEnabled = !decorEnabled;
        localStorage.setItem(DECOR_KEY, decorEnabled ? '1' : '0');
        syncUI();
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-outfit').onclick = function () {
      try {
        outfitEnabled = !outfitEnabled;
        localStorage.setItem(OUTFIT_KEY, outfitEnabled ? '1' : '0');
        syncUI();
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-bell').onclick = function () {
      try {
        bellOn = !bellOn;
        if (bellOn) {
          noteIdx = 0;
          playChimeStep();
          bellTimer = setInterval(playChimeStep, 380);
        } else if (bellTimer) {
          clearInterval(bellTimer);
          bellTimer = null;
        }
        syncUI();
      } catch (e) { console.error(e); }
    };

    document.getElementById('xmas-btn-claim').onclick = function () {
      try {
        const today = getTodayStr();
        if (localStorage.getItem(CLAIM_KEY) === today) return;
        localStorage.setItem(CLAIM_KEY, today);
        if (typeof state !== 'undefined' && state) {
          if (typeof state.addCoins === 'function') state.addCoins(100);
          if (typeof state.save === 'function') state.save();
        }
        if (typeof updateCurrenciesUI === 'function') updateCurrenciesUI();
        if (typeof spawnToast === 'function') spawnToast('🎄 Điểm danh Noel thành công! +100 Xu!');
        syncUI();
      } catch (e) { console.error(e); }
    };

    syncUI();
  } catch (e) {
    console.error('xmas.js error:', e);
  }
})();
