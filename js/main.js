// Main JavaScript for MLSA CUSIT website
// Handles common functionality across all pages

      // Tailwind CSS Configuration
      tailwind = {
        config: {
          darkMode: false,
          theme: {
      extend: {
        screens: {
          'xs': '475px',
        },
        colors: {
          primary: "#1d4ed8",
          accent: "#0891b2"
        },
        fontFamily: {
          sans: ["Inter", "system-ui", "sans-serif"],
          heading: ["Poppins", "system-ui", "sans-serif"]
        }
      }
    }
  }
};

class MLSAWebsite {
  constructor() {
    this.init();
  }

  init() {
    this.setupYearDisplay();
    this.setupMobileNav();
    this.setupCopyButtons();
    this.setupToastSystem();
    this.setupScrollEffects();
    this.setupActiveNavigation();
  }


  // Mobile navigation
  setupMobileNav() {
    const navToggle = document.querySelector('[data-nav-toggle]');
    const navMenu = document.querySelector('[data-nav-menu]');
    const backdrop = document.createElement('div');
    backdrop.className = 'mobile-menu-backdrop';
    document.body.appendChild(backdrop);

    if (!navToggle || !navMenu) return;

    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);

      if (!isExpanded) {
        // Opening menu
        navMenu.classList.remove('hidden');
        backdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
        // Force reflow
        navMenu.offsetHeight;
        navMenu.classList.add('mobile-menu-enter-active');
      } else {
        // Closing menu
        navMenu.classList.add('mobile-menu-exit-active');
        backdrop.classList.remove('active');
        document.body.style.overflow = '';

        // Remove classes after animation
        setTimeout(() => {
          navMenu.classList.add('hidden');
          navMenu.classList.remove('mobile-menu-enter-active', 'mobile-menu-exit-active');
        }, 300);
      }
    });

    // Close menu when clicking backdrop
    backdrop.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.add('mobile-menu-exit-active');
      backdrop.classList.remove('active');
      document.body.style.overflow = '';

      setTimeout(() => {
        navMenu.classList.add('hidden');
        navMenu.classList.remove('mobile-menu-enter-active', 'mobile-menu-exit-active');
      }, 300);
    });

    // Close menu when clicking nav links
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.add('mobile-menu-exit-active');
        backdrop.classList.remove('active');
        document.body.style.overflow = '';

        setTimeout(() => {
          navMenu.classList.add('hidden');
          navMenu.classList.remove('mobile-menu-enter-active', 'mobile-menu-exit-active');
        }, 300);
      });
    });
  }

  // Copy to clipboard functionality
  setupCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(button => {
      button.addEventListener('click', async () => {
        const text = button.getAttribute('data-copy');
        try {
          await navigator.clipboard.writeText(text);
          showToast('Link copied to clipboard!', 'success');
        } catch (err) {
          // Fallback for older browsers
          const textArea = document.createElement('textarea');
          textArea.value = text;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          showToast('Link copied to clipboard!', 'success');
        }
      });
    });
  }

  // Toast notification system
  setupToastSystem() {
    // Toast container should already exist in HTML
  }

  // Scroll effects
  setupScrollEffects() {
    // Add intersection observer for animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    // Observe elements with path-draw class
    document.querySelectorAll('.path-draw').forEach(el => observer.observe(el));
  }

  // Active navigation highlighting
  setupActiveNavigation() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('nav a');

    navLinks.forEach(link => {
      const href = link.getAttribute('href');

      // Check if the current path matches the link href
      if (href === currentPath || (currentPath === '/' && href === 'index.html')) {
        link.classList.add('nav-link-active');
      }
    });
  }

  // Set current year in footer
  setupYearDisplay() {
    const yearElement = document.getElementById('year');
    if (yearElement) {
      yearElement.textContent = new Date().getFullYear();
    }
  }


}

