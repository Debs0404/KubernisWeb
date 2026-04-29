import { addRoute, startRouter } from './router.js';
import { setSafeHtml } from './security.js';
import {
  enhanceModulesPage,
  renderEnseignements,
  renderHome,
  renderModuleDetail,
  renderModules,
  renderNotFound,
  renderStages,
  renderStudentSpace
} from './pages.js';

export function createApp() {
  const app = document.querySelector('#app');

  const render = async ({ html, status } = {}) => {
    if (status === 404) {
      setSafeHtml(app, await renderNotFound());
      return;
    }
    setSafeHtml(app, html);
    await enhanceModulesPage();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  addRoute('/', async () => ({ html: await renderHome() }));
  addRoute('/enseignements', async () => ({ html: await renderEnseignements() }));
  addRoute('/stages', async () => ({ html: await renderStages() }));
  addRoute('/modules', async () => ({ html: await renderModules() }));
  addRoute('/module/:slug', async (params) => ({ html: await renderModuleDetail(params) }));
  addRoute('/espace-eleve', async () => ({ html: await renderStudentSpace() }));

  startRouter(render);
}
