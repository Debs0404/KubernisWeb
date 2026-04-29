export function sanitize(input = '') {
  return String(input)
    .replace(/</g, '')
    .replace(/>/g, '')
    .replace(/script/gi, '')
    .trim();
}

export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateContactFields({ name = '', email = '', message = '' }) {
  if (!name) return 'Le nom est requis.';
  if (name.length > 100) return 'Le nom ne doit pas dépasser 100 caractères.';
  if (!email || !isValidEmail(email)) return 'Veuillez saisir une adresse email valide.';
  if (!message) return 'Le message est requis.';
  if (message.length > 1000) return 'Le message ne doit pas dépasser 1000 caractères.';
  return '';
}

// We only allow local SVG icons to be inlined after stripping executable constructs.
export function sanitizeInlineSvg(raw = '') {
  if (typeof raw !== 'string' || !raw.trim().startsWith('<svg')) return '';

  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(?:href|xlink:href)=(["'])\s*javascript:[\s\S]*?\1/gi, '')
    .replace(/\sstyle=(["'])[\s\S]*?\1/gi, '');
}
