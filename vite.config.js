import { resolve } from 'node:path';
import { defineConfig } from 'vite';

function formationSpaFallback() {
  const shouldRewrite = (url, acceptHeader = '') => {
    if (!url) return false;
    if (!url.startsWith('/formation')) return false;
    if (url.includes('.')) return false;
    return acceptHeader.includes('text/html');
  };

  const rewrite = (req, _res, next) => {
    if (shouldRewrite(req.url, req.headers.accept || '')) {
      req.url = '/formation/index.html';
    }
    next();
  };

  return {
    name: 'formation-spa-fallback',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    }
  };
}

export default defineConfig({
  plugins: [formationSpaFallback()],
  build: {
    emptyOutDir: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        offreAudit: resolve(__dirname, 'offres/audit/index.html'),
        offreAutomatisation: resolve(__dirname, 'offres/automatisation/index.html'),
        offreIntegrationIa: resolve(__dirname, 'offres/integration-ia/index.html'),
        offreAccompagnement: resolve(__dirname, 'offres/accompagnement/index.html')
      }
    }
  }
});
