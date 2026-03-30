/* ============================================================
   Room Details JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const roomId = params.get('id') || 'rm002';
  const room = getRoomById(roomId);

  if (!room) {
    document.body.innerHTML = '<div style="text-align:center;padding:100px;font-family:sans-serif"><h2>Room not found</h2><a href="rooms.html">← Back to Rooms</a></div>';
    return;
  }

  populateRoomDetails(room);
  initGallery(room);
  initBookingSidebar(room);
  renderSimilarRooms(room);
  initWishlistBtn(room);
});

// ---- Populate Room Details ----
function populateRoomDetails(room) {
  // Page title and breadcrumb
  document.title = `${room.name} | Hotel Shiddharth`;
  const pageTitle = document.getElementById('pageTitle');
  if (pageTitle) pageTitle.textContent = room.name;

  const breadcrumbRoom = document.getElementById('breadcrumbRoom');
  if (breadcrumbRoom) breadcrumbRoom.textContent = room.name;

  // Tags
  const typeTag = document.getElementById('roomTypeTag');
  if (typeTag) typeTag.textContent = room.typeLabel;

  const statusTag = document.getElementById('roomStatusTag');
  if (statusTag) {
    statusTag.textContent = room.available ? '✓ Available' : '✗ Fully Booked';
    statusTag.className = `tag-pill ${room.available ? 'status-available' : 'status-booked'}`;
  }

  // Title & rating
  const titleEl = document.getElementById('roomDetailTitle');
  if (titleEl) titleEl.textContent = room.name;

  const ratingEl = document.getElementById('roomRating');
  if (ratingEl) ratingEl.innerHTML = `
    <span class="stars">${renderStars(room.rating)}</span>
    <span class="rating-num">${room.rating}</span>
    <span class="rating-count">(${room.reviews} reviews)</span>
  `;

  // Description
  const descEl = document.getElementById('roomDescription');
  if (descEl) descEl.textContent = room.description;

  // Amenities
  const amenitiesGrid = document.getElementById('amenitiesGrid');
  if (amenitiesGrid) {
    amenitiesGrid.innerHTML = room.amenities.map(a => {
      const am = AMENITY_ICONS[a];
      return `<div class="amenity-item"><i class="fas ${am.icon}"></i><span>${am.label}</span></div>`;
    }).join('');
  }

  // Sidebar price
  const sidebarPrice = document.getElementById('sidebarPrice');
  if (sidebarPrice) sidebarPrice.textContent = formatPrice(room.price);

  // Book Now button
  const bookBtn = document.getElementById('bookNowBtn');
  if (bookBtn) {
    if (!room.available) {
      bookBtn.textContent = 'Not Available';
      bookBtn.disabled = true;
      bookBtn.style.opacity = '0.5';
    } else {
      bookBtn.addEventListener('click', () => {
        const checkin = document.getElementById('sidebarCheckin')?.value;
        const checkout = document.getElementById('sidebarCheckout')?.value;
        const guests = document.getElementById('guestCount')?.textContent || 1;

        if (!checkin || !checkout) {
          showToast('Please select your check-in and check-out dates.', 'error');
          return;
        }

        setBookingData({
          roomId: room.id,
          checkin,
          checkout,
          guests: parseInt(guests),
          pricePerNight: room.price
        });

        showToast('Redirecting to booking...', 'success');
        setTimeout(() => window.location.href = `booking.html?id=${room.id}`, 600);
      });
    }
  }
}

// ---- Gallery ----
function initGallery(room) {
  const mainImg = document.getElementById('galleryMain');
  const thumbsContainer = document.getElementById('galleryThumbs');
  if (!mainImg || !thumbsContainer) return;

  let currentIndex = 0;

  // Render thumbs
  thumbsContainer.innerHTML = room.gallery.map((src, i) => `
    <div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
      <img src="${src}" alt="${room.name} image ${i + 1}" loading="lazy">
    </div>
  `).join('');

  // Main image (set first)
  mainImg.src = room.gallery[0];
  mainImg.alt = room.name;

  function goToSlide(index) {
    currentIndex = (index + room.gallery.length) % room.gallery.length;
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.src = room.gallery[currentIndex];
      mainImg.style.opacity = '1';
    }, 200);

    document.querySelectorAll('.gallery-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === currentIndex);
    });
  }

  // Thumb clicks
  thumbsContainer.querySelectorAll('.gallery-thumb').forEach(thumb => {
    thumb.addEventListener('click', () => goToSlide(parseInt(thumb.dataset.index)));
  });

  // Nav buttons
  document.getElementById('galleryPrev')?.addEventListener('click', () => goToSlide(currentIndex - 1));
  document.getElementById('galleryNext')?.addEventListener('click', () => goToSlide(currentIndex + 1));

  // Keyboard nav
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goToSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') goToSlide(currentIndex + 1);
  });
}

// ---- Booking Sidebar ----
function initBookingSidebar(room) {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const checkinInput = document.getElementById('sidebarCheckin');
  const checkoutInput = document.getElementById('sidebarCheckout');
  const guestCount = document.getElementById('guestCount');

  if (checkinInput) {
    checkinInput.min = today;
    checkinInput.value = today;
  }

  if (checkoutInput) {
    checkoutInput.min = tomorrowStr;
    checkoutInput.value = tomorrowStr;
  }

  // Pre-fill from session
  const booking = getBookingData();
  if (booking.checkin && checkinInput) checkinInput.value = booking.checkin;
  if (booking.checkout && checkoutInput) checkoutInput.value = booking.checkout;
  if (booking.guests && guestCount) guestCount.textContent = booking.guests;

  function calcNights() {
    if (!checkinInput?.value || !checkoutInput?.value) return 1;
    const diff = new Date(checkoutInput.value) - new Date(checkinInput.value);
    return Math.max(1, Math.round(diff / 86400000));
  }

  function updatePricing() {
    const nights = calcNights();
    const total = nights * room.price;
    const tax = Math.round(total * 0.18);

    const nightsLabel = document.getElementById('nightsLabel');
    const roomCost = document.getElementById('roomCost');
    const taxCost = document.getElementById('taxCost');
    const totalCost = document.getElementById('totalCost');

    if (nightsLabel) nightsLabel.textContent = `${formatPrice(room.price)} × ${nights} night${nights > 1 ? 's' : ''}`;
    if (roomCost) roomCost.textContent = formatPrice(total);
    if (taxCost) taxCost.textContent = formatPrice(tax);
    if (totalCost) totalCost.textContent = formatPrice(total + tax);
  }

  checkinInput?.addEventListener('change', () => {
    if (checkoutInput && checkoutInput.value <= checkinInput.value) {
      const next = new Date(checkinInput.value);
      next.setDate(next.getDate() + 1);
      checkoutInput.value = next.toISOString().split('T')[0];
    }
    if (checkoutInput) checkoutInput.min = checkinInput.value;
    updatePricing();
  });

  checkoutInput?.addEventListener('change', updatePricing);

  // Guest counter
  document.getElementById('guestMinus')?.addEventListener('click', () => {
    if (guestCount) {
      const val = Math.max(1, parseInt(guestCount.textContent) - 1);
      guestCount.textContent = val;
    }
  });

  document.getElementById('guestPlus')?.addEventListener('click', () => {
    if (guestCount) {
      const val = Math.min(room.maxGuests, parseInt(guestCount.textContent) + 1);
      guestCount.textContent = val;
    }
  });

  updatePricing();
}

// ---- Similar Rooms ----
function renderSimilarRooms(currentRoom) {
  const grid = document.getElementById('similarRoomsGrid');
  if (!grid) return;

  const similar = ROOMS
    .filter(r => r.id !== currentRoom.id && r.type === currentRoom.type)
    .slice(0, 3);

  const fallback = ROOMS.filter(r => r.id !== currentRoom.id).slice(0, 3);

  grid.innerHTML = (similar.length ? similar : fallback)
    .map(room => createRoomCard(room, true)).join('');

  applyWishlistState();
  document.querySelectorAll('.reveal').forEach(el => {
    setTimeout(() => el.classList.add('visible'), 50);
  });
}

// ---- Wishlist button in details header ----
function initWishlistBtn(room) {
  const btn = document.getElementById('wishlistBtn');
  if (!btn) return;

  const wishlist = getWishlist();
  if (wishlist.includes(room.id)) {
    btn.classList.add('active');
    btn.innerHTML = '<i class="fas fa-heart"></i> Saved';
  }

  btn.addEventListener('click', () => {
    toggleWishlist(room.id, btn);
    if (getWishlist().includes(room.id)) {
      btn.innerHTML = '<i class="fas fa-heart"></i> Saved';
    } else {
      btn.innerHTML = '<i class="far fa-heart"></i> Save';
    }
  });
}
