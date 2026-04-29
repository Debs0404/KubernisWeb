import './styles.css';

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

const auditTrigger = document.querySelector('#cta-audit');
const consultingContactForm = document.querySelector('#contact-form');
const pageForms = document.querySelectorAll('form');
const consultingCarousel = document.querySelector('#consulting-carousel');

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
