import { getBasePath, withBase } from './base-path.js';

const routes = [];

function normalize(path) {
  if (!path) return '/';
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

function stripBase(pathname) {
  const base = getBasePath();
  if (base && pathname.startsWith(base)) {
    const stripped = pathname.slice(base.length) || '/';
    return normalize(stripped.startsWith('/') ? stripped : `/${stripped}`);
  }
  return normalize(pathname);
}

function matchRoute(pathname) {
  const cleanPath = stripBase(pathname);

  for (const route of routes) {
    const pattern = route.path.replace(/:[^/]+/g, '([^/]+)');
    const matcher = new RegExp(`^${pattern}$`);
    const match = cleanPath.match(matcher);
    if (match) {
      const params = {};
      const keys = [...route.path.matchAll(/:([^/]+)/g)].map((entry) => entry[1]);
      keys.forEach((key, index) => {
        params[key] = decodeURIComponent(match[index + 1]);
      });
      return { route, params };
    }
  }

  return null;
}

export function addRoute(path, handler) {
  routes.push({ path: normalize(path), handler });
}

export function navigate(path) {
  const target = withBase(path);
  window.history.pushState({}, '', target);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function startRouter(render) {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-link]');
    if (!link) return;

    const url = new URL(link.href, window.location.origin);
    if (url.origin !== window.location.origin) return;

    event.preventDefault();
    navigate(url.pathname.replace(getBasePath(), '') || '/');
  });

  window.addEventListener('popstate', async () => {
    const result = matchRoute(window.location.pathname);
    if (!result) {
      render({ status: 404 });
      return;
    }
    const content = await result.route.handler(result.params);
    render(content);
  });

  window.dispatchEvent(new PopStateEvent('popstate'));
}
