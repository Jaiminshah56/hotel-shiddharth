/* ============================================================
   Home Page JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
  renderFeaturedRooms();
  initSearchForm();
  initCounters();
});

// ---- Hero Slider ----
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  if (!slides.length) return;

  let current = 0;
  let timer;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
  }

  function autoPlay() {
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(timer);
      goTo(i);
      autoPlay();
    });
  });

  autoPlay();

  // Scroll indicator
  document.querySelector('.hero-scroll')?.addEventListener('click', () => {
    document.querySelector('.search-section')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// ---- Featured Rooms ----
function renderFeaturedRooms() {
  const grid = document.getElementById('featuredRoomsGrid');
  if (!grid) return;

  const featured = ROOMS.filter(r => r.badge === 'featured' || r.badge === 'popular').slice(0, 3);
  grid.innerHTML = featured.map(room => createRoomCard(room, true)).join('');

  // Show cards immediately since they might be in viewport
  setTimeout(() => {
    grid.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    triggerRevealForNewElements();
  }, 100);
}

// ---- Search Form ----
function initSearchForm() {
  const form = document.getElementById('searchForm');
  if (!form) return;

  // Set min dates to today
  const today = new Date().toISOString().split('T')[0];
  const checkin = document.getElementById('checkin');
  const checkout = document.getElementById('checkout');

  if (checkin) {
    checkin.min = today;
    checkin.value = today;
    checkin.addEventListener('change', () => {
      if (checkout && checkout.value <= checkin.value) {
        const next = new Date(checkin.value);
        next.setDate(next.getDate() + 1);
        checkout.value = next.toISOString().split('T')[0];
      }
      if (checkout) checkout.min = checkin.value;
    });
  }

  if (checkout) {
    const nextDay = new Date();
    nextDay.setDate(nextDay.getDate() + 1);
    checkout.min = nextDay.toISOString().split('T')[0];
    checkout.value = nextDay.toISOString().split('T')[0];
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const roomType = document.getElementById('roomType')?.value || '';
    const params = new URLSearchParams({
      checkin: checkin?.value || '',
      checkout: checkout?.value || '',
      type: roomType
    });
    window.location.href = `rooms.html?${params.toString()}`;
  });
}

// ---- Animated Counters ----
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const duration = 1500;
      const start = Date.now();

      const tick = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * ease) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

// ---- Testimonial Slider (touch support) ----
function initTestimonialSlider() {
  const grid = document.querySelector('.testimonials-grid');
  if (!grid) return;

  let startX = 0;
  grid.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  grid.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      grid.scrollBy({ left: diff > 0 ? 300 : -300, behavior: 'smooth' });
    }
  });
}

document.addEventListener('DOMContentLoaded', initTestimonialSlider);

// ---- Trigger scroll reveal for dynamically added elements ----
function triggerRevealForNewElements() {
  const reveals = document.querySelectorAll('.reveal:not(.visible)');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  reveals.forEach(el => observer.observe(el));
}
