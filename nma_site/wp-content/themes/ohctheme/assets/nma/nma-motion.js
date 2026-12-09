(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rotationDelay = 5000;
  const cardBreakpoints = {
    576: { slidesPerView: 2 },
    768: { slidesPerView: 3 },
    992: { slidesPerView: 4 },
  };

  function initCounters() {
    const counters = new Map();
    for (const element of document.querySelectorAll('[data-nma-count], .counter.num[data-target]')) {
      const value = element.dataset.nmaCount || element.dataset.target;
      if (!value || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) continue;

      element.textContent = value;
      counters.set(element, value);
    }

    if (!counters.size || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reducedMotion.matches) countUp(entry.target, counters.get(entry.target));
      }
    }, { threshold: 0.25 });
    counters.forEach((_, element) => observer.observe(element));
  }

  function countUp(element, value) {
    const start = performance.now();
    const duration = 800;
    element.textContent = '0';

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      if (progress === 1 || reducedMotion.matches) {
        element.textContent = value;
        return;
      }

      const eased = 1 - (1 - progress) ** 3;
      element.textContent = String(Math.floor(Number(value) * eased));
      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  function isInitialized(carousel) {
    return carousel.swiper?.initialized || carousel.classList.contains('swiper-initialized') ||
      carousel.hasAttribute('data-nma-carousel-ready');
  }

  function controlsWithin(container) {
    return {
      previous: container.querySelector('.swiper-button-prev'),
      next: container.querySelector('.swiper-button-next'),
      pagination: container.querySelector('.swiper-pagination'),
    };
  }

  function mountSwiper(carousel, controls, settings, rotates) {
    if (typeof window.Swiper !== 'function') return false;

    const swiper = new window.Swiper(carousel, {
      ...settings,
      speed: reducedMotion.matches ? 0 : 250,
      watchOverflow: true,
      navigation: { nextEl: controls.next, prevEl: controls.previous },
      pagination: { el: controls.pagination, clickable: true },
      ...(rotates ? {
        autoplay: { delay: rotationDelay, disableOnInteraction: false, pauseOnMouseEnter: true },
      } : {}),
    });

    if (!swiper.initialized) return false;
    carousel.setAttribute('data-nma-carousel-ready', '');
    if (rotates && reducedMotion.matches) swiper.autoplay?.stop();
    reducedMotion.addEventListener('change', () => {
      if (swiper.destroyed) return;
      swiper.params.speed = reducedMotion.matches ? 0 : 250;
      if (rotates) {
        if (reducedMotion.matches) swiper.autoplay?.stop();
        else swiper.autoplay?.start();
      }
    });
    return true;
  }

  function setControlLabel(control, label) {
    if (control.tagName !== 'BUTTON') {
      control.setAttribute('role', 'button');
      control.tabIndex = 0;
      control.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        control.click();
      });
    }
    if (!control.hasAttribute('aria-label')) control.setAttribute('aria-label', label);
  }

  function initDoctorFallback(carousel, track, slides, controls) {
    let offsets = [];
    let dots = [];
    let active = 0;

    function goTo(index) {
      if (offsets[index] === undefined) return;
      track.scrollTo({
        left: offsets[index],
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    }

    function updateControls() {
      if (!offsets.length) return;
      active = offsets.reduce((nearest, offset, index) => (
        Math.abs(track.scrollLeft - offset) < Math.abs(track.scrollLeft - offsets[nearest])
          ? index : nearest
      ), 0);
      controls.previous?.setAttribute('aria-disabled', String(active === 0));
      controls.next?.setAttribute('aria-disabled', String(active >= offsets.length - 1));
      dots.forEach((dot, index) => {
        dot.classList.toggle('swiper-pagination-bullet-active', index === active);
        if (index === active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    function refresh() {
      const origin = slides[0].getBoundingClientRect().left;
      const limit = track.scrollWidth - track.clientWidth;
      offsets = [];
      for (const slide of slides) {
        const offset = Math.max(0, Math.min(limit, slide.getBoundingClientRect().left - origin));
        if (!offsets.length || offset - offsets.at(-1) > 1) offsets.push(offset);
      }

      if (controls.pagination && dots.length !== offsets.length) {
        dots = offsets.map((_, index) => {
          const dot = document.createElement('button');
          dot.className = 'swiper-pagination-bullet';
          dot.type = 'button';
          dot.setAttribute('aria-label', 'Go to slide ' + (index + 1));
          dot.addEventListener('click', () => goTo(index));
          return dot;
        });
        controls.pagination.replaceChildren(...dots);
      }
      updateControls();
    }

    if (controls.previous) {
      setControlLabel(controls.previous, 'Previous slide');
      controls.previous.addEventListener('click', () => goTo(active - 1));
    }
    if (controls.next) {
      setControlLabel(controls.next, 'Next slide');
      controls.next.addEventListener('click', () => goTo(active + 1));
    }
    track.addEventListener('scroll', updateControls, { passive: true });
    carousel.setAttribute('data-nma-carousel-ready', '');
    refresh();
    if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(track);
    else window.addEventListener('resize', refresh);
  }

  function initStaticHero(carousel, slides, controls) {
    let active = 0;
    for (const [button, step] of [[controls.previous, -1], [controls.next, 1]]) {
      if (!button) continue;
      setControlLabel(button, step < 0 ? 'Previous slide' : 'Next slide');
      button.addEventListener('click', () => show((active + step + slides.length) % slides.length));
    }

    function show(index) {
      active = index;
      slides.forEach((slide, position) => {
        const selected = position === active;
        slide.style.display = selected ? '' : 'none';
        slide.inert = !selected;
        slide.setAttribute('aria-hidden', String(!selected));
      });
    }
    show(active);
    carousel.setAttribute('data-nma-carousel-ready', '');
  }

  function initCarousels() {
    for (const carousel of document.querySelectorAll('#clinic-doctors .swiper.doctors')) {
      const settings = { slidesPerView: 1, spaceBetween: 16, breakpoints: cardBreakpoints };
      const existing = carousel.swiper;
      if (existing?.initialized && !carousel.hasAttribute('data-nma-carousel-ready')) {
        // Retain the existing Swiper and use the same breakpoints as the scroll fallback.
        Object.assign(existing.originalParams, settings);
        existing.params.breakpoints = cardBreakpoints;
        existing.params.spaceBetween = settings.spaceBetween;
        existing.update();
        carousel.setAttribute('data-nma-carousel-ready', '');
      }
      if (isInitialized(carousel)) continue;
      const track = carousel.querySelector('.swiper-wrapper');
      const slides = [...(track?.querySelectorAll(':scope > .swiper-slide') || [])];
      if (!slides.length) continue;
      const controls = controlsWithin(carousel);
      if (!mountSwiper(carousel, controls, settings, false)) {
        initDoctorFallback(carousel, track, slides, controls);
      }
    }

    const banner = document.querySelector('#main-visual .swiper-container');
    if (banner && !isInitialized(banner)) {
      const slides = [...banner.querySelectorAll(':scope > .swiper-wrapper > .swiper-slide')];
      const controls = controlsWithin(banner.closest('#main-visual'));
      if (slides.length && !mountSwiper(banner, controls, { slidesPerView: 1, loop: slides.length > 1 }, true)) {
        initStaticHero(banner, slides, controls);
      }
    }

    const cardGroups = '.swiper.tests1, .swiper.main-features-services, .swiper.health-info, ' +
      '.swiper.clinic-examination, .swiper.healthinfo-sw, .swiper.sti-12, ' +
      '#self-test .swiper.clinic-selftest, .main-blue #news .swiper.news';
    for (const carousel of document.querySelectorAll(cardGroups)) {
      if (isInitialized(carousel)) continue;
      const reducedColumns = carousel.matches('.health-info, .clinic-examination, .sti-12, .clinic-selftest');
      const breakpoints = reducedColumns ? { ...cardBreakpoints, 992: { slidesPerView: 3 } } : cardBreakpoints;
      mountSwiper(carousel, controlsWithin(carousel), {
        slidesPerView: 1,
        spaceBetween: 20,
        breakpoints,
        observeParents: true,
        observer: true,
      }, false);
    }

    const clinicNews = document.querySelector('.main-blue #news');
    clinicNews?.addEventListener('shown.bs.tab', () => {
      clinicNews.querySelector('.tab-pane.active .swiper.news')?.swiper?.update();
    });

    const home = document.querySelector('.main-home');
    if (!home) return;
    for (const carousel of home.querySelectorAll('#mainSwiper:not(.nma-home-intro), .swiper.main-event, .swiper.news, #main-location .swiper.location')) {
      if (isInitialized(carousel) || carousel.hasAttribute('data-hero')) continue;
      const slides = [...carousel.querySelectorAll(':scope > .swiper-wrapper > .swiper-slide')];
      if (!slides.length) continue;
      const hero = carousel.id === 'mainSwiper';
      const event = carousel.classList.contains('main-event');
      const controls = controlsWithin(carousel.closest('#main-location') || carousel);
      const settings = hero || event
        ? { slidesPerView: 1, loop: slides.length > 1 }
        : { slidesPerView: 1, spaceBetween: 20, breakpoints: cardBreakpoints, observeParents: true, observer: true };
      if (!mountSwiper(carousel, controls, settings, hero || event) && hero) {
        initStaticHero(carousel, slides, controls);
      }
    }
  }

  initCounters();
  document.querySelectorAll('.nma-help-grid .help-center').forEach((grid) => {
    grid.classList.remove('help-center');
  });
  // Give the downloaded theme's DOM-ready and load handlers first use of Swiper.
  if (document.readyState === 'complete') window.setTimeout(initCarousels, 0);
  else window.addEventListener('load', () => window.setTimeout(initCarousels, 0), { once: true });
})();
