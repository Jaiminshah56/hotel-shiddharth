/* ============================================================
   Rooms Listing JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initFilters();
  renderRooms();
  initViewToggle();
  initMobileFilter();
  parseURLParams();
});

let activeFilters = {
  types: [],
  maxPrice: 15000,
  minRating: 0,
  sort: 'recommended'
};

// ---- Parse URL Params ----
function parseURLParams() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get('type');
  if (type) {
    activeFilters.types = [type];
    const checkbox = document.querySelector(`.filter-checkbox input[value="${type}"]`);
    if (checkbox) checkbox.checked = true;
  }
}

// ---- Render Rooms ----
function renderRooms() {
  const grid = document.getElementById('roomsGrid');
  if (!grid) return;

  let filtered = filterRooms(ROOMS);

  const countEl = document.getElementById('roomsCount');
  if (countEl) countEl.textContent = filtered.length;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="no-results" style="grid-column:1/-1">
        <i class="fas fa-search"></i>
        <h3>No rooms found</h3>
        <p>Try adjusting your filters to see more results.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(room => createRoomCard(room, true)).join('');
  applyWishlistState();

  // Re-init scroll reveal for newly added cards
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.08}s`;
    setTimeout(() => el.classList.add('visible'), 50);
  });
}

// ---- Filter Logic ----
function filterRooms(rooms) {
  return rooms
    .filter(room => {
      if (activeFilters.types.length > 0 && !activeFilters.types.includes(room.type)) return false;
      if (room.price > activeFilters.maxPrice) return false;
      if (room.rating < activeFilters.minRating) return false;
      return true;
    })
    .sort((a, b) => {
      switch (activeFilters.sort) {
        case 'price_asc': return a.price - b.price;
        case 'price_desc': return b.price - a.price;
        case 'rating': return b.rating - a.rating;
        default: return (b.badge ? 1 : 0) - (a.badge ? 1 : 0);
      }
    });
}

// ---- Init Filters ----
function initFilters() {
  // Type checkboxes
  document.querySelectorAll('.filter-checkbox input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const checked = [...document.querySelectorAll('.filter-checkbox input:checked')].map(c => c.value);
      activeFilters.types = checked;
      renderRooms();
    });
  });

  // Price slider
  const priceSlider = document.getElementById('priceSlider');
  const priceDisplay = document.getElementById('priceDisplay');
  if (priceSlider) {
    priceSlider.addEventListener('input', () => {
      activeFilters.maxPrice = parseInt(priceSlider.value);
      if (priceDisplay) priceDisplay.textContent = '₹' + parseInt(priceSlider.value).toLocaleString('en-IN');
      renderRooms();
    });
  }

  // Star rating buttons
  document.querySelectorAll('.star-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = parseFloat(btn.dataset.rating);
      if (activeFilters.minRating === val) {
        activeFilters.minRating = 0;
        document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('active'));
      } else {
        activeFilters.minRating = val;
        document.querySelectorAll('.star-btn').forEach(b => {
          b.classList.toggle('active', parseFloat(b.dataset.rating) <= val);
        });
      }
      renderRooms();
    });
  });

  // Sort Select
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      activeFilters.sort = sortSelect.value;
      renderRooms();
    });
  }

  // Reset button
  document.getElementById('filterReset')?.addEventListener('click', () => {
    activeFilters = { types: [], maxPrice: 15000, minRating: 0, sort: 'recommended' };
    document.querySelectorAll('.filter-checkbox input').forEach(cb => cb.checked = false);
    if (priceSlider) { priceSlider.value = 15000; }
    if (priceDisplay) priceDisplay.textContent = '₹15,000';
    document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('active'));
    if (sortSelect) sortSelect.value = 'recommended';
    renderRooms();
    showToast('Filters reset!', 'default');
  });
}

// ---- View Toggle ----
function initViewToggle() {
  const grid = document.getElementById('roomsGrid');
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (btn.dataset.view === 'list') {
        grid?.classList.add('list-view');
      } else {
        grid?.classList.remove('list-view');
      }
    });
  });
}

// ---- Mobile Filter Toggle ----
function initMobileFilter() {
  const btn = document.getElementById('filterToggleBtn');
  const sidebar = document.querySelector('.filter-sidebar');
  if (btn && sidebar) {
    btn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      btn.innerHTML = sidebar.classList.contains('open')
        ? '<i class="fas fa-times"></i> Close Filters'
        : '<i class="fas fa-sliders-h"></i> Filters';
    });
  }
}
