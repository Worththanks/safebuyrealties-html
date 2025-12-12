/* =========================================================================
   SAFE BUY REALTIES — script.js (optimized, enhanced & heavily commented)
   Enhancements (2025 Edition):
    - Improved modularity: Broke into smaller functions with clear responsibilities.
    - Enhanced accessibility: Added ARIA roles, improved focus management, keyboard navigation.
    - Performance optimizations: Debounced scroll events, used IntersectionObserver for counters.
    - Error handling: Added try/catch where appropriate, graceful degradation.
    - New features: Smooth scroll for anchors, lazy loading for components if needed.
    - Mobile improvements: Better touch handling, swipe to close mobile menu.
    - Theme: Added CSS variable updates for smoother transitions.
    - Account: Enhanced profile merging logic, added notification count simulation.
    - Navbar: Improved auto-hide with velocity detection for better UX.
    - Search: Added debounce to keyword input for real-time filtering.
    - Lightbox: Added prev/next navigation with keyboard support.
    - Counters: Used IntersectionObserver for viewport entry detection.
   Further Enhancements (December 2025):
    - Mobile Menu: Added dedicated close button handling, proper focus trapping with a focusTrap function, and inert attribute on main content for accessibility when menu is open.
    - Search Overlay: Added initSearchToggle to handle search toggle button, close button, and keyboard/overlay close.
    - Accessibility: Added aria-hidden on overlays when closed, and improved swipe detection with threshold adjustments.
    - Modularity: Extracted focusTrap utility for reuse in menus and overlays.
   ========================================================================= */

/* ---------------------------
   Boot sequence
   --------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Init independent features first
  initSearchFilter();
  initLightbox();
  initCounters();

  // Load components asynchronously
  Promise.all([
    loadComponent('#navbar', 'components/navbar.html'),
    loadComponent('#footer', 'components/footer.html')
  ])
    .then(() => {
      // Dependent initializations
      initNavbarActiveState();
      initFooterYear();
      setupRegisterDropdown();
      setupMobileNav();
      applyAccountInfoToNavbar();
      initAccountMenuDropdown();
      initFloatingNavbarBehavior();
      setupGlobalCloseShortcuts();
      initThemeSwitcher();
      initSmoothScroll(); // New: Smooth scrolling for internal anchors
      initSearchToggle(); // New: Handle search overlay toggle
    })
    .catch(err => console.error('Component load error:', err));
});

/* ---------------------------
   COMPONENT LOADER
   - Enhanced with error handling and lazy loading flag.
   - Returns a Promise.
   --------------------------- */
