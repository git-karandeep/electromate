import { siteConfig } from '../../config/site';
import { Icon, type IconName } from '../Icon';
import { Logo } from '../Logo';

const socialIcon = (label: string): IconName => {
  if (label === 'Facebook') return 'facebook';
  if (label === 'Instagram') return 'instagram';
  if (label === 'X') return 'x';
  return 'linkedin';
};

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Logo height={44} />
          <p>Modern electronics for everyday happiness.</p>
        </div>
        <div>
          <h2 className="footer-heading">Explore</h2>
          {siteConfig.navigation.slice(0, 4).map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </div>
        <div>
          <h2 className="footer-heading">Contact</h2>
          <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
          <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, '')}`}>{siteConfig.contact.phone}</a>
          <span>{siteConfig.contact.address}</span>
        </div>
        <div>
          <h2 className="footer-heading">Follow</h2>
          <div className="social-links">
            {siteConfig.socialLinks.map((item) => (
              <a key={item.label} href={item.href} aria-label={item.label}>
                <Icon name={socialIcon(item.label)} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap copyright-bar">
        <span>© 2007-{year} Electromate. All rights reserved.</span>
        <span>
          <a href="#">Privacy Policy</a> · <a href="#">Terms and Conditions</a>
        </span>
      </div>
    </footer>
  );
}
