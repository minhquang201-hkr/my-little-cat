(() => {
  try {
    if (document.getElementById('mlc-tv-modal')) return;

    const VOL_KEY = 'mlc_tv_volume';
    const CH_KEY = 'mlc_tv_channel';

    const CHANNELS = [
      { id: 'lofi_cat', icon: '🌙', title: 'Lofi Mèo Chill', src: 'audio/lofi_cat.mp3', mode: 'mp3' },
      { id: 'rain_lofi', icon: '🌧️', title: 'Mưa Rơi Thư Giãn', src: 'audio/rain_lofi.mp3', mode: 'mp3' },
      { id: 'xmas_lofi', icon: '🎄', title: 'Giáng Sinh Lofi', src: 'audio/xmas_lofi.mp3', mode: 'mp3' },
      { id: 'doraemon', icon: '📺', title: 'Tuổi Thơ (Doraemon)', src: 'Web Audio API • Giai điệu vui', mode: 'synth' },
      { id: 'cafe_jazz', icon: '☕', title: 'Quán Cafe Sáng', src: 'Web Audio API • Jazz/Lofi', mode: 'synth' },
      { id: 'night_piano', icon: '🎹', title: 'Piano Đêm Khuya', src: 'Web Audio API • Piano êm dịu', mode: 'synth' },
      { id: 'sleepy_cat', icon: '💤', title: 'Ru Mèo Ngủ Ngon', src: 'Web Audio API • Hộp nhạc ru ngủ', mode: 'synth' },
      { id: 'study_beats', icon: '📚', title: 'Nhạc Học Bài Focus', src: 'Web Audio API • Tập trung', mode: 'synth' },
      { id: 'sunny_walk', icon: '☀️', title: 'Dạo Phố Nắng Ấm', src: 'Web Audio API • Tươi sáng', mode: 'synth' },
      { id: 'ocean_wave', icon: '🌊', title: 'Sóng Biển Êm Dịu', src: 'Web Audio API • Sóng biển', mode: 'synth' }
    ];

    let curIdx = Math.max(0, Math.min(CHANNELS.length - 1, Number(localStorage.getItem(CH_KEY)) || 0));
    let volume = localStorage.getItem(VOL_KEY) !== null ? Math.max(0, Math.min(1, Number(localStorage.getItem(VOL_KEY)))) : 0.7;
    let isPlaying = false;
    let playingMode = 'none'; // 'mp3' | 'webaudio' | 'none'

    const audio = window.tvBgAudio || (window.tvBgAudio = new Audio());
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = volume;

    function updateMediaSession(ch, playing) {
      try {
        if (!('mediaSession' in navigator)) return;
        if (typeof MediaMetadata === 'function' && ch) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: `${ch.icon ? ch.icon + ' ' : ''}${ch.title}`,
            artist: 'My Little Cat',
            album: 'Nhạc TV Mèo Cưng'
          });
        }
        navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
      } catch (e) {}
    }

    function registerMediaSessionHandlers() {
      try {
        if (!('mediaSession' in navigator) || window.__mlcTvMediaSessionBound) return;
        window.__mlcTvMediaSessionBound = true;
        navigator.mediaSession.setActionHandler('play', () => { playCurrent(); });
        navigator.mediaSession.setActionHandler('pause', () => { pauseCurrent(); });
        navigator.mediaSession.setActionHandler('nexttrack', () => {
          curIdx = (curIdx + 1) % CHANNELS.length;
          localStorage.setItem(CH_KEY, String(curIdx));
          playCurrent();
        });
        navigator.mediaSession.setActionHandler('previoustrack', () => {
          curIdx = (curIdx - 1 + CHANNELS.length) % CHANNELS.length;
          localStorage.setItem(CH_KEY, String(curIdx));
          playCurrent();
        });
      } catch (e) {}
    }

    // Web Audio API Synthesizer Fallback (for any channel without .mp3)
    let webCtx = null;
    let webGain = null;
    let webTimer = null;
    let webNoiseSrc = null;
    let webStep = 0;

    function stopWebAudio() {
      try {
        if (webTimer) { clearInterval(webTimer); webTimer = null; }
        if (webNoiseSrc) {
          try { webNoiseSrc.stop(); } catch (e) {}
          try { webNoiseSrc.disconnect(); } catch (e) {}
          webNoiseSrc = null;
        }
      } catch (e) {}
    }

    function startWebAudio(ch) {
      try {
        stopWebAudio();
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        if (!webCtx) {
          webCtx = new AC();
          webGain = webCtx.createGain();
          webGain.connect(webCtx.destination);
        }
        if (webCtx.state === 'suspended') webCtx.resume().catch(() => {});
        webGain.gain.setValueAtTime(volume * 0.25, webCtx.currentTime);

        // Special ocean wave synthesizer for channel 10
        if (ch.id === 'ocean_wave') {
          const bufSize = webCtx.sampleRate * 2;
          const buf = webCtx.createBuffer(1, bufSize, webCtx.sampleRate);
          const data = buf.getChannelData(0);
          let lastOut = 0;
          for (let i = 0; i < bufSize; i++) {
            const white = Math.random() * 2 - 1;
            data[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = data[i];
          }
          const src = webCtx.createBufferSource();
          src.buffer = buf;
          src.loop = true;

          const filter = webCtx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(420, webCtx.currentTime);

          const waveGain = webCtx.createGain();
          waveGain.gain.setValueAtTime(0.35, webCtx.currentTime);

          src.connect(filter);
          filter.connect(waveGain);
          waveGain.connect(webGain);
          src.start();
          webNoiseSrc = src;

          let phase = 0;
          webTimer = setInterval(() => {
            try {
              if (!isPlaying || playingMode !== 'webaudio' || !webCtx) return;
              phase += 0.22;
              const swell = 0.25 + 0.65 * ((Math.sin(phase) + 1) / 2);
              waveGain.gain.setTargetAtTime(swell, webCtx.currentTime, 0.25);
            } catch (e) {}
          }, 250);

          playingMode = 'webaudio';
          isPlaying = true;
          setStatus('🌊 Đang phát tiếng sóng biển (Web Audio)', '#38BDF8');
          syncUI();
          return true;
        }

        const scales = {
          cafe_jazz: [261.63, 329.63, 392.00, 493.88, 587.33, 440.00],
          lofi_cat: [293.66, 349.23, 440.00, 523.25, 392.00],
          rain_lofi: [220.00, 261.63, 329.63, 392.00],
          xmas_lofi: [659.25, 659.25, 659.25, 783.99, 523.25, 587.33],
          doraemon: [523.25, 587.33, 659.25, 783.99, 880.00, 783.99, 659.25],
          night_piano: [261.63, 329.63, 392.00, 523.25],
          sleepy_cat: [392.00, 329.63, 293.66, 261.63],
          study_beats: [349.23, 440.00, 523.25, 659.25],
          sunny_walk: [523.25, 659.25, 783.99, 1046.50, 783.99]
        };
        const notes = scales[ch.id] || scales.cafe_jazz;
        webStep = 0;

        const playNote = () => {
          try {
            if (!isPlaying || playingMode !== 'webaudio' || !webCtx) return;
            const now = webCtx.currentTime;
            const osc = webCtx.createOscillator();
            const env = webCtx.createGain();
            osc.type = (ch.id === 'cafe_jazz' || ch.id === 'night_piano') ? 'triangle' : 'sine';
            const freq = notes[webStep % notes.length];
            webStep++;
            osc.frequency.setValueAtTime(freq, now);
            env.gain.setValueAtTime(0.001, now);
            env.gain.linearRampToValueAtTime(0.35, now + 0.06);
            env.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
            osc.connect(env);
            env.connect(webGain);
            osc.start(now);
            osc.stop(now + 0.9);
          } catch (e) {}
        };

        playingMode = 'webaudio';
        isPlaying = true;
        playNote();
        webTimer = setInterval(playNote, ch.id === 'doraemon' || ch.id === 'sunny_walk' ? 420 : 720);
        setStatus('🎹 Đang phát nhạc tổng hợp (Web Audio)', '#38BDF8');
        syncUI();
        return true;
      } catch (e) {
        return false;
      }
    }

    const style = document.createElement('style');
    style.id = 'mlc-tv-styles';
    style.textContent = `
      @keyframes mlc-tv-float {
        0%, 100% { transform: translate(-50%, -50%) translateY(0); box-shadow: 0 4px 12px rgba(14, 165, 233, 0.25); }
        50%      { transform: translate(-50%, -50%) translateY(-4px); box-shadow: 0 6px 18px rgba(236, 72, 153, 0.4); }
      }
      @keyframes mlc-tv-pulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50%      { opacity: 0.65; transform: scale(1.12); }
      }
      #mlc-tv-btn {
        position: fixed;
        z-index: 45;
        pointer-events: auto;
        cursor: pointer;
        padding: 5px 12px;
        border-radius: 999px;
        border: 2px solid #BAE6FD;
        background: linear-gradient(135deg, #E0F2FE, #FCE7F3);
        color: #0369A1;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        white-space: nowrap;
        display: none;
        align-items: center;
        gap: 5px;
        animation: mlc-tv-float 2.4s ease-in-out infinite;
      }
      #mlc-tv-btn.playing .mlc-tv-ico {
        display: inline-block;
        animation: mlc-tv-pulse 0.9s ease-in-out infinite;
      }
      #mlc-tv-hotspot {
        position: fixed;
        z-index: 40;
        pointer-events: none;
        cursor: pointer;
        display: none;
        transform: translate(-50%, -50%);
        border-radius: 14px;
        background: transparent;
        border: 2px solid transparent;
        transition: box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        -webkit-tap-highlight-color: transparent;
      }
      #mlc-tv-hotspot:hover,
      #mlc-tv-hotspot:active {
        border-color: rgba(56, 189, 248, 0.85);
        background: rgba(56, 189, 248, 0.12);
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.55), inset 0 0 12px rgba(255, 255, 255, 0.28);
      }
      #mlc-tv-modal {
        position: fixed;
        inset: 0;
        z-index: 100040;
        background: rgba(15, 23, 42, 0.5);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        pointer-events: none;
      }
      #mlc-tv-modal.open {
        display: flex;
        pointer-events: auto;
      }
      .mlc-tv-card {
        background: #FFFDF9;
        border: 3px solid #FFFFFF;
        border-radius: 22px;
        padding: 14px 16px;
        width: 410px;
        max-width: 96vw;
        max-height: 92vh;
        overflow-y: auto;
        text-align: center;
        box-shadow: 0 22px 55px rgba(15, 23, 42, 0.28);
        font-family: inherit;
      }
      .mlc-tv-ctrl-btn {
        border: none;
        border-radius: 12px;
        padding: 8px 10px;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .mlc-tv-ch-list {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 6px;
        margin: 10px 0;
        text-align: left;
      }
      @media (max-width: 460px) {
        .mlc-tv-ch-list {
          grid-template-columns: 1fr;
        }
      }
      .mlc-tv-ch-item {
        border: 1.5px solid #E0F2FE;
        background: #F8FAFC;
        color: #334155;
        border-radius: 10px;
        padding: 6px 8px;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .mlc-tv-ch-item.active {
        border-color: #EC4899;
        background: #FCE7F3;
        color: #9D174D;
      }
    `;
    document.head.appendChild(style);

    const tvHotspot = document.createElement('div');
    tvHotspot.id = 'mlc-tv-hotspot';
    tvHotspot.title = 'Bấm vào TV để mở Nhạc TV';
    tvHotspot.setAttribute('role', 'button');
    tvHotspot.setAttribute('aria-label', 'Mở bảng chọn kênh nhạc TV');
    document.body.appendChild(tvHotspot);

    const tvBtn = document.createElement('button');
    tvBtn.id = 'mlc-tv-btn';
    tvBtn.type = 'button';
    tvBtn.title = 'Mở Tivi Nhạc 10 Kênh';
    tvBtn.innerHTML = '<span class="mlc-tv-ico">🎵</span><span>Nhạc TV</span>';
    document.body.appendChild(tvBtn);

    const modal = document.createElement('div');
    modal.id = 'mlc-tv-modal';
    modal.innerHTML = `
      <div class="mlc-tv-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:15.5px;font-weight:900;color:#0369A1;">📺 Tivi Nhạc Mèo Cưng (10 Kênh)</span>
          <button id="mlc-tv-close" type="button" style="border:none;border-radius:999px;padding:5px 12px;background:#FFF1F2;color:#9D174D;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;">✕ Đóng</button>
        </div>

        <div style="background:#0F172A;color:#F8FAFC;border-radius:14px;padding:10px 12px;margin-bottom:10px;border:2.5px solid #CBD5E1;">
          <div id="mlc-tv-ch-name" style="font-size:14px;font-weight:900;color:#38BDF8;">Kênh 1: Lofi Mèo Chill</div>
          <div id="mlc-tv-ch-file" style="font-size:11px;color:#94A3B8;margin-top:2px;">audio/lofi_cat.mp3</div>
          <div id="mlc-tv-status" style="font-size:11.5px;font-weight:800;color:#FDE047;margin-top:4px;">⏸ Đang tạm dừng</div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:8px;margin-bottom:10px;">
          <button id="mlc-tv-prev" type="button" class="mlc-tv-ctrl-btn" style="background:#E0F2FE;color:#0369A1;">◀ Trước</button>
          <button id="mlc-tv-play" type="button" class="mlc-tv-ctrl-btn" style="background:linear-gradient(135deg,#EC4899,#F43F5E);color:#FFF;">▶ Phát</button>
          <button id="mlc-tv-next" type="button" class="mlc-tv-ctrl-btn" style="background:#E0F2FE;color:#0369A1;">Sau ▶</button>
        </div>

        <div id="mlc-tv-ch-list" class="mlc-tv-ch-list"></div>

        <div style="background:#FFF8FA;border:1.5px solid #FBCFE8;border-radius:12px;padding:8px 12px;text-align:left;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#831843;margin-bottom:4px;">
            <span>🔊 Âm lượng TV</span>
            <span id="mlc-tv-vol-txt">70%</span>
          </div>
          <input id="mlc-tv-vol" type="range" min="0" max="100" value="70" style="width:100%;accent-color:#EC4899;">
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    function syncTvSpot() {
      try {
        const room = window.currentRoom || ((typeof state !== 'undefined' && state) ? state.currentRoom : 'living');
        const isLiving = (room === 'living' || room === 'living_room');
        const gc = document.getElementById('game-canvas');
        if (!isLiving || !gc) {
          tvBtn.style.display = 'none';
          tvBtn.style.pointerEvents = 'none';
          tvHotspot.style.display = 'none';
          tvHotspot.style.pointerEvents = 'none';
          return;
        }
        const rect = (typeof window.mlcGetRect === 'function') ? window.mlcGetRect(gc) : gc.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        // Positioned right above the Living Room TV (tvX = 875, tvY = 195 -> top at ~112)
        const x = rect.left + (875 * rect.width) / 1280;
        const y = rect.top + (112 * rect.height) / 700;
        tvBtn.style.left = x + 'px';
        tvBtn.style.top = y + 'px';
        tvBtn.style.display = 'inline-flex';
        tvBtn.style.pointerEvents = 'auto';
        tvBtn.classList.toggle('playing', isPlaying);

        tvHotspot.style.left = x + 'px';
        tvHotspot.style.top = (rect.top + (195 * rect.height) / 700) + 'px';
        tvHotspot.style.width = Math.max(44, (148 * rect.width) / 1280) + 'px';
        tvHotspot.style.height = Math.max(34, (110 * rect.height) / 700) + 'px';
        tvHotspot.style.display = 'block';
        tvHotspot.style.pointerEvents = 'auto';
      } catch (e) {}
    }

    function setStatus(txt, col) {
      const el = document.getElementById('mlc-tv-status');
      if (el) {
        el.textContent = txt;
        if (col) el.style.color = col;
      }
    }

    function renderChannelList() {
      const list = document.getElementById('mlc-tv-ch-list');
      if (!list) return;
      list.innerHTML = '';
      CHANNELS.forEach((ch, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mlc-tv-ch-item' + (idx === curIdx ? ' active' : '');
        b.textContent = `${idx + 1}. ${ch.icon} ${ch.title}`;
        b.onclick = () => {
          curIdx = idx;
          localStorage.setItem(CH_KEY, String(curIdx));
          playCurrent();
        };
        list.appendChild(b);
      });
    }

    function syncUI() {
      const ch = CHANNELS[curIdx];
      const nameEl = document.getElementById('mlc-tv-ch-name');
      const fileEl = document.getElementById('mlc-tv-ch-file');
      const playEl = document.getElementById('mlc-tv-play');
      const volEl = document.getElementById('mlc-tv-vol');
      const volTxt = document.getElementById('mlc-tv-vol-txt');

      if (nameEl) nameEl.textContent = `Kênh ${curIdx + 1}: ${ch.icon} ${ch.title}`;
      if (fileEl) fileEl.textContent = ch.src;
      if (playEl) playEl.textContent = isPlaying ? '⏸ Tạm dừng' : '▶ Phát';
      if (volEl) volEl.value = String(Math.round(volume * 100));
      if (volTxt) volTxt.textContent = Math.round(volume * 100) + '%';
      tvBtn.classList.toggle('playing', isPlaying);
      renderChannelList();
    }

    function playCurrent() {
      try {
        stopWebAudio();
        audio.pause();
        const ch = CHANNELS[curIdx];
        if (ch.mode !== 'mp3') {
          startWebAudio(ch);
          return;
        }
        if (audio.getAttribute('data-src') !== ch.src) {
          audio.src = ch.src;
          audio.setAttribute('data-src', ch.src);
        }
        audio.volume = volume;
        playingMode = 'mp3';
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            isPlaying = true;
            playingMode = 'mp3';
            registerMediaSessionHandlers();
            updateMediaSession(ch, true);
            setStatus('🎶 Đang phát nền (.mp3)', '#34D399');
            syncUI();
          }).catch(() => {
            startWebAudio(ch);
            registerMediaSessionHandlers();
            updateMediaSession(ch, true);
          });
        } else {
          isPlaying = true;
          playingMode = 'mp3';
          registerMediaSessionHandlers();
          updateMediaSession(ch, true);
          setStatus('🎶 Đang phát nền (.mp3)', '#34D399');
          syncUI();
        }
      } catch (e) {
        startWebAudio(CHANNELS[curIdx]);
        registerMediaSessionHandlers();
        updateMediaSession(CHANNELS[curIdx], true);
      }
    }

    function pauseCurrent() {
      try {
        audio.pause();
        stopWebAudio();
        isPlaying = false;
        playingMode = 'none';
        updateMediaSession(CHANNELS[curIdx], false);
        setStatus('⏸ Đang tạm dừng', '#FDE047');
        syncUI();
      } catch (e) {}
    }

    audio.onerror = () => {
      if (playingMode === 'mp3') {
        startWebAudio(CHANNELS[curIdx]);
        updateMediaSession(CHANNELS[curIdx], true);
      }
    };

    function toggleTvModal() {
      syncUI();
      if (modal.classList.contains('open')) {
        modal.classList.remove('open');
      } else {
        modal.classList.add('open');
      }
    }

    tvBtn.onclick = toggleTvModal;

    ['pointerdown', 'mousedown', 'touchstart'].forEach((evtName) => {
      tvHotspot.addEventListener(evtName, (e) => {
        e.stopPropagation();
      });
    });

    tvHotspot.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleTvModal();
    });
    document.getElementById('mlc-tv-close').onclick = () => {
      modal.classList.remove('open');
    };
    modal.onclick = (e) => {
      if (e.target === modal) {
        modal.classList.remove('open');
      }
    };

    document.getElementById('mlc-tv-play').onclick = () => {
      if (isPlaying) pauseCurrent();
      else playCurrent();
    };

    document.getElementById('mlc-tv-prev').onclick = () => {
      curIdx = (curIdx - 1 + CHANNELS.length) % CHANNELS.length;
      localStorage.setItem(CH_KEY, String(curIdx));
      if (isPlaying) playCurrent();
      else { setStatus('⏸ Đã chuyển kênh (bấm Phát)', '#FDE047'); syncUI(); }
    };

    document.getElementById('mlc-tv-next').onclick = () => {
      curIdx = (curIdx + 1) % CHANNELS.length;
      localStorage.setItem(CH_KEY, String(curIdx));
      if (isPlaying) playCurrent();
      else { setStatus('⏸ Đã chuyển kênh (bấm Phát)', '#FDE047'); syncUI(); }
    };

    document.getElementById('mlc-tv-vol').oninput = (e) => {
      volume = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      audio.volume = volume;
      if (webGain && webCtx) {
        webGain.gain.setValueAtTime(volume * 0.25, webCtx.currentTime);
      }
      localStorage.setItem(VOL_KEY, String(volume));
      syncUI();
    };

    syncTvSpot();
    setInterval(syncTvSpot, 350);
    window.addEventListener('resize', syncTvSpot);
    syncUI();
  } catch (e) {
    console.error('tv_music.js error:', e);
  }
})();
