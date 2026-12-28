'use strict';

const menu = document.querySelector('.menu');
const nav = document.getElementById('navigation');
if (menu && CSS.supports('selector(:has(*))')) {
  menu.hidden = false;
  const expanded = () => menu.getAttribute('aria-expanded') === 'true';
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(!expanded())));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) closeMenu();
  });
  document.addEventListener('focusin', e => {
    if (!nav.contains(e.target) && e.target !== menu) closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && expanded()) {
      closeMenu();
      menu.focus();
    }
  });
  // Links precede the menu toggle in document order.
  menu.addEventListener('keydown', e => {
    if (expanded() && e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      nav.querySelector('a').focus();
    }
  });
}

const music = document.querySelector('#music');
if (music) {
  const audio = document.querySelector('audio');
  const setMusic = (playing, label) => {
    music.setAttribute('aria-pressed', String(playing));
    music.lastElementChild.textContent = label;
  };
  music.hidden = false;
  audio.volume = 0.55;
  audio.addEventListener('playing', () => setMusic(true, music.dataset.stop));
  audio.addEventListener('pause', () => setMusic(false, music.dataset.start));
  music.addEventListener('click', async () => {
    if (!audio.paused) return audio.pause();
    try {
      await audio.play();
    } catch {
      setMusic(false, music.dataset.error);
    }
  });
  window.addEventListener('pagehide', () => audio.pause());
}

const gallery = document.querySelector('.gallery');
if (gallery?.showModal) {
  const scenes = Array.from(document.querySelectorAll('.preview'));
  const image = gallery.querySelector('img');
  let index;
  function show(position) {
    index = (position + scenes.length) % scenes.length;
    const scene = scenes[index];
    image.alt = scene.dataset.caption;
    image.src = scene.href;
    gallery.querySelector('#caption').textContent = scene.nextElementSibling.textContent;
    gallery.querySelector('.count').textContent = (index + 1) + ' / ' + scenes.length;
  }
  scenes.forEach((scene, i) => {
    scene.setAttribute('aria-haspopup', 'dialog');
    scene.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(i);
      gallery.showModal();
    });
  });
  gallery.querySelector('.dismiss').onclick = () => gallery.close();
  gallery.querySelector('.prev').onclick = () => show(index - 1);
  gallery.querySelector('.next').onclick = () => show(index + 1);
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
  gallery.addEventListener('click', e => {
    if (e.target === gallery) gallery.close();
  });
}

const journal = document.querySelector('.journal');
if (journal) {
  const zh = document.documentElement.lang === 'zh-Hans';
  const clues = zh ? [
    [1, '“叶子圆圆的，翻到背面，就能看见入夜后微微发亮的白纹。”'],
    [0, '“溪边长着一簇剑形的细叶，叶丛间开着紫色的小花。”'],
    [2, '“朱红的花瓣上点着墨色斑点，一到正午，花瓣便合拢了。”']
  ] : [
    [1, '“Look beneath the round leaves. The white markings on their backs glow faintly after dusk.”'],
    [0, '“Near the stream, a violet flower peeks out between long leaves shaped like swords.”'],
    [2, '“Tiny flecks of ink dot the scarlet petals. At noon, the flower closes up tight.”']
  ];
  const herbs = Array.from(journal.querySelectorAll('.specimens button'));
  const next = journal.querySelector('.again');
  const result = journal.querySelector('[role="status"]');
  let round = 0;
  function startRound() {
    journal.querySelector('#clue').textContent = clues[round][1];
    result.textContent = '';
    next.hidden = true;
    herbs.forEach(item => item.classList.remove('correct', 'miss'));
  }
  herbs.forEach((herb, i) => herb.addEventListener('click', () => {
    if (!next.hidden) return;
    const correct = clues[round][0] === i;
    herb.classList.add(correct ? 'correct' : 'miss');
    result.textContent = correct
      ? (zh ? '答对了，是' + herb.textContent + '。' : 'That’s it! You found ' + herb.textContent + '.')
      : (zh ? '再仔细看看线索，换一株试试。' : 'Take another look at the clue and try again.');
    next.hidden = !correct;
  }));
  next.addEventListener('click', () => {
    round = (round + 1) % clues.length;
    startRound();
    herbs[0].focus({preventScroll:true});
  });
  startRound();
  journal.hidden = false;
}
