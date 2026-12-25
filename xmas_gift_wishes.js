(() => {
  try {
    if (window.__mlcXmasGiftWishesInitialized) return;
    window.__mlcXmasGiftWishesInitialized = true;
    console.log('[xmas_gift_wishes] loaded');

    const OPENINGS = [
      'Chúc bạn',
      'Miu Miu chúc bạn',
      'Giáng Sinh này mong bạn',
      'Gửi đến bạn lời chúc',
      'Mùa đông năm nay chúc bạn',
      'Ông già Noel và Miu Miu chúc bạn',
      'Hôm nay và mãi về sau chúc bạn',
      'Dưới ánh đèn Noel ấm áp, chúc bạn',
      'Từ ngôi nhà mèo cưng, gửi tới bạn mong ước',
      'Một món quà nhỏ chúc bạn'
    ];

    const CORES = [
      'luôn dồi dào sức khỏe và tràn đầy năng lượng',
      'mỗi ngày thức dậy đều thấy lòng nhẹ nhàng bình an',
      'công việc và học tập hanh thông thuận lợi như ý',
      'tài lộc gõ cửa, tiền bạc rủng rỉnh đầy túi',
      'luôn được bao bọc bởi tình yêu thương chân thành',
      'gặp thật nhiều may mắn bất ngờ trên mọi nẻo đường',
      'giữ mãi nụ cười rạng rỡ và trái tim ấm áp',
      'vượt qua mọi thử thách một cách nhẹ nhàng nhất',
      'có những giấc ngủ thật ngon và bình yên mỗi đêm',
      'tìm thấy niềm vui nhỏ bé trong từng khoảnh khắc',
      'đáng yêu, tinh anh và lạc quan như chú mèo nhỏ',
      'gia đình luôn sum vầy, hạnh phúc và tràn ngập tiếng cười',
      'gặt hái thật nhiều thành công rực rỡ hơn mong đợi',
      'mọi dự định ấp ủ đều sớm đơm hoa kết trái',
      'luôn tự tin tỏa sáng theo cách riêng của chính mình',
      'tâm hồn luôn an yên giữa những ngày bận rộn',
      'có thêm thật nhiều người bạn tốt đồng hành bên cạnh',
      'những điều tốt đẹp nhất sẽ tự tìm đến gõ cửa nhà bạn',
      'luôn đủ mạnh mẽ để theo đuổi ước mơ lớn nhất',
      'tình cảm lứa đôi và gia đình ngày càng gắn bó bền chặt',
      'không còn lo âu muộn phiền, chỉ còn niềm vui ở lại',
      'mỗi bước chân đi đều gặp quý nhân phù trợ',
      'sáng tạo tuôn trào và gặt hái nhiều cơ hội mới',
      'tận hưởng trọn vẹn từng giây phút ngọt ngào của cuộc sống',
      'luôn giữ được sự hồn nhiên và ấm áp trong tim',
      'một mùa lễ hội rộn ràng tiếng cười và quà tặng',
      'bình an trên mọi chuyến đi xa gần',
      'túi tiền lúc nào cũng đầy ắp như kho báu của mèo',
      'sức khỏe dẻo dai để chinh phục mọi mục tiêu mới',
      'mỗi ngày đều nhận được một tin vui làm bạn mỉm cười',
      'công danh sự nghiệp thăng tiến vững vàng',
      'luôn biết yêu thương và chăm sóc bản thân thật tốt',
      'mọi nỗi buồn đều tan biến như tuyết gặp nắng mai',
      'cuộc sống dịu dàng, êm ái như bộ lông mèo cưng',
      'may mắn nhân đôi, niềm vui nhân ba suốt cả năm',
      'luôn có một tách trà ấm và một góc bình yên để trở về',
      'làm việc gì cũng suôn sẻ, thuận buồm xuôi gió',
      'tỏa ra năng lượng tích cực khiến ai cũng yêu mến',
      'những ước nguyện thầm kín đều sớm trở thành hiện thực',
      'ngày nào cũng trôi qua thật nhẹ nhàng và đáng nhớ',
      'có thật nhiều chuyến đi vui vẻ cùng người thương',
      'luôn vững vàng trước mọi sóng gió cuộc đời',
      'học gì nhớ nấy, làm gì cũng đạt kết quả xuất sắc',
      'trái tim luôn ngập tràn hy vọng và sự tử tế',
      'tài chính ngày càng dư dả, thoải mái tận hưởng cuộc sống',
      'luôn được lắng nghe, thấu hiểu và trân trọng',
      'mọi cơ hội tốt đẹp đều mở rộng cánh cửa đón bạn',
      'có thật nhiều phút giây thư giãn bên những điều bạn thích',
      'tinh thần luôn phơi phới, lạc quan yêu đời',
      'nhận được thật nhiều cái ôm ấm áp trong mùa đông này',
      'mỗi sáng mai thức dậy đều có thêm lý do để hạnh phúc',
      'làm chủ thời gian và sống cuộc đời mình hằng mơ ước',
      'không bao giờ cô đơn vì luôn có niềm vui đồng hành',
      'sự nghiệp rạng rỡ như ánh sao trên đỉnh cây thông',
      'luôn gặp những con người tử tế và chân thành',
      'mọi kế hoạch tài chính đều sinh lời thuận lợi',
      'có thật nhiều năng lượng để hoàn thành mọi deadline nhẹ tênh',
      'giữ mãi ngọn lửa đam mê cháy bỏng trong tim',
      'mỗi ngày đều tràn ngập âm nhạc và tiếng cười giòn tan',
      'bình tĩnh, sáng suốt trong mọi quyết định quan trọng',
      'cuộc sống luôn ngọt ngào như ly latte nóng mùa đông',
      'những điều cũ kỹ qua đi, nhường chỗ cho khởi đầu tuyệt vời',
      'luôn được cưng chiều và yêu thương hết mực',
      'sức khỏe tinh thần và thể chất đều ở trạng thái đỉnh cao',
      'mọi nỗ lực âm thầm của bạn đều được đền đáp xứng đáng',
      'gặp lại những niềm vui tưởng chừng đã lãng quên',
      'có những buổi tối quây quần ấm áp bên mâm cơm gia đình',
      'luôn giữ được nụ cười hiền hậu và ánh mắt rạng ngời',
      'mọi khó khăn đều hóa thành bàn đạp cho thành công lớn',
      'tiền vào như nước, lộc đến đầy nhà quanh năm',
      'tìm thấy sự cân bằng hoàn hảo giữa làm việc và nghỉ ngơi',
      'luôn may mắn chọn đúng con đường dành cho mình',
      'mỗi trang sách mở ra đều mang lại tri thức quý giá',
      'nhận được thật nhiều lời khen và sự công nhận xứng đáng',
      'mùa đông không lạnh vì luôn có yêu thương sưởi ấm',
      'luôn trẻ trung, yêu đời và tràn đầy sức sống',
      'mọi mối quan hệ xung quanh đều hài hòa tốt đẹp',
      'được tận hưởng những bữa ăn ngon miệng mỗi ngày',
      'giữ vững niềm tin vào những điều kỳ diệu phía trước',
      'luôn có đủ kiên nhẫn và bao dung cho chính mình',
      'vận may luôn mỉm cười ngay cả trong những việc nhỏ nhất',
      'cuộc sống ngập tràn sắc màu pastel dịu dàng và tươi sáng',
      'mỗi ngày mới là một trang nhật ký thật đẹp và ý nghĩa',
      'luôn tràn ngập cảm hứng để tạo nên những điều tuyệt vời',
      'không còn áp lực, chỉ còn sự thư thái và tự tại',
      'những giấc mơ đẹp nhất đều dần thành sự thật',
      'luôn được bình an dưới mái nhà ấm cúng của mình',
      'có thêm thật nhiều kỷ niệm đáng quý bên bạn bè và người thân',
      'tâm trí luôn minh mẫn, sáng tạo không ngừng nghỉ',
      'mỗi lần cố gắng đều mang lại trái ngọt bất ngờ',
      'luôn biết trân trọng hiện tại và háo hức đón tương lai',
      'gặp được những cơ duyên tốt đẹp làm thay đổi cuộc sống tích cực',
      'sống chậm lại một chút để cảm nhận hết vẻ đẹp quanh mình',
      'luôn có những chú mèo đáng yêu mang lại tiếng cười cho bạn',
      'mọi lời chúc tốt lành trên thế gian đều hội tụ về bên bạn',
      'ngày càng bản lĩnh, tự chủ và hạnh phúc trọn vẹn',
      'mọi cánh cửa may mắn đều rộng mở chào đón bước chân bạn',
      'có một mùa Giáng Sinh an lành và năm mới đại thắng',
      'luôn bình tâm trước mọi biến động và giữ nụ cười trên môi',
      'trọn vẹn niềm vui, tròn đầy hạnh phúc suốt bốn mùa yêu thương'
    ];

    const CLOSINGS = [
      'thật rực rỡ nhé! 🎄✨',
      'luôn mỉm cười mỗi ngày! 🐾❤️',
      'ấm áp và hạnh phúc nha! 🎁',
      'gặp nhiều điều kỳ diệu! ⭐',
      'mọi lúc mọi nơi nhé! 🌟',
      'trọn vẹn từng khoảnh khắc! 🔔',
      'ngọt ngào như kẹo gậy! 🍬',
      'an lành và may mắn! ❄️💖',
      'thật nhiều niềm vui mới! 🎉',
      'cùng Miu Miu đáng yêu! 🐱💕'
    ];

    // Tạo đúng 1.000 lời chúc khác nhau (10 mở đầu x 100 cốt lõi)
    const WISHES = [];
    for (let i = 0; i < OPENINGS.length; i++) {
      for (let j = 0; j < CORES.length; j++) {
        const closing = CLOSINGS[(i * 7 + j) % CLOSINGS.length];
        WISHES.push(`${OPENINGS[i]} ${CORES[j]} ${closing}`);
      }
    }

    const LAST_IDX_KEY = 'mlc_xmas_wish_last';
    const ORDER_KEY = 'mlc_xmas_wish_order';
    const POS_KEY = 'mlc_xmas_wish_pos';

    function buildShuffledOrder() {
      const arr = Array.from({ length: WISHES.length }, (_, i) => i);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }

    function drawNextWish() {
      let order;
      try {
        order = JSON.parse(localStorage.getItem(ORDER_KEY) || 'null');
      } catch (e) {
        order = null;
      }
      let pos = Number(localStorage.getItem(POS_KEY) || '0');
      if (!Array.isArray(order) || order.length !== WISHES.length || pos >= order.length || pos < 0) {
        order = buildShuffledOrder();
        pos = 0;
      }
      let idx = order[pos];
      const lastIdx = Number(localStorage.getItem(LAST_IDX_KEY) || '-1');
      if (idx === lastIdx && order.length > 1) {
        pos = (pos + 1) % order.length;
        idx = order[pos];
      }
      pos += 1;
      try {
        localStorage.setItem(ORDER_KEY, JSON.stringify(order));
        localStorage.setItem(POS_KEY, String(pos));
        localStorage.setItem(LAST_IDX_KEY, String(idx));
      } catch (e) {}
      return { num: idx + 1, text: WISHES[idx] };
    }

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
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.exponentialRampToValueAtTime(1479.98, now + 0.14);
        gain.gain.setValueAtTime(0.13, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.33);
      } catch (e) {}
    }

    const style = document.createElement('style');
    style.id = 'mlc-xmas-gift-style';
    style.textContent = `
      @keyframes mlc-gift-glow {
        0%, 100% {
          box-shadow: 0 0 12px rgba(250, 204, 21, 0.78), inset 0 0 8px rgba(254, 240, 138, 0.45);
          filter: drop-shadow(0 0 10px gold);
          transform: translate(-50%, -50%) scale(1);
        }
        50% {
          box-shadow: 0 0 24px rgba(254, 240, 138, 1), inset 0 0 14px rgba(254, 240, 138, 0.75);
          filter: drop-shadow(0 0 16px gold);
          transform: translate(-50%, -50%) scale(1.07);
        }
      }
      @keyframes mlc-gift-star {
        0%, 100% { transform: scale(0.9) rotate(0deg); opacity: 0.85; }
        50% { transform: scale(1.22) rotate(18deg); opacity: 1; }
      }
      @keyframes mlc-gift-wiggle {
        0%, 100% { transform: translate(-50%, -50%) rotate(0deg) scale(1.06); }
        25% { transform: translate(-50%, -50%) rotate(-7deg) scale(1.1); }
        75% { transform: translate(-50%, -50%) rotate(7deg) scale(1.1); }
      }
      @keyframes mlc-gift-pop {
        0% { transform: translate(-50%, -50%) scale(1); }
        45% { transform: translate(-50%, -50%) scale(1.26) translateY(-8px); }
        100% { transform: translate(-50%, -50%) scale(1); }
      }
      @keyframes mlc-confetti-burst {
        0% { transform: translate(0, 0) scale(1) rotate(0deg); opacity: 1; }
        100% { transform: translate(var(--dx), var(--dy)) scale(0.4) rotate(240deg); opacity: 0; }
      }
      #mlc-xmas-gift-box {
        position: fixed;
        z-index: 40;
        width: 52px;
        height: 52px;
        border-radius: 14px;
        border: 2px solid rgba(253, 224, 71, 0.92);
        background: radial-gradient(circle, rgba(254, 240, 138, 0.25) 0%, rgba(250, 204, 21, 0.05) 70%);
        pointer-events: auto;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        transform: translate(-50%, -50%);
        animation: mlc-gift-glow 1.8s ease-in-out infinite;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      .mlc-gift-sparkle-badge {
        position: absolute;
        top: -8px;
        right: -6px;
        font-size: 15px;
        pointer-events: none;
        filter: drop-shadow(0 0 6px #FEF08A);
        animation: mlc-gift-star 1.3s ease-in-out infinite;
      }
      .mlc-gift-label {
        position: absolute;
        top: calc(100% + 4px);
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #FEF08A, #FDE047);
        color: #991B1B;
        border: 1.5px solid #F59E0B;
        border-radius: 999px;
        padding: 1px 7px;
        font-size: 10px;
        font-weight: 900;
        white-space: nowrap;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.22);
        font-family: 'Quicksand', 'Nunito', sans-serif;
        pointer-events: none;
      }
      #mlc-xmas-gift-box:hover,
      #mlc-xmas-gift-box:active {
        animation: mlc-gift-wiggle 0.45s ease-in-out infinite, mlc-gift-glow 1.2s ease-in-out infinite;
      }
      #mlc-xmas-gift-box.popping {
        animation: mlc-gift-pop 0.42s ease;
      }
      .mlc-confetti-dot {
        position: fixed;
        z-index: 100070;
        pointer-events: none;
        font-size: 16px;
        animation: mlc-confetti-burst 0.85s ease-out forwards;
      }
      #mlc-wish-modal {
        position: fixed;
        inset: 0;
        z-index: 100065;
        background: rgba(15, 23, 42, 0.55);
        backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        pointer-events: none;
        font-family: 'Quicksand', 'Nunito', sans-serif;
      }
      #mlc-wish-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-wish-card {
        width: 100%;
        max-width: 420px;
        background: linear-gradient(180deg, #FFFDF7 0%, #FFF1F2 100%);
        border: 3px solid #F59E0B;
        border-radius: 24px;
        box-shadow: 0 24px 52px rgba(0, 0, 0, 0.32);
        overflow: hidden;
        text-align: center;
      }
      .mlc-wish-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 13px 16px;
        background: linear-gradient(135deg, #FEE2E2, #FEF3C7);
        border-bottom: 1.5px solid #FCD34D;
      }
      .mlc-wish-title {
        margin: 0;
        font-size: 15.5px;
        font-weight: 900;
        color: #991B1B;
      }
      .mlc-wish-body {
        padding: 20px 18px 14px;
      }
      .mlc-wish-text {
        margin: 0;
        font-size: 16px;
        line-height: 1.65;
        font-weight: 800;
        color: #78350F;
        background: #FFFFFF;
        border: 2px dashed #FCA5A5;
        border-radius: 16px;
        padding: 16px 14px;
      }
      .mlc-wish-footer {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 0 18px 18px;
        flex-wrap: wrap;
      }
      .mlc-wish-btn {
        border: none;
        border-radius: 999px;
        padding: 9px 16px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        font-family: inherit;
      }
    `;
    document.head.appendChild(style);

    const giftEl = document.createElement('div');
    giftEl.id = 'mlc-xmas-gift-box';
    giftEl.title = 'Bấm mở Hộp Quà Lời Chúc Noel!';
    giftEl.innerHTML = `
      <span class="mlc-gift-sparkle-badge">✨</span>
      <svg width="46" height="46" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="32" cy="56" rx="22" ry="5" fill="rgba(0,0,0,0.22)"/>
        <!-- Thân hộp đỏ -->
        <rect x="12" y="26" width="40" height="28" rx="5" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.8"/>
        <!-- Nắp hộp -->
        <rect x="9" y="19" width="46" height="10" rx="4" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.8"/>
        <!-- Ruy băng vàng óng -->
        <rect x="28" y="19" width="8" height="35" fill="#FACC15" stroke="#B45309" stroke-width="1.1"/>
        <rect x="12" y="36" width="40" height="7" fill="#FACC15" stroke="#B45309" stroke-width="1.1"/>
        <!-- Nơ vàng trên đỉnh -->
        <path d="M32 19 C22 10 16 17 24 21 Z" fill="#FDE047" stroke="#B45309" stroke-width="1.4"/>
        <path d="M32 19 C42 10 48 17 40 21 Z" fill="#FDE047" stroke="#B45309" stroke-width="1.4"/>
        <circle cx="32" cy="19" r="3.6" fill="#F59E0B" stroke="#92400E" stroke-width="1.2"/>
        <!-- Đốm sáng lấp lánh -->
        <circle cx="14" cy="13" r="2.2" fill="#FEF08A"/>
        <circle cx="51" cy="14" r="1.8" fill="#FEF08A"/>
      </svg>
      <span class="mlc-gift-label">Bấm nhận chúc</span>
    `;
    document.body.appendChild(giftEl);

    const modal = document.createElement('div');
    modal.id = 'mlc-wish-modal';
    modal.innerHTML = `
      <div class="mlc-wish-card" role="dialog" aria-modal="true" aria-labelledby="mlc-wish-title">
        <div class="mlc-wish-head">
          <h3 class="mlc-wish-title" id="mlc-wish-title">🎁 Lời Chúc #1 / 1000</h3>
          <button type="button" id="mlc-wish-close-x" style="border:1.5px solid #F59E0B;background:#FFFBEB;color:#92400E;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;">✕</button>
        </div>
        <div class="mlc-wish-body">
          <p class="mlc-wish-text" id="mlc-wish-text"></p>
        </div>
        <div class="mlc-wish-footer">
          <button type="button" class="mlc-wish-btn" id="mlc-wish-next" style="background:linear-gradient(135deg,#F59E0B,#EF4444);color:#FFF;">🎲 Mở lời chúc khác</button>
          <button type="button" class="mlc-wish-btn" id="mlc-wish-close-btn" style="background:#F1F5F9;color:#334155;">Đóng</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    function spawnConfetti(cx, cy) {
      const icons = ['✨', '⭐', '🎄', '❤️', '❄️', '🎁'];
      for (let i = 0; i < 12; i++) {
        const dot = document.createElement('div');
        dot.className = 'mlc-confetti-dot';
        const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
        const dist = 45 + Math.random() * 55;
        dot.style.left = `${Math.round(cx)}px`;
        dot.style.top = `${Math.round(cy)}px`;
        dot.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
        dot.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 20)}px`);
        dot.textContent = icons[i % icons.length];
        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 900);
      }
    }

    function openWishCard() {
      const w = drawNextWish();
      document.getElementById('mlc-wish-title').textContent = `🎁 Lời Chúc #${w.num} / 1000`;
      document.getElementById('mlc-wish-text').textContent = w.text;
      modal.classList.add('open');
      playTing();
    }

    giftEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const r = giftEl.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2);
      giftEl.classList.remove('popping');
      void giftEl.offsetWidth;
      giftEl.classList.add('popping');
      openWishCard();
    });

    document.getElementById('mlc-wish-next').addEventListener('click', () => {
      const card = modal.querySelector('.mlc-wish-card');
      if (card) {
        const r = card.getBoundingClientRect();
        spawnConfetti(r.left + r.width / 2, r.top + 30);
      }
      openWishCard();
    });

    function closeModal() {
      modal.classList.remove('open');
    }
    document.getElementById('mlc-wish-close-x').addEventListener('click', closeModal);
    document.getElementById('mlc-wish-close-btn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    function getActiveRoom() {
      try {
        if (typeof window.currentRoom === 'string' && window.currentRoom) return window.currentRoom;
        if (typeof state !== 'undefined' && state && typeof state.currentRoom === 'string') return state.currentRoom;
        const activeBtn = document.querySelector('.room-tab-btn.active, .room-btn.active, [data-room].active');
        if (activeBtn && activeBtn.dataset && activeBtn.dataset.room) return activeBtn.dataset.room;
      } catch (e) {}
      return 'living';
    }

    function syncGiftBox() {
      try {
        const room = getActiveRoom();
        const isLiving = room === 'living' || room === 'living_room';
        const overlayOpen = document.body.classList.contains('mlc-overlay-open');
        const treeEnabled = localStorage.getItem('mlc_xmas_tree') !== '0';
        const gc = document.getElementById('game-canvas') || document.querySelector('canvas');

        if (!isLiving || overlayOpen || !treeEnabled || !gc) {
          giftEl.style.display = 'none';
          giftEl.style.pointerEvents = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(gc) : gc.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) {
          giftEl.style.display = 'none';
          return;
        }
        // Hộp quà đỏ nơ vàng dưới gốc cây thông trong xmas.js nằm tại (1185 - 58 = 1127, 462 - 22 = 440)
        const x = rect.left + (1127 * rect.width) / 1280;
        const y = rect.top + (440 * rect.height) / 700;
        giftEl.style.left = `${Math.round(x)}px`;
        giftEl.style.top = `${Math.round(y)}px`;
        giftEl.style.display = 'flex';
        giftEl.style.pointerEvents = 'auto';
      } catch (e) {}
    }

    syncGiftBox();
    window.addEventListener('resize', syncGiftBox);
    setInterval(syncGiftBox, 750);
  } catch (e) {
    console.error('[xmas_gift_wishes]', e);
  }
})();

