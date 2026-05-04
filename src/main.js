import './styles.css';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ConsultingUseCases } from './consulting/ConsultingUseCases.jsx';
import { createOfferDetailMarkup, getOfferDetail } from './consulting/offerDetails.js';
import {
  CourseFrameworkConclusion,
  CourseFrameworkDescription,
  CourseFrameworkFeatures,
  CourseFrameworkImage,
  CourseFrameworkTitle
} from './courses/CourseFrameworkSection.jsx';
import courseFrameworksData from '../data/courseFrameworks.json';

const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const isLocalHost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);

document.querySelectorAll('[data-formation-link]').forEach((link) => {
  link.setAttribute('href', isLocalHost ? '/formation/' : 'https://formation.kubernis.com/');
});

document.querySelectorAll('[data-conseil-link]').forEach((link) => {
  link.setAttribute('href', isLocalHost ? '/' : 'https://kubernis.com/');
});

document.querySelectorAll('[data-enseignement-link]').forEach((link) => {
  link.setAttribute('href', isLocalHost ? '/formation/' : 'https://formation.kubernis.com/');
});

document.querySelectorAll('[data-cours-link]').forEach((link) => {
  link.setAttribute('href', isLocalHost ? '/cours-maths/' : 'https://formation.kubernis.com/cours-maths/');
});

const academicLinks = {
  individual: {
    local: '/cours-particuliers-maths-palaiseau/#individuel',
    production: 'https://formation.kubernis.com/cours-particuliers-maths-palaiseau/#individuel'
  },
  intensive: {
    local: '/cours-maths-preparation-bac-palaiseau/#commando',
    production: 'https://formation.kubernis.com/cours-maths-preparation-bac-palaiseau/#commando'
  },
  group: {
    local: '/cours-maths-groupe-palaiseau/#collectif',
    production: 'https://formation.kubernis.com/cours-maths-groupe-palaiseau/#collectif'
  }
};

document.querySelectorAll('[data-academic-link]').forEach((link) => {
  const key = link.getAttribute('data-academic-link');
  const config = academicLinks[key];

  if (!config) return;

  link.setAttribute('href', isLocalHost ? config.local : config.production);
});

const auditTrigger = document.querySelector('#cta-audit');
const consultingContactForm = document.querySelector('#contact-form');
const pageForms = document.querySelectorAll('form');
const consultingCarousel = document.querySelector('#consulting-carousel');
const consultingUseCasesRoot = document.querySelector('#consulting-use-cases-root');
const courseFrameworkDataMap = courseFrameworksData;
const offerLinks = document.querySelectorAll('[data-offer-key]');
const offerPageRoots = document.querySelectorAll('[data-offer-detail-page-root]');
const imageOverlay = document.getElementById('imageOverlay');
const overlayImg = document.getElementById('overlayImg');
const smartNavLinks = Array.from(document.querySelectorAll('[data-scroll-target]'));
let offerModal = null;
let offerModalContent = null;
let offerModalClose = null;

const scrollToTarget = (targetId) => {
  const target = document.getElementById(targetId);
  if (!target) return;

  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const ensureOfferModal = () => {
  if (offerModal) return offerModal;

  offerModal = document.createElement('div');
  offerModal.className = 'offer-modal';
  offerModal.setAttribute('aria-hidden', 'true');
  offerModal.innerHTML = `
    <div class="offer-modal__backdrop" data-offer-modal-close></div>
    <div class="offer-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="offer-modal-title">
      <button class="offer-modal__close" type="button" aria-label="Fermer la fenêtre">×</button>
      <div class="offer-modal__content"></div>
    </div>
  `;

  offerModalContent = offerModal.querySelector('.offer-modal__content');
  offerModalClose = offerModal.querySelector('.offer-modal__close');

  offerModal.querySelector('[data-offer-modal-close]')?.addEventListener('click', () => {
    closeOfferModal();
  });

  offerModalClose?.addEventListener('click', () => {
    closeOfferModal();
  });

  document.body.appendChild(offerModal);
  return offerModal;
};

const closeOfferModal = () => {
  if (!offerModal) return;

  offerModal.classList.remove('is-open');
  offerModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('has-offer-modal');
};

const openOfferModal = (offerKey) => {
  const offer = getOfferDetail(offerKey);
  if (!offer) return;

  const modal = ensureOfferModal();
  offerModalContent.innerHTML = createOfferDetailMarkup(offer);
  const modalTitle = offerModalContent.querySelector('h2');
  if (modalTitle) {
    modalTitle.id = 'offer-modal-title';
  }

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-offer-modal');
  offerModalClose?.focus();
};

if (consultingUseCasesRoot) {
  createRoot(consultingUseCasesRoot).render(createElement(ConsultingUseCases));
}

offerPageRoots.forEach((root) => {
  const offerKey = root.getAttribute('data-offer-detail-page-root');
  const offer = getOfferDetail(offerKey);

  if (!offer) return;

  root.innerHTML = createOfferDetailMarkup(offer);
});

if (document.body.classList.contains('home-page')) {
  offerLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const offerKey = link.getAttribute('data-offer-key');
      if (!offerKey) return;

      event.preventDefault();
      openOfferModal(offerKey);
    });
  });
}

smartNavLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('data-scroll-target');
    if (!targetId) return;

    event.preventDefault();
    scrollToTarget(targetId);
  });
});

