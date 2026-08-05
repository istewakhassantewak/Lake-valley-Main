import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';
import { whyChooseUsItems } from '../../data/whyChooseUs';

/**
 * Why Choose Us — icon feature grid
 */
export default function WhyChooseUs() {
  return (
    <section className="section-padding bg-gradient-to-b from-surface to-white dark:from-surface-dark dark:to-deep-green-dark/30">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          badge="Why Choose Us"
          title="Everything You Need in One Township"
          titleBn="কেন লেক ভ্যালি ফ্লাওয়ার সিটি"
          subtitle="Bangladesh's first complete township plan combining commercial, residential, resort, agro tourism, and civic amenities — designed for modern living and smart investment."
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {whyChooseUsItems.map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 0.05}>
              <div className="group p-5 md:p-6 rounded-3xl bg-white dark:bg-deep-green/20 shadow-glass hover:shadow-premium transition-all duration-500 text-center hover:-translate-y-1 h-full flex flex-col">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-emerald-brand/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-emerald-brand group-hover:scale-110 transition-all duration-300">
                  <item.icon className="w-6 h-6 md:w-7 md:h-7 text-emerald-brand group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-semibold text-deep-green dark:text-white text-sm md:text-base mb-1">
                  {item.title}
                </h3>
                <p className="font-bangla text-xs text-gold mb-2">{item.titleBn}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed hidden md:block flex-1">
                  {item.description}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
