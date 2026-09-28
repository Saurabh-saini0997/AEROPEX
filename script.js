/* Aeropex — lightweight interaction layer: scroll, reveals, menu and contact utility. */
(function () {
  'use strict';

  const body = document.body;
  const header = document.querySelector('[data-header]');
  const progress = document.querySelector('.page-progress span');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  const cursor = document.querySelector('.cursor');
  const cursorLabel = cursor ? cursor.querySelector('span') : null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.addEventListener('load', () => {
    window.setTimeout(() => body.classList.add('loaded'), 60);
  });

  // A supplied logo is optional during development. Hide the native broken-image
  // fallback until the actual /assets/aeropex-logo.png file is provided.
  document.querySelectorAll('.brand img, .footer-brand img').forEach((logo) => {
    function hideMissingLogo() { logo.classList.add('is-missing'); }
    logo.addEventListener('error', hideMissingLogo);
    if (logo.complete && logo.naturalWidth === 0) hideMissingLogo();
  });

  function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progressValue = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${progressValue}%`;
    header.classList.toggle('is-scrolled', window.scrollY > 35);

    const probeY = Math.min(header.offsetHeight + 4, window.innerHeight - 1);
    const sample = document.elementsFromPoint(window.innerWidth * .5, probeY);
    const activeSection = sample.map((node) => node.closest('section')).find(Boolean);
    const onDark = activeSection && activeSection.matches('.hero, .services, .about, .ai-section, .process, .final-cta');
    header.classList.toggle('is-dark-section', Boolean(onDark));
  }

  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });

  const revealItems = document.querySelectorAll('.reveal, .split-reveal, .image-reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.13, rootMargin: '0px 0px -5% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const serviceItems = [...document.querySelectorAll('[data-service]')];
  const serviceImages = [...document.querySelectorAll('[data-service-image]')];
  function activateService(index) {
    serviceItems.forEach((item) => item.classList.toggle('is-active', Number(item.dataset.service) === index));
    serviceImages.forEach((image) => image.classList.toggle('is-active', Number(image.dataset.serviceImage) === index));
  }

  if ('IntersectionObserver' in window) {
    const serviceObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) activateService(Number(entry.target.dataset.service));
      });
    }, { threshold: .58, rootMargin: '-8% 0px -24% 0px' });
    serviceItems.forEach((item) => {
      serviceObserver.observe(item);
      item.addEventListener('mouseenter', () => activateService(Number(item.dataset.service)));
      item.addEventListener('focus', () => activateService(Number(item.dataset.service)));
    });
  }

  const process = document.querySelector('.process');
  if (process && 'IntersectionObserver' in window) {
    const processObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        process.classList.add('is-visible');
        processObserver.disconnect();
      }
    }, { threshold: .2 });
    processObserver.observe(process);
  }

  function setMenu(open) {
    mobileMenu.classList.toggle('is-open', open);
    menuToggle.classList.toggle('is-active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
    body.classList.toggle('menu-open', open);
  }

  menuToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
  mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) setMenu(false);
  });

  const copyButton = document.querySelector('[data-copy-email]');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const email = copyButton.dataset.email;
      const label = copyButton.querySelector('span');
      try {
        await navigator.clipboard.writeText(email);
      } catch (error) {
        const temporaryInput = document.createElement('textarea');
        temporaryInput.value = email;
        temporaryInput.style.position = 'fixed';
        temporaryInput.style.opacity = '0';
        document.body.appendChild(temporaryInput);
        temporaryInput.select();
        document.execCommand('copy');
        temporaryInput.remove();
      }
      label.textContent = 'Email copied';
      copyButton.classList.add('is-copied');
      window.setTimeout(() => {
        label.textContent = 'Copy email';
        copyButton.classList.remove('is-copied');
      }, 2200);
    });
  }

  if (cursor && !window.matchMedia('(pointer: coarse)').matches && !prefersReducedMotion) {
    window.addEventListener('pointermove', (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.classList.add('is-visible');
    });
    document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    const interactives = document.querySelectorAll('a, button, [tabindex="0"]');
    interactives.forEach((item) => {
      item.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      item.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
    document.querySelectorAll('.cursor-work').forEach((item) => {
      item.addEventListener('mouseenter', () => {
        cursor.classList.add('is-work');
        cursorLabel.textContent = 'VIEW';
      });
      item.addEventListener('mouseleave', () => {
        cursor.classList.remove('is-work');
        cursorLabel.textContent = '';
      });
    });
  }

  if (!prefersReducedMotion) {
    const parallaxItems = [...document.querySelectorAll('[data-speed]')];
    let ticking = false;
    function updateParallax() {
      const viewportCenter = window.innerHeight / 2;
      parallaxItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - viewportCenter) * Number(item.dataset.speed);
        item.style.translate = `0 ${offset}px`;
      });
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });
    updateParallax();
  }
}());
