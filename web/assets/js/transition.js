/**
 * transition.js — header scroll transition, mobile menu, and the spinning "jump to work" button.
 *
 * On the work page (index.html, also served at /work/) the header starts as the full-screen hero: big white logo on dark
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

/** True while the work-page stop has shrunk the hero away (see initWorkStop). */
let heroCollapsed = false;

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
  const live = hero && !heroCollapsed;
  const end = live ? hero.offsetHeight - navHeight : 1;
  const y = live ? window.scrollY : end;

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

/** Scroll position where the hero transition ends and the work grid starts. */
const workTop = () => hero.offsetHeight - layout().navHeight;

/** Scrolls to the end of the hero, where the work grid starts. Smoothly, or instantly on arrival. */
function scrollToWork(smooth) {
  const to = workTop();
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
  document.querySelectorAll('#button, .nav-links a[href$="#work"], .nav-links a[href="work/"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToWork(true);
    }));
  ['wheel', 'touchstart'].forEach((type) =>
    window.addEventListener(type, () => cancelAnimationFrame(jumpFrame), { passive: true }));

  // Arriving at /work/ (deployed) or index.html#work (local preview), e.g. from the Work link on
  // another page: start right where the work begins, at the intro heading.
  // Repeated on load because the browser's own anchor jump or scroll restore can land after this.
  if (location.hash === '#work' || /\/work\/?$/.test(location.pathname)) {
    history.scrollRestoration = 'manual';
    scrollToWork(false);
    window.addEventListener('load', () => scrollToWork(false));
  }

  initWorkStop();
}

/** Scroll quiet time (ms) after which, past the hero, the stop is put in place. */
const SETTLE = 150;

/** After passing the stop, how far into the grid (fraction of the screen height) re-arms it. */
const REARM = 0.5;

/** A wheel pause longer than this (ms) at the stop means a new scroll gesture, which goes through. */
const NEW_GESTURE_GAP = 150;

/**
 * Once the hero transition has been scrolled through, scrolling back up hard-stops at the start
 * of the work grid; a second attempt goes on into the hero.
 * The stop works by shrinking the hero to the nav bar's height and shifting the scroll position
 * by the same amount: nothing moves on screen, but the work grid is now the top of the page, so
 * nothing (momentum included) can scroll past it. A second attempt restores the hero.
 * States: 'hero' (inside the transition), 'armed' (past it, stop about to be placed),
 * 'stopped' (hero collapsed), 'open' (stop passed; re-arms after REARM of a screen into the grid).
 */
function initWorkStop() {
  let state = 'hero';
  let settleTimer;
  let attempted = false; // the first attempt has already hit the stop
  let touchY = null;
  // Last wheel event, and whether its scroll has started slowing down (momentum).
  let lastWheel = { time: 0, size: 0, slowing: false };

  /** Shrinks the hero away, keeping the view exactly where it is. */
  const collapse = () => {
    const y = window.scrollY - workTop();
    hero.style.height = layout().navHeight + 'px';
    heroCollapsed = true;
    window.scrollTo(0, Math.max(0, y));
    state = 'stopped';
    update();
  };

  /** Restores the hero, keeping the view exactly where it is. */
  const expand = () => {
    const y = window.scrollY;
    hero.style.height = '';
    heroCollapsed = false;
    window.scrollTo(0, y + workTop());
    state = 'open';
    attempted = false;
    update();
  };

  /**
   * Tells a second scroll attempt from the first one's trackpad momentum: a pause, or a scroll
   * speeding up again once the first has started slowing down (start-up acceleration doesn't count).
   */
  const isNewWheelGesture = (e) => {
    const now = performance.now();
    const size = Math.abs(e.deltaY);
    const paused = now - lastWheel.time > NEW_GESTURE_GAP;
    const speedsUp = lastWheel.slowing && size > lastWheel.size * 1.5 + 4;
    lastWheel = { time: now, size, slowing: !paused && (lastWheel.slowing || size < lastWheel.size) };
    return paused || speedsUp;
  };

  /** An upward move at the stop: the first attempt is absorbed, a second one restores the hero. */
  const attemptAtStop = (isNew) => {
    if (state !== 'stopped' || window.scrollY > 0) return;
    if (attempted && isNew) expand();
    else attempted = true;
  };

  window.addEventListener('wheel', (e) => {
    const isNew = isNewWheelGesture(e);
    if (e.deltaY >= 0) return;
    // Still moving when we reach the edge (stop not placed yet): stop right here.
    if (state === 'armed' && window.scrollY + e.deltaY < workTop()) {
      e.preventDefault();
      collapse();
      attempted = true;
      return;
    }
    attemptAtStop(isNew);
  }, { passive: false });

  window.addEventListener('touchstart', (e) => {
    touchY = e.touches[0].clientY;
    attemptAtStop(true);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    const y = e.touches[0].clientY;
    if (touchY !== null && y > touchY) attemptAtStop(false); // finger moving down = scrolling up
    touchY = y;
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'PageUp', 'Home'].includes(e.key)) attemptAtStop(true);
  });

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const top = workTop();
    clearTimeout(settleTimer);
    if (state === 'stopped') {
      if (y <= 0) attempted = true;
      else if (y > window.innerHeight * REARM) attempted = false;
    } else if (state === 'armed') {
      if (y < top - 1) {
        // Moves the wheel handler can't stop (touch momentum): stop as soon as possible.
        collapse();
        attempted = true;
      } else {
        settleTimer = setTimeout(collapse, SETTLE);
      }
    } else if (state === 'hero' && y >= top - 1) {
      state = 'armed';
      settleTimer = setTimeout(collapse, SETTLE);
    } else if (state === 'open') {
      if (y > top + window.innerHeight * REARM) {
        state = 'armed';
        settleTimer = setTimeout(collapse, SETTLE);
      } else if (y < top - 1) {
        state = 'hero';
      }
    }
  }, { passive: true });

  // Keep the collapsed hero matching the nav bar when crossing the mobile breakpoint.
  window.addEventListener('resize', () => {
    if (heroCollapsed) hero.style.height = layout().navHeight + 'px';
  });
}

window.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
window.addEventListener('resize', update);
window.addEventListener('load', update);
// Page scripts fire this after inserting CMS content, since the footer position changes.
window.addEventListener('content-rendered', update);
update();
