import GallerySection from '../../components/Gallery/GallerySection';
import ScrollReveal from '../../components/Shared/ScrollReveal';
import ContactCTA from '../../components/CTA/ContactCTA';
import { LazyImage } from '../../components/Shared/Lightbox';

/**
 * Full gallery page
 */
export default function GalleryPage() {
  return (
    <>
      <section className="relative pt-32 pb-20 bg-deep-green-dark overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <LazyImage
            src="https://lakevalleyflowercity.com/uploads/pages/1784711067_90986.jpeg"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <ScrollReveal>
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
              Visual Tour
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">Gallery</h1>
            <p className="font-bangla text-gold-light text-lg mb-4">ছবির গ্যালারি</p>
            <p className="text-white/70 max-w-2xl mx-auto">
              Take a visual journey through Lake Valley Flower City — from blooming gardens to modern architecture.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <GallerySection />
      <ContactCTA />
    </>
  );
}
