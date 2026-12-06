export default function SiteInfoPage({ eyebrow, title, intro, sections }) {
  return (
    <section className="card info-page-card">
      <div className="section-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{intro}</p>
      </div>
      <div className="info-page-sections">
        {sections.map(section => (
          <article key={section.title} className="info-page-section">
            <h3>{section.title}</h3>
            <p>{section.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
