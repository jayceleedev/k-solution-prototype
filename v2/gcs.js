// 운용 화면 안(gcs.html)의 동작이에요. 머리말 메뉴, 두 영상 이어 재생, 오른쪽 판독값(피드·구역 눈금·시계)을 맡아요.
// 화면 모양은 글자, 클래스, data- 속성만 바꿔서 움직여요. style 속성은 쓰지 않아요.
const desktop = matchMedia('(min-width: 1024px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const header = document.querySelector('.site-header');
const menu = document.querySelector('#site-menu');
const menuToggle = document.querySelector('.menu-toggle');
const main = document.querySelector('main');
const footer = document.querySelector('footer');
const hud = document.querySelector('.hud');
// 첫 화면 문구가 없는 화면(main.html)에서는 첫 패널이 머리말에 닿을 때 머리말을 검게 바꿔요.
const headline = document.querySelector('.hero h1') || document.querySelector('.panel');
const clips = [...document.querySelectorAll('.hero-clip')];

const feedCode = document.querySelector('.feed-code');
const feedCam = document.querySelector('.feed-cam');
const feedTime = document.querySelector('.feed-time');
const clockTime = document.querySelector('.clock-time');
const clockDate = document.querySelector('.clock-date');
const tape = document.querySelector('.tape');
const tapeLinks = [...tape.querySelectorAll('a')];
const sections = tapeLinks.map((link) => document.querySelector(link.getAttribute('href')));
// 눈금에 정지점이 없는 회사 패널이에요. 이 패널이 화면에 있으면 현재 구역을 비워요.

// 주소에 ?top=mega가 있으면 머리말 메뉴를 판 모양으로 보여 줘요. 없으면 띠 모양이에요. 화면에 바꾸는 단추는 없어요.
const megaMode = new URLSearchParams(location.search).get('top') === 'mega';
document.documentElement.classList.toggle('top-mega', megaMode);

// 판 모양에서는 묶음 이름표가 판을 여는 단추가 돼요. 같은 글자와 클래스를 가진 button으로 바꿔 끼워요.
const groupLabels = [...menu.querySelectorAll('.group-label')].map((label) => {
  if (!megaMode) return label;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = label.className;
  button.setAttribute('translate', 'no');
  button.setAttribute('aria-controls', 'site-menu');
  button.setAttribute('aria-expanded', 'false');
  button.textContent = label.textContent;
  label.replaceWith(button);
  return button;
});

let menuOpen = false;

/**
 * 휴대폰·태블릿의 전체 화면 메뉴를 열거나 닫아요. 넓은 화면에서는 메뉴가 늘 머리말에 있어서 이 함수가 메뉴를 감추지 않아요.
 * 입력: open — 열면 true
 * 출력: 없음(클래스와 aria 속성, inert만 바꿔요)
 * 실패: 없음
 */
function setMenuOpen(open) {
  menuOpen = open && !desktop.matches;
  header.classList.toggle('menu-open', menuOpen);
  document.documentElement.classList.toggle('menu-overlay-open', menuOpen);
  menuToggle.setAttribute('aria-expanded', String(menuOpen));
  menu.inert = !desktop.matches && !menuOpen;
  main.inert = menuOpen;
  footer.inert = menuOpen;
  hud.inert = menuOpen;

  if (menuOpen) {
    menu.scrollTop = 0;
  }
}

menuToggle.addEventListener('click', () => setMenuOpen(!menuOpen));

// 판 모양의 열림 상태예요. 포인터가 메뉴(이름표 줄과 판) 위에 있거나, 키보드 초점이 메뉴 안에 있으면 열려요.
let megaHover = false;
let megaOpen = false;
// Esc로 닫은 뒤에는 초점이 이름표에 남아 있어도 닫힌 채로 둬요. 포인터가 다시 들어오거나 초점이 다른 곳으로 옮겨 가면 풀려요.
let megaEscaped = null;

function setMegaOpen(open) {
  megaOpen = open && megaMode && desktop.matches;
  menu.classList.toggle('is-open', megaOpen);
  for (const label of groupLabels) {
    if (megaMode) label.setAttribute('aria-expanded', String(megaOpen));
  }
}

function keyboardFocusInMenu() {
  const active = document.activeElement;
  return menu.contains(active) && active.matches(':focus-visible');
}

function syncMega() {
  setMegaOpen(!megaEscaped && (megaHover || keyboardFocusInMenu()));
}

if (megaMode) {
  menu.addEventListener('pointerenter', () => { megaHover = true; megaEscaped = null; syncMega(); });
  menu.addEventListener('pointerleave', () => { megaHover = false; syncMega(); });
  menu.addEventListener('focusin', (event) => {
    if (event.target !== megaEscaped) megaEscaped = null;
    syncMega();
  });
  menu.addEventListener('focusout', () => requestAnimationFrame(syncMega));
  for (const label of groupLabels) {
    label.addEventListener('click', () => {
      megaEscaped = megaOpen ? label : null;
      setMegaOpen(!megaOpen);
    });
  }
}

// 이름표 단추는 판이 있는 넓은 화면에서만 눌러요. 좁은 화면 메뉴에서는 이름표로만 보여요.
function syncMegaLabels() {
  if (!megaMode) return;
  for (const label of groupLabels) label.disabled = !desktop.matches;
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (menuOpen) {
    menuToggle.focus();
    setMenuOpen(false);
  } else if (megaOpen) {
    // 초점이 있던 묶음의 이름표로 초점을 돌려보낸 뒤 판을 닫아요.
    const group = document.activeElement.closest('.menu-group');
    const label = group ? group.querySelector('.group-label') : null;
    megaEscaped = label || true;
    if (label) label.focus();
    megaHover = false;
    setMegaOpen(false);
  }
});