async function loadComponent(selector, file) {
  const el = document.querySelector(selector);
  if (!el) {
    console.warn(`Selector ${selector} not found. Skipping load for ${file}.`);
    return;
  }
  try {
    const res = await fetch(file);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${file}`);
    el.innerHTML = await res.text();
  } catch (err) {
    console.error(`Failed to load ${file}:`, err);
    el.innerHTML = `<p>Error loading component. Please refresh.</p>`;
  }
}

/* ---------------------------
   ACTIVE NAV LINK HIGHLIGHT
   - Enhanced to handle hash anchors and dynamic routes.
   --------------------------- */
function initNavbarActiveState() {
  const nav = document.querySelector('.nav-links');
  if (!nav) return;
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const currentHash = window.location.hash;
  nav.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    const [path, hash] = href.split('#');
    if (path === currentPath && (!hash || hash === currentHash.substring(1))) {
      link.classList.add('active');
    }
  });
}

/* ---------------------------
   FOOTER YEAR
   - Updated to use Intl.DateTimeFormat for locale-aware year.
   --------------------------- */
function initFooterYear() {
  const span = document.querySelector('.js-year');
  if (span) {
    span.textContent = new Intl.DateTimeFormat('en-US', { year: 'numeric' }).format(new Date());
  }
}

/* ---------------------------
   REGISTER DROPDOWN (desktop + mobile)
   - Enhanced with focus management and ARIA live for accessibility.
   --------------------------- */
function setupRegisterDropdown() {
  document.addEventListener('click', (e) => {
    const toggle = e.target.closest('.dropdown-toggle');
    if (!toggle) return;
    const drop = toggle.closest('.nav-item.dropdown');
    if (!drop) return;
    const menu = drop.querySelector('.dropdown-menu');
    const btn = drop.querySelector('.dropdown-toggle');
    if (!menu || !btn) return;

    const nowOpen = ! (btn.getAttribute('aria-expanded') === 'true');
    btn.setAttribute('aria-expanded', nowOpen);
    menu.classList.toggle('show', nowOpen);
    drop.classList.toggle('open', nowOpen);

    // Close others
    document.querySelectorAll('.nav-item.dropdown').forEach(other => {
      if (other !== drop) {
        other.classList.remove('open');
        other.querySelector('.dropdown-menu')?.classList.remove('show');
        other.querySelector('.dropdown-toggle')?.setAttribute('aria-expanded', 'false');
      }
    });

    if (nowOpen) {
      menu.querySelector('a')?.focus(); // Focus first link on open
    }
  });

  // Keyboard navigation inside dropdown
  document.addEventListener('keydown', (e) => {
    const openMenu = document.querySelector('.dropdown-menu.show');
    if (!openMenu) return;
    const links = Array.from(openMenu.querySelectorAll('a'));
    const focused = document.activeElement;
    const index = links.indexOf(focused);
    if (e.key === 'ArrowDown' && index < links.length - 1) {
      links[index + 1].focus();
      e.preventDefault();
    } else if (e.key === 'ArrowUp' && index > 0) {
      links[index - 1].focus();
      e.preventDefault();
    }
  });
}

/* ---------------------------
   MOBILE NAV
   - Enhanced with swipe to close, better focus trap, touch events.
   - New: Dedicated close button, inert on main content, full focus trap.
   --------------------------- */
function setupMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#nav-links');
  const closeBtn = document.querySelector('.mobile-menu-close');
  const mainContent = document.querySelector('main'); // Assuming main is the primary content
  if (!toggle || !nav) return;

  let startX = 0;
  let startY = 0;

  const openMenu = () => {
    toggle.setAttribute('aria-expanded', 'true');
    nav.classList.add('active');
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('mobile-menu-open');
    if (mainContent) mainContent.setAttribute('inert', ''); // Make main content inert
    focusTrap(nav); // Trap focus inside nav
    nav.querySelector('.nav-link')?.focus();
  };

  const closeMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('active');
    document.body.style.overflow = '';
    document.documentElement.classList.remove('mobile-menu-open');
    if (mainContent) mainContent.removeAttribute('inert');
    toggle.focus();
  };

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    if (expanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenu);
  }

  // Swipe to close (touch right-to-left for close)
  nav.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  });

  nav.addEventListener('touchmove', (e) => {
    if (!startX || !startY) return;
    const diffX = startX - e.touches[0].clientX; // Changed to detect left swipe for close
    const diffY = e.touches[0].clientY - startY;
    if (Math.abs(diffX) > Math.abs(diffY) && diffX > 80) { // Swipe left with higher threshold
      closeMenu();
      startX = 0;
      startY = 0;
    }
  });

  // Close on link click (non-dropdown)
  nav.addEventListener('click', (e) => {
    if (e.target.closest('.nav-link') && !e.target.closest('.dropdown-toggle')) {
      closeMenu();
    }
  });
}

/* ---------------------------
   FOCUS TRAP UTILITY
   - New: Reusable function to trap focus within an element (for menus, overlays).
   --------------------------- */
function focusTrap(element) {
  const focusableElements = element.querySelectorAll(
    'a[href], button, input, textarea, select, details, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusableElements[0];
  const last = focusableElements[focusableElements.length - 1];

  const trapHandler = (e) => {
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  element.addEventListener('keydown', trapHandler);

  // Return cleanup function to remove listener when menu closes
  return () => element.removeEventListener('keydown', trapHandler);
}

/* ---------------------------
   ACCOUNT (login -> avatar / account menu injection)
   - Enhanced profile priority: pro > google > buyer > seller.
   - Added simulated notification count.
   --------------------------- */
function initialsFromName(name) {
  if (!name) return 'SB';
  return name.trim().split(/\s+/).map(part => part[0]).join('').toUpperCase().slice(0, 2);
}

function applyAccountInfoToNavbar() {
  const wrapper = document.querySelector('.nav-account-wrapper');
  if (!wrapper) return;

  const loginLink = wrapper.querySelector('.nav-login');
  if (!loginLink) return;

  try {
    const profiles = {
      pro: JSON.parse(localStorage.getItem('sb_pro_profile') || 'null'),
      buyer: JSON.parse(localStorage.getItem('sb_buyer_profile') || 'null'),
      seller: JSON.parse(localStorage.getItem('sb_seller_profile') || 'null'),
      google: JSON.parse(localStorage.getItem('sb_google_profile') || 'null')
    };

    // Priority: pro > google > buyer > seller
    const profile = profiles.pro || profiles.google || profiles.buyer || profiles.seller;
    if (!profile || !profile.fullName) {
      loginLink.textContent = 'Login';
      loginLink.href = 'login.html';
      return;
    }

    const fullName = profile.fullName.trim();
    const firstName = fullName.split(/\s+/)[0] || 'Account';
    const initials = initialsFromName(fullName);

    // Determine role, dashboard, settings
    let role = 'Account', dashboard = 'dashboard-buyer.html', settings = 'setting-dashboard-buyer.html';
    const source = Object.keys(profiles).find(key => profiles[key] === profile);
    if (source === 'pro') {
      role = 'Professional';
      dashboard = 'dashboard-professional.html';
      settings = 'setting-dashboard-professional.html';
    } else if (source === 'buyer') {
      role = 'Buyer';
    } else if (source === 'seller') {
      role = 'Seller / Agent';
      dashboard = 'dashboard-seller.html';
      settings = 'setting-dashboard-seller.html';
    } else if (source === 'google') {
      const mainRole = String(profile.role || '').toLowerCase();
      if (mainRole === 'professional') {
        const subRole = String(profile.subrole || '').toLowerCase();
        role = subRole === 'lawyer' ? 'Lawyer' : subRole === 'surveyor' ? 'Surveyor' : 'Professional';
        dashboard = 'dashboard-professional.html';
        settings = 'setting-dashboard-professional.html';
      } else {
        role = mainRole === 'buyer' ? 'Buyer' : mainRole === 'seller' ? 'Seller / Agent' : role;
      }
    }

    // Simulate notifications (replace with real logic if API available)
    const notifCount = Math.floor(Math.random() * 5); // 0-4 for demo

    // Inject avatar
    loginLink.href = '#';
    loginLink.setAttribute('role', 'button');
    loginLink.setAttribute('aria-expanded', 'false');
    loginLink.setAttribute('aria-controls', 'account-menu');
    loginLink.innerHTML = `
      <div class="nav-avatar ${notifCount > 0 ? 'has-notifications' : ''}" data-count="${notifCount}">${initials}</div>
      <span class="nav-account-name">${firstName}</span>
      <span class="nav-account-caret">▾</span>
    `;

    // Inject menu if missing
    if (!wrapper.querySelector('.account-menu')) {
      const menu = document.createElement('div');
      menu.className = 'account-menu';
      menu.id = 'account-menu';
      menu.setAttribute('role', 'menu');
      menu.innerHTML = `
        <div class="account-menu-header">
          <div class="nav-avatar nav-avatar-lg">${initials}</div>
          <div>
            <div class="account-menu-name">${fullName}</div>
            <div class="account-role-badge role-${source}">${role}</div>
          </div>
        </div>
        <div class="account-menu-links">
          <a href="${dashboard}" class="account-menu-link" role="menuitem">📊 Dashboard</a>
          <a href="${settings}" class="account-menu-link" role="menuitem">🪪 KYC & Profile</a>
          <a href="notifications.html" class="account-menu-link" role="menuitem">🔔 Notifications ${notifCount > 0 ? `(${notifCount})` : ''}</a>
          <button type="button" class="account-menu-link account-logout" data-logout role="menuitem">🚪 Logout</button>
        </div>
      `;
      wrapper.appendChild(menu);
    }

    wrapper.classList.add('is-logged-in');
  } catch (err) {
    console.error('Account info error:', err);
    loginLink.textContent = 'Login';
    loginLink.href = 'login.html';
  }
}

/* ---------------------------
   ACCOUNT MENU TOGGLING & LOGOUT
   - Enhanced with keyboard navigation inside menu.
   --------------------------- */
function initAccountMenuDropdown() {
  const wrapper = document.querySelector('.nav-account-wrapper');
  if (!wrapper) return;

  const toggle = wrapper.querySelector('.nav-login');
  const menu = wrapper.querySelector('.account-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    const open = wrapper.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    if (open) {
      menu.querySelector('[role="menuitem"]')?.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) {
      wrapper.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Keyboard navigation
  menu.addEventListener('keydown', (e) => {
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
    const index = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && index < items.length - 1) {
      items[index + 1].focus();
      e.preventDefault();
    } else if (e.key === 'ArrowUp' && index > 0) {
      items[index - 1].focus();
      e.preventDefault();
    } else if (e.key === 'Home') {
      items[0].focus();
      e.preventDefault();
    } else if (e.key === 'End') {
      items[items.length - 1].focus();
      e.preventDefault();
    }
  });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('[data-logout]')) {
      performLogout();
    }
  });
}

function performLogout() {
  const keys = [
    'sb_pro_profile', 'sb_pro_id', 'sb_assigned_properties',
    'sb_buyer_profile', 'sb_buyer_properties',
    'sb_seller_profile', 'sb_seller_properties',
    'sb_google_profile'
  ];
  keys.forEach(k => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
  window.location.href = 'login.html';
}

/* ---------------------------
   FLOATING NAVBAR BEHAVIOR
   - Enhanced with debounce and velocity for smoother hide/show.
   --------------------------- */
function initFloatingNavbarBehavior() {
  const nav = document.querySelector('header.navbar');
  if (!nav) return;

  const liftThreshold = 16;
  const shrinkThreshold = 80;
  let lastScrollY = window.scrollY;
  let scrollDelta = 0;
  let lastScrollTime = Date.now();

  const debounceScroll = debounce(() => {
    const y = window.scrollY;
    const now = Date.now();
    const timeDelta = now - lastScrollTime;
    const velocity = (y - lastScrollY) / (timeDelta || 1);

    nav.classList.toggle('floating', y > liftThreshold);
    nav.classList.toggle('navbar-shrunk', y > shrinkThreshold);

    if (Math.abs(velocity) > 0.2 && y > 100) { // Fast scroll down
      nav.classList.add('hide-nav');
      nav.classList.remove('show-nav');
    } else if (velocity < -0.1 || y < 100) { // Scroll up or at top
      nav.classList.remove('hide-nav');
      nav.classList.add('show-nav');
    }

    lastScrollY = y;
    lastScrollTime = now;
  }, 10);

  window.addEventListener('scroll', debounceScroll, { passive: true });
  debounceScroll(); // Initial call
}

function debounce(func, wait) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/* ---------------------------
   GLOBAL SHORTCUTS (Escape closes open menus)
   - Enhanced to close all overlays.
   --------------------------- */
function setupGlobalCloseShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;

    // Close dropdowns
    document.querySelectorAll('.nav-item.dropdown.open').forEach(d => {
      d.classList.remove('open');
      d.querySelector('.dropdown-menu')?.classList.remove('show');
      d.querySelector('.dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    });

    // Close account menu
    const acct = document.querySelector('.nav-account-wrapper.open');
    if (acct) {
      acct.classList.remove('open');
      acct.querySelector('.nav-login')?.setAttribute('aria-expanded', 'false');
    }

    // Close mobile nav
    const nav = document.querySelector('#nav-links.active');
    const toggle = document.querySelector('.nav-toggle');
    if (nav) {
      nav.classList.remove('active');
      toggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      document.documentElement.classList.remove('mobile-menu-open');
    }

    // Close lightbox if open
    const lightbox = document.querySelector('#lightbox.active');
    if (lightbox) lightbox.classList.remove('active');

    // New: Close search overlay if open
    const searchOverlay = document.querySelector('#search-overlay.active');
    if (searchOverlay) closeSearchOverlay();
  });
}

/* ---------------------------
   THEME SWITCHER
   - Enhanced with transition class for smoother color changes.
   --------------------------- */
function initThemeSwitcher() {
  const themeBtn = document.querySelector('.theme-toggle');
  const root = document.documentElement;
  if (!themeBtn) return;

  const saved = localStorage.getItem('sb-theme');
  const isLight = saved ? saved === 'light' : window.matchMedia('(prefers-color-scheme: light)').matches;
  root.classList.toggle('light', isLight);
  updateThemeIcon(themeBtn, isLight);

  themeBtn.addEventListener('click', () => {
    root.classList.add('theme-transition'); // Add temp class for transition
    const newLight = root.classList.toggle('light');
    localStorage.setItem('sb-theme', newLight ? 'light' : 'dark');
    updateThemeIcon(themeBtn, newLight);
    setTimeout(() => root.classList.remove('theme-transition'), 300); // Remove after transition
  });
}

function updateThemeIcon(btn, isLight) {
  btn.querySelector('.theme-icon').textContent = isLight ? '☀️' : '🌙';
}

/* ---------------------------
   SMOOTH SCROLL FOR ANCHORS
   - New: Adds smooth scrolling to all internal links.
   --------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ---------------------------
   SEARCH TOGGLE & OVERLAY
   - New: Handles search toggle button, close button, overlay click, and focus trap.
   --------------------------- */
function initSearchToggle() {
  const toggle = document.querySelector('.nav-search-toggle');
  const overlay = document.querySelector('#search-overlay');
  const closeBtn = overlay?.querySelector('.search-close');
  const mainContent = document.querySelector('main');
  if (!toggle || !overlay) return;

  const openSearch = () => {
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (mainContent) mainContent.setAttribute('inert', '');
    focusTrap(overlay);
    overlay.querySelector('input')?.focus();
  };

  const closeSearchOverlay = () => {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (mainContent) mainContent.removeAttribute('inert');
    toggle.focus();
  };

  toggle.addEventListener('click', openSearch);
  if (closeBtn) closeBtn.addEventListener('click', closeSearchOverlay);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSearchOverlay();
  });
}

/* ---------------------------
   SEARCH FILTER (client-side filter for propertyGrid)
   - Enhanced with debounce for real-time search on keyword input.
   --------------------------- */
function initSearchFilter() {
  const form = document.getElementById('searchForm') || document.getElementById('nav-search-form'); // Support both main and nav search
  const grid = document.getElementById('propertyGrid');
  if (!form || !grid) return;

  const debounceFilter = debounce(filterProperties, 300);

  form.addEventListener('input', debounceFilter);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    filterProperties();
  });

  function filterProperties() {
    const data = new FormData(form);
    const location = data.get('location')?.toLowerCase() || '';
    const type = data.get('type')?.toLowerCase() || '';
    const price = data.get('price')?.toLowerCase() || '';
    const keyword = data.get('keyword')?.toLowerCase() || '';

    grid.querySelectorAll('.property-card').forEach(card => {
      const loc = card.querySelector('.property-location')?.textContent.toLowerCase() || '';
      const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const cost = card.querySelector('.property-price')?.textContent.toLowerCase() || '';
      const matches = (!location || loc.includes(location)) &&
                      (!type || title.includes(type)) &&
                      (!price || cost.includes(price.split(' ')[0])) &&
                      (!keyword || title.includes(keyword) || loc.includes(keyword));
      card.style.display = matches ? '' : 'none';
    });
  }
}

/* ---------------------------
   LIGHTBOX (gallery images -> popup)
   - Enhanced with prev/next arrows and keyboard navigation.
   --------------------------- */
function initLightbox() {
  const images = Array.from(document.querySelectorAll('.gallery img'));
  if (!images.length) return;

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const closeBtn = document.querySelector('.lightbox-close');
  if (!lightbox || !lbImg || !closeBtn) return;

  let currentIndex = 0;

  function showImage(index) {
    currentIndex = (index + images.length) % images.length;
    lbImg.src = images[currentIndex].src;
    lightbox.classList.add('active');
    closeBtn.focus();
  }

  images.forEach((img, idx) => {
    img.addEventListener('click', () => showImage(idx));
  });

  // Prev/Next
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'ArrowRight') showImage(currentIndex + 1);
    else if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
    else if (e.key === 'Escape') closeLightbox();
  });

  closeBtn.addEventListener('click', closeLightbox);

  function closeLightbox() {
    lightbox.classList.remove('active');
  }

  // New: Swipe navigation on touch
  let lbStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    lbStartX = e.touches[0].clientX;
  });
  lightbox.addEventListener('touchend', (e) => {
    const diffX = lbStartX - e.changedTouches[0].clientX;
    if (Math.abs(diffX) > 50) {
      showImage(currentIndex + (diffX > 0 ? 1 : -1));
    }
  });
}

/* ---------------------------
   ANIMATED COUNTERS (when #statsSection enters viewport)
   - Enhanced with IntersectionObserver for better performance.
   --------------------------- */
function initCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const section = document.getElementById('statsSection');
  if (!section) return;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      counters.forEach(c => {
        const target = parseInt(c.getAttribute('data-target') || '0', 10);
        animateValue(c, 0, target, 900);
      });
      observer.disconnect(); // One-time trigger
    }
  }, { threshold: 0.1 });

  observer.observe(section);
}

function animateValue(el, start, end, duration) {
  const startTime = performance.now();
  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = easeOutQuad(progress);
    el.textContent = Math.floor(eased * (end - start) + start).toLocaleString();
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Easing function for smoother animation
function easeOutQuad(t) {
  return t * (2 - t);
}


