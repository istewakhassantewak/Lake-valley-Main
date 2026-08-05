import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone, ArrowRight } from 'lucide-react';
import { CONTACT } from '../../utils/constants';
import { formatPhoneLink } from '../../utils/helpers';
import Button from '../Shared/Button';

/**
 * Large contact CTA banner
 */
export default function ContactCTA() {
  return (
    <section className="section-padding">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url(https://lakevalleyflowercity.com/uploads/gallery-images/1785062826_00838.jpg)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-deep-green-dark/95 via-deep-green/90 to-emerald-brand/80" />

          <div className="relative px-8 py-16 md:py-20 text-center">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              Ready to Find Your Dream Property?
            </h2>
            <p className="font-bangla text-gold-light text-lg mb-2">আপনার স্বপ্নের ঠিকানা খুঁজে নিন</p>
            <p className="text-white/80 max-w-xl mx-auto mb-8">
              Schedule a site visit today and discover why Lake Valley Flower City is Bangladesh's most sought-after integrated township.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/contact#booking">
                <Button variant="gold" size="lg">
                  Book a Site Visit
                  <ArrowRight size={20} />
                </Button>
              </Link>
              <a href={`tel:${formatPhoneLink(CONTACT.phoneRaw)}`}>
                <Button variant="ghost" size="lg">
                  <Phone size={18} />
                  {CONTACT.phone}
                </Button>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
