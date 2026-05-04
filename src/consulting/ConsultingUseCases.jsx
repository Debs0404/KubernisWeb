import React from 'react';
import useCases from '../../data/consultingUseCases.json';

const surfaceClasses = [
  'card-surface card-surface-soft card-depth-1 card-rhythm-a',
  'card-surface card-surface-editorial card-depth-2 card-rhythm-b',
  'card-surface card-surface-soft card-depth-1 card-rhythm-b',
  'card-surface card-surface-editorial card-depth-1 card-rhythm-a',
  'card-surface card-surface-soft card-depth-2 card-rhythm-b'
];

export function ConsultingUseCases() {
  return (
    <>
      {useCases.map((item, index) => (
        <article
          key={`${item.title}-${index}`}
          className={`case-card consult-case-card ${surfaceClasses[index % surfaceClasses.length]}`}
        >
          <div className="consult-case-impact">
            <div className="case-metric">{item.impact}</div>
            <p className="consult-case-impact-label">{item.impactLabel}</p>
          </div>
          <h3>{item.title}</h3>
          <div className="consult-case-copy">
            <p className="consult-case-before">
              <strong>Avant</strong>
              <span>{item.before}</span>
            </p>
            <p className="consult-case-after">
              <strong>Après</strong>
              <span>{item.after}</span>
            </p>
          </div>
        </article>
      ))}
    </>
  );
}
