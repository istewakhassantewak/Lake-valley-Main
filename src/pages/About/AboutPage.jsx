import { Target, Eye, Award, Users } from 'lucide-react';
import SectionHeading from '../../components/Shared/SectionHeading';
import ScrollReveal from '../../components/Shared/ScrollReveal';
import Statistics from '../../components/Features/Statistics';
import Testimonials from '../../components/Testimonials/Testimonials';
import ContactCTA from '../../components/CTA/ContactCTA';
import { LazyImage } from '../../components/Shared/Lightbox';
import { COMPANY_NAME } from '../../utils/constants';

/**
 * About page with extended company information
 */
export default function AboutPage() {
  const milestones = [
    { year: '2010', event: 'Company founded with a vision for eco-friendly townships' },
    { year: '2015', event: 'Acquired 300 acres for Lake Valley Flower City master plan' },
    { year: '2018', event: 'Launched residential plot sales with 2000+ flower species landscaping' },
    { year: '2021', event: 'Green Garden Resort and Duplex City zones inaugurated' },
    { year: '2024', event: 'Eco Agro Tourism and Commercial Bangla Tower projects launched' },
  ];

  const leadershipMessages = [
    {
      title: 'Advisor Message',
      summary:
        'Our priority is to maintain integrity in every stage of development, from land planning to project handover. We believe that trust is earned through consistency, transparency, and accountable business practices.',
      footer: 'S. M. Jahrul Islam — Advisor, Lake Valley Duplex and Resort Ltd.',
    },
    {
      title: 'Chairman Message',
      summary:
        'The company started its journey in 2011 with a commitment to fair and responsible real estate business. Since then, we have focused on serving people who dream of a quality home in and around Dhaka with better accessibility and living standards.',
      footer: 'Anwar Hossain Royal Rana — Chairman, Lake Valley Duplex and Resort Ltd.',
    },
    {
      title: 'Managing Director Message',
      summary:
        'Our business was founded on innovation, sustainability, and commitment. Over the years, we have expanded into apartments, commercial spaces, duplex homes, shopping areas, agro-based resort projects, and premium holiday villas.',
      footer: 'Md. Nazmul Hasan (Jabir) — Managing Director, Lake Valley Duplex and Resort Ltd.',
    },
  ];

  return (
    <>
      {/* Page Hero */}
      <section className="relative pt-32 pb-20 bg-deep-green-dark overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <LazyImage
            src="https://lakevalleyflowercity.com/uploads/pages/1784711067_90986.jpeg"
            alt="Lake Valley Flower City About Page"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <ScrollReveal>
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-gold text-xs font-semibold uppercase tracking-widest mb-4">
              About Us
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">About {COMPANY_NAME}</h1>
            <p className="font-bangla text-gold-light text-lg mb-4">লেক ভ্যালি ডুপ্লেক্স এন্ড রিসোর্ট লিঃ</p>
            <p className="text-white/70 max-w-2xl mx-auto">
              Pioneering sustainable township development that balances urban growth with environmental stewardship.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Story */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <ScrollReveal direction="left">
            <LazyImage
              src="https://lakevalleyflowercity.com/uploads/gallery-images/1785062826_00838.jpg"
              alt="Lake Valley Flower City development"
              className="rounded-3xl shadow-premium w-full h-80 object-cover"
            />
          </ScrollReveal>
          <ScrollReveal direction="right" delay={0.2}>
            <LazyImage
              src="https://lakevalleyflowercity.com/uploads/gallery-images/1785062843_47538.jpg"
              alt="Lake Valley Garden View"
              className="rounded-3xl shadow-premium w-full h-80 object-cover mb-6"
            />
            <h2 className="text-3xl font-bold text-deep-green dark:text-white mb-4">Our Story</h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-4 font-bangla">
              দেশের ক্রমবর্ধমান জনসংখ্যার আবাসন চাহিদা মেটাতে হ্রাস পাচ্ছে কৃষি জমি, ইট-পাথরের নগরায়নে পরিবেশ তার ভারসাম্য হারাচ্ছে। কৃষি জমির বহুমুখী ব্যবহার নিশ্চিত করে এবং পরিবেশ বান্ধব আবাসনের একটি অভিনব ধারণা নিয়ে যাত্রা শুরু করেছে লেক ভ্যালি ডুপ্লেক্স এন্ড রিসোর্ট লিঃ।
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              Dhaka’s rapid urbanization has reduced agricultural land and unbalanced the environment. Lake Valley Duplex & Resort Ltd. launched Lake Valley Flower City to deliver a sustainable township with residential plots, duplex villas, resort living, eco agro-tourism, and commercial developments on 300 acres near Dhaka.
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              The project combines a private park, resort, commercial zone, convention hall, studio apartments, duplex villas, sports club, international boarding school, and senior-friendly living — all designed for safe investment and long-term, sustainable urban growth.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="section-padding bg-surface dark:bg-surface-dark">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            badge="Messages From Leadership"
            title="Leadership Messages"
            subtitle="The following messages share our leadership perspective on integrity, responsible development, and customer-first service excellence."
          />
          <div className="grid md:grid-cols-3 gap-6">
            {leadershipMessages.map((item, i) => (
              <ScrollReveal key={item.title} delay={i * 0.1}>
                <div className="h-full p-6 rounded-3xl bg-white dark:bg-deep-green/20 shadow-glass hover:shadow-premium transition-shadow duration-300 flex flex-col justify-between">
                  <div>
                    <span className="text-xs text-slate-500 uppercase tracking-[0.2em]">
                      {item.title}
                    </span>
                    <p className="mt-5 text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <p className="mt-6 text-sm font-semibold text-deep-green dark:text-white">
                    {item.footer}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <Statistics />

      {/* Values */}
      <section className="section-padding bg-surface dark:bg-surface-dark">
        <div className="max-w-7xl mx-auto">
          <SectionHeading badge="Our Values" title="What Drives Us" subtitle="The principles that guide every decision at Lake Valley Flower City." />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Eye, title: 'Vision', text: 'A self-reliant Bangladesh through sustainable townships.' },
              { icon: Target, title: 'Mission', text: 'Eco-friendly housing that meets national demand responsibly.' },
              { icon: Award, title: 'Quality', text: 'International-standard amenities and transparent processes.' },
              { icon: Users, title: 'Community', text: 'Building neighborhoods where families flourish together.' },
            ].map((item, i) => (
              <ScrollReveal key={item.title} delay={i * 0.1}>
                <div className="p-6 rounded-3xl bg-white dark:bg-deep-green/20 shadow-glass text-center">
                  <item.icon className="w-8 h-8 text-emerald-brand mx-auto mb-4" />
                  <h3 className="font-bold text-deep-green dark:text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{item.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-padding">
        <div className="max-w-3xl mx-auto">
          <SectionHeading badge="Timeline" title="Our Journey" />
          <div className="space-y-6">
            {milestones.map((m, i) => (
              <ScrollReveal key={m.year} delay={i * 0.1}>
                <div className="flex gap-6 items-start">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-brand/10 flex items-center justify-center shrink-0">
                    <span className="font-bold text-emerald-brand text-sm">{m.year}</span>
                  </div>
                  <div className="pt-3">
                    <p className="text-slate-600 dark:text-slate-400">{m.event}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <Testimonials />
      <ContactCTA />
    </>
  );
}
