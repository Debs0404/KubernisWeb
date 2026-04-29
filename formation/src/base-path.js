export function getBasePath() {
  return window.location.pathname.startsWith('/formation/') || window.location.pathname === '/formation'
    ? '/formation'
    : '';
}

export function withBase(path) {
  const base = getBasePath();
  if (!path.startsWith('/')) {
    return `${base}/${path}`.replace(/\/+/g, '/');
  }
  return `${base}${path}` || '/';
}
