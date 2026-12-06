/* ==========================================================================
   OnMe Motion & Scroll Choreography Engine
   - Top scroll progress hairline
   - Hero kinetic word rotator + crossfading editorial arch + pause/play toggle
   - Scroll-linked OnMe arch mask expansion -> full-bleed manifesto
   - Spotlight Try-On counter-parallax depth
   - Sticky stacking card decks (scale-back + dim as next card glides over)
   - Staggered Emerald lifestyle band parallax
   - Electric Cobalt horizontal editorial lookbook glide
   - Glowing emblem scroll arrival
   - Accessible mobile drawer & waitlist preview modal with Tab focus trap
   - Full prefers-reduced-motion compliance
   ========================================================================== */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const lerp = (a, b, t) => a + (b - a) * t;

/* --------------------------------------------------------------------------
   1. Hero Word Rotator + Editorial Arch Crossfade + Pause/Play Control
   -------------------------------------------------------------------------- */
const words = Array.from(document.querySelectorAll('.word-rotator span'));
const heroImgs = Array.from(document.querySelectorAll('.hero-arch-img'));
const motionToggle = document.getElementById('motionToggle');

let activeIdx = 0;
let motionPaused = prefersReducedMotion;
let cycleTimer = null;

function advanceHeroCycle() {
  if (!words.length) return;
  const prevIdx = activeIdx;
  activeIdx = (activeIdx + 1) % words.length;

  words[prevIdx].classList.remove('is-current');
  words[prevIdx].classList.add('is-leaving');
  setTimeout(() => words[prevIdx].classList.remove('is-leaving'), 540);
  words[activeIdx].classList.add('is-current');

  if (heroImgs.length) {
    heroImgs.forEach((img, i) => {
      img.classList.toggle('is-active', i === activeIdx % heroImgs.length);
    });
  }
}

function startHeroCycle() {
  if (cycleTimer || motionPaused) return;
  cycleTimer = window.setInterval(advanceHeroCycle, 2700);
}

function stopHeroCycle() {
  if (cycleTimer) {
    window.clearInterval(cycleTimer);
    cycleTimer = null;
  }
}

function updateToggleIcon() {
  if (!motionToggle) return;
  motionToggle.setAttribute('aria-pressed', String(motionPaused));
  motionToggle.setAttribute(
    'aria-label',
    motionPaused ? 'Resume hero motion' : 'Pause hero motion'
  );
  motionToggle.innerHTML = motionPaused
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
}

if (motionToggle) {
  updateToggleIcon();
  motionToggle.addEventListener('click', () => {
    motionPaused = !motionPaused;
    updateToggleIcon();
    if (motionPaused) stopHeroCycle();
    else startHeroCycle();
  });
}

if (!motionPaused) {
  startHeroCycle();
}

/* --------------------------------------------------------------------------
   2. Unified 60fps Scroll Choreography Engine
   -------------------------------------------------------------------------- */
const scrollProgressBar = document.querySelector('.scroll-progress');
const heroStage = document.querySelector('.hero-stage');
const heroCopy = document.querySelector('.hero-copy');
const heroFrame = document.querySelector('.hero-arch-frame');
const heroEmblem = document.querySelector('.hero-arch-emblem');
const heroManifesto = document.querySelector('.hero-manifesto');
const spotlightSection = document.getElementById('tryon');
const spotlightBack = document.querySelector('.spotlight-photo-back');
const spotlightFront = document.querySelector('.spotlight-photo-front');
const decks = Array.from(document.querySelectorAll('[data-stack-deck]'));
const lifestyleSection = document.getElementById('everywhere');
const lifestyleCenter = document.querySelector('.lifestyle-item:nth-child(2)');
const lookbookSection = document.getElementById('lookbook');
const lookbookTrack = document.querySelector('.lookbook-track');
const finaleSection = document.getElementById('access');
const emblemGlow = document.querySelector('.emblem-glow');

let rafScheduled = false;

