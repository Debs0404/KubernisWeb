export function sanitizeHtml(html = '') {
  const template = document.createElement('template');
  template.innerHTML = String(html);

  template.content.querySelectorAll('script, iframe, object, embed, foreignObject').forEach((node) => {
    node.remove();
  });

  template.content.querySelectorAll('*').forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();

      if (name.startsWith('on')) {
        element.removeAttribute(attribute.name);
        return;
      }

      if ((name === 'href' || name === 'src' || name === 'xlink:href') && value.startsWith('javascript:')) {
        element.removeAttribute(attribute.name);
      }
    });
  });

  return template.innerHTML;
}

export function setSafeHtml(container, html = '') {
  if (!container) return;

  const template = document.createElement('template');
  template.innerHTML = sanitizeHtml(html);
  container.replaceChildren(template.content.cloneNode(true));
}
