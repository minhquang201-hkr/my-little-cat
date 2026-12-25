(() => {
  try {
    if (window.__mlcSpotDiffUpgradeInitialized) return;
    window.__mlcSpotDiffUpgradeInitialized = true;

    const PROG_KEY = 'mlc_spot20_prog';
    let currentStage = 1;
    let foundIds = new Set();
    let timeLeft = 60;
    let isActive = false;
    let timerId = null;
    let hintId = null;
    let hintTimer = null;
    let audioCtx = null;

    function playTing() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.14);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.29);
      } catch (e) {}
    }

    function playWrong() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.18);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      } catch (e) {}
    }

    const STAGES = [
      // Màn 1-5: Dễ (3 điểm / 60s)
      { num: 1, title: 'Miu Miu & Bát Sữa', diffLevel: 'Dễ', time: 60, wall: '#FCE7F3', floor: '#FDE68A', catFur: '#FB923C', diffs: [
        { id: 1, x: 70, y: 78, orig: '#FBBF24', alt: '#38BDF8', shape: 'star' },
        { id: 2, x: 245, y: 92, orig: '#F43F5E', alt: 'none', shape: 'heart' },
        { id: 3, x: 160, y: 264, orig: '#FFFFFF', alt: '#A7F3D0', shape: 'bowl' }
      ]},
      { num: 2, title: 'Giấc Ngủ Trưa', diffLevel: 'Dễ', time: 60, wall: '#EDE9FE', floor: '#DDD6FE', catFur: '#FDE68A', diffs: [
        { id: 1, x: 250, y: 68, orig: '#FEF08A', alt: '#FDA4AF', shape: 'star' },
        { id: 2, x: 76, y: 196, orig: '#EC4899', alt: 'none', shape: 'flower' },
        { id: 3, x: 232, y: 256, orig: '#60A5FA', alt: '#F97316', shape: 'pillow' }
      ]},
      { num: 3, title: 'Bắt Bướm Ngoài Vườn', diffLevel: 'Dễ', time: 60, wall: '#DCFCE7', floor: '#86EFAC', catFur: '#FFFFFF', diffs: [
        { id: 1, x: 72, y: 74, orig: '#FACC15', alt: '#F472B6', shape: 'sun' },
        { id: 2, x: 242, y: 205, orig: '#EF4444', alt: '#3B82F6', shape: 'flower' },
        { id: 3, x: 112, y: 268, orig: '#F59E0B', alt: 'none', shape: 'bow' }
      ]},
      { num: 4, title: 'Cuộn Len Tinh Nghịch', diffLevel: 'Dễ', time: 60, wall: '#FFF1F2', floor: '#FED7AA', catFur: '#94A3B8', diffs: [
        { id: 1, x: 82, y: 252, orig: '#F43F5E', alt: '#8B5CF6', shape: 'ball' },
        { id: 2, x: 238, y: 72, orig: '#FACC15', alt: 'none', shape: 'star' },
        { id: 3, x: 160, y: 112, orig: '#EC4899', alt: '#10B981', shape: 'bow' }
      ]},
      { num: 5, title: 'Chiếc Hộp Giấy Yêu Thích', diffLevel: 'Dễ', time: 60, wall: '#FEF3C7', floor: '#E7E5E4', catFur: '#FB923C', diffs: [
        { id: 1, x: 64, y: 78, orig: '#38BDF8', alt: '#F472B6', shape: 'heart' },
        { id: 2, x: 248, y: 256, orig: '#D97706', alt: '#059669', shape: 'gift' },
        { id: 3, x: 78, y: 256, orig: '#F59E0B', alt: 'none', shape: 'fish' }
      ]},
      // Màn 6-10: Trung bình (4 điểm / 70s)
      { num: 6, title: 'Quán Cà Phê Mèo', diffLevel: 'Trung bình', time: 70, wall: '#FEF3C7', floor: '#D97706', catFur: '#FB923C', diffs: [
        { id: 1, x: 64, y: 68, orig: '#F59E0B', alt: '#38BDF8', shape: 'star' },
        { id: 2, x: 254, y: 68, orig: '#F59E0B', alt: 'none', shape: 'star' },
        { id: 3, x: 86, y: 255, orig: '#FFFFFF', alt: '#A7F3D0', shape: 'bowl' },
        { id: 4, x: 236, y: 252, orig: '#F43F5E', alt: '#8B5CF6', shape: 'heart' }
      ]},
      { num: 7, title: 'Góc Học Tập Của Mèo', diffLevel: 'Trung bình', time: 70, wall: '#E0F2FE', floor: '#BAE6FD', catFur: '#CBD5E1', diffs: [
        { id: 1, x: 62, y: 70, orig: '#EF4444', alt: '#3B82F6', shape: 'book' },
        { id: 2, x: 254, y: 70, orig: '#10B981', alt: '#F59E0B', shape: 'book' },
        { id: 3, x: 78, y: 256, orig: '#FACC15', alt: 'none', shape: 'star' },
        { id: 4, x: 242, y: 256, orig: '#8B5CF6', alt: '#EC4899', shape: 'pillow' }
      ]},
      { num: 8, title: 'Bữa Tiệc Cá Nướng', diffLevel: 'Trung bình', time: 70, wall: '#FFEDD5', floor: '#FDBA74', catFur: '#FDE68A', diffs: [
        { id: 1, x: 76, y: 252, orig: '#F97316', alt: '#06B6D4', shape: 'fish' },
        { id: 2, x: 244, y: 252, orig: '#38BDF8', alt: '#F43F5E', shape: 'fish' },
        { id: 3, x: 160, y: 112, orig: '#EF4444', alt: '#22C55E', shape: 'bow' },
        { id: 4, x: 250, y: 76, orig: '#FACC15', alt: 'none', shape: 'sun' }
      ]},
      { num: 9, title: 'Phòng Tắm Bong Bóng', diffLevel: 'Trung bình', time: 70, wall: '#E0F2FE', floor: '#BAE6FD', catFur: '#FFFFFF', diffs: [
        { id: 1, x: 74, y: 74, orig: '#7DD3FC', alt: 'none', shape: 'ball' },
        { id: 2, x: 246, y: 86, orig: '#FACC15', alt: '#F472B6', shape: 'star' },
        { id: 3, x: 78, y: 248, orig: '#34D399', alt: '#F97316', shape: 'bowl' },
        { id: 4, x: 240, y: 254, orig: '#F472B6', alt: '#38BDF8', shape: 'pillow' }
      ]},
      { num: 10, title: 'Chuyến Dã Ngoại Cuối Tuần', diffLevel: 'Trung bình', time: 70, wall: '#DCFCE7', floor: '#4ADE80', catFur: '#FB923C', diffs: [
        { id: 1, x: 66, y: 68, orig: '#FACC15', alt: '#FB7185', shape: 'sun' },
        { id: 2, x: 252, y: 78, orig: '#F43F5E', alt: '#8B5CF6', shape: 'flower' },
        { id: 3, x: 84, y: 258, orig: '#EF4444', alt: '#0EA5E9', shape: 'gift' },
        { id: 4, x: 236, y: 258, orig: '#F59E0B', alt: 'none', shape: 'fish' }
      ]},
      // Màn 11-15: Khá khó (5 điểm / 80s)
      { num: 11, title: 'Đêm Giáng Sinh Của Miu Miu', diffLevel: 'Khá khó', time: 80, wall: '#FEE2E2', floor: '#DCFCE7', catFur: '#FB923C', diffs: [
        { id: 1, x: 62, y: 68, orig: '#FACC15', alt: '#38BDF8', shape: 'star' },
        { id: 2, x: 256, y: 74, orig: '#EF4444', alt: 'none', shape: 'heart' },
        { id: 3, x: 160, y: 62, orig: '#DC2626', alt: '#16A34A', shape: 'crown' },
        { id: 4, x: 84, y: 266, orig: '#3B82F6', alt: '#EC4899', shape: 'gift' },
        { id: 5, x: 236, y: 266, orig: '#F59E0B', alt: '#8B5CF6', shape: 'gift' }
      ]},
      { num: 12, title: 'Khu Rừng Cổ Tích Mèo', diffLevel: 'Khá khó', time: 80, wall: '#D1FAE5', floor: '#34D399', catFur: '#FDE68A', diffs: [
        { id: 1, x: 64, y: 70, orig: '#F472B6', alt: '#38BDF8', shape: 'flower' },
        { id: 2, x: 252, y: 70, orig: '#FACC15', alt: '#EC4899', shape: 'star' },
        { id: 3, x: 68, y: 192, orig: '#8B5CF6', alt: 'none', shape: 'heart' },
        { id: 4, x: 248, y: 254, orig: '#EF4444', alt: '#F59E0B', shape: 'flower' },
        { id: 5, x: 160, y: 268, orig: '#10B981', alt: '#EC4899', shape: 'bow' }
      ]},
      { num: 13, title: 'Bếp Bánh Cá Taiyaki', diffLevel: 'Khá khó', time: 80, wall: '#FEF3C7', floor: '#FDE68A', catFur: '#94A3B8', diffs: [
        { id: 1, x: 66, y: 72, orig: '#F97316', alt: '#06B6D4', shape: 'fish' },
        { id: 2, x: 254, y: 72, orig: '#EC4899', alt: 'none', shape: 'heart' },
        { id: 3, x: 76, y: 256, orig: '#D97706', alt: '#EC4899', shape: 'fish' },
        { id: 4, x: 242, y: 256, orig: '#F59E0B', alt: '#10B981', shape: 'bowl' },
        { id: 5, x: 160, y: 112, orig: '#EF4444', alt: '#3B82F6', shape: 'bow' }
      ]},
      { num: 14, title: 'Thư Viện Sách Cũ', diffLevel: 'Khá khó', time: 80, wall: '#FEF3C7', floor: '#D6D3D1', catFur: '#FDE68A', diffs: [
        { id: 1, x: 60, y: 66, orig: '#EF4444', alt: '#3B82F6', shape: 'book' },
        { id: 2, x: 258, y: 66, orig: '#10B981', alt: '#F59E0B', shape: 'book' },
        { id: 3, x: 64, y: 194, orig: '#8B5CF6', alt: 'none', shape: 'star' },
        { id: 4, x: 254, y: 194, orig: '#F59E0B', alt: '#EC4899', shape: 'bowl' },
        { id: 5, x: 238, y: 268, orig: '#6366F1', alt: '#14B8A6', shape: 'book' }
      ]},
      { num: 15, title: 'Bãi Biển Ngày Hè', diffLevel: 'Khá khó', time: 80, wall: '#BAE6FD', floor: '#FDE68A', catFur: '#FFFFFF', diffs: [
        { id: 1, x: 66, y: 64, orig: '#FACC15', alt: '#FB7185', shape: 'sun' },
        { id: 2, x: 252, y: 74, orig: '#38BDF8', alt: 'none', shape: 'star' },
        { id: 3, x: 74, y: 252, orig: '#F43F5E', alt: '#10B981', shape: 'ball' },
        { id: 4, x: 244, y: 252, orig: '#F97316', alt: '#8B5CF6', shape: 'fish' },
        { id: 5, x: 160, y: 112, orig: '#EC4899', alt: '#0EA5E9', shape: 'bow' }
      ]},
      // Màn 16-20: Khó / Siêu khó (6-7 điểm / 90s)
      { num: 16, title: 'Phố Đêm Neon Mèo', diffLevel: 'Khó', time: 90, wall: '#1E1B4B', floor: '#312E81', catFur: '#475569', diffs: [
        { id: 1, x: 64, y: 64, orig: '#FEF08A', alt: '#FCA5A5', shape: 'star' },
        { id: 2, x: 256, y: 66, orig: '#FDE047', alt: 'none', shape: 'star' },
        { id: 3, x: 120, y: 54, orig: '#38BDF8', alt: '#F472B6', shape: 'heart' },
        { id: 4, x: 78, y: 254, orig: '#FB923C', alt: '#A78BFA', shape: 'bowl' },
        { id: 5, x: 244, y: 256, orig: '#34D399', alt: 'none', shape: 'flower' },
        { id: 6, x: 160, y: 112, orig: '#22D3EE', alt: '#FACC15', shape: 'bow' }
      ]},
      { num: 17, title: 'Phi Hành Gia Mèo Ngoài Vũ Trụ', diffLevel: 'Khó', time: 90, wall: '#0F172A', floor: '#1E293B', catFur: '#FFFFFF', diffs: [
        { id: 1, x: 60, y: 64, orig: '#FACC15', alt: '#38BDF8', shape: 'ball' },
        { id: 2, x: 258, y: 68, orig: '#F472B6', alt: '#34D399', shape: 'ball' },
        { id: 3, x: 120, y: 52, orig: '#FEF08A', alt: 'none', shape: 'star' },
        { id: 4, x: 205, y: 52, orig: '#38BDF8', alt: '#FBBF24', shape: 'star' },
        { id: 5, x: 64, y: 192, orig: '#EF4444', alt: '#8B5CF6', shape: 'heart' },
        { id: 6, x: 256, y: 192, orig: '#22D3EE', alt: 'none', shape: 'star' }
      ]},
      { num: 18, title: 'Chợ Cá Nhật Bản', diffLevel: 'Khó', time: 90, wall: '#E0F2FE', floor: '#FDE68A', catFur: '#94A3B8', diffs: [
        { id: 1, x: 62, y: 66, orig: '#F97316', alt: '#06B6D4', shape: 'fish' },
        { id: 2, x: 258, y: 66, orig: '#38BDF8', alt: 'none', shape: 'fish' },
        { id: 3, x: 64, y: 188, orig: '#EF4444', alt: '#10B981', shape: 'flower' },
        { id: 4, x: 256, y: 188, orig: '#FACC15', alt: '#EC4899', shape: 'star' },
        { id: 5, x: 160, y: 112, orig: '#3B82F6', alt: '#F59E0B', shape: 'bow' },
        { id: 6, x: 236, y: 268, orig: '#10B981', alt: '#8B5CF6', shape: 'bowl' }
      ]},
      { num: 19, title: 'Lâu Đài Hoàng Gia Mèo', diffLevel: 'Khó', time: 90, wall: '#FCE7F3', floor: '#E9D5FF', catFur: '#FDE68A', diffs: [
        { id: 1, x: 160, y: 62, orig: '#FACC15', alt: '#38BDF8', shape: 'crown' },
        { id: 2, x: 62, y: 74, orig: '#F43F5E', alt: '#8B5CF6', shape: 'heart' },
        { id: 3, x: 256, y: 74, orig: '#F43F5E', alt: 'none', shape: 'heart' },
        { id: 4, x: 64, y: 194, orig: '#EC4899', alt: '#10B981', shape: 'flower' },
        { id: 5, x: 256, y: 194, orig: '#3B82F6', alt: '#F59E0B', shape: 'gift' },
        { id: 6, x: 160, y: 270, orig: '#A855F7', alt: '#EC4899', shape: 'pillow' }
      ]},
      { num: 20, title: 'Đại Tiệc Đàn Mèo (Trùm cuối)', diffLevel: 'Siêu khó', time: 90, wall: '#FFF1F2', floor: '#FDE68A', catFur: '#FB923C', diffs: [
        { id: 1, x: 60, y: 64, orig: '#FACC15', alt: '#38BDF8', shape: 'star' },
        { id: 2, x: 258, y: 64, orig: '#EC4899', alt: 'none', shape: 'star' },
        { id: 3, x: 160, y: 60, orig: '#F59E0B', alt: '#8B5CF6', shape: 'crown' },
        { id: 4, x: 62, y: 188, orig: '#F43F5E', alt: '#10B981', shape: 'heart' },
        { id: 5, x: 258, y: 188, orig: '#3B82F6', alt: '#F97316', shape: 'fish' },
        { id: 6, x: 80, y: 270, orig: '#EF4444', alt: '#0EA5E9', shape: 'gift' },
        { id: 7, x: 240, y: 270, orig: '#10B981', alt: 'none', shape: 'gift' }
      ]}
    ];

    function renderItemSvg(d, color) {
      if (!color || color === 'none') return '';
      const { x, y, shape } = d;
      if (shape === 'star' || shape === 'crown') {
        return `<polygon points="${x},${y - 14} ${x + 4},${y - 4} ${x + 15},${y - 4} ${x + 6},${y + 3} ${x + 9},${y + 13} ${x},${y + 7} ${x - 9},${y + 13} ${x - 6},${y + 3} ${x - 15},${y - 4} ${x - 4},${y - 4}" fill="${color}" stroke="#1E293B" stroke-width="1.3"/>`;
      }
      if (shape === 'heart') {
        return `<path d="M${x} ${y + 11} C${x - 16} ${y + 1} ${x - 14} ${y - 12} ${x} ${y - 4} C${x + 14} ${y - 12} ${x + 16} ${y + 1} ${x} ${y + 11} Z" fill="${color}" stroke="#1E293B" stroke-width="1.3"/>`;
      }
      if (shape === 'fish') {
        return `<g><ellipse cx="${x - 2}" cy="${y}" rx="13" ry="8" fill="${color}" stroke="#1E293B" stroke-width="1.3"/><polygon points="${x + 10},${y} ${x + 18},${y - 7} ${x + 18},${y + 7}" fill="${color}" stroke="#1E293B" stroke-width="1.2"/><circle cx="${x - 8}" cy="${y - 2}" r="1.8" fill="#1E293B"/></g>`;
      }
      if (shape === 'bow') {
        return `<g><polygon points="${x - 13},${y - 7} ${x},${y} ${x - 13},${y + 7}" fill="${color}" stroke="#1E293B" stroke-width="1.2"/><polygon points="${x + 13},${y - 7} ${x},${y} ${x + 13},${y + 7}" fill="${color}" stroke="#1E293B" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="3.5" fill="${color}" stroke="#1E293B" stroke-width="1.2"/></g>`;
      }
      if (shape === 'bowl') {
        return `<g><path d="M${x - 14},${y - 2} L${x + 14},${y - 2} L${x + 10},${y + 10} L${x - 10},${y + 10} Z" fill="${color}" stroke="#1E293B" stroke-width="1.3"/><ellipse cx="${x}" cy="${y - 2}" rx="14" ry="4" fill="#FFF" stroke="#1E293B" stroke-width="1.2"/></g>`;
      }
      if (shape === 'gift' || shape === 'book' || shape === 'pillow') {
        return `<g><rect x="${x - 13}" y="${y - 11}" width="26" height="22" rx="4" fill="${color}" stroke="#1E293B" stroke-width="1.4"/><line x1="${x}" y1="${y - 11}" x2="${x}" y2="${y + 11}" stroke="#FFF" stroke-width="2.5"/><line x1="${x - 13}" y1="${y}" x2="${x + 13}" y2="${y}" stroke="#FFF" stroke-width="2.5"/></g>`;
      }
      if (shape === 'flower' || shape === 'sun') {
        return `<g><circle cx="${x}" cy="${y - 8}" r="6" fill="${color}"/><circle cx="${x + 8}" cy="${y}" r="6" fill="${color}"/><circle cx="${x}" cy="${y + 8}" r="6" fill="${color}"/><circle cx="${x - 8}" cy="${y}" r="6" fill="${color}"/><circle cx="${x}" cy="${y}" r="5.5" fill="#FEF08A" stroke="#1E293B" stroke-width="1.2"/></g>`;
      }
      return `<circle cx="${x}" cy="${y}" r="12" fill="${color}" stroke="#1E293B" stroke-width="1.4"/>`;
    }

    function buildSceneSvg(stage, isRight) {
      const itemsHtml = stage.diffs.map((d) => renderItemSvg(d, isRight ? d.alt : d.orig)).join('');
      const markersHtml = stage.diffs.map((d) => {
        if (foundIds.has(d.id)) {
          return `<circle cx="${d.x}" cy="${d.y}" r="22" fill="rgba(34,197,94,0.16)" stroke="#22C55E" stroke-width="3.5"/>`;
        }
        if (hintId === d.id) {
          return `<circle class="mlc-spot-hint-ring" cx="${d.x}" cy="${d.y}" r="24" fill="rgba(250,204,21,0.18)" stroke="#FACC15" stroke-width="3.5" stroke-dasharray="6 4"/>`;
        }
        return '';
      }).join('');

      return `
        <svg class="mlc-spot-svg" viewBox="0 0 320 320" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="210" fill="${stage.wall}"/>
          <rect y="210" width="320" height="110" fill="${stage.floor}"/>
          <line x1="0" y1="210" x2="320" y2="210" stroke="rgba(0,0,0,0.12)" stroke-width="3"/>
          <ellipse cx="160" cy="238" rx="54" ry="12" fill="rgba(0,0,0,0.14)"/>
          <ellipse cx="160" cy="195" rx="40" ry="34" fill="${stage.catFur}" stroke="#334155" stroke-width="2.2"/>
          <circle cx="160" cy="146" r="34" fill="${stage.catFur}" stroke="#334155" stroke-width="2.2"/>
          <polygon points="130,126 135,96 154,116" fill="${stage.catFur}" stroke="#334155" stroke-width="2.2"/>
          <polygon points="190,126 185,96 166,116" fill="${stage.catFur}" stroke="#334155" stroke-width="2.2"/>
          <polygon points="134,122 137,104 149,117" fill="#FBCFE8"/>
          <polygon points="186,122 183,104 171,117" fill="#FBCFE8"/>
          <circle cx="147" cy="145" r="4.5" fill="#1E293B"/>
          <circle cx="173" cy="145" r="4.5" fill="#1E293B"/>
          <circle cx="148.5" cy="143.5" r="1.5" fill="#FFF"/>
          <circle cx="174.5" cy="143.5" r="1.5" fill="#FFF"/>
          <polygon points="157,153 163,153 160,157" fill="#FB7185"/>
          <path d="M153 160 Q160 165 167 160" stroke="#334155" stroke-width="2" stroke-linecap="round" fill="none"/>
          ${itemsHtml}
          ${markersHtml}
        </svg>
      `;
    }

    const style = document.createElement('style');
    style.id = 'mlc-spot-upgrade-style';
    style.textContent = `
      @keyframes mlc-spot-shake {
        0%, 100% { transform: translate(-50%, -50%); }
        25% { transform: translate(-58%, -50%); }
        75% { transform: translate(-42%, -50%); }
      }
      @keyframes mlc-hint-pulse {
        0%, 100% { opacity: 1; stroke-width: 3.5; }
        50% { opacity: 0.45; stroke-width: 5.5; }
      }
      .mlc-spot-hint-ring {
        animation: mlc-hint-pulse 0.7s ease-in-out infinite;
      }
      .mlc-spot20-wrap {
        position: relative;
        z-index: 1200;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-family: 'Quicksand', 'Nunito', sans-serif;
      }
      .mlc-spot20-levels {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 4px;
      }
      .mlc-spot20-lvl-btn {
        flex: 0 0 auto;
        border: 1.5px solid #FBCFE8;
        background: #FFF;
        color: #9D174D;
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .mlc-spot20-lvl-btn.active {
        background: linear-gradient(135deg, #EC4899, #F43F5E);
        color: #FFF;
        border-color: transparent;
      }
      .mlc-spot20-hud {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        background: #FFF1F2;
        border: 1.5px solid #FECDD3;
        border-radius: 14px;
        padding: 8px 12px;
        font-size: 12.5px;
        font-weight: 800;
        color: #881337;
      }
      .mlc-spot20-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      @media (max-width: 768px) {
        .mlc-spot20-grid {
          grid-template-columns: 1fr;
        }
      }
      .mlc-spot20-panel {
        position: relative;
        background: #FFFDF9;
        border: 2.5px solid #FBCFE8;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
      }
      .mlc-spot20-label {
        text-align: center;
        font-size: 12px;
        font-weight: 900;
        color: #9D174D;
        background: #FDF2F8;
        padding: 4px 8px;
        border-bottom: 1.5px solid #FBCFE8;
      }
      .mlc-spot20-canvas-box {
        position: relative;
        width: 100%;
        aspect-ratio: 1 / 1;
        cursor: crosshair;
        user-select: none;
      }
      .mlc-spot20-miss {
        position: absolute;
        pointer-events: none;
        font-size: 22px;
        font-weight: 900;
        animation: mlc-spot-shake 0.35s ease;
      }
      .mlc-spot20-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .mlc-spot20-btn {
        border: none;
        border-radius: 999px;
        padding: 7px 14px;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        font-family: inherit;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
      }
      .mlc-spot20-banner {
        display: none;
        text-align: center;
        padding: 10px 14px;
        border-radius: 14px;
        font-size: 13px;
        font-weight: 800;
        background: #ECFDF5;
        color: #065F46;
        border: 1.5px solid #6EE7B7;
      }
    `;
    document.head.appendChild(style);

    function loadCleared() {
      try {
        return JSON.parse(localStorage.getItem(PROG_KEY) || '[]');
      } catch (e) {
        return [];
      }
    }

    function saveCleared(stageNum) {
      try {
        const arr = loadCleared();
        if (!arr.includes(stageNum)) arr.push(stageNum);
        localStorage.setItem(PROG_KEY, JSON.stringify(arr));
      } catch (e) {}
    }

    function getUnlockedStage() {
      const arr = loadCleared();
      if (!arr.length) return 1;
      const maxCleared = Math.max(...arr);
      return Math.min(20, Math.max(1, maxCleared + 1));
    }

    function syncHubCardLabel() {
      try {
        const menu = document.getElementById('hub-view-menu');
        if (!menu) return;
        const unlocked = getUnlockedStage();
        const nodes = menu.querySelectorAll('*');
        for (let i = 0; i < nodes.length; i++) {
          const el = nodes[i];
          if (el.children.length === 0 && el.textContent && /Màn\s*\d+\s*\/\s*5/.test(el.textContent)) {
            el.textContent = el.textContent.replace(/Màn\s*\d+\s*\/\s*5/, `Màn ${unlocked}/20`);
          }
        }
      } catch (e) {}
    }

    function renderGame(container) {
      const st = STAGES[currentStage - 1] || STAGES[0];
      const cleared = loadCleared();

      container.innerHTML = `
        <div class="mlc-spot20-wrap">
          <div class="mlc-spot20-levels">
            ${STAGES.map(s => `<button type="button" class="mlc-spot20-lvl-btn ${s.num === currentStage ? 'active' : ''}" data-lvl="${s.num}">${cleared.includes(s.num) ? '⭐ ' : ''}Màn ${s.num}</button>`).join('')}
          </div>
          <div class="mlc-spot20-hud">
            <span>🎯 Màn ${st.num}/20: ${st.title} (${st.diffLevel})</span>
            <span>Đã tìm: <strong id="mlc-spot20-found">${foundIds.size}</strong> / ${st.diffs.length}</span>
            <span>⏱️ <strong id="mlc-spot20-timer">${timeLeft}</strong>s</span>
          </div>
          <div class="mlc-spot20-banner" id="mlc-spot20-banner"></div>
          <div class="mlc-spot20-grid">
            <div class="mlc-spot20-panel">
              <div class="mlc-spot20-label">Ảnh 1 (Gốc)</div>
              <div class="mlc-spot20-canvas-box" id="mlc-spot20-left">${buildSceneSvg(st, false)}</div>
            </div>
            <div class="mlc-spot20-panel">
              <div class="mlc-spot20-label">Ảnh 2 (Khác biệt)</div>
              <div class="mlc-spot20-canvas-box" id="mlc-spot20-right">${buildSceneSvg(st, true)}</div>
            </div>
          </div>
          <div class="mlc-spot20-actions">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="mlc-spot20-btn" id="mlc-spot20-hint" style="background:#FEF3C7;color:#92400E;">💡 Gợi ý</button>
              <button type="button" class="mlc-spot20-btn" id="mlc-spot20-retry" style="background:#E0F2FE;color:#0369A1;">🔄 Chơi lại</button>
            </div>
            <button type="button" class="mlc-spot20-btn" id="mlc-spot20-back" style="background:#FCE7F3;color:#9D174D;">← Đổi Trò Khác</button>
          </div>
        </div>
      `;

      container.querySelectorAll('.mlc-spot20-lvl-btn').forEach((b) => {
        b.addEventListener('click', () => startStage(Number(b.dataset.lvl), container));
      });
      document.getElementById('mlc-spot20-retry').addEventListener('click', () => startStage(currentStage, container));
      document.getElementById('mlc-spot20-back').addEventListener('click', () => {
        stopTimer();
        if (typeof window.backToArcadeMenu === 'function') {
          window.backToArcadeMenu();
        } else {
          const menu = document.getElementById('hub-view-menu');
          const spot = document.getElementById('hub-view-spot');
          if (spot) spot.style.display = 'none';
          if (menu) menu.style.display = 'block';
        }
        setTimeout(syncHubCardLabel, 30);
      });

      document.getElementById('mlc-spot20-hint').addEventListener('click', () => {
        if (!isActive) return;
        const rem = st.diffs.find(d => !foundIds.has(d.id));
        if (!rem) return;
        hintId = rem.id;
        redrawBoth(st);
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => {
          hintId = null;
          if (isActive) redrawBoth(st);
        }, 2200);
      });

      const leftBox = document.getElementById('mlc-spot20-left');
      const rightBox = document.getElementById('mlc-spot20-right');
      leftBox.addEventListener('click', (e) => handleBoxClick(e, leftBox, st, container));
      rightBox.addEventListener('click', (e) => handleBoxClick(e, rightBox, st, container));
    }

    function redrawBoth(st) {
      const l = document.getElementById('mlc-spot20-left');
      const r = document.getElementById('mlc-spot20-right');
      if (l) l.innerHTML = buildSceneSvg(st, false);
      if (r) r.innerHTML = buildSceneSvg(st, true);
    }

    function handleBoxClick(e, box, st, container) {
      if (!isActive) return;
      const mapped = (typeof window.mlcMapPoint === 'function') ? window.mlcMapPoint(e, box) : null;
      const rect = mapped ? mapped.rect : box.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      const cx = mapped ? mapped.clientX : e.clientX;
      const cy = mapped ? mapped.clientY : e.clientY;
      const vx = ((cx - rect.left) / rect.width) * 320;
      const vy = ((cy - rect.top) / rect.height) * 320;

      const hit = st.diffs.find(d => !foundIds.has(d.id) && Math.hypot(vx - d.x, vy - d.y) <= 26);
      if (hit) {
        foundIds.add(hit.id);
        hintId = null;
        playTing();
        redrawBoth(st);
        const fEl = document.getElementById('mlc-spot20-found');
        if (fEl) fEl.textContent = String(foundIds.size);

        if (foundIds.size >= st.diffs.length) {
          isActive = false;
          stopTimer();
          saveCleared(st.num);
          syncHubCardLabel();
          const reward = 30 + st.num * 3;
          if (window.CatEconomy && typeof window.CatEconomy.addCoins === 'function') {
            window.CatEconomy.addCoins(reward, `Tìm điểm khác biệt Màn ${st.num}`);
          }
          if (typeof window.MLC_addXP === 'function') {
            window.MLC_addXP(20, 'Tìm điểm khác biệt');
          }
          const banner = document.getElementById('mlc-spot20-banner');
          if (banner) {
            banner.style.display = 'block';
            banner.innerHTML = `🎉 Xuất sắc! Hoàn thành Màn ${st.num}/20! (+${reward} Xu &amp; +20 XP) ${st.num < 20 ? '<button type="button" id="mlc-spot20-next" style="margin-left:8px;border:none;border-radius:999px;padding:4px 10px;background:#10B981;color:#FFF;font-weight:800;cursor:pointer;">Màn tiếp ▶</button>' : '🏆 Chúc mừng phá đảo 20 màn!'}`;
            const nb = document.getElementById('mlc-spot20-next');
            if (nb) nb.addEventListener('click', () => startStage(st.num + 1, container));
          }
        }
      } else {
        playWrong();
        timeLeft = Math.max(0, timeLeft - 3);
        const tEl = document.getElementById('mlc-spot20-timer');
        if (tEl) tEl.textContent = String(timeLeft);

        const miss = document.createElement('div');
        miss.className = 'mlc-spot20-miss';
        miss.style.left = `${((vx / 320) * 100).toFixed(1)}%`;
        miss.style.top = `${((vy / 320) * 100).toFixed(1)}%`;
        miss.textContent = '❌';
        box.appendChild(miss);
        setTimeout(() => miss.remove(), 650);
      }
    }

    function stopTimer() {
      clearInterval(timerId);
      timerId = null;
      clearTimeout(hintTimer);
      hintTimer = null;
    }

    function startStage(num, container) {
      stopTimer();
      currentStage = Math.max(1, Math.min(20, num));
      const st = STAGES[currentStage - 1];
      foundIds = new Set();
      timeLeft = st.time;
      isActive = true;
      hintId = null;
      renderGame(container);

      timerId = setInterval(() => {
        if (!isActive) return;
        timeLeft = Math.max(0, timeLeft - 1);
        const tEl = document.getElementById('mlc-spot20-timer');
        if (tEl) tEl.textContent = String(timeLeft);
        if (timeLeft <= 0) {
          isActive = false;
          stopTimer();
          const banner = document.getElementById('mlc-spot20-banner');
          if (banner) {
            banner.style.display = 'block';
            banner.style.background = '#FEF2F2';
            banner.style.color = '#991B1B';
            banner.style.borderColor = '#FCA5A5';
            banner.textContent = '⏰ Hết giờ rồi! Bấm "🔄 Chơi lại" để thử lại nhé.';
          }
        }
      }, 1000);
    }

    let wasSpotOpen = false;
    setInterval(() => {
      try {
        syncHubCardLabel();
        const spotView = document.getElementById('hub-view-spot');
        const modal = document.getElementById('hub-modal');
        const isOpen = !!(spotView && spotView.style.display !== 'none' && modal && (modal.classList.contains('open') || modal.classList.contains('active') || modal.style.display !== 'none'));
        if (isOpen && !wasSpotOpen) {
          wasSpotOpen = true;
          if (typeof window.stopAllMinigameTimers === 'function') {
            window.stopAllMinigameTimers();
          }
          startStage(getUnlockedStage(), spotView);
        } else if (!isOpen && wasSpotOpen) {
          wasSpotOpen = false;
          isActive = false;
          stopTimer();
        }
      } catch (e) {}
    }, 250);
  } catch (e) {
    console.error('[spot_diff_upgrade]', e);
  }
})();
