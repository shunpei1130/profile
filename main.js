(function () {
  'use strict';

  // Enable progressive reveal animations only when JS runs
  document.documentElement.classList.add('js-enabled');

  // 1. Theme Toggle
  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var root = document.documentElement;
      var current = root.getAttribute('data-theme');
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      var isDark = current ? current === 'dark' : prefersDark;
      var next = isDark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('profile-theme', next);
      } catch (e) {}
    });
  }

  // 2. Mobile Navigation
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    var closeMenu = function () {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // 3. Service Filter Tabs
  var filterButtons = document.querySelectorAll('.filter-pill');
  var serviceCards = document.querySelectorAll('#service-grid .service-card');

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-filter');

      filterButtons.forEach(function (other) {
        var active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      });

      serviceCards.forEach(function (card) {
        var category = card.getAttribute('data-category');
        var visible = target === 'all' || category === target;
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  // 4. Copy Email with Accessible Toast
  var toast = document.getElementById('toast');
  var toastTimer = null;

  var showToast = function (message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2400);
  };

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (!text) return;

      var onSuccess = function () {
        var original = btn.textContent;
        btn.textContent = 'コピー済み';
        showToast('メールアドレスをコピーしました');
        window.setTimeout(function () {
          btn.textContent = original;
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
          fallbackCopy(text, onSuccess);
        });
      } else {
        fallbackCopy(text, onSuccess);
      }
    });
  });

  function fallbackCopy(text, callback) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      callback();
    } catch (e) {}
    document.body.removeChild(area);
  }

  // 5. Scroll Reveal (IntersectionObserver)
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // 6. Active Navigation Highlight on Scroll (deterministic)
  var navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  var trackedSections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      var el = id && id.startsWith('#') ? document.querySelector(id) : null;
      return el ? { id: id, el: el } : null;
    })
    .filter(Boolean);

  if (trackedSections.length) {
    var ticking = false;
    var updateActiveNav = function () {
      ticking = false;
      var offset = 150;
      var activeId = '';

      for (var i = 0; i < trackedSections.length; i++) {
        var rect = trackedSections[i].el.getBoundingClientRect();
        if (rect.top <= offset) {
          activeId = trackedSections[i].id;
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        activeId = trackedSections[trackedSections.length - 1].id;
      }

      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === activeId);
      });
    };

    var onScroll = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveNav);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActiveNav();
  }
})();
