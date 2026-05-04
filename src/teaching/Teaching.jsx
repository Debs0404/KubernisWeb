import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import data from '../../data/teachingPage.json';
import modulesData from '../../data/modules.json';
import HeroSlider from './HeroSlider.jsx';
import ModuleCard from './ModuleCard.jsx';
import { sanitizeInlineSvg } from './security.js';
import iconAccompagnement from '../../assets/icons/icon-accompagnement.svg?raw';
import iconAteliers from '../../assets/icons/icon-ateliers.svg?raw';
import iconBootcamp from '../../assets/icons/icon-bootcamp.svg?raw';
import iconCours from '../../assets/icons/icon-cours.svg?raw';
import iconImpact from '../../assets/icons/icon-impact.svg?raw';
import iconAv from '../../assets/icons/icon-av.svg?raw';
import iconIa from '../../assets/icons/icon-ia.svg?raw';
import iconModules from '../../assets/icons/icon-modules.svg?raw';
import iconResults from '../../assets/icons/icon-results.svg?raw';
import iconStar from '../../assets/icons/icon-star.svg?raw';

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getButtonHref(button, context) {
  const link = button.link || button.href;
  if (context === 'cta' && (link === '#contact' || !link)) return '#contact-form';
  if (link) return link;
  if (context === 'hero' && button.type === 'primary') return '#intervention';
  if (context === 'hero' && button.type === 'secondary') return '#interventions';
  return '#';
}

function getItemFilter(item, filters) {
  if (item?.niveau === 'Spécifiques') return 'Spécifiques';
  if (item?.categorie) return item.categorie;
  return filters.find((filter) => item?.niveau?.startsWith(filter)) || item?.niveau || '';
}

