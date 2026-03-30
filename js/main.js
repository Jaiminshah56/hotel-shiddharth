/* ============================================================
   Hotel Shiddharth - Main JavaScript
   ============================================================ */

// ---- Page Loader ----
window.addEventListener('load', () => {
  const loader = document.getElementById('pageLoader');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 1400);
  }
});

// ---- Navbar Scroll Behavior ----
const navbar = document.querySelector('.navbar');
if (navbar) {
  const isSolid = navbar.classList.contains('solid');
  window.addEventListener('scroll', () => {
    if (!isSolid) {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }
  });
}

// ---- Mobile Menu Toggle ----
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    }
  });
}

// ---- Set Active Nav Link ----
function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}
setActiveNavLink();

// ---- Scroll Reveal Animation ----
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', initReveal);

// ---- Toast Notifications ----
function showToast(message, type = 'default', duration = 4000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: 'fa-check-circle',
    error: 'fa-times-circle',
    default: 'fa-info-circle'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas ${icons[type] || icons.default} toast-icon"></i>
    <p class="toast-message">${message}</p>
    <button class="toast-close" onclick="closeToast(this)"><i class="fas fa-times"></i></button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function closeToast(btn) {
  const toast = btn.closest('.toast');
  toast.style.animation = 'toastOut 0.3s ease forwards';
  setTimeout(() => toast.remove(), 300);
}

// ---- Wishlist (Local Storage) ----
function getWishlist() {
  return JSON.parse(localStorage.getItem('hs_wishlist') || '[]');
}

function toggleWishlist(roomId, btn) {
  let wishlist = getWishlist();
  const idx = wishlist.indexOf(roomId);

  if (idx === -1) {
    wishlist.push(roomId);
    btn.classList.add('active');
    btn.innerHTML = '<i class="fas fa-heart"></i>';
    showToast('Added to your wishlist!', 'success');
  } else {
    wishlist.splice(idx, 1);
    btn.classList.remove('active');
    btn.innerHTML = '<i class="far fa-heart"></i>';
    showToast('Removed from wishlist.', 'default');
  }

  localStorage.setItem('hs_wishlist', JSON.stringify(wishlist));
}

function applyWishlistState() {
  const wishlist = getWishlist();
  document.querySelectorAll('.room-wishlist').forEach(btn => {
    const roomId = btn.dataset.roomId;
    if (wishlist.includes(roomId)) {
      btn.classList.add('active');
      btn.innerHTML = '<i class="fas fa-heart"></i>';
    }
  });
}

// ---- Room Data ----
const ROOMS = [
  {
    id: 'rm001',
    name: 'Classic Single Room',
    type: 'single',
    typeLabel: 'Single Room',
    price: 2999,
    maxGuests: 1,
    rating: 4.3,
    reviews: 86,
    badge: '',
    available: true,
    description: 'A cozy and well-furnished single room perfect for solo travellers. Features a comfortable bed, modern bathroom, and all essential amenities for a pleasant stay.',
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=900&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=900&q=80',
      'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=900&q=80'
    ],
    amenities: ['wifi','ac','tv','parking','breakfast','safe']
  },
  {
    id: 'rm002',
    name: 'Deluxe King Room',
    type: 'deluxe',
    typeLabel: 'Deluxe Room',
    price: 5499,
    maxGuests: 2,
    rating: 4.7,
    reviews: 142,
    badge: 'popular',
    available: true,
    description: 'Spacious deluxe room with a luxurious king-size bed, elegant decor, and stunning views. Ideal for couples seeking a romantic and premium experience.',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=900&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=900&q=80',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=900&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=900&q=80'
    ],
    amenities: ['wifi','ac','tv','minibar','parking','breakfast','bathtub','safe']
  },
  {
    id: 'rm003',
    name: 'Premium Suite',
    type: 'suite',
    typeLabel: 'Suite',
    price: 9999,
    maxGuests: 4,
    rating: 4.9,
    reviews: 67,
    badge: 'featured',
    available: true,
    description: 'The pinnacle of luxury — a grand suite featuring a separate living area, premium furnishings, a jacuzzi, and breathtaking panoramic views of the city.',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=900&q=80',
      'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=900&q=80',
      'https://images.unsplash.com/photo-1566195992011-5f6b21e539aa?w=900&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900&q=80'
    ],
    amenities: ['wifi','ac','tv','minibar','jacuzzi','parking','breakfast','bathtub','safe','lounge']
  },
  {
    id: 'rm004',
    name: 'Twin Comfort Room',
    type: 'single',
    typeLabel: 'Twin Room',
    price: 3799,
    maxGuests: 2,
    rating: 4.4,
    reviews: 95,
    badge: '',
    available: true,
    description: 'Comfortable twin room with two single beds, perfect for friends or colleagues travelling together. Tastefully decorated with modern amenities.',
    image: 'https://images.unsplash.com/photo-1578898887932-dce23a595ad4?w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1578898887932-dce23a595ad4?w=900&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=900&q=80',
      'https://images.unsplash.com/photo-1617098474201-8f07a3789dc8?w=900&q=80'
    ],
    amenities: ['wifi','ac','tv','parking','breakfast','safe']
  },
  {
    id: 'rm005',
    name: 'Executive Suite',
    type: 'suite',
    typeLabel: 'Suite',
    price: 12999,
    maxGuests: 4,
    rating: 5.0,
    reviews: 34,
    badge: 'featured',
    available: true,
    description: 'Our most exclusive suite offering an unparalleled luxury experience. Features a private butler service, rooftop access, premium amenities, and panoramic city views.',
    image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=900&q=80',
      'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=900&q=80',
      'https://images.unsplash.com/photo-1566195992011-5f6b21e539aa?w=900&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=900&q=80'
    ],
    amenities: ['wifi','ac','tv','minibar','jacuzzi','parking','breakfast','bathtub','safe','lounge','butler']
  },
  {
    id: 'rm006',
    name: 'Deluxe Double Room',
    type: 'deluxe',
    typeLabel: 'Deluxe Room',
    price: 6299,
    maxGuests: 3,
    rating: 4.6,
    reviews: 118,
    badge: 'popular',
    available: false,
    description: 'An elegantly appointed deluxe room with extra space, a queen bed, and a private balcony. Perfect for extended stays or small families.',
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=900&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=900&q=80',
      'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=900&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=900&q=80'
    ],
    amenities: ['wifi','ac','tv','minibar','parking','breakfast','balcony','safe']
  }
];

