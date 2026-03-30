/* ============================================================
   Booking Page JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const roomId = params.get('id') || getBookingData().roomId || 'rm002';
  const room = getRoomById(roomId);

  if (!room) {
    showToast('Room not found. Redirecting...', 'error');
    setTimeout(() => window.location.href = 'rooms.html', 1500);
    return;
  }

  // Merge URL room data into session
  const existing = getBookingData();
  setBookingData({ ...existing, roomId: room.id, pricePerNight: room.price });

  populateBookingSummary(room);
  initDates(room);
  initFormValidation(room);
  initPaymentOptions();
});

// ---- Populate Summary Sidebar ----
function populateBookingSummary(room) {
  const img = document.getElementById('summaryRoomImg');
  if (img) { img.src = room.image; img.alt = room.name; }

  const typeEl = document.getElementById('summaryRoomType');
  if (typeEl) typeEl.textContent = room.typeLabel;

  const nameEl = document.getElementById('summaryRoomName');
  if (nameEl) nameEl.textContent = room.name;

  const amenEl = document.getElementById('summaryAmenities');
  if (amenEl) {
    amenEl.innerHTML = room.amenities.slice(0, 3).map(a => {
      const am = AMENITY_ICONS[a];
      return `<span><i class="fas ${am.icon}"></i> ${am.label}</span>`;
    }).join('');
  }
}

// ---- Init Dates ----
function initDates(room) {
  const booking = getBookingData();
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const checkinInput = document.getElementById('checkinDate');
  const checkoutInput = document.getElementById('checkoutDate');

  if (checkinInput) {
    checkinInput.min = today;
    checkinInput.value = booking.checkin || today;
  }

  if (checkoutInput) {
    checkoutInput.value = booking.checkout || tomorrow.toISOString().split('T')[0];
    checkoutInput.min = checkinInput?.value || today;
  }

  const updatePricing = () => {
    if (!checkinInput?.value || !checkoutInput?.value) return;

    const diff = new Date(checkoutInput.value) - new Date(checkinInput.value);
    const nights = Math.max(1, Math.round(diff / 86400000));
    const roomTotal = nights * room.price;
    const tax = Math.round(roomTotal * 0.18);
    const total = roomTotal + tax;

    setText('summaryCheckin', formatDate(checkinInput.value));
    setText('summaryCheckout', formatDate(checkoutInput.value));
    setText('summaryNights', `${formatPrice(room.price)} × ${nights} night${nights > 1 ? 's' : ''}`);
    setText('summaryRoomTotal', formatPrice(roomTotal));
    setText('summaryTax', formatPrice(tax));
    setText('summaryTotal', formatPrice(total));

    // Update session
    const current = getBookingData();
    setBookingData({ ...current, checkin: checkinInput.value, checkout: checkoutInput.value, nights, total });
  };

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
  updatePricing();
}

function formatDate(str) {
  if (!str) return '—';
  const d = new Date(str);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ---- Form Validation ----
function initFormValidation(room) {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  const inputs = form.querySelectorAll('input[required], select[required]');

  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(input);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    inputs.forEach(input => {
      if (!validateField(input)) valid = false;
    });

    if (!valid) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    // Collect data
    const data = {
      firstName: document.getElementById('firstName')?.value,
      lastName: document.getElementById('lastName')?.value,
      email: document.getElementById('email')?.value,
      phone: document.getElementById('phone')?.value,
      roomId: room.id
    };

    setBookingData({ ...getBookingData(), guestInfo: data });

    // Show confirmation
    showConfirmation();
  });
}

function validateField(input) {
  const val = input.value.trim();
  let isValid = true;
  let message = '';

  if (input.required && !val) {
    isValid = false;
    message = 'This field is required.';
  } else if (input.type === 'email' && val) {
    isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    if (!isValid) message = 'Please enter a valid email address.';
  } else if (input.id === 'phone' && val) {
    // Strip country code (+91 or 91), spaces, hyphens, dots
    const digits = val.replace(/[\s\-.()+]/g, '').replace(/^91/, '');
    isValid = /^[6-9]\d{9}$/.test(digits);
    if (!isValid) message = 'Please enter a valid 10-digit mobile number (e.g. 98765 43210).';
  }

  const wrapper = input.closest('.form-group');
  if (wrapper) {
    let errEl = wrapper.querySelector('.field-error');
    if (!isValid) {
      input.style.borderColor = 'var(--danger)';
      if (!errEl) {
        errEl = document.createElement('p');
        errEl.className = 'field-error';
        errEl.style.cssText = 'color:var(--danger);font-size:0.75rem;margin-top:4px;';
        wrapper.appendChild(errEl);
      }
      errEl.textContent = message;
    } else {
      input.style.borderColor = 'var(--success)';
      errEl?.remove();
    }
  }

  return isValid;
}

// ---- Payment Options ----
function initPaymentOptions() {
  document.querySelectorAll('.payment-option').forEach(option => {
    option.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
      option.querySelector('input[type="radio"]').checked = true;
    });
  });
}

// ---- Show Confirmation ----
function showConfirmation() {
  const formCard = document.querySelector('.booking-form-card');
  const confirmedDiv = document.getElementById('bookingConfirmed');

  if (formCard) formCard.style.display = 'none';
  if (confirmedDiv) {
    confirmedDiv.classList.remove('hidden');

    // Generate booking ref
    const ref = 'HS' + Date.now().toString(36).toUpperCase().slice(-8);
    const refEl = document.getElementById('bookingRef');
    if (refEl) refEl.textContent = ref;

    // Clear booking session
    sessionStorage.removeItem('hs_booking');
  }

  // Update progress steps to done
  document.querySelectorAll('.booking-step').forEach(step => {
    step.classList.remove('active');
    step.classList.add('done');
  });

  showToast('Booking confirmed! 🎉 Have a wonderful stay!', 'success', 6000);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