function slugify(value = '') {
  return value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getTeachingTitle(item = {}) {
  return item.titre || asArray(item.modules).join(', ') || item.annee || item.ecole || '';
}

function getSlug(item = {}) {
  return item.slug || item.id || slugify(`${getTeachingTitle(item)}-${item.ecole || ''}-${item.annee || ''}`);
}

function hasDetails(details = {}) {
  return ['objectifs', 'competences', 'programme'].some((key) => asArray(details[key]).length > 0);
}

function getOverlaySections(item = {}) {
  if (hasDetails(item.details || {})) {
    return [
      ['Objectifs', item.details.objectifs],
      ['Compétences', item.details.competences],
      ['Programme', item.details.programme]
    ];
  }

  return [
    ['Modules', item.modules],
    ['Contenu', item.items],
    ['Formats', item.formats]
  ].filter(([, values]) => asArray(values).length > 0);
}

function getCleanLocationHref() {
  const url = new URL(window.location.href);
  url.searchParams.delete('module');
  const search = url.search ? url.search : '';
  return `${url.pathname}${search}${url.hash}`;
}

function getOverlayHref(slug) {
  const url = new URL(window.location.href);
  url.searchParams.set('module', slug);
  return `${url.pathname}${url.search}${url.hash}`;
}

function findOverlayItem(slug, collections = []) {
  if (!slug) return null;

  for (const item of collections.flat()) {
    if (getSlug(item) === slug) return item;
  }

  return null;
}

function SectionHeading({ label = '', title = '' }) {
  return (
    <div className="section-heading">
      {label && <p className="eyebrow">{label}</p>}
      {title && <h2>{title}</h2>}
    </div>
  );
}

function ButtonList({ buttons = [], context }) {
  return (
    <div className="hero-actions">
      {asArray(buttons).map((button) => (
        <a
          className={`button ${button.type === 'secondary' ? 'button-secondary' : 'btn-premium'}`}
          href={getButtonHref(button, context)}
          key={`${context}-${button.type}-${button.label}`}
        >
          <span className="icon-star" aria-hidden="true">✦</span>
          {button.label || ''}
        </a>
      ))}
    </div>
  );
}

function Hero({ hero = {} }) {
  return (
    <>
      {hero.label && <p className="eyebrow">{hero.label}</p>}
      {hero.title && <h1>{hero.title}</h1>}
      {hero.subtitle && <p className="hero-subtitle">{hero.subtitle}</p>}
      <ButtonList buttons={hero.buttons} context="hero" />
    </>
  );
}

function Aside({ aside = {} }) {
  const isLocalHost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
  const href = aside.cta?.link === '/'
    ? (isLocalHost ? '/' : 'https://kubernis.com/')
    : aside.cta?.link || '#';

  return (
    <>
      {aside.title && <p className="card-kicker">{aside.title}</p>}
      {aside.text && <h2>{aside.text}</h2>}
      {aside.cta?.label && (
        <a className="text-link" href={href}>
          {aside.cta.label}
        </a>
      )}
    </>
  );
}

function Positioning({ positioning = {} }) {
  return (
    <>
      <div className="section-heading left-align pedagogy-copy">
        <p className="eyebrow section-label">Accompagnement pédagogique</p>
        {positioning.title && <h2>{positioning.title}</h2>}
        {positioning.text && <p>{positioning.text}</p>}
      </div>
      {asArray(positioning.points).length > 0 && (
        <ul className="signal-list dark-list" aria-label="Points clés de l’accompagnement pédagogique">
          {positioning.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      <div className="teaching-inline-note">
        <p>
          Ces enseignements sont directement issus de <a href="/" data-conseil-link>missions d’accompagnement en entreprise</a>.
        </p>
        <p>
          Des ateliers et formations peuvent être organisés en entreprise pour accompagner les équipes dans l’utilisation de l’intelligence artificielle et des outils d’automatisation, avec une approche concrète et directement applicable.
        </p>
      </div>
    </>
  );
}

function Overlay({ item, onClose }) {
  useEffect(() => {
    if (!item) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const detailSections = getOverlaySections(item);
  const overlayMeta = [item.ecole, item.annee, item.niveau, item.type].filter(Boolean);

  return (
    <div className="module-overlay" role="dialog" aria-modal="true" aria-labelledby="module-overlay-title">
      <button className="module-overlay-backdrop" type="button" aria-label="Fermer" onClick={onClose} />
      <article className="module-overlay-panel">
        <button className="module-overlay-close" type="button" aria-label="Fermer" onClick={onClose}>
          ×
        </button>
        <p className="offer-label">{item.categorie || item.type || item.niveau || ''}</p>
        <h2 id="module-overlay-title">{getTeachingTitle(item)}</h2>
        {overlayMeta.map((meta) => (
          <p className="module-overlay-meta" key={meta}>{meta}</p>
        ))}
        {item.description && <p className="module-overlay-empty">{item.description}</p>}
        {typeof item.positionnement === 'string' && item.positionnement && (
          <p className="module-overlay-empty">{item.positionnement}</p>
        )}

        {detailSections.length > 0 ? (
          <div className="module-overlay-details">
            {detailSections.map(([title, values]) => (
              asArray(values).length > 0 && (
                <section key={title}>
                  <h3>{title}</h3>
                  <ul className="signal-list dark-list">
                    {values.map((value) => (
                      <li key={`${title}-${value}`}>{value}</li>
                    ))}
                  </ul>
                </section>
              )
            ))}
          </div>
        ) : (
          <p className="module-overlay-empty">Cette fiche détaillée sera disponible prochainement.</p>
        )}
      </article>
    </div>
  );
}

function Interventions({ interventions = {}, onOpen }) {
  const filters = asArray(interventions.filters);
  const items = asArray(interventions.items);
  const [selectedFilter, setSelectedFilter] = useState('');

  const visibleItems = selectedFilter
    ? items.filter((item) => getItemFilter(item, filters) === selectedFilter)
    : items;

  return (
    <section id="interventions" className="section section-tint">
      <div className="container">
        <SectionHeading label="Modules" title={interventions.title} />
        {interventions.subtitle && <p className="section-subtitle">{interventions.subtitle}</p>}
        {interventions.filtersLabel && <p className="filters-label">{interventions.filtersLabel}</p>}

        <div className="teaching-filter" aria-label="Filtrer par niveau">
          {filters.map((filter) => (
            <button
              className={(!selectedFilter && filter === 'Tous') || selectedFilter === filter ? 'is-active' : ''}
              type="button"
              key={filter}
              onClick={() => setSelectedFilter(filter === 'Tous' ? '' : filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {visibleItems.length > 0 ? (
          <div className="interventions-grid">
            {visibleItems.map((intervention) => (
              <article
                className="feature-card intervention-card"
                key={`${intervention.niveau || ''}-${intervention.ecole || ''}-${intervention.annee || ''}-${asArray(intervention.modules).join('-')}`}
                role="button"
                tabIndex={0}
                onClick={() => onOpen?.(intervention)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onOpen?.(intervention);
                  }
                }}
              >
                <div className="card-content">
                  <div className="card-header">
                    {intervention.niveau && <p className="offer-label">{intervention.niveau}</p>}
                    <div className="section-card-icon" aria-hidden="true">
                      <IconGlyph
                        icon="icon-modules.svg"
                        className="card-icon icon icon-glow"
                        label="Modules d’enseignement"
                      />
                    </div>
                  </div>
                  {intervention.ecole && <h3 className="card-title">{intervention.ecole}</h3>}
                  {intervention.badge && <span className="badge">{intervention.badge}</span>}
                  {intervention.annee && <p>{intervention.annee}</p>}
                  {asArray(intervention.modules).length > 0 && (
                    <ul className="signal-list dark-list">
                      {intervention.modules.map((module) => (
                        <li key={`${intervention.ecole || intervention.niveau || ''}-${intervention.annee || ''}-${module}`}>
                          {intervention.niveau === 'Spécifiques' ? (
                            <a
                              className="signal-link"
                              href="/cours-particuliers-maths-palaiseau/"
                              onClick={(event) => event.stopPropagation()}
                            >
                              {module}
                            </a>
                          ) : (
                            module
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="feature-card intervention-card empty-filter-state">
            <p>Modules disponibles sur demande — contactez-nous pour construire une intervention adaptée.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function Modules({ modules = {}, onOpen }) {
  return (
    <section id="modules" className="section section-tint stages-section">
      <div className="container">
        <SectionHeading label="Stages" title="Stages & interventions" />
        <div className="specific-modules-grid">
          {asArray(modules.items).map((module) => (
            <ModuleCard module={module} onOpen={onOpen} key={module.id || module.titre} />
          ))}
        </div>
      </div>
    </section>
  );
}

const ICON_SVG = {
  'icon-av.svg': iconAv,
  'icon-ia.svg': iconIa,
  'icon-modules.svg': iconModules,
  'icon-accompagnement.svg': iconAccompagnement,
  'icon-ateliers.svg': iconAteliers,
  'icon-bootcamp.svg': iconBootcamp,
  'icon-cours.svg': iconCours,
  'icon-impact.svg': iconImpact,
  'icon-results.svg': iconResults,
  'icon-star.svg': iconStar
};

function IconGlyph({ icon = '', className = '', label = '' }) {
  const svg = sanitizeInlineSvg(ICON_SVG[icon]);
  if (!svg) return null;

  return (
    <span
      className={className}
      aria-hidden={label ? undefined : 'true'}
      title={label || undefined}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function Formats({ formats = {} }) {
  return (
    <>
      <SectionHeading label="Formats" title={formats.title} />
      {formats.subtitle && <p className="section-subtitle formats-subtitle">{formats.subtitle}</p>}
      <div className="formats-grid">
        {asArray(formats.items).map((format) => (
          <article className="offer-card formats-card" id={format.id || undefined} key={format.id || format.title}>
            <div className="formats-card-head">
              <IconGlyph icon={format.icon} className="formats-icon formats-icon-main" label={format.title || ''} />
              <div className="formats-head-copy">
                <h3>{format.title || ''}</h3>
                {format.tag && <p className="formats-positioning">{format.tag}</p>}
              </div>
            </div>
            {format.impact && (
              <div className="formats-impact">
                <div className="formats-block-heading">
                  <IconGlyph
                    icon={formats.icons?.impact}
                    className="formats-icon formats-icon-impact"
                    label="Impact attendu"
                  />
                  <p className="formats-label">Impact attendu</p>
                </div>
                <p className="formats-promise">{format.impact}</p>
              </div>
            )}
            {format.problem && <p className="formats-problem">{format.problem}</p>}
            {asArray(format.process).length > 0 && (
              <ul className="signal-list dark-list formats-process">
                {asArray(format.process).slice(0, 3).map((step) => (
                  <li key={`${format.id || format.title}-step-${step}`}>{step}</li>
                ))}
              </ul>
            )}
            {format.results && (
              <div className="formats-results">
                <div className="formats-block-heading">
                  <IconGlyph
                    icon={formats.icons?.results}
                    className="formats-icon formats-icon-results"
                    label="Résultats"
                  />
                  <p className="formats-label">Résultats</p>
                </div>
                <p>{format.results}</p>
              </div>
            )}
          </article>
        ))}
      </div>
      {formats.cta?.title && (
        <div className="formats-cta">
          <div>
            <p className="eyebrow">Formats</p>
            <h3>{formats.cta.title}</h3>
            {formats.cta.subtitle && <p>{formats.cta.subtitle}</p>}
          </div>
          {formats.cta.button?.label && (
            <a className="button btn-premium formats-cta-button" href={formats.cta.button.link || '#contact'}>
              <span className="icon-star" aria-hidden="true">✦</span>
              <span>{formats.cta.button.label}</span>
            </a>
          )}
        </div>
      )}
    </>
  );
}

  function CTA({ cta = {} }) {
    const [formStatus, setFormStatus] = useState({ type: '', message: '' });
    const transitionCopy = 'Décrivez votre besoin, votre contexte ou votre projet afin de préparer un premier échange utile et adapté.';

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    setFormStatus({ type: '', message: '' });

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: data
      });

      if (!response.ok) {
        throw new Error();
      }

      form.reset();
      setFormStatus({
        type: 'success',
        message: 'Message envoyé avec succès.'
      });
    } catch {
      setFormStatus({
        type: 'error',
        message: "Erreur lors de l'envoi."
      });
    }
  };

    return (
      <>
        <div className="cta-grid">
          <div className="cta-copy">
            {cta.context && <p className="eyebrow">{cta.context}</p>}
            {cta.title && <h2>{cta.title}</h2>}
            {cta.subtitle && <p>{cta.subtitle}</p>}
            <p>{transitionCopy}</p>
          </div>
          <div className="form-card">
          <form
            id="contact-form"
            className="contact-form cta-form"
            action="https://api.web3forms.com/submit"
            method="POST"
            noValidate
          onSubmit={handleSubmit}
        >
          <input type="hidden" name="access_key" value="175ece11-48e2-4393-bba5-260c5516e718" />
          <label>
            <span>Nom</span>
            <input type="text" name="name" placeholder="Votre nom" maxLength="100" required />
          </label>
            <label>
              <span>Email</span>
              <input type="email" name="email" placeholder="vous@etablissement.fr" maxLength="254" required />
            </label>
            <label className="contact-form-full">
              <span>Message</span>
              <textarea
                name="message"
              rows="5"
              placeholder="Décrivez votre besoin, votre contexte et le format envisagé."
              maxLength="1000"
              required
            />
          </label>
          <input type="checkbox" name="botcheck" style={{ display: 'none' }} tabIndex="-1" />
          <button className="button btn-premium contact-submit" type="submit">
            <span className="icon-star" aria-hidden="true">✦</span>
            Envoyer votre message
          </button>
            {formStatus.message && (
              <p className={`form-feedback ${formStatus.type === 'success' ? 'is-success' : 'is-error'}`} role="alert">
                {formStatus.message}
              </p>
            )}
          </form>
          </div>
        </div>
      </>
    );
  }

function Teaching() {
  const [activeItem, setActiveItem] = useState(null);
  const scrollPositionRef = useRef(0);

  const interventions = {
    ...data.interventions,
    title: modulesData.sections?.interventions?.titre || data.interventions?.title,
    filters: modulesData.categories || data.interventions?.filters,
    items: modulesData.interventions
  };
  const modules = {
    ...data.modules,
    items: modulesData.modules
  };
  const overlayItems = [...asArray(interventions.items), ...asArray(modules.items)];
  const basePathRef = useRef(getCleanLocationHref());

  const openOverlay = (item) => {
    scrollPositionRef.current = window.scrollY;
    setActiveItem(item);
    document.body.classList.add('has-module-overlay');
    window.history.pushState({ moduleOverlay: true }, '', getOverlayHref(getSlug(item)));
  };

  const closeOverlay = () => {
    setActiveItem(null);
    document.body.classList.remove('has-module-overlay');
    window.history.pushState({}, '', basePathRef.current);
    window.requestAnimationFrame(() => window.scrollTo(0, scrollPositionRef.current));
  };

  useEffect(() => {
    const onPopState = () => {
      const slug = new URL(window.location.href).searchParams.get('module');
      const nextItem = findOverlayItem(slug, overlayItems);

      if (nextItem) {
        setActiveItem(nextItem);
        document.body.classList.add('has-module-overlay');
        return;
      }

      setActiveItem(null);
      document.body.classList.remove('has-module-overlay');
      window.requestAnimationFrame(() => window.scrollTo(0, scrollPositionRef.current));
    };

    onPopState();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [overlayItems]);

  return (
    <>
      <Interventions interventions={interventions} onOpen={openOverlay} />
      <Modules modules={modules} onOpen={openOverlay} />
      <Overlay item={activeItem} onClose={closeOverlay} />
    </>
  );
}

function mount(elementId, component) {
  const element = document.querySelector(elementId);
  if (element) {
    createRoot(element).render(component);
  }
}

function setupAnchorNavigation() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    const target = href === '#contact'
      ? document.querySelector('#intervention') || document.querySelector('#contact')
      : href
        ? document.querySelector(href)
        : null;
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState({}, '', href);
  });
}

setupAnchorNavigation();
mount('#teaching-hero-root', <Hero hero={data.hero} />);
mount('#teaching-hero-slider-root', <HeroSlider slides={data.hero?.slider || []} />);
mount('#teaching-aside-root', <Aside aside={data.aside} />);
mount('#teaching-positioning-root', <Positioning positioning={data.positioning} />);
mount('#teaching-root', <Teaching />);
mount('#teaching-formats-root', <Formats formats={data.formats} />);
mount('#teaching-cta-root', <CTA cta={data.cta} />);

export default Teaching;
