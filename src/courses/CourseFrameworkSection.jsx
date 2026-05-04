import React from 'react';

export function CourseFrameworkDescription({ data }) {
  return <p>{data.description}</p>;
}

export function CourseFrameworkConclusion({ data }) {
  return (
    <p className="structured-conclusion">
      {data.conclusion}
      <br />
      <span className="highlight">{data.conclusionHighlight}</span>
    </p>
  );
}

export function CourseFrameworkTitle({ data }) {
  return <h2>{data.title}</h2>;
}

export function CourseFrameworkFeatures({ data }) {
  return (
    <div className="structured-features">
      {data.items.map((item) => (
        <div className="feature course-framework-item" key={item.title}>
          <div className="icon course-framework-icon" aria-hidden="true">
            {item.icon ? <img className="feature-icon-image icon-symbol" src={item.icon} alt="" /> : null}
          </div>
          <div className="feature-copy">
            <strong>{item.title}</strong>
            <p>{item.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CourseFrameworkImage({ data }) {
  return <img src={data.image} alt={data.imageAlt || ''} />;
}