// 화면 폭이 넓은 쪽과 좁은 쪽을 오가면 메뉴 상태를 처음으로 되돌려요. 메뉴 단추가 사라지면 초점을 로고로 옮겨요.
desktop.addEventListener('change', () => {
  const focusWasInMenu = menuOpen && (menu.contains(document.activeElement) || document.activeElement === menuToggle);
  setMenuOpen(false);
  setMegaOpen(false);
  syncMegaLabels();
  if (focusWasInMenu && desktop.matches) document.querySelector('.header-logo').focus();
});

// 한영 전환은 어느 폭에서나 머리말 띠 오른쪽(메뉴 단추 앞)에 둬요.
const langSwitch = document.querySelector('.lang-switch');

function placeLangSwitch() {
  menuToggle.before(langSwitch);
}

desktop.addEventListener('change', placeLangSwitch);
placeLangSwitch();
setMenuOpen(false);
syncMegaLabels();

// 첫 화면 영상 재생기예요. assets/hero-clips.json에 적힌 영상들을 차례대로 이어 틀고, 마지막 다음에는 처음으로 돌아가요.
// video 요소 두 개를 번갈아 써요. 하나는 지금 도는 영상, 다른 하나는 다음 영상을 미리 받아 두는 자리예요.
// 목록을 받기 전과 목록이 잘못됐을 때는 HTML에 적힌 첫 영상 하나만 되풀이해요.
let clipEntries = [{ src: clips[0].dataset.src, feed: null }];
let clipIndex = 0;
let activeSlot = 0;

function playClip(clip) {
  clip.play().catch(() => {
    // 자동 재생이 막히면 이미 표시된 포스터를 그대로 보여 줘요.
  });
}

// 영상 요소에 "목록 위치|파일 주소" 표를 붙여서, 같은 영상을 두 번 받지 않게 해요.
const entryToken = (index) => `${index}|${clipEntries[index].src}`;

function loadInto(clip, index) {
  clip.autoplay = false;
  clip.dataset.entry = entryToken(index);
  clip.src = clipEntries[index].src;
}

// 다음 영상을 빈 자리 요소에 미리 받아 둬요. 이미 받아 둔 영상이면 처음으로 되감기만 해요.
// clipIndex가 -1이면 지금 도는 영상이 목록에 없는 HTML의 첫 영상이라, 목록이 한 줄뿐이어도 그 한 줄을 받아 둬요.
function preloadNext() {
  if (reducedMotion.matches || (clipEntries.length < 2 && clipIndex >= 0)) return;
  const spare = clips[1 - activeSlot];
  const next = (clipIndex + 1) % clipEntries.length;
  if (spare.dataset.entry === entryToken(next)) {
    if (spare.currentTime > 0) spare.currentTime = 0;
    return;
  }
  loadInto(spare, next);
}

for (const [slot, clip] of clips.entries()) {
  clip.addEventListener('playing', () => {
    if (reducedMotion.matches || clip.paused) return;

    // 다음 영상이 실제로 재생될 때 화면을 바꿔 영상 사이에 빈 화면이 보이지 않게 해요.
    for (const item of clips) {
      item.classList.toggle('is-playing', item === clip);
      if (item !== clip) item.pause();
    }
    activeSlot = slot;
    clipIndex = Number.parseInt(clip.dataset.entry, 10);
    preloadNext();
    syncFeed();
  });

  clip.addEventListener('ended', () => {
    if (reducedMotion.matches || slot !== activeSlot) return;
    const spare = clips[1 - slot];
    const next = (clipIndex + 1) % clipEntries.length;
    if (clipEntries.length < 2 && clipIndex >= 0) {
      clip.currentTime = 0;
      playClip(clip);
      return;
    }

    // 다음 영상은 준비가 덜 됐어도 바로 재생을 걸어요. 휴대폰 Safari처럼 재생을 걸기 전에는 미리 받지 않는 브라우저가 있어서,
    // 준비될 때까지 기다리기만 하면 첫 영상만 계속 돌아요. 준비가 덜 됐으면 지금 영상을 한 번 더 틀어 두고,
    // 다음 영상이 실제로 재생되기 시작하면('playing') 그때 화면을 바꿔요.
    if (spare.dataset.entry !== entryToken(next)) loadInto(spare, next);
    if (spare.readyState < HTMLMediaElement.HAVE_FUTURE_DATA || spare.seeking) {
      clip.currentTime = 0;
      playClip(clip);
    }
    playClip(spare);
  });
}

