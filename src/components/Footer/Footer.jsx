import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { FaFacebook, FaInstagram, FaYoutube, FaLinkedin } from 'react-icons/fa';
import { SITE_NAME, COMPANY_NAME, CONTACT, SOCIAL_LINKS, NAV_LINKS } from '../../utils/constants';
import { projects } from '../../data/projects';
import { formatPhoneLink } from '../../utils/helpers';

/**
 * Site footer with links, contact info, and social icons
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-deep-green-dark text-white pt-16 pb-8" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Company */}
          <div>
            <Link to="/" className="flex items-center mb-5">
              <img src="/Lake Valley Logo.png" alt="Lake Valley Logo" className="h-10 w-auto object-contain" />
            </Link>
            <p className="text-white/60 text-sm leading-relaxed mb-5">
              {COMPANY_NAME} — building Bangladesh's premier eco-friendly integrated township with residential, commercial, and resort living.
            </p>
            <div className="flex gap-3">
              {[
                { icon: FaFacebook, href: SOCIAL_LINKS.facebook, label: 'Facebook' },
                { icon: FaInstagram, href: SOCIAL_LINKS.instagram, label: 'Instagram' },
                { icon: FaYoutube, href: SOCIAL_LINKS.youtube, label: 'YouTube' },
                { icon: FaLinkedin, href: SOCIAL_LINKS.linkedin, label: 'LinkedIn' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-emerald-brand/30 transition-colors"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-5">Quick Links</h3>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-white/60 hover:text-gold text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/contact#booking" className="text-white/60 hover:text-gold text-sm transition-colors">
                  Book a Visit
                </Link>
              </li>
            </ul>
          </div>

          {/* Projects */}
          <div>
            <h3 className="font-semibold text-lg mb-5">Our Projects</h3>
            <ul className="space-y-2.5">
              {projects.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/projects/${p.slug}`}
                    className="text-white/60 hover:text-gold text-sm transition-colors"
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-lg mb-5">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-gold mt-1 shrink-0" />
                <div className="text-white/60 text-sm space-y-1">
                  <p>Customer Care:</p>
                  <a href={`tel:${formatPhoneLink(CONTACT.phoneRaw)}`} className="block hover:text-gold transition-colors font-mono">
                    {CONTACT.phones.join(', ')}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-gold mt-1 shrink-0" />
                <a href={`mailto:${CONTACT.email}`} className="text-white/60 hover:text-gold text-sm transition-colors">
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold mt-1 shrink-0" />
                <div className="text-white/60 text-sm">
                  <p className="font-semibold text-white/80">Head Office:</p>
                  <p>{CONTACT.headOffice}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-gold mt-1 shrink-0" />
                <span className="text-white/60 text-sm">{CONTACT.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/40 text-sm">
            &copy; {currentYear} {COMPANY_NAME}. All rights reserved.
          </p>
          <p className="text-white/40 text-xs">
            {SITE_NAME} — Where Nature Meets Modern Living
          </p>
        </div>
      </div>
    </footer>
  );
}
