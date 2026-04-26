/* ============================================
   CUSTOM CURSOR – Hotel Shiddharth (Premium)
   ============================================
   Dual-layer cursor with smooth trailing,
   hover effects, click feedback & input detection.
   ============================================ */

(function () {
  "use strict";

  /* ---- Touch-device bail-out ---- */
  const isTouchDevice =
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches;

  if (isTouchDevice) return;

  /* ---- Create elements ---- */
  const ring = document.createElement("div");
  ring.classList.add("cursor-ring");

  const dot = document.createElement("div");
  dot.classList.add("cursor-dot");

  document.body.appendChild(ring);
  document.body.appendChild(dot);

  /* ---- State ---- */
  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let dotX = -100;
  let dotY = -100;
  let isVisible = false;
  let rafId = null;

  /* ---- Lerp speed (0 = no follow, 1 = instant) ---- */
  const RING_SPEED = 0.15;
  const DOT_SPEED = 0.45;

  /* ---- Selectors for interactive elements ---- */
  const INTERACTIVE_SELECTOR =
    'a, button, [role="button"], .btn, .nav-cta, .hamburger, ' +
    ".room-card, .offer-card, .feature-card, .testimonial-card, " +
    ".footer-social-btn, .hero-dot, .gallery-nav-btn, .view-btn, " +
    ".filter-checkbox, .star-btn, .payment-option, .auth-tab, " +
    ".social-btn, .guest-btn, .toggle-password, label[for], " +
    '[type="submit"], select';

  const TEXT_SELECTOR =
    'input[type="text"], input[type="email"], input[type="password"], ' +
    'input[type="tel"], input[type="search"], input[type="url"], ' +
    'input[type="number"], textarea, [contenteditable="true"]';

  /* ---- Animation loop ---- */
  function lerp(a, b, n) {
    return a + (b - a) * n;
  }

  function animate() {
    ringX = lerp(ringX, mouseX, RING_SPEED);
    ringY = lerp(ringY, mouseY, RING_SPEED);
    dotX = lerp(dotX, mouseX, DOT_SPEED);
    dotY = lerp(dotY, mouseY, DOT_SPEED);

    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;

    rafId = requestAnimationFrame(animate);
  }

  /* ---- Mouse movement ---- */
  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!isVisible) {
      isVisible = true;
      ring.classList.remove("is-hidden");
      dot.classList.remove("is-hidden");
    }
  });

  /* ---- Mouse enter / leave page ---- */
  document.addEventListener("mouseenter", function () {
    ring.classList.remove("is-hidden");
    dot.classList.remove("is-hidden");
    isVisible = true;
  });

  document.addEventListener("mouseleave", function () {
    ring.classList.add("is-hidden");
    dot.classList.add("is-hidden");
    isVisible = false;
  });

  /* ---- Click feedback ---- */
  document.addEventListener("mousedown", function () {
    ring.classList.add("is-active");
    dot.classList.add("is-active");
  });

  document.addEventListener("mouseup", function () {
    ring.classList.remove("is-active");
    dot.classList.remove("is-active");
  });

  /* ---- Hover detection (event delegation) ---- */
  document.addEventListener(
    "mouseover",
    function (e) {
      const target = e.target;

      if (target.closest(TEXT_SELECTOR)) {
        ring.classList.add("is-text");
        dot.classList.add("is-text");
        ring.classList.remove("is-hover");
        dot.classList.remove("is-hover");
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        ring.classList.add("is-hover");
        dot.classList.add("is-hover");
        ring.classList.remove("is-text");
        dot.classList.remove("is-text");
      }
    },
    true
  );

  document.addEventListener(
    "mouseout",
    function (e) {
      const target = e.target;

      if (target.closest(TEXT_SELECTOR)) {
        ring.classList.remove("is-text");
        dot.classList.remove("is-text");
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        ring.classList.remove("is-hover");
        dot.classList.remove("is-hover");
      }
    },
    true
  );

  /* ---- Kick off ---- */
  ring.classList.add("is-hidden");
  dot.classList.add("is-hidden");
  rafId = requestAnimationFrame(animate);
})();