// 목록 한 줄이 쓸 만한지 봐요. src는 assets 안의 mp4 파일 이름, feed는 비어 있지 않은 글자여야 해요.
const validEntry = (entry) => entry !== null && typeof entry === 'object'
  && typeof entry.src === 'string' && /^[A-Za-z0-9._-]+\.mp4$/.test(entry.src)
  && typeof entry.feed === 'string' && entry.feed.trim() !== '';

// 첫 영상이 이미 시작된 뒤에 목록을 받아요. 받지 못하거나 잘못된 목록이면 아무것도 바꾸지 않아요.
function loadClipList() {
  fetch('assets/hero-clips.json')
    .then((response) => (response.ok ? response.json() : null))
    .then((list) => {
      if (!Array.isArray(list) || list.length === 0 || !list.every(validEntry)) return;
      clipEntries = list.map((entry) => ({ src: `assets/${entry.src}`, feed: entry.feed }));
      // 지금 도는 HTML 첫 영상이 목록의 첫 줄과 같으면 목록 1번으로 치고, 다르면 목록 밖(-1)으로 쳐서 끝나면 목록 1번으로 넘어가요.
      const current = clips[activeSlot];
      clipIndex = current.getAttribute('src') === clipEntries[0].src ? 0 : -1;
      current.dataset.entry = clipIndex === 0 ? entryToken(0) : `-1|${current.getAttribute('src')}`;
      if (clips[activeSlot].classList.contains('is-playing')) preloadNext();
      syncFeed();
    })
    .catch(() => {
      // 목록을 읽지 못하면 HTML의 첫 영상을 계속 되풀이해요.
    });
}

function syncHeroPlayback() {
  for (const clip of clips) {
    clip.pause();
    clip.classList.remove('is-playing');
    delete clip.dataset.entry;
    if (clip.hasAttribute('src')) {
      clip.removeAttribute('src');
      clip.load();
    }
  }

  activeSlot = 0;
  clipIndex = 0;
  if (!reducedMotion.matches) {
    loadInto(clips[0], 0);
    playClip(clips[0]);
  }
  syncFeed();
}

const pad = (value, size = 2) => String(value).padStart(size, '0');

// 피드 판독값: 지금 도는 영상의 제품 코드, 목록 안 위치/전체 개수, 그 영상의 재생 시간(분:초.100분의1초)을 보여 줘요.
function syncFeed() {
  // 피드 판독값이 없는 화면(main.html)에서는 아무것도 하지 않아요.
  if (!feedCam) return;
  if (reducedMotion.matches) {
    feedCam.textContent = 'EO · STILL';
    return;
  }

  // 목록 밖의 HTML 첫 영상이 도는 동안(-1)은 제품 코드는 HTML 글자 그대로 두고 위치는 1번으로 보여 줘요.
  const position = Math.max(clipIndex, 0);
  if (clipIndex >= 0 && clipEntries[clipIndex].feed) feedCode.textContent = clipEntries[clipIndex].feed;
  const centiseconds = Math.floor(clips[activeSlot].currentTime * 100);
  feedCam.textContent = `EO · CLIP ${pad(position + 1)}/${pad(clipEntries.length)}`;
  feedTime.textContent = `${pad(Math.floor(centiseconds / 6000))}:${pad(Math.floor(centiseconds / 100) % 60)}.${pad(centiseconds % 100)}`;
}

setInterval(syncFeed, 100);

// 시계 판독값: 방문자의 지금 시각을 한국 표준시로 바꿔 보여 줘요.
const kstTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const kstDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});

function syncClock() {
  const now = new Date();
  clockTime.textContent = kstTime.format(now);
  clockDate.textContent = kstDate.format(now);
}

syncClock();
setInterval(syncClock, 1000);

