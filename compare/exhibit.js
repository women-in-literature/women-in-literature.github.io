const pages = [...document.querySelectorAll('.page')];
const navigation = [...document.querySelectorAll('[data-page]')];
const paths = document.querySelector('.paths');

function playPaths() {
  paths.classList.remove('play');
  requestAnimationFrame(() => requestAnimationFrame(() => paths.classList.add('play')));
}

function showPage({ focus = false } = {}) {
  const hash = location.hash.slice(1);
  if (hash === 'content') return;
  // 参考文献上标锚点：只定位到条目，不切换展页、不滚回页首
  const anchor = hash ? document.getElementById(hash) : null;
  if (anchor && anchor.closest('.references')) {
    const page = anchor.closest('.page');
    if (page) {
      for (const p of pages) p.hidden = p !== page;
      for (const link of navigation) {
        if (link.dataset.page === page.id) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    }
    return;
  }
  const pageId = ['readings', 'xunmeng'].includes(hash) ? 'readings' : 'compare';
  for (const page of pages) page.hidden = page.id !== pageId;
  for (const link of navigation) {
    if (link.dataset.page === pageId) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (hash === 'xunmeng') document.querySelector('.garden-section').scrollIntoView();
  else if (focus) {
    window.scrollTo(0, 0);
    document.querySelector(`#${pageId} h1`).focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', () => showPage({ focus: true }));
showPage();
document.querySelector('.replay').addEventListener('click', playPaths);
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    playPaths();
    observer.disconnect();
  }
}, { threshold: 0.35 });
observer.observe(paths);

for (const annotation of document.querySelectorAll('.annotation')) {
  const term = annotation.querySelector('.term');
  const note = annotation.querySelector('.note');
  let restoringFocus = false;
  let pointerFocus = false;
  function setNote(open) {
    note.hidden = !open;
    term.setAttribute('aria-expanded', String(open));
  }
  function closeNote() {
    restoringFocus = true;
    setNote(false);
    term.focus();
    restoringFocus = false;
  }
  term.addEventListener('pointerdown', () => { pointerFocus = true; });
  term.addEventListener('pointercancel', () => { pointerFocus = false; });
  term.addEventListener('focus', () => {
    if (!pointerFocus && !restoringFocus) setNote(true);
  });
  term.addEventListener('click', () => {
    pointerFocus = false;
    setNote(note.hidden);
  });
  note.querySelector('.close').addEventListener('click', closeNote);
  annotation.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !note.hidden) closeNote();
  });
}

const scenes = {
  rocks: {
    name: '湖山石', tune: '〈寻梦〉·【品令】',
    verse: '他倚太湖石，立著咱玉婵娟。',
    comment: '石头给梦里的人一个可以辨认的位置。「他倚」带回书生的身姿，眼前的石头也就有了属于她的记忆。',
  },
  pavilion: {
    name: '牡丹亭', tune: '〈寻梦〉·【忒忒令】',
    verse: '那一答可是湖山石边，这一答似牡丹亭畔。',
    comment: '「那一答」「这一答」是在指认不同的地方。「可是」「似」透出犹疑：她拿现实里的景物和梦里的印象一处处比对。',
  },
  plum: {
    name: '梅树', tune: '〈寻梦〉·【江儿水】',
    verse: '这般花花草草由人恋，生生死死随人愿。',
    comment: '望见梅树，她的心思从追认旧梦转到自己的愿望。「由人」「随人」说出了她想自行选择所爱、决定归处的心意。',
  },
};

const sceneButtons = [...document.querySelectorAll('[data-scene]')];
const sceneSource = document.querySelector('#scene-source');
const sceneName = document.querySelector('#scene-name');
const sceneVerse = document.querySelector('#scene-verse');
const sceneComment = document.querySelector('#scene-comment');
const sceneClose = document.querySelector('.scene-close');
let lastSceneButton;

function showScene(button) {
  const scene = scenes[button?.dataset.scene];
  for (const control of sceneButtons) control.setAttribute('aria-pressed', String(control === button));
  sceneSource.textContent = scene?.tune ?? '景物与记忆';
  sceneName.textContent = scene?.name ?? '从一处景物读起';
  sceneVerse.textContent = scene?.verse ?? '';
  sceneComment.textContent = scene?.comment ?? '点击湖山石、牡丹亭或梅树，读杜丽娘在园中怎样辨认一场梦。';
  sceneVerse.hidden = sceneClose.hidden = !scene;
}

for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    lastSceneButton = button;
    showScene(button);
  });
}
sceneClose.addEventListener('click', () => {
  showScene();
  lastSceneButton?.focus();
});


// 情境问答（策展立场）
const qaScene = document.querySelector('.qa-scene');
if (qaScene) {
  const qaCards = [...qaScene.querySelectorAll('.qa-card')];
  const qaFinal = qaScene.querySelector('.qa-final');
  for (const card of qaCards) {
    const reply = card.querySelector('.qa-reply');
    for (const option of card.querySelectorAll('.qa-options button')) {
      option.addEventListener('click', () => {
        if (card.hasAttribute('data-done')) return;
        card.setAttribute('data-done', '');
        option.setAttribute('aria-pressed', 'true');
        reply.textContent = option.dataset.reply;
        reply.hidden = false;
        if (qaCards.every(c => c.hasAttribute('data-done'))) {
          qaFinal.hidden = false;
          qaFinal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
  }
}
