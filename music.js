const TRACKS = [
  {
    id: 'tRYPr1tq0yU',
    title: '晚风',
    artist: '陈婧霏',
    source: 'https://www.youtube.com/watch?v=tRYPr1tq0yU',
  },
];

const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const PAUSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>';
const VOLUME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4zM16 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12"/></svg>';
const MUTED_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4zM17 9l5 6m0-6-5 6"/></svg>';

function formatTime(value) {
  const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function loadYouTubeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (window.__journalYouTubeApiPromise) return window.__journalYouTubeApiPromise;

  window.__journalYouTubeApiPromise = new Promise((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === 'function') previousCallback();
      resolve(window.YT);
    };

    let script = document.querySelector('script[data-journal-youtube-api]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.dataset.journalYoutubeApi = 'true';
      script.onerror = () => {\n        window.__journalYouTubeApiPromise = null;\n        script.remove();\n        reject(new Error('YouTube IFrame API unavailable'));\n      };
      document.head.append(script);
    }
  });
  return window.__journalYouTubeApiPromise;
}

export function mountMusic(trigger, dialog) {
  const byId = (id) => dialog.querySelector('#' + id);
  const playButton = byId('music-toggle');
  const previousButton = byId('music-previous');
  const nextButton = byId('music-next');
  const muteButton = byId('music-mute');
  const seek = byId('music-seek');
  const volumeRange = byId('music-volume-range');
  const currentTime = byId('music-current');
  const durationTime = byId('music-duration');
  const status = byId('music-status');

  let player = null;
  let playerReady = false;
  let playerPromise = null;
  let progressTimer = null;
  let volume = 70;
  let muted = false;
  let currentTrack = 0;

  previousButton.disabled = TRACKS.length < 2;
  nextButton.disabled = TRACKS.length < 2;

  function setStatus(message) {
    status.textContent = message;
  }

  function setPlayButton(playing) {
    playButton.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    playButton.setAttribute('aria-label', playing ? '暂停' : '开始播放');
    playButton.title = playing ? '暂停' : '开始播放';
  }

  function setMuteButton() {
    muteButton.innerHTML = muted ? MUTED_ICON : VOLUME_ICON;
    muteButton.setAttribute('aria-label', muted ? '取消静音' : '静音');
    muteButton.title = muted ? '取消静音' : '静音';
  }

  function updateDuration() {
    if (!playerReady) return;
    const duration = player.getDuration() || 176;
    seek.max = String(duration);
    durationTime.textContent = formatTime(duration);
  }

  function updateProgress() {
    if (!playerReady || !player) return;
    const duration = player.getDuration() || 176;
    const elapsed = player.getCurrentTime() || 0;
    seek.max = String(duration);
    seek.value = String(Math.min(elapsed, duration));
    currentTime.textContent = formatTime(elapsed);
    durationTime.textContent = formatTime(duration);
  }

  function stopProgressTimer() {
    if (progressTimer !== null) {
      window.clearInterval(progressTimer);
      progressTimer = null;
    }
  }

  function startProgressTimer() {
    stopProgressTimer();
    updateProgress();
    progressTimer = window.setInterval(updateProgress, 500);
  }

  function ensurePlayer() {
    if (playerReady) return Promise.resolve(true);
    if (playerPromise) return playerPromise;

    setStatus('正在连接官方音源…');
    playerPromise = loadYouTubeApi().then((YT) => new Promise((resolve) => {
      player = new YT.Player('music-youtube-player', {
        width: '200',
        height: '200',
        videoId: TRACKS[currentTrack].id,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
        },
        events: {
          onReady(event) {
            playerReady = true;
            event.target.setVolume(volume);
            seek.disabled = false;
            updateDuration();
            setStatus('官方音源已就绪');
            if (!dialog.open) event.target.pauseVideo();
            resolve(true);
          },
          onStateChange(event) {
            const playing = event.data === YT.PlayerState.PLAYING;
            setPlayButton(playing);
            if (playing && dialog.open) {
              setStatus('正在播放');
              startProgressTimer();
            } else {
              if (playing) player.pauseVideo();
              stopProgressTimer();
              updateProgress();
              if (event.data === YT.PlayerState.PAUSED) setStatus('已暂停');
              if (event.data === YT.PlayerState.ENDED) setStatus('播放结束');
            }
          },
          onError() {
            playerReady = false;
            playerPromise = null;
            setStatus('官方音源暂时无法播放，请检查网络或打开官方音源');
            resolve(false);
          },
        },
      });
    })).catch(() => {
      playerPromise = null;
      setStatus('音源加载失败，请检查网络后重试');
      return false;
    });

    return playerPromise;
  }

  async function togglePlayback() {
    const ready = await ensurePlayer();
    if (!ready || !playerReady) return;
    const YT = window.YT;
    if (player.getPlayerState() === YT.PlayerState.PLAYING) player.pauseVideo();
    else player.playVideo();
  }

  function changeTrack(offset) {
    if (TRACKS.length < 2) return;
    currentTrack = (currentTrack + offset + TRACKS.length) % TRACKS.length;
    player.loadVideoById(TRACKS[currentTrack].id);
  }

  playButton.addEventListener('click', () => { void togglePlayback(); });
  previousButton.addEventListener('click', () => changeTrack(-1));
  nextButton.addEventListener('click', () => changeTrack(1));

  seek.addEventListener('input', () => {
    if (!playerReady) return;
    const value = Number(seek.value);
    currentTime.textContent = formatTime(value);
    player.seekTo(value, true);
  });

  volumeRange.addEventListener('input', () => {
    volume = Number(volumeRange.value);
    muted = volume === 0;
    if (playerReady) {
      if (muted) player.mute();
      else {
        player.unMute();
        player.setVolume(volume);
      }
    }
    setMuteButton();
  });

  muteButton.addEventListener('click', () => {
    muted = !muted;
    if (muted) {
      if (playerReady) player.mute();
    } else {
      if (volume === 0) {
        volume = 70;
        volumeRange.value = '70';
      }
      if (playerReady) {
        player.unMute();
        player.setVolume(volume);
      }
    }
    setMuteButton();
  });

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    void ensurePlayer();
  });

  dialog.addEventListener('close', () => {
    stopProgressTimer();
    if (playerReady) player.pauseVideo();
    setPlayButton(false);
  });

  setPlayButton(false);
  setMuteButton();
}
