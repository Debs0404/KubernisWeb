import { withBase } from './base-path.js';

export function layout({ currentPath, content }) {
  return `
    <div class="training-shell">
      ${navbar(currentPath)}
      <main>${content}</main>
      ${footer()}
    </div>
  `;
}

export function navbar(currentPath) {
  const links = [
    { href: '/', label: 'Accueil' },
    { href: '/enseignements', label: 'Enseignements' },
    { href: '/stages', label: 'Stages immersifs' },
    { href: '/modules', label: 'Modules' },
    { href: '/espace-eleve', label: 'Espace eleve' }
  ];

  const linkMarkup = links
    .map(
      (link) => `
        <a data-link href="${withBase(link.href)}" class="${currentPath === link.href ? 'is-active' : ''}">
          ${link.label}
        </a>
      `
    )
    .join('');

  return `
    <header class="training-header">
      <div class="container training-nav">
        <a data-link class="brand" href="${withBase('/')}">Kubernis Formation</a>
        <nav class="training-menu" aria-label="Navigation principale">
          ${linkMarkup}
        </nav>
      </div>
    </header>
  `;
}

export function footer() {
  return `
    <footer class="training-footer">
      <div class="container footer-grid">
        <div>
          <p class="footer-brand">Kubernis Formation</p>
          <p>Enseignements academiques, stages immersifs et parcours appliques a la performance, a la pre-vente et a l'IA.</p>
        </div>
        <div class="footer-links">
          <a data-link href="${withBase('/enseignements')}">Enseignements</a>
          <a data-link href="${withBase('/stages')}">Stages immersifs</a>
          <a data-link href="${withBase('/espace-eleve')}">Espace eleve</a>
        </div>
      </div>
    </footer>
  `;
}

export function hero({ eyebrow, title, subtitle, actions = [] }) {
  const actionsMarkup = actions
    .map(
      (action) => `
        <a data-link href="${withBase(action.href)}" class="button ${action.secondary ? 'button-secondary' : ''}">
          ${action.label}
        </a>
      `
    )
    .join('');

  return `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">${eyebrow}</p>
          <h1>${title}</h1>
          <p class="hero-text">${subtitle}</p>
          <div class="hero-actions">${actionsMarkup}</div>
        </div>
        <aside class="hero-panel">
          <div class="hero-stat">
            <span class="stat-label">Deux univers</span>
            <strong>Enseignements longs et formats immersifs</strong>
          </div>
          <div class="hero-stat">
            <span class="stat-label">Architecture</span>
            <strong>Catalogue dynamique pilote par JSON</strong>
          </div>
        </aside>
      </div>
    </section>
  `;
}

export function section({ eyebrow, title, description = '', body = '', compact = false }) {
  return `
    <section class="content-section ${compact ? 'content-section-compact' : ''}">
      <div class="container">
        <div class="section-header">
          <p class="eyebrow">${eyebrow}</p>
          <h2>${title}</h2>
          ${description ? `<p>${description}</p>` : ''}
        </div>
        ${body}
      </div>
    </section>
  `;
}

export function moduleCard(module) {
  const badge = module.type === 'enseignement_long' ? 'Enseignement academique' : 'Stage immersif';
  return `
    <article class="module-card">
      <div class="module-meta">
        <span class="type-badge">${badge}</span>
        <span>${module.categorie}</span>
      </div>
      <h3>${module.titre}</h3>
      ${module.niveau ? `<p class="module-level">${module.niveau}</p>` : ''}
      <p>${module.description}</p>
      <a data-link class="module-link" href="${withBase(`/module/${module.slug}`)}">Voir le module</a>
    </article>
  `;
}

export function modulesGrid(modules) {
  if (!modules.length) {
    return `<div class="empty-state">Aucun module ne correspond a ce filtre.</div>`;
  }

  return `<div class="modules-grid">${modules.map(moduleCard).join('')}</div>`;
}

export function selectFilter({ categories, selected }) {
  const options = categories
    .map(
      (category) => `<option value="${category}" ${selected === category ? 'selected' : ''}>${category}</option>`
    )
    .join('');

  return `
    <div class="filter-bar">
      <label for="category-filter">Filtrer par categorie</label>
      <select id="category-filter">
        <option value="">Toutes les categories</option>
        ${options}
      </select>
    </div>
  `;
}
