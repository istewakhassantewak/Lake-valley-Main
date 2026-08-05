import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { Star, Quote } from 'lucide-react';
import { testimonials } from '../../data/testimonials';
import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';
import 'swiper/css';
import 'swiper/css/pagination';

/**
 * Testimonials carousel
 */
export default function Testimonials() {
  return (
    <section className="section-padding bg-gradient-to-br from-deep-green to-deep-green-dark relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-brand/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/10 rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto relative">
        <SectionHeading
          badge="Testimonials"
          title="What Our Clients Say"
          titleBn="গ্রাহকদের মতামত"
          subtitle="Hear from families and investors who have made Lake Valley Flower City their home."
          light
        />

        <ScrollReveal>
          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{ 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
            className="pb-12"
          >
            {testimonials.map((item) => (
              <SwiperSlide key={item.id}>
                <div className="glass-dark rounded-3xl p-6 md:p-8 h-full flex flex-col">
                  <Quote className="w-8 h-8 text-gold mb-4" />
                  <p className="text-white/80 text-sm leading-relaxed flex-1 mb-6">
                    "{item.quote}"
                  </p>
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-gold/30"
                      loading="lazy"
                    />
                    <div>
                      <p className="font-semibold text-white text-sm">{item.name}</p>
                      <p className="text-white/50 text-xs">{item.role}</p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </ScrollReveal>
      </div>
    </section>
  );
}
