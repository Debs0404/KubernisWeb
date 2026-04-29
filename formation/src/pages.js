import { layout, hero, section, modulesGrid, selectFilter } from './components.js';
import { getCategories, loadModules } from './data-store.js';
import { setSafeHtml } from './security.js';

function homeCards() {
  return `
    <div class="offer-split">
      <article class="offer-panel">
        <p class="eyebrow">Parcours longs</p>
        <h3>Enseignements academiques</h3>
        <p>Des interventions installees dans la duree, modulees selon le niveau, le referentiel et les objectifs pedagogiques.</p>
        <a data-link class="button button-secondary" href="/enseignements">Voir les enseignements</a>
      </article>
      <article class="offer-panel">
        <p class="eyebrow">Formats courts</p>
        <h3>Stages immersifs</h3>
        <p>Des formats intensifs, concrets et activables rapidement pour faire monter un groupe en competence sur un sujet cible.</p>
        <a data-link class="button button-secondary" href="/stages">Voir les stages</a>
      </article>
    </div>
  `;
}

export async function renderHome() {
  return layout({
    currentPath: '/',
    content:
      hero({
        eyebrow: 'Formation professionnelle et enseignement',
        title: "Des parcours de formation structures, concrets et extensibles.",
        subtitle:
          "Une vitrine pedagogique professionnelle pour presenter des modules longs, des stages immersifs et un futur espace eleve dans une architecture simple a faire evoluer.",
        actions: [
          { href: '/enseignements', label: 'Voir les enseignements' },
          { href: '/stages', label: 'Voir les stages', secondary: true }
        ]
      }) +
      section({
        eyebrow: 'Deux offres principales',
        title: 'Une architecture claire pour distinguer les formats, sans disperser le catalogue.',
        description:
          "Le site se structure autour de deux logiques complementaires : l'enseignement academique dans la duree et les formats immersifs a forte intensite pedagogique.",
        body: homeCards()
      })
  });
}

function listPage({ currentPath, eyebrow, title, description, modules }) {
  return layout({
    currentPath,
    content: section({
      eyebrow,
      title,
      description,
      body: modulesGrid(modules)
    })
  });
}

export async function renderEnseignements() {
  const modules = (await loadModules()).filter((module) => module.type === 'enseignement_long');
  return listPage({
    currentPath: '/enseignements',
    eyebrow: 'Catalogue',
    title: 'Enseignements academiques',
    description:
      'Des modules adaptes aux cursus, aux objectifs de certification et a une logique de progression pedagogique sur la duree.',
    modules
  });
}

export async function renderStages() {
  const modules = (await loadModules()).filter((module) => module.type === 'stage_immersif');
  return listPage({
    currentPath: '/stages',
    eyebrow: 'Catalogue',
    title: 'Stages immersifs',
    description:
      'Des formats courts, intensifs et directement actionnables pour une montee en competence rapide.',
    modules
  });
}

export async function renderModules() {
  const modules = await loadModules();
  const categories = getCategories(modules);
  return layout({
    currentPath: '/modules',
    content: section({
      eyebrow: 'Catalogue complet',
      title: 'Tous les modules',
      description: 'Une vue d’ensemble de tous les parcours disponibles, avec filtrage par categorie.',
      body: `
        ${selectFilter({ categories, selected: '' })}
        <div id="modules-list">${modulesGrid(modules)}</div>
      `
    })
  });
}

export async function enhanceModulesPage() {
  const filter = document.querySelector('#category-filter');
  const container = document.querySelector('#modules-list');
  if (!filter || !container) return;

  const modules = await loadModules();
  filter.addEventListener('change', () => {
    const value = filter.value;
    const filtered = value ? modules.filter((module) => module.categorie === value) : modules;
    setSafeHtml(container, modulesGrid(filtered));
  });
}

export async function renderModuleDetail({ slug }) {
  const modules = await loadModules();
  const module = modules.find((item) => item.slug === slug);

  if (!module) {
    return renderNotFound();
  }

  const badge = module.type === 'enseignement_long' ? 'Enseignement academique' : 'Stage immersif';

  return layout({
    currentPath: '/modules',
    content: `
      <section class="content-section">
        <div class="container">
          <div class="module-detail">
            <p class="eyebrow">Fiche module</p>
            <h1>${module.titre}</h1>
            <div class="detail-meta">
              <span class="type-badge">${badge}</span>
              <span>${module.categorie}</span>
              ${module.niveau ? `<span>${module.niveau}</span>` : ''}
            </div>
            <p class="detail-description">${module.description}</p>
            <div class="detail-actions">
              <a data-link class="button" href="/modules">Retour au catalogue</a>
              <a data-link class="button button-secondary" href="/espace-eleve">Acceder a l'espace eleve</a>
            </div>
          </div>
        </div>
      </section>
    `
  });
}

export async function renderStudentSpace() {
  return layout({
    currentPath: '/espace-eleve',
    content: `
      <section class="content-section">
        <div class="container">
          <div class="login-card">
            <div class="section-header">
              <p class="eyebrow">Espace eleve</p>
              <h2>Connexion</h2>
              <p>Accedez prochainement a vos supports, ressources et informations de suivi.</p>
            </div>
            <form class="login-form">
              <label>
                <span>Email</span>
                <input type="email" placeholder="nom@exemple.com" />
              </label>
              <label>
                <span>Mot de passe</span>
                <input type="password" placeholder="Votre mot de passe" />
              </label>
              <button type="button" class="button">Se connecter</button>
            </form>
            <p class="deployment-note">Acces en cours de deploiement</p>
          </div>
        </div>
      </section>
    `
  });
}

export async function renderNotFound() {
  return layout({
    currentPath: '',
    content: `
      <section class="content-section">
        <div class="container">
          <div class="empty-state">
            <h2>Page introuvable</h2>
            <p>La ressource demandee n'existe pas ou n'est pas encore disponible.</p>
          </div>
        </div>
      </section>
    `
  });
}
