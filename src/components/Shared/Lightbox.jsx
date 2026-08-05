import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Full-screen image lightbox with navigation
 */
export default function Lightbox({ images, currentIndex, onClose, onNavigate }) {
  if (currentIndex === null) return null;

  const image = images[currentIndex];

  const handlePrev = () => onNavigate((currentIndex - 1 + images.length) % images.length);
  const handleNext = () => onNavigate((currentIndex + 1) % images.length);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
        onClick={onClose}
        role="dialog"
        aria-label="Image lightbox"
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
          aria-label="Close lightbox"
        >
          <X size={24} />
        </button>

        <button
          onClick={(e) => { e.stopPropagation(); handlePrev(); }}
          className="absolute left-4 md:left-8 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
          aria-label="Previous image"
        >
          <ChevronLeft size={28} />
        </button>

        <motion.img
          key={image.src}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          src={image.src}
          alt={image.alt}
          className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl"
          onClick={(e) => e.stopPropagation()}
          loading="lazy"
        />

        <button
          onClick={(e) => { e.stopPropagation(); handleNext(); }}
          className="absolute right-4 md:right-8 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
          aria-label="Next image"
        >
          <ChevronRight size={28} />
        </button>

        <p className="absolute bottom-6 text-white/70 text-sm">
          {currentIndex + 1} / {images.length}
        </p>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Lazy-loaded image with fade-in effect
 */
export function LazyImage({ src, alt, className, ...props }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      className={`img-lazy ${loaded ? 'loaded' : ''} ${className || ''}`}
      {...props}
    />
  );
}
