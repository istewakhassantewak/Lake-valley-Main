import ProjectsSection from '../../components/Projects/ProjectsSection';
import ScrollReveal from '../../components/Shared/ScrollReveal';
import ContactCTA from '../../components/CTA/ContactCTA';
import { LazyImage } from '../../components/Shared/Lightbox';

/**
 * Projects listing page
 */
export default function ProjectsPage() {
  return (
    <>
      <section className="relative pt-32 pb-20 bg-deep-green-dark overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <LazyImage
            src="https://lakevalleyflowercity.com/uploads/gallery-images/1785062826_00838.jpg"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <ScrollReveal>
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
              Portfolio
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">Our Projects</h1>
            <p className="font-bangla text-gold-light text-lg mb-4">সকল প্রকল্প</p>
            <p className="text-white/70 max-w-2xl mx-auto">
              Explore our diverse range of developments — from tranquil residential plots to vibrant commercial spaces.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <ProjectsSection showAll />
      <ContactCTA />
    </>
  );
}
