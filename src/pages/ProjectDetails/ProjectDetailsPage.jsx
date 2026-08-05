import { useParams, Link, Navigate } from 'react-router-dom';
import { Check, MapPin, ArrowLeft, ArrowRight } from 'lucide-react';
import { getProjectBySlug, projects } from '../../data/projects';
import ScrollReveal from '../../components/Shared/ScrollReveal';
import SectionHeading from '../../components/Shared/SectionHeading';
import GallerySection from '../../components/Gallery/GallerySection';
import Amenities from '../../components/Features/Amenities';
import ContactCTA from '../../components/CTA/ContactCTA';
import BookingForm from '../../components/Booking/BookingForm';
import GoogleMap from '../../components/Shared/GoogleMap';
import PlotCalculator from '../../components/Shared/PlotCalculator';
import { LazyImage } from '../../components/Shared/Lightbox';
import { useCurrency } from '../../context/CurrencyContext';

/**
 * Individual project detail page
 */
export default function ProjectDetailsPage() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);
  const { formatPrice } = useCurrency();

  if (!project) return <Navigate to="/projects" replace />;

  const currentIndex = projects.findIndex((p) => p.slug === slug);
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        <LazyImage
          src={project.heroImage}
          alt={project.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-deep-green-dark/95 via-deep-green/70 to-deep-green/40" />
        <div className="relative max-w-7xl mx-auto px-4">
          <ScrollReveal>
            <Link to="/projects" className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm mb-6 transition-colors">
              <ArrowLeft size={16} /> Back to Projects
            </Link>
            <span className="block px-4 py-1.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-widest mb-4 w-fit">
              {project.tagline}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{project.title}</h1>
            <p className="font-bangla text-gold-light text-xl mb-4">{project.titleBn}</p>
            <p className="text-white/80 max-w-2xl text-lg">{project.shortDescription}</p>

            {/* Quick stats */}
            <div className="flex flex-wrap gap-4 md:gap-6 mt-8">
              <div className="glass-dark rounded-2xl px-5 py-3 border border-white/10">
                <p className="text-white font-bold">{project.stats?.area || '300 Acres'}</p>
                <p className="text-white/50 text-xs">Total Area</p>
              </div>
              <div className="glass-dark rounded-2xl px-5 py-3 border border-white/10">
                <p className="text-white font-bold">{project.stats?.plots || '1000+'}</p>
                <p className="text-white/50 text-xs">Total Units</p>
              </div>
              {project.stats?.startingPriceUSD && (
                <div className="glass-dark rounded-2xl px-5 py-3 border border-gold/30">
                  <p className="text-gold font-bold">{formatPrice(project.stats.startingPriceUSD)}</p>
                  <p className="text-white/50 text-xs">Starting Price</p>
                </div>
              )}
              {project.stats?.pricePerKathaUSD && (
                <div className="glass-dark rounded-2xl px-5 py-3 border border-emerald-brand/30">
                  <p className="text-emerald-300 font-bold">{formatPrice(project.stats.pricePerKathaUSD)} / Katha</p>
                  <p className="text-white/50 text-xs">Plot Rate</p>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Overview */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-start">
          <ScrollReveal direction="left">
            <LazyImage
              src={project.image}
              alt={project.title}
              className="rounded-3xl shadow-premium w-full h-80 object-cover"
            />
          </ScrollReveal>
          <ScrollReveal direction="right" delay={0.2}>
            <SectionHeading badge="Overview" title={`About ${project.title}`} align="left" className="mb-6" />
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-6">{project.description}</p>
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-brand/5">
              <MapPin className="w-5 h-5 text-emerald-brand mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-deep-green dark:text-white text-sm">Location</p>
                <p className="text-slate-500 dark:text-slate-400 text-sm">{project.location}</p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Features */}
      <section className="section-padding bg-surface dark:bg-surface-dark">
        <div className="max-w-7xl mx-auto">
          <SectionHeading badge="Features" title="Project Highlights" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {project.features.map((feature, i) => (
              <ScrollReveal key={feature} delay={i * 0.05}>
                <div className="flex items-start gap-3 p-5 rounded-2xl bg-white dark:bg-deep-green/20 shadow-glass">
                  <Check className="w-5 h-5 text-emerald-brand mt-0.5 shrink-0" />
                  <p className="text-sm text-slate-600 dark:text-slate-400">{feature}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery preview */}
      <GallerySection showFilters={false} limit={4} />

      {/* Amenities */}
      <Amenities />

      {/* Master Plan */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
          <SectionHeading badge="Master Plan" title="Site Layout" subtitle="Strategic zoning designed for optimal living and investment returns." />
          <ScrollReveal>
            <LazyImage
              src="https://lakevalleyflowercity.com/uploads/pages/1745397003_76929.jpeg"
              alt={`${project.title} master plan`}
              className="rounded-3xl shadow-premium w-full h-72 md:h-96 object-cover"
            />
          </ScrollReveal>
        </div>
      </section>

      {/* Plot Calculator */}
      <section className="section-padding pt-0">
        <div className="max-w-7xl mx-auto">
          <SectionHeading badge="Calculator" title="Estimate Your Investment" subtitle="Flexible financing terms for global buyers and investors." />
          <ScrollReveal>
            <PlotCalculator />
          </ScrollReveal>
        </div>
      </section>

      {/* Location Map */}
      <section className="section-padding pt-0">
        <div className="max-w-7xl mx-auto">
          <SectionHeading badge="Location" title="Find Us on the Map" />
          <GoogleMap height="400px" />
        </div>
      </section>

      {/* Booking CTA */}
      <section className="section-padding bg-surface dark:bg-surface-dark">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            badge="Book Now"
            title={`Interested in ${project.title}?`}
            subtitle="Fill out the form below and our sales team will get in touch within 24 hours."
          />
          <BookingForm compact />
        </div>
      </section>

      {/* Navigation between projects */}
      <section className="border-t border-emerald-brand/10 py-8">
        <div className="max-w-7xl mx-auto px-4 flex justify-between">
          <Link to={`/projects/${prevProject.slug}`} className="flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-brand transition-colors">
            <ArrowLeft size={16} /> {prevProject.title}
          </Link>
          <Link to={`/projects/${nextProject.slug}`} className="flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-brand transition-colors">
            {nextProject.title} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
