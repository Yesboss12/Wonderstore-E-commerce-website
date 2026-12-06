import { NavLink } from "react-router-dom";

const footerLinks = [
  { to: "/privacy", label: "Privacy" },
  { to: "/cookies", label: "Cookies" },
  { to: "/contact", label: "Contact" },
  { to: "/support", label: "Support" },
  { to: "/terms", label: "Terms & Conditions" }
];

const socialLinks = [
  { href: "https://instagram.com", label: "Instagram" },
  { href: "https://x.com", label: "X" },
  { href: "https://facebook.com", label: "Facebook" },
  { href: "https://linkedin.com", label: "LinkedIn" }
];

const detailItems = [
  {
    title: "Address",
    value: "Dizengoff, IB city, Nigeria",
    icon: "A"
  },
  {
    title: "Email",
    value: "bossleetayo@gmail.com",
    icon: "E"
  },
  {
    title: "Phone",
    value: "+234 814-beep me",
    icon: "P"
  }
];

function FooterBrandMark() {
  return (
    <div className="footer-brand-mark" aria-hidden="true">
      <span>W</span>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer compact-footer">
      <div className="site-footer-copy">
        <div className="footer-brand-row">
          <FooterBrandMark />
          <div className="footer-brand-copy">
            <p className="eyebrow">WonderStore</p>
            <h2>Classic service, thoughtful support.</h2>
          </div>
        </div>
        <p>
          Policies, contact options, and customer care all in one place so shopping feels steady, clear, and dependable from first click to delivery.
        </p>
        <div className="footer-divider" aria-hidden="true" />
        <div className="footer-details">
          {detailItems.map(item => (
            <div key={item.title} className="footer-detail-card">
              <span className="footer-detail-icon" aria-hidden="true">{item.icon}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="footer-links-column">
        <div className="footer-note-card">
          <span>Customer promise</span>
          <strong>Perfect Shopping. Smooth checkout. Dependable Service.</strong>
        </div>
        <div className="footer-divider footer-divider-soft" aria-hidden="true" />
        <div className="footer-link-groups">
          <div className="footer-link-panel">
            <p className="footer-panel-label">Browse</p>
            <nav className="footer-nav" aria-label="Footer navigation">
              {footerLinks.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `footer-link${isActive ? " is-active" : ""}`}
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="footer-link-panel">
            <p className="footer-panel-label">Follow</p>
            <div className="footer-socials" aria-label="Social media links">
              {socialLinks.map(link => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="footer-link">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
