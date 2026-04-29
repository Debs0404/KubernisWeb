const modulesUrl = new URL('../../data/modules.json', import.meta.url);

let cache = null;

export async function loadModules() {
  if (cache) return cache;
  const response = await fetch(modulesUrl);
  if (!response.ok) {
    throw new Error('Impossible de charger les modules.');
  }
  cache = await response.json();
  return cache;
}

export function getCategories(modules) {
  return [...new Set(modules.map((item) => item.categorie))].sort((a, b) => a.localeCompare(b, 'fr'));
}
