import { Flower2, TrendingUp, Shield } from 'lucide-react';
import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';

/** Key selling features inspired by Lake Valley Flower City */
const features = [
  {
    icon: TrendingUp,
    number: '01',
    title: 'Profitable Investment',
    titleBn: 'লাভজনক বিনিয়োগ',
    description:
      'Located opposite BASIC Chemical Industrial City and Printing Industrial City — build now and benefit from high rental yields and commercial opportunities from day one.',
  },
  {
    icon: Flower2,
    number: '02',
    title: 'Floral Paradise',
    titleBn: 'ফুলের সমারহ',
    description:
      'Block-wise floral arrangements featuring over 2,000 flower species, complemented by scenic natural lakes on three sides for a pollution-free, health-conscious environment.',
  },
  {
    icon: Shield,
    number: '03',
    title: 'Complete Community',
    titleBn: 'পূর্ণাঙ্গ কমিউনিটি',
    description:
      'Plot sizes from 3 to 10 katha with dedicated schools, playgrounds, and mosques in every block — plus full civic amenities across the entire 300-acre master plan.',
  },
];

/**
 * Three key feature highlights section
 */
export default function Features() {
  return (
    <section className="section-padding bg-surface dark:bg-surface-dark">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          badge="Key Features"
          title="What Sets Us Apart"
          titleBn="অসাধারণ বৈশিষ্ট্য"
          subtitle="Three pillars that make Lake Valley Flower City a landmark development in Bangladesh's real estate landscape."
        />

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <ScrollReveal key={feature.number} delay={i * 0.15}>
              <div className="relative p-8 rounded-3xl bg-white dark:bg-deep-green/20 shadow-glass hover:shadow-premium transition-all duration-500 group overflow-hidden h-full flex flex-col">
                <span className="absolute top-4 right-6 text-6xl font-black text-emerald-brand/5 group-hover:text-emerald-brand/10 transition-colors">
                  {feature.number}
                </span>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-brand to-deep-green flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-deep-green dark:text-white mb-1">{feature.title}</h3>
                <p className="font-bangla text-sm text-gold mb-4">{feature.titleBn}</p>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed flex-1">{feature.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