function updateScrollScenes() {
  rafScheduled = false;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isDesktop = vw > 860;

  /* 2A. Scroll Progress Hairline */
  if (scrollProgressBar) {
    const docMax = Math.max(1, document.documentElement.scrollHeight - vh);
    const ratio = clamp(window.scrollY / docMax, 0, 1);
    scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  /* 2B. Hero Arch Mask Expansion */
  if (heroStage && heroFrame && heroCopy && heroManifesto) {
    if (!isDesktop || prefersReducedMotion) {
      heroCopy.style.opacity = '';
      heroCopy.style.transform = '';
      heroFrame.style.width = '';
      heroFrame.style.height = '';
      heroFrame.style.right = '';
      heroFrame.style.borderRadius = '';
      heroManifesto.style.opacity = '0';
    } else {
      const rect = heroStage.getBoundingClientRect();
      const totalScroll = Math.max(1, heroStage.offsetHeight - vh);
      const p = clamp(-rect.top / totalScroll, 0, 1);

      const expandP = clamp(p / 0.55, 0, 1);
      const easedExpand = 1 - Math.pow(1 - expandP, 3);

      const baseWidth = Math.min(vw * 0.44, 530);
      const baseHeight = Math.min(vh * 0.74, 620);
      const wrapW = Math.min(vw * 0.9, 1480);
      const baseRight = Math.max(
        vw * 0.04,
        (vw - wrapW) / 2 + Math.min(48, Math.max(20, vw * 0.035))
      );

      const curW = lerp(baseWidth, vw, easedExpand);
      const curH = lerp(baseHeight, vh, easedExpand);
      const curRight = lerp(baseRight, 0, easedExpand);
      const curTopRadius = lerp(280, 0, easedExpand);
      const curBottomRadius = lerp(28, 0, easedExpand);

      heroFrame.style.width = `${curW}px`;
      heroFrame.style.height = `${curH}px`;
      heroFrame.style.right = `${curRight}px`;
      heroFrame.style.borderRadius = `${curTopRadius}px ${curTopRadius}px ${curBottomRadius}px ${curBottomRadius}px`;

      if (heroEmblem) {
        heroEmblem.style.opacity = String(lerp(0.9, 0.14, easedExpand));
      }

      const copyOut = clamp(p / 0.32, 0, 1);
      heroCopy.style.opacity = String(1 - copyOut);
      heroCopy.style.transform = `translate3d(0, ${-44 * copyOut}px, 0)`;

      const maniIn = clamp((p - 0.46) / 0.32, 0, 1);
      heroManifesto.style.opacity = String(maniIn);
      heroManifesto.style.transform = `translate3d(0, calc(-50% + ${lerp(28, 0, maniIn)}px), 0)`;
    }
  }

  /* 2C. Spotlight Try-On Counter-Parallax */
  if (spotlightSection && spotlightBack && spotlightFront && isDesktop && !prefersReducedMotion) {
    const rect = spotlightSection.getBoundingClientRect();
    const p = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
    const delta = (p - 0.5) * 32;
    spotlightBack.style.transform = `rotate(${(-7 - delta * 0.08).toFixed(2)}deg) translate(-18%, ${(6 + delta * 0.35).toFixed(1)}%)`;
    spotlightFront.style.transform = `rotate(${(5 + delta * 0.08).toFixed(2)}deg) translate(24%, ${(-4 - delta * 0.4).toFixed(1)}%)`;
  }

  /* 2D. Sticky Stacking Card Decks */
  if (isDesktop && !prefersReducedMotion) {
    decks.forEach((deck) => {
      const cards = Array.from(deck.querySelectorAll('.stack-card'));
      cards.forEach((card, i) => {
        const nextCard = cards[i + 1];
        if (!nextCard) {
          card.style.transform = '';
          card.style.filter = '';
          return;
        }
        const cardRect = card.getBoundingClientRect();
        const nextRect = nextCard.getBoundingClientRect();
        const overlap = clamp(
          1 - (nextRect.top - cardRect.top) / Math.max(1, cardRect.height),
          0,
          1
        );
        const scale = lerp(1, 0.925, overlap);
        const bright = lerp(1, 0.7, overlap);
        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.filter = `brightness(${bright.toFixed(3)})`;
      });
    });
  }

  /* 2E. Staggered Emerald Lifestyle Center Parallax */
  if (lifestyleSection && lifestyleCenter && isDesktop && !prefersReducedMotion) {
    const rect = lifestyleSection.getBoundingClientRect();
    const p = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
    const lift = lerp(26, -24, p);
    lifestyleCenter.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0)`;
  }

  /* 2F. Cobalt Lookbook Horizontal Glide */
  if (lookbookSection && lookbookTrack && !prefersReducedMotion) {
    const rect = lookbookSection.getBoundingClientRect();
    const p = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
    const maxShift = Math.max(0, lookbookTrack.scrollWidth - vw + 48);
    const shift = Math.min(maxShift, lerp(0, Math.min(maxShift, 280), p));
    lookbookTrack.style.transform = `translate3d(${-shift.toFixed(1)}px, 0, 0)`;
  }

  /* 2G. Glowing Emblem Scroll Arrival */
  if (finaleSection && emblemGlow && !prefersReducedMotion) {
    const rect = finaleSection.getBoundingClientRect();
    const p = clamp((vh - rect.top) / (vh * 0.9), 0, 1);
    const scale = lerp(0.88, 1.03, p);
    emblemGlow.style.transform = `scale(${scale.toFixed(3)})`;
  }
}

function requestScrollUpdate() {
  if (!rafScheduled) {
    rafScheduled = true;
    window.requestAnimationFrame(updateScrollScenes);
  }
}

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate, { passive: true });
updateScrollScenes();

/* --------------------------------------------------------------------------
   3. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
const menuBtn = document.getElementById('menuBtn');
const mobileDrawer = document.getElementById('mobileDrawer');

if (menuBtn && mobileDrawer) {
  const closeDrawer = () => {
    mobileDrawer.setAttribute('data-open', 'false');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = mobileDrawer.getAttribute('data-open') === 'true';
    mobileDrawer.setAttribute('data-open', String(!isOpen));
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  mobileDrawer.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', closeDrawer);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer.getAttribute('data-open') === 'true') {
      closeDrawer();
      menuBtn.focus();
    }
  });
}

/* --------------------------------------------------------------------------
   4. Waitlist Preview Modal (With Tab Focus Trap; Does NOT send/store data)
   -------------------------------------------------------------------------- */
const modal = document.getElementById('waitlistModal');
const modalClose = document.getElementById('modalClose');
const modalForm = document.getElementById('waitlistForm');
const roleSelect = document.getElementById('waitlistRole');
const emailError = document.getElementById('emailError');
const formNotice = document.getElementById('formNotice');

let lastTrigger = null;

function getFocusableInModal() {
  if (!modal) return [];
  return Array.from(
    modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
}

function openModal(presetRole, trigger) {
  if (!modal) return;
  lastTrigger = trigger || document.activeElement;
  if (roleSelect && presetRole) {
    roleSelect.value = presetRole;
  }
  modal.setAttribute('data-open', 'true');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => modalClose?.focus(), 60);
}

function closeModal() {
  if (!modal) return;
  modal.setAttribute('data-open', 'false');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastTrigger && typeof lastTrigger.focus === 'function') {
    lastTrigger.focus();
  }
}

document.querySelectorAll('[data-open-waitlist]').forEach((btn) => {
  btn.addEventListener('click', () => {
    openModal(btn.getAttribute('data-open-waitlist') || 'shopper', btn);
  });
});

modalClose?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

window.addEventListener('keydown', (e) => {
  if (modal?.getAttribute('data-open') !== 'true') return;

  if (e.key === 'Escape') {
    closeModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusables = getFocusableInModal();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

modalForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!emailError || !formNotice) return;
  emailError.textContent = '';
  formNotice.hidden = false;
  formNotice.textContent =
    'Waitlist is not live yet. Nothing was sent or stored. Sign-ups will open once backend storage and our final Privacy Policy are live.';
});
