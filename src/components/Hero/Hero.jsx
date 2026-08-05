import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Pagination } from 'swiper/modules';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { heroSlides, heroStats } from '../../data/heroSlides';
import AnimatedCounter from '../Shared/AnimatedCounter';
import Button from '../Shared/Button';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';

/**
 * Fullscreen hero slider with parallax, animated text, and floating stats
 */
export default function Hero() {
  return (
    <section className="relative min-h-[700px] md:h-screen overflow-hidden" aria-label="Hero banner">
      <Swiper
        modules={[Autoplay, EffectFade, Pagination]}
        effect="fade"
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        loop
        className="h-full w-full"
      >
        {heroSlides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative h-full w-full">
              {/* Background Image with parallax feel */}
              <div
                className="absolute inset-0 bg-cover bg-center scale-105"
                style={{ backgroundImage: `url(${slide.image})` }}
              />
              {/* Dark overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-deep-green-dark/90 via-deep-green/70 to-deep-green-dark/50" />

              {/* Content */}
              <div className="relative h-full flex items-center">
                <div className="max-w-7xl mx-auto px-4 md:px-6 w-full pt-20 pb-36 md:pb-40">
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="max-w-2xl"
                  >
                    <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-gold text-xs font-semibold uppercase tracking-widest mb-6 backdrop-blur-sm">
                      {slide.subtitle}
                    </span>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-2">
                      {slide.title}
                    </h1>
                    <p className="font-bangla text-xl text-gold-light mb-4">{slide.titleBn}</p>
                    <p className="text-lg text-white/80 leading-relaxed mb-8 max-w-xl">
                      {slide.description}
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <Link to={slide.ctaLink}>
                        <Button variant="gold" size="lg">
                          {slide.cta}
                          <ChevronRight size={20} />
                        </Button>
                      </Link>
                      <Link to="/contact#booking">
                        <Button variant="ghost" size="lg">
                          Book a Visit
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Floating Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="absolute bottom-4 md:bottom-6 left-0 right-0 z-10 hidden md:block"
      >
        <div className="max-w-5xl mx-auto px-4">
          <div className="glass-dark rounded-3xl p-4 lg:p-5 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {heroStats.map((stat) => (
              <div key={stat.label} className="text-center min-w-0">
                <p className="text-xl md:text-2xl lg:text-3xl font-bold text-white leading-tight">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-[11px] md:text-sm text-white/70 mt-1 leading-snug">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
