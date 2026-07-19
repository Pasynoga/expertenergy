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

// ── Contact form (Formspree AJAX) ──────────────
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const status = document.getElementById('formStatus');
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }
    const btn = contactForm.querySelector('.form-submit');
    const action = contactForm.getAttribute('action') || '';
    status.className = 'form-status';
    status.textContent = 'Надсилаємо…';
    btn.disabled = true;

    // If Formspree not configured yet, fall back to mailto
    if (action.includes('YOUR_FORM_ID')) {
      const d = new FormData(contactForm);
      const body = `Компанія: ${d.get('company')} (код ${d.get('company_code')})\nПредставник: ${d.get('representative')}\nТелефон: ${d.get('phone')}\nEmail: ${d.get('email')}\n\n${d.get('message') || ''}`;
      window.location.href = `mailto:office@expertenergy.com.ua?subject=${encodeURIComponent('Запит з сайту — ' + d.get('company'))}&body=${encodeURIComponent(body)}`;
      status.className = 'form-status ok';
      status.textContent = 'Відкриваємо ваш поштовий застосунок…';
      btn.disabled = false;
      return;
    }

    try {
      const res = await fetch(action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        contactForm.reset();
        status.className = 'form-status ok';
        status.textContent = 'Дякуємо! Ваше повідомлення надіслано.';
      } else {
        throw new Error('bad response');
      }
    } catch (err) {
      status.className = 'form-status err';
      status.textContent = 'Не вдалося надіслати. Напишіть на office@expertenergy.com.ua';
    } finally {
      btn.disabled = false;
    }
  });
}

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

// Show hero immediately (above-the-fold) — main page and platform page
document.querySelectorAll('.hero .reveal, .plat-hero .reveal').forEach(el => el.classList.add('is-visible'));

// Observe the rest
document.querySelectorAll('.reveal:not(.is-visible)').forEach(el => io.observe(el));

// ── Platform: hide video placeholder once real video is ready ──
const platVideo = document.querySelector('.plat-demo video');
const platPlaceholder = document.getElementById('videoPlaceholder');
if (platVideo && platPlaceholder) {
  const hidePlaceholder = () => platPlaceholder.style.display = 'none';
  platVideo.addEventListener('loadeddata', hidePlaceholder);
  platVideo.addEventListener('play', hidePlaceholder);
  // If source fails to load, keep placeholder visible
  platVideo.addEventListener('error', () => { platPlaceholder.style.display = 'flex'; });
}
