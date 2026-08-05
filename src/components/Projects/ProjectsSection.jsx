import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Tag } from 'lucide-react';
import { projects } from '../../data/projects';
import SectionHeading from '../Shared/SectionHeading';
import ScrollReveal from '../Shared/ScrollReveal';
import { LazyImage } from '../Shared/Lightbox';
import { useCurrency } from '../../context/CurrencyContext';

/**
 * Featured projects grid for homepage
 */
export default function ProjectsSection({ limit = 5, showAll = false }) {
  const displayProjects = showAll ? projects : projects.slice(0, limit);
  const { formatPrice } = useCurrency();

  return (
    <section id="projects" className="section-padding">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          badge="Our Projects"
          title="Discover Our Integrated Developments"
          titleBn="আমাদের প্রকল্পসমূহ"
          subtitle="From serene residential plots to bustling commercial hubs — explore the diverse portfolio that makes Lake Valley Flower City a complete lifestyle destination."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayProjects.map((project, i) => (
            <ScrollReveal key={project.id} delay={i * 0.1}>
              <motion.article
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-deep-green/20 shadow-glass hover:shadow-premium transition-all duration-500 h-full flex flex-col"
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden">
                  <LazyImage
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-green/60 to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-gold/90 text-deep-green-dark text-xs font-semibold">
                    {project.tagline}
                  </span>
                  {project.stats?.startingPriceUSD && (
                    <span className="absolute bottom-4 right-4 px-3 py-1 rounded-xl bg-deep-green-dark/85 backdrop-blur text-white text-xs font-bold border border-gold/30 flex items-center gap-1.5 shadow-lg">
                      <Tag size={12} className="text-gold" />
                      From {formatPrice(project.stats.startingPriceUSD)}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-deep-green dark:text-white mb-1">
                    {project.title}
                  </h3>
                  <p className="font-bangla text-sm text-gold mb-3">{project.titleBn}</p>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4 flex-1">
                    {project.shortDescription}
                  </p>

                  {/* Features preview */}
                  <ul className="space-y-1.5 mb-5">
                    {project.features.slice(0, 3).map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Check className="w-3.5 h-3.5 text-emerald-brand mt-0.5 shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-2 text-emerald-brand font-semibold text-sm hover:gap-3 transition-all mt-auto"
                  >
                    Read More
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </motion.article>
            </ScrollReveal>
          ))}
        </div>

        {!showAll && (
          <ScrollReveal className="text-center mt-12">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-emerald-brand text-white font-semibold hover:bg-deep-green transition-colors shadow-lg shadow-emerald-brand/25"
            >
              View All Projects
              <ArrowRight size={18} />
            </Link>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
