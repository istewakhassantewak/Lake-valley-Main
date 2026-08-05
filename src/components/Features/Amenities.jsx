import { amenities } from '../../data/amenities';
import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';

/**
 * Luxury amenities cards with icons
 */
export default function Amenities() {
  return (
    <section className="section-padding bg-surface dark:bg-surface-dark">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          badge="Amenities"
          title="World-Class Facilities at Your Doorstep"
          titleBn="সুবিধাসমূহ"
          subtitle="From floral gardens to international schools — every amenity is designed to elevate your lifestyle within the township."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {amenities.map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 0.05}>
              <div className="group p-6 rounded-3xl bg-white dark:bg-deep-green/20 shadow-glass hover:shadow-premium transition-all duration-500 border border-transparent hover:border-emerald-brand/20 h-full flex flex-col">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-brand/20 to-gold/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <item.icon className="w-6 h-6 text-emerald-brand" />
                </div>
                <h3 className="font-semibold text-deep-green dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed flex-1">{item.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
