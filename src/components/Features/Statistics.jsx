import { siteStats } from '../../data/stats';
import AnimatedCounter from '../Shared/AnimatedCounter';
import ScrollReveal from '../Shared/ScrollReveal';

/**
 * Animated statistics section with CountUp
 */
export default function Statistics() {
  return (
    <section className="py-16 bg-emerald-brand relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {siteStats.map((stat, i) => (
            <ScrollReveal key={stat.label} delay={i * 0.08}>
              <div className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-white">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-white/80 mt-1">{stat.label}</p>
                <p className="font-bangla text-xs text-gold-light mt-0.5">{stat.labelBn}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