// Toast function (global)
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type} p-4 rounded-lg shadow-lg mb-4 max-w-sm`;
  toast.innerHTML = `
    <div class="flex items-center gap-3">
      <div class="flex-shrink-0">
        ${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}
      </div>
      <p class="text-sm font-medium">${message}</p>
    </div>
  `;

  // Add type-specific styling
  if (type === 'success') {
    toast.classList.add('bg-green-500', 'text-white');
  } else if (type === 'error') {
    toast.classList.add('bg-red-500', 'text-white');
  } else {
    toast.classList.add('bg-blue-500', 'text-white');
  }

  container.appendChild(toast);

  // Auto remove after 5 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 5000);

  // Click to dismiss
  toast.addEventListener('click', () => toast.remove());
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new MLSAWebsite();
});

// Export for potential use in other scripts
window.MLSAWebsite = MLSAWebsite;

// Home page specific JavaScript
// Handles counters, countdown, and featured event loading

class HomePage {
  constructor() {
    this.init();
  }

  init() {
    this.setupCounters();
    this.setupCountdown();
    this.loadFeaturedEvent();
    // this.setupHeroParallax(); // Animation cancelled
  }

  // Animate counter numbers
  setupCounters() {
    const counters = document.querySelectorAll('[data-counter-target]');

    const animateCounter = (element, target) => {
      const start = 0;
      const duration = 2000; // 2 seconds
      const startTime = performance.now();

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + (target - start) * easeOutQuart);

        element.textContent = current;

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          element.textContent = target;
        }
      };

      requestAnimationFrame(animate);
    };

    // Intersection Observer to trigger animation when visible
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.getAttribute('data-counter-target'));
          animateCounter(entry.target, target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
  }

  // Countdown timer for next event
  setupCountdown() {
    const countdownElement = document.getElementById('hero-countdown');
    if (!countdownElement) return;

    // Set a future date for demo (next Azure workshop)
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7); // 7 days from now

    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance > 0) {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

        document.querySelector('[data-remaining="days"]').textContent = days.toString().padStart(2, '0');
        document.querySelector('[data-remaining="hours"]').textContent = hours.toString().padStart(2, '0');
        document.querySelector('[data-remaining="minutes"]').textContent = minutes.toString().padStart(2, '0');
      } else {
        // Event has passed
        document.querySelector('[data-remaining="days"]').textContent = '00';
        document.querySelector('[data-remaining="hours"]').textContent = '00';
        document.querySelector('[data-remaining="minutes"]').textContent = '00';
      }
    };

    // Update immediately and then every minute
    updateCountdown();
    setInterval(updateCountdown, 60000);
  }

  // Load featured event from events data
  async loadFeaturedEvent() {
    const featuredEventElement = document.getElementById('featured-event');
    if (!featuredEventElement) return;

    try {
      const response = await fetch('data/events.json');
      const events = await response.json();

      // Find the next upcoming event
      const now = new Date();
      const upcomingEvents = events
        .filter(event => new Date(event.date) > now)
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      if (upcomingEvents.length > 0) {
        const featured = upcomingEvents[0];
        const eventDate = new Date(featured.date);

        featuredEventElement.innerHTML = `
          <div class="flex items-start gap-4">
            <div class="flex-shrink-0">
              <img src="${featured.image || 'assets/azure-workshop.svg'}" alt="${featured.title}" class="w-16 h-16 rounded-lg object-cover">
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-2">
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                  ${featured.type}
                </span>
                <time class="text-sm text-slate-500" datetime="${featured.date}">
                  ${eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </time>
              </div>
              <h3 class="font-heading text-lg font-semibold mb-1">${featured.title}</h3>
              <p class="text-sm text-slate-600">${featured.description}</p>
              <div class="flex items-center gap-4 text-sm text-slate-500">
                <span>📍 ${featured.location}</span>
                <span>⏰ ${featured.time}</span>
              </div>
            </div>
            <div class="flex-shrink-0">
              <a href="events.html" class="btn-ripple inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90">
                Register
              </a>
            </div>
          </div>
        `;
      } else {
        featuredEventElement.innerHTML = `
          <div class="text-center py-8">
            <p class="text-slate-500">No upcoming events at the moment.</p>
            <p class="text-sm text-slate-400">Check back soon for new workshops and hackathons!</p>
          </div>
        `;
      }
    } catch (error) {
      console.error('Error loading featured event:', error);
      featuredEventElement.innerHTML = `
        <div class="text-center py-8">
          <p class="text-slate-500">Unable to load featured event.</p>
        </div>
      `;
    }
  }

  // Hero parallax effect
  setupHeroParallax() {
    const heroElement = document.querySelector('[data-hero-parallax]');
    if (!heroElement) return;

    let ticking = false;

    const updateParallax = () => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * -0.5;

      heroElement.style.transform = `translateY(${rate}px)`;

      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    });
  }
}


// Initialize page-specific scripts when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Only run on home page
  if (document.body.classList.contains('home') || window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
    new HomePage();
  }
});
