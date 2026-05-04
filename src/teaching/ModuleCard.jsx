import React from 'react';
import iconAv from '../../assets/icons/icon-av.svg?raw';
import iconIa from '../../assets/icons/icon-ia.svg?raw';
import iconStar from '../../assets/icons/icon-star.svg?raw';
import { sanitizeInlineSvg } from './security.js';

const ICON_SVG = {
  ia: iconIa,
  avant_vente: iconAv,
  star: iconStar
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

export default function ModuleCard({ module, onOpen }) {
  const tagTargets = {
    Atelier: '#ateliers',
    Bootcamp: '#bootcamp',
    Accompagnement: '#accompagnement'
  };
  const anchorId = module.id === 'ia'
    ? 'module-ia'
    : module.id === 'avant_vente'
      ? 'module-avantvente'
      : undefined;

  return (
    <article
      className="module-card specific-module-card"
      id={anchorId}
      role="button"
      tabIndex={0}
      onClick={() => onOpen?.(module)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen?.(module);
        }
      }}
    >
      <div className="card-content">
        <div className="card-header">
          {module.type && <p className="offer-label card-label">{module.type}</p>}
          <h3 className="card-title">{module.titre}</h3>
          <div className="section-card-icon" aria-hidden="true">
            <IconGlyph icon={module.id} className="module-icon card-icon icon icon-glow" label={module.titre} />
          </div>
        </div>

        {module.description && <p>{module.description}</p>}

        {typeof module.positionnement === 'string' && module.positionnement && (
          <p>{module.positionnement}</p>
        )}

        {Array.isArray(module.positionnement) && module.positionnement.length > 0 && (
          <ul className="signal-list dark-list">
            {module.positionnement.map((item) => (
              <li key={`${module.id}-positionnement-${item}`}>{item}</li>
            ))}
          </ul>
        )}

        {Array.isArray(module.items) && module.items.length > 0 && (
          <ul className="signal-list dark-list">
            {module.items.map((item) => (
              <li key={`${module.id}-item-${item}`}>{item}</li>
            ))}
          </ul>
        )}

        {module.formats?.length > 0 && (
          <ul className="teaching-tags" aria-label={`Formats du module ${module.titre}`}>
            {module.formats.map((format) => (
              <li className="tag" key={`${module.id}-format-${format}`}>
                <a href={tagTargets[format] || '#formats'}>{format}</a>
              </li>
            ))}
          </ul>
        )}

        <span className="card-cta btn-premium">
          <span className="icon-star" aria-hidden="true">✦</span>
          Explorer le module
        </span>
      </div>
    </article>
  );
}
