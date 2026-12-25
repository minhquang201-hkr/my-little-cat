(() => {
  try {
    if (document.getElementById('mlc-catbook-modal')) return;

    const TOTAL_CATS = 100;
    const PER_PAGE = 20;
    const TOTAL_PAGES = Math.ceil(TOTAL_CATS / PER_PAGE);

    let curPage = 1;
    let curLightboxIdx = 1;

    function pad3(n) {
      return String(n).padStart(3, '0');
    }

    function catImgUrl(n) {
      return `cats_100/cat_${pad3(n)}.jpg`;
    }

    const style = document.createElement('style');
    style.id = 'mlc-catbook-styles';
    style.textContent = `
      @keyframes mlc-book-float {
        0%, 100% { transform: translate(-50%, -50%) translateY(0) scale(1); filter: drop-shadow(0 0 8px rgba(250, 204, 21, 0.75)); }
        50%      { transform: translate(-50%, -50%) translateY(-6px) scale(1.05); filter: drop-shadow(0 0 16px rgba(244, 114, 182, 0.95)); }
      }
      #mlc-catbook-btn {
        position: fixed;
        z-index: 45;
        pointer-events: auto;
        cursor: pointer;
        border: none;
        background: transparent;
        padding: 0;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        animation: mlc-book-float 2.4s ease-in-out infinite;
      }
      .mlc-book-icon-box {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        background: linear-gradient(135deg, #FFF1F2, #FEF3C7);
        border: 2.5px solid #FDE047;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
        box-shadow: 0 6px 16px rgba(157, 23, 77, 0.22);
      }
      .mlc-book-label {
        margin-top: 3px;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(255, 253, 249, 0.95);
        border: 1.5px solid #FBCFE8;
        color: #9D174D;
        font-family: inherit;
        font-size: 11px;
        font-weight: 900;
        white-space: nowrap;
        box-shadow: 0 2px 6px rgba(0,0,0,0.12);
      }
      #mlc-catbook-modal {
        position: fixed;
        inset: 0;
        z-index: 100045;
        background: rgba(15, 23, 42, 0.54);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        pointer-events: none;
      }
      #mlc-catbook-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-cb-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 22px;
        padding: 14px 16px;
        width: 560px;
        max-width: 96vw;
        max-height: 92vh;
        display: flex;
        flex-direction: column;
        box-shadow: 0 22px 55px rgba(15, 23, 42, 0.3);
        font-family: inherit;
      }
      .mlc-cb-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        overflow-y: auto;
        padding: 4px 2px;
        flex: 1;
      }
      @media (max-width: 520px) {
        .mlc-cb-grid {
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }
      }
      .mlc-cb-item {
        background: #FFF8FA;
        border: 2px solid #FBCFE8;
        border-radius: 12px;
        padding: 4px;
        cursor: pointer;
        text-align: center;
        transition: transform 0.14s ease;
      }
      .mlc-cb-item:hover {
        transform: translateY(-2px);
      }
      .mlc-cb-thumb {
        width: 100%;
        aspect-ratio: 1;
        object-fit: cover;
        border-radius: 8px;
        background: #FCE7F3;
        display: block;
      }
      .mlc-cb-num {
        font-size: 11px;
        font-weight: 900;
        color: #9D174D;
        margin-top: 3px;
      }
      .mlc-cb-pager {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 10px;
        padding-top: 8px;
        border-top: 1.5px dashed #FBCFE8;
      }
      .mlc-cb-pbtn {
        border: none;
        border-radius: 999px;
        padding: 7px 14px;
        background: #FCE7F3;
        color: #9D174D;
        font-family: inherit;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .mlc-cb-pbtn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      #mlc-catbook-lightbox {
        position: fixed;
        inset: 0;
        z-index: 100055;
        background: rgba(15, 23, 42, 0.78);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 12px;
        pointer-events: none;
      }
      #mlc-catbook-lightbox.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-lb-box {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 22px;
        padding: 14px;
        width: 420px;
        max-width: 94vw;
        text-align: center;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
        font-family: inherit;
      }
      .mlc-lb-img {
        width: 100%;
        max-height: 60vh;
        object-fit: contain;
        border-radius: 14px;
        background: #FFF1F2;
      }
    `;
    document.head.appendChild(style);

    const openBtn = document.createElement('button');
    openBtn.id = 'mlc-catbook-btn';
    openBtn.type = 'button';
    openBtn.title = 'Mở Sách Về Mèo (100 ảnh)';
    openBtn.innerHTML = '<div class="mlc-book-icon-box">📖</div><span class="mlc-book-label">Sách Mèo</span>';
    document.body.appendChild(openBtn);

    function syncBookSpot() {
      try {
        const room = window.currentRoom || ((typeof state !== 'undefined' && state) ? state.currentRoom : 'living');
        const isLiving = (room === 'living' || room === 'living_room');
        const gc = document.getElementById('game-canvas');
        if (!isLiving || !gc) {
          openBtn.style.display = 'none';
          openBtn.style.pointerEvents = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(gc) : gc.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const x = rect.left + (815 * rect.width) / 1280;
        const y = rect.top + (515 * rect.height) / 700;
        openBtn.style.left = x + 'px';
        openBtn.style.top = y + 'px';
        openBtn.style.display = 'flex';
        openBtn.style.pointerEvents = 'auto';
      } catch (e) {}
    }

    syncBookSpot();
    setInterval(syncBookSpot, 750);
    window.addEventListener('resize', syncBookSpot);

    const modal = document.createElement('div');
    modal.id = 'mlc-catbook-modal';
    modal.innerHTML = `
      <div class="mlc-cb-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:16px;font-weight:900;color:#9D174D;">📖 Sách Về Mèo (Bộ Sưu Tập 100 Mèo)</span>
          <button id="mlc-cb-close" type="button" style="border:none;border-radius:999px;padding:5px 12px;background:#FFF1F2;color:#9D174D;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;">✕ Đóng</button>
        </div>
        <div id="mlc-cb-grid" class="mlc-cb-grid"></div>
        <div class="mlc-cb-pager">
          <button id="mlc-cb-prev" type="button" class="mlc-cb-pbtn">◀ Trang trước</button>
          <span id="mlc-cb-page-txt" style="font-size:12.5px;font-weight:900;color:#831843;">Trang 1 / 5</span>
          <button id="mlc-cb-next" type="button" class="mlc-cb-pbtn">Trang sau ▶</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const lightbox = document.createElement('div');
    lightbox.id = 'mlc-catbook-lightbox';
    lightbox.innerHTML = `
      <div class="mlc-lb-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span id="mlc-lb-title" style="font-size:15px;font-weight:900;color:#9D174D;">🐱 Bé Mèo #001</span>
          <button id="mlc-lb-close" type="button" style="border:none;border-radius:999px;padding:5px 12px;background:#FFF1F2;color:#9D174D;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;">✕ Đóng</button>
        </div>
        <img id="mlc-lb-img" class="mlc-lb-img" alt="Cat photo" />
        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:10px;">
          <button id="mlc-lb-prev" type="button" class="mlc-cb-pbtn" style="flex:1;">◀ Ảnh trước</button>
          <button id="mlc-lb-next" type="button" class="mlc-cb-pbtn" style="flex:1;">Ảnh sau ▶</button>
        </div>
      </div>
    `;
    document.body.appendChild(lightbox);

    function openLightbox(idx) {
      curLightboxIdx = Math.max(1, Math.min(TOTAL_CATS, idx));
      const img = document.getElementById('mlc-lb-img');
      const title = document.getElementById('mlc-lb-title');
      if (title) title.textContent = `🐱 Bé Mèo #${pad3(curLightboxIdx)}`;
      if (img) img.src = catImgUrl(curLightboxIdx);
      lightbox.classList.add('open');
    }

    function renderBookPage() {
      const grid = document.getElementById('mlc-cb-grid');
      const txt = document.getElementById('mlc-cb-page-txt');
      const prev = document.getElementById('mlc-cb-prev');
      const next = document.getElementById('mlc-cb-next');
      if (!grid) return;

      const start = (curPage - 1) * PER_PAGE + 1;
      const end = Math.min(TOTAL_CATS, start + PER_PAGE - 1);
      grid.innerHTML = '';

      for (let i = start; i <= end; i++) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'mlc-cb-item';
        card.innerHTML = `
          <img class="mlc-cb-thumb" src="${catImgUrl(i)}" loading="lazy" alt="Mèo #${pad3(i)}" />
          <div class="mlc-cb-num">#${pad3(i)}</div>
        `;
        const imgEl = card.querySelector('img');
        imgEl.onerror = () => {
          imgEl.style.display = 'none';
          const fb = document.createElement('div');
          fb.textContent = '🐱';
          fb.style.cssText = 'width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:28px;background:#FCE7F3;border-radius:8px;';
          card.insertBefore(fb, card.firstChild);
        };
        card.onclick = () => openLightbox(i);
        grid.appendChild(card);
      }

      if (txt) txt.textContent = `Trang ${curPage} / ${TOTAL_PAGES} (#${pad3(start)}–#${pad3(end)})`;
      if (prev) prev.disabled = curPage <= 1;
      if (next) next.disabled = curPage >= TOTAL_PAGES;
    }

    openBtn.onclick = () => {
      renderBookPage();
      modal.classList.add('open');
    };
    document.getElementById('mlc-cb-close').onclick = () => modal.classList.remove('open');
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove('open'); };

    document.getElementById('mlc-cb-prev').onclick = () => {
      if (curPage > 1) { curPage--; renderBookPage(); }
    };
    document.getElementById('mlc-cb-next').onclick = () => {
      if (curPage < TOTAL_PAGES) { curPage++; renderBookPage(); }
    };

    document.getElementById('mlc-lb-close').onclick = () => lightbox.classList.remove('open');
    lightbox.onclick = (e) => { if (e.target === lightbox) lightbox.classList.remove('open'); };
    document.getElementById('mlc-lb-prev').onclick = () => openLightbox(curLightboxIdx > 1 ? curLightboxIdx - 1 : TOTAL_CATS);
    document.getElementById('mlc-lb-next').onclick = () => openLightbox(curLightboxIdx < TOTAL_CATS ? curLightboxIdx + 1 : 1);
  } catch (e) {
    console.error('cat_book.js error:', e);
  }
})();

