// [예시] 서브 화면(cheonsin.html, company.html)의 동작이에요. 휴대폰·태블릿에서 메뉴 단추로 전체 화면 메뉴를 열고 닫는 것만 맡아요.
// 넓은 화면의 내림 판은 CSS(:hover, :focus-within)만으로 열려요.
const desktop = matchMedia('(min-width: 1024px)');
const header = document.querySelector('.site-header');
const menu = document.querySelector('#site-menu');
const menuToggle = document.querySelector('.menu-toggle');
const main = document.querySelector('main');
const footer = document.querySelector('footer');
let menuOpen = false;

/**
 * 좁은 화면의 전체 화면 메뉴를 열거나 닫아요.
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
}

menuToggle.addEventListener('click', () => setMenuOpen(!menuOpen));
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuOpen) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
desktop.addEventListener('change', () => setMenuOpen(false));
setMenuOpen(false);
