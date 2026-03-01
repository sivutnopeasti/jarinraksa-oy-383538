/* =============================================
   JARINRAKSA OY – MAIN.JS
   ============================================= */

'use strict';

/* =============================================
   NAVIGAATIO – HAMBURGER & SCROLL
   ============================================= */
(function initNav() {
  const header     = document.querySelector('.site-header');
  const hamburger  = document.getElementById('hamburger');
  const navMenu    = document.getElementById('nav-menu');
  const navLinks   = navMenu ? navMenu.querySelectorAll('.nav-link') : [];

  if (!hamburger || !navMenu) return;

  function openMenu() {
    navMenu.classList.add('is-open');
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navMenu.classList.remove('is-open');
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    const isOpen = navMenu.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  }

  hamburger.addEventListener('click', toggleMenu);

  // Sulje kun klikataan linkkiä
  navLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Sulje kun klikataan ulkopuolelle
  document.addEventListener('click', function (e) {
    if (
      navMenu.classList.contains('is-open') &&
      !navMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  // Sulje Escape-näppäimellä
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });

  // Header shadow scroll
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });
  }
})();

/* =============================================
   AKTIIVINEN NAVIGOINTILINKKI SCROLLIN MUKAAN
   ============================================= */
(function initActiveLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link:not(.nav-cta)');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach(function (link) {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === '#' + id);
      });
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
  });

  sections.forEach(function (section) {
    observer.observe(section);
  });
})();

/* =============================================
   SCROLL-REVEAL ANIMAATIOT
   ============================================= */
(function initReveal() {
  // Lisää reveal-luokka elementeille automaattisesti
  const revealTargets = document.querySelectorAll(
    '.service-card, .gallery-item, .about-text, .about-visual, ' +
    '.contact-info, .contact-form-wrap, .section-header'
  );

  revealTargets.forEach(function (el, i) {
    el.classList.add('reveal');
    // Porrasta korteille
    const delay = (i % 4);
    if (delay > 0) {
      el.classList.add('reveal-delay-' + delay);
    }
  });

  // Prosessiaskeleet erillisellä luokalla
  const processSteps = document.querySelectorAll('.process-step');

  if (!('IntersectionObserver' in window)) {
    // Fallback: näytä kaikki heti
    revealTargets.forEach(function (el) {
      el.classList.add('is-visible');
    });
    processSteps.forEach(function (el) {
      el.classList.add('is-visible');
    });
    return;
  }

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  revealTargets.forEach(function (el) {
    revealObserver.observe(el);
  });

  const stepObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        stepObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  processSteps.forEach(function (step, i) {
    step.style.transitionDelay = (i * 0.1) + 's';
    stepObserver.observe(step);
  });
})();

/* =============================================
   TARJOUSPYYNTÖLOMAKE
   ============================================= */
(function initContactForm() {
  const form       = document.getElementById('contact-form');
  const submitBtn  = document.getElementById('submit-btn');
  const successMsg = document.getElementById('form-success');
  const errorMsg   = document.getElementById('form-error');

  if (!form) return;

  function showMessage(el) {
    el.hidden = false;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideMessages() {
    successMsg.hidden = true;
    errorMsg.hidden   = true;
  }

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading
      ? 'Lähetetään...'
      : 'Lähetä tarjouspyyntö';
  }

  // Reaaliaikainen kenttävalidointi
  const requiredFields = form.querySelectorAll('[required]');
  requiredFields.forEach(function (field) {
    field.addEventListener('blur', function () {
      validateField(field);
    });
    field.addEventListener('input', function () {
      if (field.dataset.touched) validateField(field);
    });
  });

  function validateField(field) {
    field.dataset.touched = 'true';
    const isValid = field.checkValidity();
    field.style.borderColor = isValid
      ? 'var(--color-border)'
      : '#E53E3E';
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideMessages();

    // Tarkista pakolliset kentät
    let formValid = true;
    requiredFields.forEach(function (field) {
      field.dataset.touched = 'true';
      if (!field.checkValidity()) {
        validateField(field);
        formValid = false;
      }
    });

    if (!formValid) {
      const firstInvalid = form.querySelector('[required]:invalid');
      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(true);

    try {
      const data     = new FormData(form);
      const response = await fetch(form.action, {
        method:  'POST',
        body:    data,
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        form.reset();
        requiredFields.forEach(function (field) {
          delete field.dataset.touched;
          field.style.borderColor = '';
        });
        showMessage(successMsg);
      } else {
        showMessage(errorMsg);
      }
    } catch (err) {
      showMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  });
})();

/* =============================================
   SUJUVA ANKKURINAVIGOINTI
   ============================================= */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = anchor.getAttribute('href');
      if (href === '#' || href === '#top') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navHeight = parseInt(
        getComputedStyle(document.documentElement)
          .getPropertyValue('--nav-height'), 10
      ) || 72;

      const targetTop = target.getBoundingClientRect().top
        + window.scrollY
        - navHeight
        - 8;

      window.scrollTo({
        top:      targetTop,
        behavior: 'smooth'
      });
    });
  });
})();

