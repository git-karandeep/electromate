import { Icon, type IconName } from './Icon';

const values: Array<{ title: string; copy: string; icon: IconName }> = [
  { title: 'Quality Electronics', copy: 'Carefully chosen devices built to feel good for years.', icon: 'star' },
  { title: 'Smart Technology', copy: 'Connected features that work out of the box.', icon: 'chip' },
  { title: 'Reliable Products', copy: 'Tested before they reach you, backed after they do.', icon: 'shield' },
  { title: 'Customer Satisfaction', copy: 'Friendly support and easy returns, always.', icon: 'smile' },
];

export function WhyElectromate() {
  return (
    <section id="about" className="page-section">
      <div className="wrap">
        <div className="section-title">
          <h2>Why Electromate?</h2>
          <p>Everyday electronics, made simple and dependable.</p>
        </div>
        <div className="why-grid">
          {values.map((value) => (
            <article key={value.title} className="why-card">
              <Icon name={value.icon} />
              <h3>{value.title}</h3>
              <p>{value.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