// 구역 눈금: 화면 높이 38% 선을 지난 마지막 구역을 현재 구역으로 보고, 상자 위치와 aria-current를 옮겨요.
function syncTape() {
  // 한 칸씩 멈추면 패널 위 끝이 머리말 바로 아래(scroll-padding-top)에 오니, 그 조금 아래를 기준선으로 써요.
  const line = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 40;
  let step = 0;
  for (const [index, section] of sections.entries()) {
    if (section.getBoundingClientRect().top <= line) step = index + 1;
  }
  // 맨 아래까지 내리면 마지막 구역이 기준선에 못 미쳐도 마지막 정지점을 가리켜요.
  if (scrollY >= document.documentElement.scrollHeight - innerHeight - 2) step = sections.length;

  tape.dataset.step = String(step);
  for (const [index, link] of tapeLinks.entries()) {
    if (index + 1 === step) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

// 첫 화면 제목의 위 끝이 머리말 아래 끝에 닿으면 머리말 바탕을 검게 하고, 그보다 위로 되돌아가면 투명하게 해요.
// 제목은 콘솔보다 위에 있어서, 한 번 검게 바뀌면 그 아래 어느 위치에서도 검은 채로 남아요.
function syncHeaderSurface() {
  const headlineTop = headline.getBoundingClientRect().top;
  header.classList.toggle('is-solid', headlineTop <= header.getBoundingClientRect().bottom);
}

// 마감 띠가 화면 아래로 들어오기 시작하면 시계를 띠 위로 올려요.
function syncClockDock() {
  hud.classList.toggle('is-docked', footer.getBoundingClientRect().top < innerHeight);
}

// 패널이 피드·시계 밑을 지나가면 그 판독값에 is-covered를 붙여요. 넓은 화면에서는 겹치지 않아서 붙지 않아요.
// 마감 띠와는 시계가 위로 올라가서 겹치지 않으니 패널만 봐요.
const readouts = [document.querySelector('.hud-feed'), document.querySelector('.hud-clock')].filter(Boolean);
const covers = [...document.querySelectorAll('.panel')];

function syncCovered() {
  const boxes = covers.map((el) => el.getBoundingClientRect());
  for (const readout of readouts) {
    const r = readout.getBoundingClientRect();
    const covered = boxes.some((b) => b.left < r.right && r.left < b.right && b.top < r.bottom && r.top < b.bottom);
    readout.classList.toggle('is-covered', covered);
  }
}

function syncScroll() {
  syncHeaderSurface();
  syncTape();
  syncClockDock();
  syncCovered();
}

// 시계가 띠 위로 다 올라간 뒤에 한 번 더 겹침을 확인해요.
document.querySelector('.hud-clock').addEventListener('transitionend', syncCovered);

addEventListener('scroll', syncScroll, { passive: true });
addEventListener('resize', syncScroll);

reducedMotion.addEventListener('change', syncHeroPlayback);
syncHeroPlayback();
loadClipList();
syncScroll();

// 휠을 한 번 굴리면 구역 하나(첫 화면 → 각 패널 → 바닥 띠)만큼만 움직여요.
// 터치와 키보드는 CSS의 scroll-snap이 맡고, 휠만 여기서 다음·이전 멈춤 자리로 보내요.
// 트랙패드는 한 번 밀 때 휠 사건이 여러 번 오니, 움직이는 동안과 멈춘 직후에는 사건을 버려요.
const snapNodes = [...document.querySelectorAll('.hero, .slide, .console > .panel, .closing-strip')];
let snapLockedUntil = 0;

function snapPositions() {
  const maxY = document.documentElement.scrollHeight - innerHeight;
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const ys = snapNodes
    .filter((node) => !node.hidden && node.getClientRects().length > 0)
    .map((node) => {
      if (node.classList.contains('hero')) return 0;
      if (node.classList.contains('closing-strip')) return maxY;
      return Math.min(maxY, Math.max(0, node.getBoundingClientRect().top + scrollY - pad));
    });
  // 80px 안쪽으로 붙은 두 자리는 한 칸으로 합쳐요(마지막 패널과 바닥 띠처럼 거의 같은 자리).
  const sorted = [...new Set(ys.map(Math.round))].sort((a, b) => a - b);
  return sorted.filter((value, index) => index === sorted.length - 1 || sorted[index + 1] - value >= 80);
}

addEventListener('wheel', (event) => {
  if (event.ctrlKey || header.classList.contains('menu-open')) return;
  if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
  event.preventDefault();
  const now = performance.now();
  if (now < snapLockedUntil || Math.abs(event.deltaY) < 2) return;

  const ys = snapPositions();
  const y = scrollY;
  let target;
  if (event.deltaY > 0) target = ys.find((value) => value > y + 4);
  else target = [...ys].reverse().find((value) => value < y - 4);
  if (target === undefined) return;

  snapLockedUntil = now + (reducedMotion.matches ? 250 : 750);
  scrollTo({ top: target, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
}, { passive: false });