const AMENITY_ICONS = {
  wifi: { icon: 'fa-wifi', label: 'Free WiFi' },
  ac: { icon: 'fa-snowflake', label: 'Air Conditioning' },
  tv: { icon: 'fa-tv', label: 'Smart TV' },
  minibar: { icon: 'fa-wine-bottle', label: 'Mini Bar' },
  parking: { icon: 'fa-car', label: 'Free Parking' },
  breakfast: { icon: 'fa-coffee', label: 'Breakfast Included' },
  bathtub: { icon: 'fa-bath', label: 'Bathtub' },
  jacuzzi: { icon: 'fa-hot-tub', label: 'Jacuzzi' },
  safe: { icon: 'fa-lock', label: 'In-Room Safe' },
  lounge: { icon: 'fa-couch', label: 'Private Lounge' },
  balcony: { icon: 'fa-door-open', label: 'Private Balcony' },
  butler: { icon: 'fa-concierge-bell', label: 'Butler Service' }
};

// ---- Booking Data ----
function getBookingData() {
  try {
    return JSON.parse(sessionStorage.getItem('hs_booking') || '{}');
  } catch { return {}; }
}

function setBookingData(data) {
  sessionStorage.setItem('hs_booking', JSON.stringify(data));
}

// ---- Format Currency ----
function formatPrice(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}

// ---- Render Stars ----
function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '<i class="fas fa-star"></i>'.repeat(full) +
    (half ? '<i class="fas fa-star-half-alt"></i>' : '') +
    '<i class="far fa-star"></i>'.repeat(empty);
}

// ---- Create Room Card ----
function createRoomCard(room, showDetails = false) {
  const wishlist = getWishlist();
  const isWishlisted = wishlist.includes(room.id);
  const amenityIcons = room.amenities.slice(0, 4).map(a => {
    const am = AMENITY_ICONS[a];
    return `<span class="room-amenity"><i class="fas ${am.icon}"></i>${am.label}</span>`;
  }).join('');

  return `
    <div class="room-card reveal" data-type="${room.type}" data-price="${room.price}" data-id="${room.id}">
      <div class="room-card-image">
        <img src="${room.image}" alt="${room.name}" loading="lazy">
        ${room.badge ? `<span class="room-badge ${room.badge}">${room.badge.charAt(0).toUpperCase() + room.badge.slice(1)}</span>` : ''}
        <button class="room-wishlist ${isWishlisted ? 'active' : ''}" data-room-id="${room.id}"
          onclick="toggleWishlist('${room.id}', this)">
          <i class="${isWishlisted ? 'fas' : 'far'} fa-heart"></i>
        </button>
      </div>
      <div class="room-card-body">
        <p class="room-type-tag"><i class="fas fa-door-open" style="margin-right:4px;font-size:0.65rem;"></i>${room.typeLabel}</p>
        <h3 class="room-name">${room.name}</h3>
        <p class="room-description">${room.description}</p>
        <div class="room-amenities">${amenityIcons}</div>
        <div class="room-card-footer">
          <div class="room-price">
            <span class="price-amount">${formatPrice(room.price)}</span>
            <span class="price-label">per night + taxes</span>
          </div>
          ${showDetails
            ? `<a href="room-details.html?id=${room.id}" class="btn btn-primary btn-sm">View Details <i class="fas fa-arrow-right"></i></a>`
            : `<a href="booking.html?id=${room.id}" class="btn btn-primary btn-sm" ${!room.available ? 'style="opacity:0.5;pointer-events:none;"' : ''}>
                ${room.available ? 'Book Now <i class="fas fa-calendar-check"></i>' : 'Not Available'}
              </a>`
          }
        </div>
      </div>
    </div>
  `;
}

// ---- Get Room by ID ----
function getRoomById(id) {
  return ROOMS.find(r => r.id === id) || null;
}

// Expose globals
window.ROOMS = ROOMS;
window.AMENITY_ICONS = AMENITY_ICONS;
window.showToast = showToast;
window.toggleWishlist = toggleWishlist;
window.getWishlist = getWishlist;
window.applyWishlistState = applyWishlistState;
window.getBookingData = getBookingData;
window.setBookingData = setBookingData;
window.formatPrice = formatPrice;
window.renderStars = renderStars;
window.createRoomCard = createRoomCard;
window.getRoomById = getRoomById;
window.closeToast = closeToast;
