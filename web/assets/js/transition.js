/**
 * transition.js — header scroll transition, mobile menu, and the spinning "jump to work" button.
 *
 * On the work page (index.html) the header starts as the full-screen hero: big white logo on dark
 * brown. Scrolling through the hero shrinks the logo into the top-left corner, fades colors to the
 * light theme, rolls the button off-screen, and fades in the nav.
 * On pages without a #hero (project, about, contact) the header is shown directly in that final,
 * scrolled state.
 */

const hero = document.getElementById('hero');
const heroBlend = document.getElementById('heroBlend');
const header = document.getElementById('header');
const navBg = document.getElementById('navBg');
const button = document.getElementById('button');
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const logo = document.getElementById('logo');
const tagline = document.getElementById('tagline');
const footer = document.querySelector('.footer');

/** Final header sizes (px): nav bar height, its vertical center, and the shrunken logo height. */
const LAYOUTS = {
  desktop: { navHeight: 102, navCenter: 51, logoHeight: 43 },
  mobile: { navHeight: 72, navCenter: 36, logoHeight: 26 },
};
const mobileQuery = window.matchMedia('(max-width: 600px)');

/** Vertical center of the logo letters, as a fraction of the logo's height (used to center it in the nav). */
const LOGO_LETTER_CENTER = 74 / 181;

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const ease = (t) => t * t * (3 - 2 * t);
const layout = () => (mobileQuery.matches ? LAYOUTS.mobile : LAYOUTS.desktop);

/**
 * Applies every scroll-driven style. `y` is how far through the hero we are; without a hero
 * it is pinned to the end so the header renders in its final state.
 */
function update() {
  const { navHeight, navCenter, logoHeight } = layout();
  const end = hero ? hero.offsetHeight - navHeight : 1;
  const y = hero ? window.scrollY : end;

  const p = ease(clamp01(y / end));
  document.documentElement.style.setProperty('--p', p);
  if (heroBlend) heroBlend.style.height = 36 * (1 - p * p) + 'vh';
  navBg.style.opacity = ease(clamp01((y - end * 0.7) / (end * 0.3)));

  if (tagline) tagline.style.opacity = 1 - ease(clamp01(y / (end * 0.25)));

  if (button) {
    const b = ease(clamp01(y / (end * 0.6)));
    const x = (window.innerWidth - button.offsetLeft + 10) * b;
    button.style.transform = `translateX(${x}px) rotate(${x / (button.offsetWidth / 2)}rad)`;
    button.style.visibility = b === 1 ? 'hidden' : '';
  }

  const n = ease(clamp01((y - end * 0.6) / (end * 0.4)));
  nav.style.opacity = n;
  nav.style.visibility = n > 0 ? 'visible' : 'hidden';
  if (n === 0) setMenuOpen(false);
  nav.style.transform = `translateY(calc(-50% + ${12 * (1 - n)}px))`;

  const l = ease(clamp01((y - end * 0.1) / (end * 0.9)));
  const scale = 1 - (1 - logoHeight / logo.offsetHeight) * l;
  const targetTop = navCenter - logoHeight * LOGO_LETTER_CENTER;
  logo.style.transform = `translateY(${(targetTop - logo.offsetTop) * l}px) scale(${scale})`;

  // Once the footer reaches the nav, the header stops being fixed and scrolls away with the page.
  const stop = footer.offsetTop - navHeight;
  const pinned = window.scrollY >= stop;
  header.style.position = pinned ? 'absolute' : '';
  header.style.top = pinned ? stop + 'px' : '';
}

/** Opens or closes the mobile hamburger menu. */
function setMenuOpen(open) {
  nav.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open);
}
navToggle.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
nav.querySelectorAll('.nav-links a').forEach((a) =>
  a.addEventListener('click', () => setMenuOpen(false)));
mobileQuery.addEventListener('change', () => setMenuOpen(false));

/** Duration (ms) of the smooth scroll when the spinning button is clicked. */
const JUMP_DURATION = 1200;
let jumpFrame;

/** Scrolls to the end of the hero, where the work grid starts. Smoothly, or instantly on arrival. */
function scrollToWork(smooth) {
  const to = hero.offsetHeight - layout().navHeight;
  cancelAnimationFrame(jumpFrame);
  if (!smooth) {
    window.scrollTo(0, to);
    return;
  }
  const from = window.scrollY;
  const start = performance.now();
  const step = (now) => {
    const t = ease(clamp01((now - start) / JUMP_DURATION));
    window.scrollTo(0, from + (to - from) * t);
    if (t < 1) jumpFrame = requestAnimationFrame(step);
  };
  jumpFrame = requestAnimationFrame(step);
}

if (hero) {
  // The spinning button and the Work nav link both glide to the work grid.
  document.querySelectorAll('#button, .nav-links a[href$="#work"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToWork(true);
    }));
  ['wheel', 'touchstart'].forEach((type) =>
    window.addEventListener(type, () => cancelAnimationFrame(jumpFrame), { passive: true }));

  // Arriving via index.html#work (Work link on another page): start right where the work begins.
  // Repeated on load because the browser's own anchor jump can land after this script runs.
  if (location.hash === '#work') {
    scrollToWork(false);
    window.addEventListener('load', () => scrollToWork(false));
  }
}

window.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
window.addEventListener('resize', update);
window.addEventListener('load', update);
// Page scripts fire this after inserting CMS content, since the footer position changes.
window.addEventListener('content-rendered', update);
update();
