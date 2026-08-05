import { useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';
import AnimatedCounter from '../Shared/AnimatedCounter';
import { LazyImage } from '../Shared/Lightbox';

/** Interactive hotspot data for master plan */
const hotspots = [
  { id: 1, x: 25, y: 35, label: 'Residential Zone', plots: '1200+' },
  { id: 2, x: 55, y: 25, label: 'Green Garden Resort', plots: '80+' },
  { id: 3, x: 70, y: 50, label: 'Duplex City', plots: '200+' },
  { id: 4, x: 40, y: 65, label: 'Eco Agro Tourism', plots: '150+' },
  { id: 5, x: 80, y: 30, label: 'Bangla Tower', plots: '100+' },
];

/**
 * Master plan section with interactive hotspots
 */
export default function MasterPlan() {
  const [activeHotspot, setActiveHotspot] = useState(null);

  return (
    <section className="section-padding bg-deep-green dark:bg-deep-green-dark relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <SectionHeading
          badge="Master Plan"
          title="300 Acres of Thoughtful Design"
          titleBn="মাস্টার প্ল্যান"
          subtitle="Every zone is strategically planned to maximize livability, investment potential, and environmental harmony."
          light
        />

        <ScrollReveal>
          <div className="relative rounded-3xl overflow-hidden shadow-float">
            <LazyImage
              src="https://lakevalleyflowercity.com/uploads/pages/1784702276_86395.jpeg"
              alt="Lake Valley Flower City master plan layout"
              className="w-full h-[400px] md:h-[500px] object-cover"
            />
            <div className="absolute inset-0 bg-deep-green/30" />

            {/* Hotspots */}
            {hotspots.map((spot) => (
              <button
                key={spot.id}
                className="absolute z-10 group"
                style={{ left: `${spot.x}%`, top: `${spot.y}%`, transform: 'translate(-50%, -50%)' }}
                onMouseEnter={() => setActiveHotspot(spot.id)}
                onMouseLeave={() => setActiveHotspot(null)}
                onClick={() => setActiveHotspot(activeHotspot === spot.id ? null : spot.id)}
                aria-label={spot.label}
              >
                <span className="relative flex h-5 w-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-40" />
                  <span className="relative inline-flex rounded-full h-5 w-5 bg-gold border-2 border-white shadow-lg" />
                </span>

                {activeHotspot === spot.id && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap glass-dark rounded-xl px-4 py-2 text-sm"
                  >
                    <p className="font-semibold text-white">{spot.label}</p>
                    <p className="text-gold text-xs">{spot.plots} Units</p>
                  </motion.div>
                )}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Plan Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {[
            { value: 300, suffix: ' Acres', label: 'Total Area' },
            { value: 5, suffix: ' Zones', label: 'Project Areas' },
            { value: 3, suffix: ' Lakes', label: 'Natural Water Bodies' },
            { value: 12, suffix: '+', label: 'Amenities' },
          ].map((stat) => (
            <div key={stat.label} className="glass-dark rounded-2xl p-5 text-center">
              <p className="text-2xl font-bold text-white">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="text-sm text-white/60 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
