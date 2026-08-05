import { useState } from 'react';
import { motion } from 'framer-motion';
import { ZoomIn } from 'lucide-react';
import { galleryImages, galleryCategories } from '../../data/gallery';
import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';
import Lightbox, { LazyImage } from '../Shared/Lightbox';

/**
 * Masonry gallery with hover animation and lightbox
 */
export default function GallerySection({ showFilters = true, limit }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filtered = galleryImages
    .filter((img) => activeCategory === 'All' || img.category === activeCategory)
    .slice(0, limit || galleryImages.length);

  return (
    <section id="gallery" className="section-padding">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          badge="Gallery"
          title="Experience the Beauty"
          titleBn="গ্যালারি"
          subtitle="Explore the stunning landscapes, modern architecture, and vibrant community life at Lake Valley Flower City."
        />

        {showFilters && (
          <ScrollReveal className="flex flex-wrap justify-center gap-2 mb-10">
            {galleryCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat
                    ? 'bg-emerald-brand text-white shadow-lg shadow-emerald-brand/25'
                    : 'bg-white dark:bg-deep-green/20 text-slate-600 dark:text-slate-400 hover:bg-emerald-brand/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </ScrollReveal>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 auto-rows-[200px] md:auto-rows-[220px]">
          {filtered.map((image, i) => (
            <ScrollReveal key={image.id} delay={i * 0.05} className={image.span}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                onClick={() => setLightboxIndex(galleryImages.indexOf(image))}
                className="relative w-full h-full rounded-2xl overflow-hidden group cursor-pointer"
                aria-label={`View ${image.alt}`}
              >
                <LazyImage
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-deep-green/0 group-hover:bg-deep-green/40 transition-colors duration-300 flex items-center justify-center">
                  <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/50 text-white text-xs backdrop-blur-sm">
                  {image.category}
                </span>
              </motion.button>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <Lightbox
        images={galleryImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </section>
  );
}