/* =============================================
   GALLERIA – LIGHTBOX
   ============================================= */
(function initLightbox() {
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (!galleryItems.length) return;

  // Luo lightbox-elementti
  const lightbox = document.createElement('div');
  lightbox.id = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Suurennettu kuva');
  lightbox.hidden = true;

  lightbox.innerHTML = `
    <div class="lightbox-backdrop"></div>
    <div class="lightbox-content">
      <button class="lightbox-close" aria-label="Sulje kuva">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2"
            stroke-linecap="round"/>
        </svg>
      </button>
      <img class="lightbox-img" src="" alt="" />
      <p class="lightbox-caption"></p>
    </div>
  `;

  document.body.appendChild(lightbox);

  // Lisää tyylit
  const style = document.createElement('style');
  style.textContent = `
    #lightbox {
      position: fixed;
      inset: 0;
      z-index: 2000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    #lightbox[hidden] { display: none; }
    .lightbox-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(10, 20, 40, 0.92);
      cursor: pointer;
    }
    .lightbox-content {
      position: relative;
      max-width: 90vw;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }
    .lightbox-img {
      max-width: 100%;
      max-height: 80vh;
      object-fit: contain;
      border-radius: 8px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.5);
    }
    .lightbox-caption {
      color: rgba(255,255,255,0.75);
      font-size: 0.9rem;
      font-family: 'Inter', sans-serif;
      text-align: center;
    }
    .lightbox-close {
      position: absolute;
      top: -3rem;
      right: 0;
      background: rgba(255,255,255,0.15);
      border: none;
      color: white;
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s ease;
    }
    .lightbox-close:hover {
      background: rgba(255,255,255,0.28);
    }
    .lightbox-close:focus-visible {
      outline: 3px solid #5B96E8;
      outline-offset: 3px;
    }
    .gallery-item { cursor: zoom-in; }
  `;
  document.head.appendChild(style);

  const lbImg      = lightbox.querySelector('.lightbox-img');
  const lbCaption  = lightbox.querySelector('.lightbox-caption');
  const lbClose    = lightbox.querySelector('.lightbox-close');
  const lbBackdrop = lightbox.querySelector('.lightbox-backdrop');

  let previousFocus = null;

  function openLightbox(src, alt, caption) {
    previousFocus = document.activeElement;
    lbImg.src        = src;
    lbImg.alt        = alt;
    lbCaption.textContent = caption || '';
    lightbox.hidden  = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src       = '';
    document.body.style.overflow = '';
    if (previousFocus) previousFocus.focus();
  }

  galleryItems.forEach(function (item) {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');

    const img     = item.querySelector('.gallery-img');
    const tag     = item.querySelector('.caption-tag');
    const caption = tag ? tag.textContent.trim() : '';

    function handleOpen() {
      if (!img) return;
      openLightbox(img.src, img.alt, caption);
    }

    item.addEventListener('click', handleOpen);
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', function (e) {
    if (!lightbox.hidden && e.key === 'Escape') {
      closeLightbox();
    }
  });
})();

/* =============================================
   STAT-NUMERON ANIMAATIO (laskuri)
   ============================================= */
(function initStatAnimation() {
  // Tässä tapauksessa stat-numerot ovat tekstiä, ei lukuja
  // Lisätään pelkkä visuaalinen "pulssi" kun stats tulee näkyviin
  const statBlock = document.querySelector('.about-stat-block');
  if (!statBlock) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const stats = entry.target.querySelectorAll('.stat');
        stats.forEach(function (stat, i) {
          setTimeout(function () {
            stat.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease';
            stat.style.transform = 'scale(1.04)';
            setTimeout(function () {
              stat.style.transform = 'scale(1)';
            }, 400);
          }, i * 120);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  observer.observe(statBlock);
})();

/* =============================================
   UTILITY – DEBOUNCE
   ============================================= */
function debounce(fn, delay) {
  let timer;
  return function () {
    clearTimeout(timer);
    timer = setTimeout(fn.apply.bind(fn, this, arguments), delay);
  };
}

// Resize-kuuntelija – sulje mobiilivalikko jos leveys kasvaa yli 720px
window.addEventListener('resize', debounce(function () {
  const navMenu   = document.getElementById('nav-menu');
  const hamburger = document.getElementById('hamburger');
  if (!navMenu || !hamburger) return;

  if (window.innerWidth > 720 && navMenu.classList.contains('is-open')) {
    navMenu.classList.remove('is-open');
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
}, 150));