document.querySelectorAll('.expertise-card[data-target]').forEach((card) => {
  card.addEventListener('click', () => {
    const target = card.getAttribute('data-target');
    if (!target) return;

    document.querySelector(target)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
});

if (smartNavLinks.length) {
  const trackedSections = smartNavLinks
    .map((link) => {
      const targetId = link.getAttribute('data-scroll-target');
      return targetId ? document.getElementById(targetId) : null;
    })
    .filter(Boolean);

  const updateSmartNav = () => {
    const offset = window.scrollY + 180;
    let activeId = trackedSections[0]?.id ?? null;

    trackedSections.forEach((section) => {
      if (section.offsetTop <= offset) {
        activeId = section.id;
      }
    });

    smartNavLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-scroll-target') === activeId);
    });
  };

  updateSmartNav();
  window.addEventListener('scroll', updateSmartNav, { passive: true });
  window.addEventListener('resize', updateSmartNav);
}

document.querySelectorAll('.audit-diagram-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const image = trigger.querySelector('.audit-diagram-img');
    if (!image || !imageOverlay || !overlayImg) return;

    overlayImg.src = trigger.dataset.overlaySrc || image.src;
    overlayImg.alt = trigger.dataset.overlayAlt || image.alt || "Agrandissement du schéma d'audit";
    imageOverlay.classList.add('active');
    imageOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-image-overlay');
  });
});

imageOverlay?.addEventListener('click', () => {
  imageOverlay.classList.remove('active');
  imageOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('has-image-overlay');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && offerModal?.classList.contains('is-open')) {
    closeOfferModal();
  }

  if (event.key === 'Escape' && imageOverlay?.classList.contains('active')) {
    imageOverlay.classList.remove('active');
    imageOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-image-overlay');
  }
});

document.querySelectorAll('[data-course-framework-title]').forEach((root) => {
  const key = root.getAttribute('data-course-framework-title');
  const data = courseFrameworkDataMap[key];

  if (!data) return;

  createRoot(root).render(createElement(CourseFrameworkTitle, { data }));
});

document.querySelectorAll('[data-course-framework-features]').forEach((root) => {
  const key = root.getAttribute('data-course-framework-features');
  const data = courseFrameworkDataMap[key];

  if (!data) return;

  createRoot(root).render(createElement(CourseFrameworkFeatures, { data }));
});

document.querySelectorAll('[data-course-framework-description]').forEach((root) => {
  const key = root.getAttribute('data-course-framework-description');
  const data = courseFrameworkDataMap[key];

  if (!data) return;

  createRoot(root).render(createElement(CourseFrameworkDescription, { data }));
});

document.querySelectorAll('[data-course-framework-conclusion]').forEach((root) => {
  const key = root.getAttribute('data-course-framework-conclusion');
  const data = courseFrameworkDataMap[key];

  if (!data) return;

  createRoot(root).render(createElement(CourseFrameworkConclusion, { data }));
});

document.querySelectorAll('[data-course-framework-image]').forEach((root) => {
  const key = root.getAttribute('data-course-framework-image');
  const data = courseFrameworkDataMap[key];

  if (!data) return;

  createRoot(root).render(createElement(CourseFrameworkImage, { data }));
});

if (auditTrigger && consultingContactForm) {
  auditTrigger.addEventListener('click', (event) => {
    event.preventDefault();
    consultingContactForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

if (consultingCarousel) {
  const slides = Array.from(consultingCarousel.querySelectorAll('.consulting-carousel-slide'));
  const dots = Array.from(consultingCarousel.querySelectorAll('.consulting-carousel-dots span'));
  let activeIndex = slides.findIndex((slide) => slide.classList.contains('is-active'));
  activeIndex = activeIndex >= 0 ? activeIndex : 0;

  const setActiveSlide = (nextIndex) => {
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === nextIndex);
    });

    dots.forEach((dot, index) => {
      dot.classList.toggle('is-active', index === nextIndex);
    });

    activeIndex = nextIndex;
  };

  if (slides.length > 1) {
    window.setInterval(() => {
      const nextIndex = (activeIndex + 1) % slides.length;
      setActiveSlide(nextIndex);
    }, 4200);
  }
}

pageForms.forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const currentForm = event.currentTarget;
    const data = new FormData(currentForm);
    const feedback = currentForm.querySelector('.form-feedback');
    const button = currentForm.querySelector("button[type='submit']");

    if (feedback) {
      feedback.hidden = true;
      feedback.textContent = '';
      feedback.classList.remove('is-error', 'is-success');
    }

    if (button) button.disabled = true;

    try {
      const response = await fetch(currentForm.action, {
        method: 'POST',
        body: data
      });

      if (!response.ok) {
        throw new Error();
      }

      currentForm.reset();

      if (feedback) {
        feedback.hidden = false;
        feedback.classList.remove('is-error');
        feedback.classList.add('is-success');
        feedback.textContent = 'Message envoyé avec succès.';
      }
    } catch {
      if (feedback) {
        feedback.hidden = false;
        feedback.classList.remove('is-success');
        feedback.classList.add('is-error');
        feedback.textContent = "Erreur lors de l'envoi.";
      }
    } finally {
      if (button) button.disabled = false;
    }
  });
});

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navMenu.classList.toggle('is-open');
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('is-open');
    });
  });
}
