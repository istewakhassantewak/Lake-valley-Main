import { BOOKING_STEPS } from '../../utils/constants';
import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';

/**
 * Booking process step cards
 */
export default function BookingProcess() {
  return (
    <section className="section-padding">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          badge="How It Works"
          title="Your Journey to Ownership"
          titleBn="বুকিং প্রক্রিয়া"
          subtitle="Four simple steps to secure your dream property at Lake Valley Flower City."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {BOOKING_STEPS.map((step, i) => (
            <ScrollReveal key={step.step} delay={i * 0.1}>
              <div className="relative p-6 rounded-3xl bg-white dark:bg-deep-green/20 shadow-glass hover:shadow-premium transition-all duration-500 group h-full flex flex-col">
                {/* Step number */}
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-brand to-deep-green flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <span className="text-white font-bold text-lg">{step.step}</span>
                </div>

                {/* Connector line (desktop) */}
                {i < BOOKING_STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-12 -right-3 w-6 h-0.5 bg-emerald-brand/30" />
                )}

                <h3 className="font-bold text-deep-green dark:text-white mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed flex-1">{step.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
