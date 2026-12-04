const TRACK = {
  id: '1477342207',
  title: '晚风',
  artist: '陈婧霏',
  appleUrl: 'https://music.apple.com/us/song/1477342207',
  lookupUrl: 'https://itunes.apple.com/lookup?id=1477342207&entity=song&country=us',
};

const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const PAUSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>';
const VOLUME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4zM16 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12"/></svg>';
const MUTED_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4zM17 9l5 6m0-6-5 6"/></svg>';

function formatTime(value) {
  const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export function mountMusic(trigger, dialog) {
  const byId = (id) => dialog.querySelector('#' + id);
  const audio = byId('music-audio');
  const playButton = byId('music-toggle');
  const previousButton = byId('music-previous');
  const nextButton = byId('music-next');
  const muteButton = byId('music-mute');
  const seek = byId('music-seek');
  const volumeRange = byId('music-volume-range');
  const currentTime = byId('music-current');
  const durationTime = byId('music-duration');
  const status = byId('music-status');

  let previewUrl = '';
  let loading = null;
  let muted = false;

  audio.volume = Number(volumeRange.value) / 100;
  previousButton.disabled = true;
  nextButton.disabled = true;
  playButton.disabled = true;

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

  function updateProgress() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const elapsed = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    if (duration > 0) {
      seek.max = String(duration);
      seek.value = String(Math.min(elapsed, duration));
      seek.disabled = false;
      durationTime.textContent = formatTime(duration);
    }
    currentTime.textContent = formatTime(elapsed);
  }

  async function loadPreview() {
    if (previewUrl) return true;
    if (loading) return loading;

    setStatus('正在连接 Apple Music 官方试听…');
    loading = fetch(TRACK.lookupUrl, { mode: 'cors', cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Apple Music lookup failed');
        return response.json();
      })
      .then((result) => {
        const item = result.results?.find((entry) => String(entry.trackId) === TRACK.id);
        if (!item?.previewUrl) throw new Error('No official preview available');
        previewUrl = item.previewUrl;
        audio.src = previewUrl;
        audio.load();
        playButton.disabled = false;
        setStatus('官方免费试听已就绪 · 无广告 · 完整版可在 Apple Music 收听');
        return true;
      })
      .catch(() => {
        playButton.disabled = true;
        setStatus('官方试听暂时无法加载，可打开下方 Apple Music 页面');
        return false;
      })
      .finally(() => { loading = null; });

    return loading;
  }

  async function togglePlayback() {
    if (!previewUrl) {
      const ready = await loadPreview();
      if (!ready) return;
    }
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setStatus('试听已加载，请再点一次播放');
      }
    } else {
      audio.pause();
    }
  }

  playButton.addEventListener('click', () => { void togglePlayback(); });

  seek.addEventListener('input', () => {
    if (!Number.isFinite(audio.duration)) return;
    audio.currentTime = Number(seek.value);
    updateProgress();
  });

  volumeRange.addEventListener('input', () => {
    audio.volume = Number(volumeRange.value) / 100;
    if (audio.volume > 0 && muted) {
      muted = false;
      audio.muted = false;
    }
    setMuteButton();
  });

  muteButton.addEventListener('click', () => {
    muted = !muted;
    audio.muted = muted;
    setMuteButton();
  });

  audio.addEventListener('play', () => {
    setPlayButton(true);
    setStatus('正在播放官方免费试听片段');
  });
  audio.addEventListener('pause', () => {
    setPlayButton(false);
    if (previewUrl) setStatus('已暂停');
  });
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', updateProgress);
  audio.addEventListener('durationchange', updateProgress);
  audio.addEventListener('ended', () => {
    setPlayButton(false);
    setStatus('试听片段播放完毕 · 完整版可在 Apple Music 收听');
  });
  audio.addEventListener('error', () => {
    setPlayButton(false);
    setStatus('试听暂时无法播放，可打开下方 Apple Music 页面');
  });

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    void loadPreview();
  });

  dialog.addEventListener('close', () => {
    audio.pause();
    audio.currentTime = 0;
    updateProgress();
    setPlayButton(false);
  });

  setPlayButton(false);
  setMuteButton();
}
