const PLATFORMS = {
  bilibili: {
    embed: 'https://player.bilibili.com/player.html?bvid=BV1Y4411d77c&page=1&autoplay=1&danmaku=0',
    source: 'https://www.bilibili.com/video/BV1Y4411d77c/',
    title: '哔哩哔哩官方播放器',
  },
  apple: {
    embed: 'https://embed.music.apple.com/us/album/wan-feng-single/1477342205?i=1477342207&app=music',
    source: 'https://music.apple.com/us/song/1477342207',
    title: 'Apple Music 官方试听',
  },
};

export function mountMusic(trigger, dialog) {
  const container = dialog.querySelector('#music-embed');
  const switcher = dialog.querySelector('#music-switch');
  const source = dialog.querySelector('#music-original');
  let current = 'bilibili';

  function showPlayer(name) {
    current = name;
    const { embed, title, source: url } = PLATFORMS[current];
    const player = document.createElement('iframe');
    player.title = `陈婧霏《晚风》· ${title}`;
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = embed;
    source.href = url;
    switcher.textContent = current === 'bilibili' ? '切换到 Apple Music 试听' : '切换到哔哩哔哩';
    container.replaceChildren(player);
  }

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    showPlayer(current);
  });
  switcher.addEventListener('click', () => showPlayer(current === 'bilibili' ? 'apple' : 'bilibili'));
  dialog.addEventListener('close', () => container.replaceChildren());
}
