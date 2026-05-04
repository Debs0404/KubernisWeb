import React, { useEffect, useState } from 'react';

const SLIDE_DELAY = 4600;

function resolveMediaPath(path = '') {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;

  if (import.meta.env.DEV) {
    const normalized = path.replace(/^\.\//, '');
    if (normalized.startsWith('assets/')) {
      return `/${normalized}`;
    }
  }

  return path;
}

export default function HeroSlider({ slides = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return undefined;

    const interval = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % slides.length);
    }, SLIDE_DELAY);

    return () => window.clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="hero-slider" aria-label="Aperçu visuel des formats d’enseignement">
      {slides.map((slide, index) => (
        <div
          className={`hero-slide hero-slide-${index + 1} ${activeIndex === index ? 'is-active' : ''}`}
          key={slide.id || slide.src || index}
          aria-hidden={activeIndex !== index}
        >
          {slide.type === 'video' && slide.src ? (
            <video
              src={resolveMediaPath(slide.src)}
              poster={slide.poster ? resolveMediaPath(slide.poster) : undefined}
              muted
              autoPlay
              loop
              playsInline
            />
          ) : slide.src ? (
            <img src={resolveMediaPath(slide.src)} alt={slide.alt || ''} loading="lazy" />
          ) : (
            <div className="hero-slide-placeholder" role="img" aria-label={slide.alt}>
              <span>{slide.label}</span>
            </div>
          )}
        </div>
      ))}

      <div className="hero-slider-dots" aria-hidden="true">
        {slides.map((slide, index) => (
          <span className={activeIndex === index ? 'is-active' : ''} key={`${slide.id || slide.src || index}-dot`} />
        ))}
      </div>
    </div>
  );
}
