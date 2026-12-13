const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const selectedPackageNote = document.getElementById('selectedPackageNote');
const yearEl = document.getElementById('year');

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Mobile navigation toggle
if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isExpanded));
    navMenu.classList.toggle('is-open', !isExpanded);
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('is-open');
    });
  });
}

// Package selection feedback
document.querySelectorAll('[data-package]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const pkg = btn.getAttribute('data-package');
    if (pkg && selectedPackageNote) {
      selectedPackageNote.textContent = `Selected package: ${pkg} Tier — ready for your custom estimate.`;
    }
  });
});

// Graceful SVG placeholder fallback if external image fails to load
document.querySelectorAll('img').forEach((img) => {
  img.addEventListener(
    'error',
    () => {
      const label = encodeURIComponent(img.alt || 'Aurelia Events');
      img.src = `data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'%3E%3Crect width='800' height='500' fill='%23ebe4d8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%238c6932' font-family='Georgia, serif' font-size='26'%3E${label}%3C/text%3E%3C/svg%3E`;
    },
    { once: true }
  );
});