/* ───────────────────────────────────────────────
   Expert Energy — interactions
─────────────────────────────────────────────── */

// Year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// ── Top bar background on scroll ───────────────
const topbar = document.getElementById('topbar');
const onScroll = () => {
  if (window.scrollY > 40) topbar.classList.add('is-scrolled');
  else topbar.classList.remove('is-scrolled');
};
window.addEventListener('scroll', onScroll, {passive: true});
onScroll();

// ── Mobile menu toggle ─────────────────────────
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
function setMenu(open) {
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  mobileMenu.classList.toggle('is-open', open);
  mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  document.body.style.overflow = open ? 'hidden' : '';
}
navToggle.addEventListener('click', () => {
  setMenu(!mobileMenu.classList.contains('is-open'));
});
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ── Active section highlight in nav ────────────
const sections = ['home','experience','services','expertise','details','software','contact']
  .map(id => document.getElementById(id))
  .filter(Boolean);
const navLinks = document.querySelectorAll('.nav a');
const linkById = {};
navLinks.forEach(a => { linkById[a.getAttribute('href').slice(1)] = a; });

const sectIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const id = e.target.id;
      navLinks.forEach(a => a.classList.remove('is-active'));
      if (linkById[id]) linkById[id].classList.add('is-active');
    }
  });
}, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
sections.forEach(s => sectIO.observe(s));

// Reveal-on-scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      // Stagger items within the same target group slightly
      const peers = Array.from(e.target.parentElement?.querySelectorAll(':scope > .reveal') || []);
      const idx = peers.indexOf(e.target);
      const delay = idx > -1 ? Math.min(idx * 80, 240) : 0;
      e.target.style.setProperty('--delay', delay + 'ms');
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

// Show hero immediately (above-the-fold)
document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('is-visible'));

// Observe the rest
document.querySelectorAll('.reveal:not(.is-visible)').forEach(el => io.observe(el));
