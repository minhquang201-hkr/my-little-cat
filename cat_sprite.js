(() => {
  try {
    if (window.__mlcCatSpriteInitialized) return;
    window.__mlcCatSpriteInitialized = true;

    // Đường dẫn tùy chọn nếu bạn muốn thay ảnh PNG 4 chân đồng bộ sau này (để null để dùng bộ 3D hiện tại)
    const FOUR_LEGGED_SPRITE_PATH = null;

    // Cấu hình Sprite Sheet nhiều frame ngang cho bước đi bộ (4 hoặc 6 frame, vd: 1024x256 hoặc 1536x256)
    const WALK_SHEET_CONFIG = {
      src: 'assets/sprites/miumiu_walk_sheet.png',
      frames: 4, // Tự nhận diện 4 hoặc 6 frame vuông ngang khi tải ảnh
      fps: 6.67  // ~0.6s mỗi chu kỳ 4 bước
    };

    // Chèn class CSS .cat-sprite-walk chuẩn bị sẵn cho sprite sheet multi-frame
    if (typeof document !== 'undefined' && !document.getElementById('mlc-cat-sprite-walk-css')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'mlc-cat-sprite-walk-css';
      styleEl.textContent = `
        @keyframes catWalkFrames {
          from { background-position-x: 0%; }
          to { background-position-x: 100%; }
        }
        .cat-sprite-walk {
          animation: catWalkFrames 0.6s steps(4) infinite;
        }
      `;
      (document.head || document.documentElement).appendChild(styleEl);
    }

    const walkSheet = { img: new Image(), ready: false, frames: WALK_SHEET_CONFIG.frames };
    walkSheet.img.onload = () => {
      const w = walkSheet.img.naturalWidth;
      const h = walkSheet.img.naturalHeight;
      if (w >= h * 2 && h > 0) {
        walkSheet.frames = Math.max(4, Math.round(w / h));
        walkSheet.ready = true;
        console.log('[cat_sprite] Walk SpriteSheet OK:', WALK_SHEET_CONFIG.src, `${w}x${h}`, `(${walkSheet.frames} frames)`);
      }
    };
    walkSheet.img.onerror = () => {
      walkSheet.ready = false;
    };
    walkSheet.img.src = WALK_SHEET_CONFIG.src;

    const SPRITE_FILES = {
      idle: FOUR_LEGGED_SPRITE_PATH || 'assets/sprites/miumiu_idle.png',
      walk: 'assets/sprites/miumiu_walk.png',
      sit: 'assets/sprites/miumiu_sit.png',
      wave: 'assets/sprites/miumiu_wave.png',
      stretch: 'assets/sprites/miumiu_stretch.png',
      pounce_laser: 'assets/sprites/miumiu_pounce_laser.png',
      play_wand: 'assets/sprites/miumiu_play_wand.png',
      pet_happy: 'assets/sprites/miumiu_pet_happy.png',
      eat: 'assets/sprites/miumiu_eat.png',
      sleep: 'assets/sprites/miumiu_sleep.png',
      bath: 'assets/sprites/miumiu_bath.png',
      litter: 'assets/sprites/miumiu_litter.png'
    };

    const sprites = {};
    Object.keys(SPRITE_FILES).forEach((key) => {
      try {
        const img = new Image();
        const entry = { img, ready: false };
        img.onload = () => {
          entry.ready = (img.naturalWidth > 0 && img.naturalHeight > 0);
          console.log('[cat_sprite] OK:', SPRITE_FILES[key], `${img.naturalWidth}x${img.naturalHeight}`);
        };
        img.onerror = () => {
          entry.ready = false;
          console.warn('[cat_sprite] MISSING/404:', SPRITE_FILES[key]);
        };
        img.src = SPRITE_FILES[key];
        sprites[key] = entry;
      } catch (err) {
        console.warn('[cat_sprite] load error:', SPRITE_FILES[key], err);
      }
    });

    let lastTimeMs = performance.now();
    const WALK_SPEED = 80; // px/giây cố định, đồng bộ với updateCatAI trong index.html

    function isMainMiuMiu(cat) {
      if (!cat) return false;
      if (cat.id === 'cat_default' || cat.uid === 'cat_default') return true;
      if (typeof cat.name === 'string' && cat.name.toLowerCase().includes('miu')) return true;
      try {
        if (typeof state !== 'undefined' && state && Array.isArray(state.cats) && state.cats[0] === cat) {
          return true;
        }
      } catch (e) {}
      return false;
    }

    function getSpriteState(cat) {
      if (cat.bedPhase === 'walk_to_edge') return 'walk';
      if (cat.bedPhase === 'jump_to_bed') return 'play_wand';
      if (cat.goingToBed) return 'walk';
      const st = String(cat.state || '').toUpperCase();
      const anim = String(cat.animState || '').toLowerCase();

      if (cat.isSleeping || st === 'SLEEP' || anim === 'sleep' || anim === 'curl') return 'sleep';
      if (st === 'BATH' || anim === 'bath' || (cat.foam || 0) > 0) return 'bath';
      if (st === 'LITTER' || anim === 'litter' || anim === 'potty') return 'litter';
      if (st === 'EAT' || anim === 'eat') return 'eat';
      if (st === 'PLAY_FEATHER' || anim === 'reach_feather' || anim === 'play_wand') return 'play_wand';
      if (st === 'CHASE_LASER' || st === 'STALK_MOUSE' || anim === 'wiggle_butt' || anim === 'pounce') return 'pounce_laser';
      if (anim === 'stretch_start' || anim === 'stretch') return 'stretch';
      if (anim === 'wave' || anim === 'greet') return 'wave';
      if (cat.purring || st === 'PET' || anim === 'pet_happy') return 'pet_happy';
      if (st === 'WALK' || st === 'ZOOMIES' || anim === 'walk') return 'walk';
      if (st === 'SIT' || anim === 'sit') return 'sit';
      return 'idle';
    }

    function updateCatMotion(cat, dt) {
      // 1. Đi bộ tới cạnh giường -> 2. Nhảy vòng cung lên mặt đệm -> 3. Nằm ngủ
      if (cat.goingToBed && cat.bedAnchor) {
        const edge = cat.bedEdge || { x: 875, y: 468 };
        if (!cat.bedPhase) cat.bedPhase = 'walk_to_edge';

        if (cat.bedPhase === 'walk_to_edge') {
          const dx = edge.x - cat.x;
          const dy = edge.y - cat.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 8) {
            const step = Math.min(dist, WALK_SPEED * dt);
            cat.x += (dx / dist) * step;
            cat.y += (dy / dist) * step;
            cat.lookDirection = dx >= 0 ? 1 : -1;
            cat.direction = cat.lookDirection;
            cat.state = 'WALK';
            cat.animState = 'walk';
          } else {
            cat.x = edge.x;
            cat.y = edge.y;
            cat.bedPhase = 'jump_to_bed';
            cat._bedJumpP = 0;
            cat._jumpStartX = edge.x;
            cat._jumpStartY = edge.y;
            cat.lookDirection = (cat.bedAnchor.x >= edge.x) ? 1 : -1;
            cat.direction = cat.lookDirection;
          }
        } else if (cat.bedPhase === 'jump_to_bed') {
          cat._bedJumpP = Math.min(1, (cat._bedJumpP || 0) + dt * 2.4);
          const p = cat._bedJumpP;
          const sx = cat._jumpStartX ?? edge.x;
          const sy = cat._jumpStartY ?? edge.y;
          cat.x = sx + (cat.bedAnchor.x - sx) * p;
          cat.y = sy + (cat.bedAnchor.y - sy) * p;
          cat.jumpOffsetY = -4 * p * (1 - p) * 34;
          if (p >= 1) {
            cat.x = cat.bedAnchor.x;
            cat.y = cat.bedAnchor.y;
            cat.jumpOffsetY = 0;
            cat.bedPhase = null;
            cat.goingToBed = false;
            cat.isSleeping = true;
            cat.state = 'SLEEP';
            cat.animState = 'curl';
            cat.stateTimer = Math.max(cat.stateTimer || 0, 10.0);
          }
        }
      }
      // Di chuyển bình thường do updateCatAI trong index.html đảm nhiệm (tránh 2 nơi cùng cộng tọa độ)
    }

    // Hook nút Ru ngủ (#btn-act-sleep) để bước tới giường trước khi ngủ
    function bindSleepButton() {
      const sleepBtn = document.getElementById('btn-act-sleep');
      if (!sleepBtn || sleepBtn.__mlcBedBound) return;
      sleepBtn.__mlcBedBound = true;
      sleepBtn.addEventListener('click', () => {
        try {
          if (typeof state === 'undefined' || !state) return;
          const cat = typeof state.getSelectedCat === 'function' ? state.getSelectedCat() : null;
          if (!cat || !isMainMiuMiu(cat)) return;
          if (state.currentRoom === 'bedroom') {
            cat.bedEdge = { x: 875, y: 468 };
            cat.bedAnchor = { x: 1015, y: 424 };
            cat.bedPhase = 'walk_to_edge';
            cat.targetX = 875;
            cat.targetY = 468;
            cat.goingToBed = true;
            cat.isSleeping = false;
            cat.state = 'WALK';
            cat.animState = 'walk';
          }
        } catch (e) {}
      });
    }
    bindSleepButton();
    window.addEventListener('DOMContentLoaded', bindSleepButton);

    function drawCatLeg(ctx, pivotX, pivotY, angleRad, length, width, furColor, pawColor) {
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(angleRad);
      ctx.fillStyle = furColor;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(-width / 2, 0, width, length - 4, width / 2);
      } else {
        ctx.rect(-width / 2, 0, width, length - 4);
      }
      ctx.fill();
      ctx.fillStyle = pawColor;
      ctx.beginPath();
      ctx.ellipse(1.5, length - 3, width * 0.62, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawFourLeggedGingerCat(ctx, isWalking, phase, t) {
      const swing = isWalking ? Math.sin(phase) * 0.38 : 0; // ~22 độ lệch pha 2 cặp chéo
      const tailSwing = Math.sin(t * (isWalking ? 6.0 : 2.2)) * 0.20;
      const pivotY = -20;

      // Đuôi cam vằn vẫy nhẹ phía sau
      ctx.save();
      ctx.translate(-22, -30);
      ctx.rotate(tailSwing);
      ctx.strokeStyle = '#EA8C2E';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-15, -10, -21, -26);
      ctx.stroke();
      // Chóp đuôi kem
      ctx.strokeStyle = '#FFF7ED';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-18.5, -20);
      ctx.lineTo(-21, -26);
      ctx.stroke();
      ctx.restore();

      // Cặp chéo B (sau-trái + trước-phải): pha ngược (-swing)
      drawCatLeg(ctx, -18, pivotY, -swing, 21, 8.5, '#D9772B', '#FDE6C4');
      drawCatLeg(ctx, 11, pivotY, -swing, 21, 8.5, '#D9772B', '#FDE6C4');

      // Thân mèo 4 chân nằm ngang (lông cam đồng bộ với Miu Miu)
      const bodyGrad = ctx.createLinearGradient(0, -42, 0, -14);
      bodyGrad.addColorStop(0, '#FBBF24');
      bodyGrad.addColorStop(0.55, '#F59E0B');
      bodyGrad.addColorStop(1, '#EA8C2E');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(-2, -28, 24, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bụng kem mềm
      ctx.fillStyle = '#FFF7ED';
      ctx.beginPath();
      ctx.ellipse(0, -19, 16, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Vằn lưng tabby cam đậm
      ctx.strokeStyle = '#C26114';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      [-12, -4, 4].forEach((sxPos) => {
        ctx.beginPath();
        ctx.moveTo(sxPos, -40.5);
        ctx.quadraticCurveTo(sxPos - 1.5, -34, sxPos + 1, -30);
        ctx.stroke();
      });

      // Cặp chéo A (sau-phải + trước-trái): pha thuận (+swing)
      drawCatLeg(ctx, -13, pivotY, swing, 21, 9, '#F59E0B', '#FFF7ED');
      drawCatLeg(ctx, 16, pivotY, swing, 21, 9, '#F59E0B', '#FFF7ED');

      // Đầu mèo tròn 3D (hướng sang phải, cân đối trên vai trước)
      const hx = 21;
      const hy = -44;

      // Tai sau & tai trước
      ctx.fillStyle = '#EA8C2E';
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy - 10);
      ctx.lineTo(hx - 15, hy - 26);
      ctx.lineTo(hx - 2, hy - 15);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(hx + 3, hy - 14);
      ctx.lineTo(hx + 13, hy - 26);
      ctx.lineTo(hx + 15, hy - 9);
      ctx.closePath();
      ctx.fill();

      // Lòng tai hồng
      ctx.fillStyle = '#FDA4AF';
      ctx.beginPath();
      ctx.moveTo(hx - 11, hy - 12);
      ctx.lineTo(hx - 13, hy - 22);
      ctx.lineTo(hx - 4, hy - 15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx + 5, hy - 14);
      ctx.lineTo(hx + 12, hy - 22);
      ctx.lineTo(hx + 13, hy - 11);
      ctx.closePath();
      ctx.fill();

      // Khối đầu tròn
      const headGrad = ctx.createRadialGradient(hx + 3, hy - 4, 3, hx, hy, 19);
      headGrad.addColorStop(0, '#FCD34D');
      headGrad.addColorStop(0.6, '#F59E0B');
      headGrad.addColorStop(1, '#D9772B');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.ellipse(hx, hy, 18.5, 16.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Vằn trán chữ M
      ctx.strokeStyle = '#C26114';
      ctx.lineWidth = 1.8;
      [-3, 1, 5].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(hx + ox, hy - 14);
        ctx.lineTo(hx + ox + 1, hy - 9);
        ctx.stroke();
      });

      // Má & mõm kem
      ctx.fillStyle = '#FFF7ED';
      ctx.beginPath();
      ctx.ellipse(hx + 6, hy + 6, 9.5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Mắt xanh lá mở to bình thường (chỉ chớp mắt ~150ms mỗi 4 giây)
      const blinkCycle = 4.0;
      const isBlink = (t % blinkCycle) > (blinkCycle - 0.15);
      [hx - 2, hx + 11].forEach((ex) => {
        if (isBlink) {
          ctx.strokeStyle = '#451A03';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ex, hy - 1, 3.4, 0.1 * Math.PI, 0.9 * Math.PI);
          ctx.stroke();
        } else {
          // Lòng trắng nhẹ giúp mắt nổi rõ
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(ex, hy - 1, 4.4, 4.8, 0, 0, Math.PI * 2);
          ctx.fill();
          // Tròng xanh lá tươi
          ctx.fillStyle = '#16A34A';
          ctx.beginPath();
          ctx.ellipse(ex + 0.2, hy - 1, 3.6, 4.1, 0, 0, Math.PI * 2);
          ctx.fill();
          // Đồng tử đen
          ctx.fillStyle = '#111827';
          ctx.beginPath();
          ctx.ellipse(ex + 0.5, hy - 1, 2.0, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          // Điểm sáng long lanh
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ex - 0.9, hy - 2.4, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Mũi hồng & miệng cười nhỏ
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(hx + 6.5, hy + 3.5, 2.4, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#9A3412';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(hx + 4.5, hy + 5.8, 2.1, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + 8.5, hy + 5.8, 2.1, 0, Math.PI);
      ctx.stroke();
    }

    // Dáng đứng 2 chân tạm thời khi làm nũng / vuốt ve / ngó lên (pose-upright)
    function triggerUprightPose(cat, durationMs) {
      if (!cat) return;
      const now = performance.now();
      cat._uprightUntil = now + (durationMs || 2800);
      cat._nextUprightAt = cat._uprightUntil + 22000 + Math.random() * 16000;
    }

    function bindActionUprightTriggers() {
      ['btn-act-pet', 'btn-act-feed'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el || el.__mlcUprightBound) return;
        el.__mlcUprightBound = true;
        el.addEventListener('click', () => {
          try {
            if (typeof state === 'undefined' || !state) return;
            const cat = typeof state.getSelectedCat === 'function' ? state.getSelectedCat() : null;
            if (cat && isMainMiuMiu(cat)) triggerUprightPose(cat, 2600);
          } catch (e) {}
        });
      });
    }
    bindActionUprightTriggers();
    window.addEventListener('DOMContentLoaded', bindActionUprightTriggers);

    window.drawMiuMiuSprite = function (ctx, cat, time) {
      try {
        if (!ctx || !isMainMiuMiu(cat)) return false;

        const now = performance.now();
        const dt = Math.min(Math.max((now - lastTimeMs) / 1000, 0), 0.05);
        lastTimeMs = now;

        updateCatMotion(cat, dt);

        // Bảo vệ tránh kẹt trạng thái vuốt ve (purring) quá 2.5 giây làm nhắm mắt liên tục
        if (cat.purring) {
          if (!cat._purrStartMs) cat._purrStartMs = now;
          if (now - cat._purrStartMs > 2500) {
            cat.purring = false;
            cat._purrStartMs = 0;
          }
        } else {
          cat._purrStartMs = 0;
        }

        const mode = getSpriteState(cat);
        // Thống nhất 1 phong cách mèo 3D duy nhất (không tự nháy sang hình vector 4 chân)
        cat._isFourLegged = false;
        cat._isUprightPose = (mode !== 'sleep');

        const modeEntry = sprites[mode];
        const idleEntry = sprites.idle;
        const activeEntry = (modeEntry && modeEntry.ready)
          ? modeEntry
          : ((idleEntry && idleEntry.ready) ? idleEntry : null);

        if (!activeEntry) return false;

        // Luôn dùng giây thực (now * 0.001) để nhịp nhún & bước đi ổn định
        const t = now * 0.001;
        const img = activeEntry ? activeEntry.img : null;
        const baseScaleH = (mode === 'sleep') ? 74 : 98;
        const aspect = img ? (img.naturalWidth / img.naturalHeight) : 0.85;
        const drawW = baseScaleH * aspect;
        const drawH = baseScaleH;

        ctx.save();
        ctx.globalAlpha = 1;

        let sx = 1;
        let sy = 1;
        let offY = 0;
        let rot = 0;

        if (mode === 'play_wand') {
          // Nhảy theo đường cong parabol 0..1 rõ điểm rơi
          cat._jumpP = ((cat._jumpP || 0) + dt * 1.65) % 1;
          const p = cat._jumpP;
          const arc = 4 * p * (1 - p);
          offY = -arc * 22;
          sx = 1 - arc * 0.03;
          sy = 1 + arc * 0.04;
        } else {
          cat._jumpP = 0;
          if (mode === 'sleep') {
            const br = Math.sin(t * 2.0);
            sx = 1.02 - br * 0.014;
            sy = 0.96 + br * 0.022;
            offY = 4; // Khớp mặt đệm giường
          } else if (mode === 'walk') {
            // Nhịp bước 2 beat/chu kỳ (bob + tilt nhẹ đồng bộ với 4 chân)
            const walkPhase = t * 9.0;
            const step = Math.abs(Math.sin(walkPhase));
            offY = -step * 4.0;
            rot = Math.sin(walkPhase) * 0.03;
          } else if (mode === 'eat') {
            const chew = Math.abs(Math.sin(t * 9.0));
            sx = 1 + chew * 0.02;
            sy = 1 - chew * 0.025;
            offY = -chew * 2.5;
          } else if (mode === 'pet_happy') {
            const bounce = Math.abs(Math.sin(t * 5.2));
            sy = 1 + bounce * 0.025;
            offY = -bounce * 4.0;
          } else {
            const br = Math.sin(t * 2.8);
            sx = 1 - br * 0.012;
            sy = 1 + br * 0.022;
          }
        }

        // Bóng đổ mềm tông pastel dưới chân (thu nhỏ nhẹ khi đang nhảy parabol)
        const jumpHeightRatio = Math.max(0.55, 1 + offY / 45);
        const shadowW = ((mode === 'sleep') ? 32 : 26) * jumpHeightRatio;
        const shadowGrad = ctx.createRadialGradient(0, 29, 2, 0, 29, shadowW);
        shadowGrad.addColorStop(0, 'rgba(110, 68, 86, 0.22)');
        shadowGrad.addColorStop(0.6, 'rgba(110, 68, 86, 0.10)');
        shadowGrad.addColorStop(1, 'rgba(110, 68, 86, 0)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(0, 29, shadowW, 7.5 * jumpHeightRatio, 0, 0, Math.PI * 2);
        ctx.fill();

        // Lưu tọa độ đỉnh đầu (giữa 2 tai) để mũ Noel bám khớp theo hướng quay và nhịp nhún đầu
        const dir = (cat.lookDirection || 1) < 0 ? -1 : 1;
        if (mode === 'sleep') {
          cat._hatAnchor = { x: -10 * dir, y: -42 + offY, scale: 0.66 };
        } else {
          cat._hatAnchor = { x: -1 * dir, y: -66 + offY, scale: 0.78 };
        }

        ctx.translate(0, 30 + offY);
        if (rot !== 0) ctx.rotate(rot);
        ctx.scale(sx, sy);
        if (mode === 'walk' && walkSheet.ready && walkSheet.frames >= 2) {
          const fw = walkSheet.img.naturalWidth / walkSheet.frames;
          const fh = walkSheet.img.naturalHeight;
          const fIdx = Math.floor(t * WALK_SHEET_CONFIG.fps) % walkSheet.frames;
          const sheetDrawW = baseScaleH * (fw / fh);
          ctx.drawImage(walkSheet.img, fIdx * fw, 0, fw, fh, -sheetDrawW / 2, -drawH, sheetDrawW, drawH);
        } else {
          ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
        }

        if (mode === 'sleep') {
          ctx.save();
          ctx.scale((cat.lookDirection || 1) < 0 ? -1 : 1, 1);
          const zFloat = ((t * 14) % 14);
          ctx.globalAlpha = Math.max(0.2, 1 - zFloat / 14);
          ctx.font = 'bold 13px Nunito, sans-serif';
          ctx.fillStyle = '#6366F1';
          ctx.textAlign = 'center';
          ctx.fillText('💤', 22, -drawH + 6 - zFloat);
          ctx.restore();
        }

        ctx.restore();
        return true;
      } catch (e) {
        console.error('[cat_sprite] render fallback:', e);
        return false;
      }
    };
  } catch (e) {
    console.error('[cat_sprite]', e);
  }
})();
