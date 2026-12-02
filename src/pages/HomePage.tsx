import React from 'react';
import { Hero } from '../components/Hero';
import { WaveBanner } from '../components/WaveBanner';
import { About } from '../components/About';
import { Projects } from '../components/Projects';
import { Experience } from '../components/Experience';
import { Services } from '../components/Services';
import { Contact } from '../components/Contact';
import { projectsData } from '../data/portfolioData';
import { SITE_URL, usePageSeo } from '../utils/seo';

export const HomePage: React.FC = () => {
  usePageSeo({
    title: 'Layi (Oladejo Muhaz Olayiwola) — Frontend Engineer & Product Designer',
    description:
      'Portfolio of Oladejo Muhaz Olayiwola (Layi). Frontend Engineer & Product Designer building resilient React, TypeScript, Next.js, Node.js, Flutter & React Native products.',
    canonicalPath: '/',
    image: '/og-image.png',
    imageAlt: 'Layi (Oladejo Muhaz Olayiwola) — Frontend Engineer & Product Designer',
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          url: `${SITE_URL}/`,
          name: 'Layi — Oladejo Muhaz Olayiwola',
          description: 'Portfolio of Oladejo Muhaz Olayiwola (Layi), Frontend Engineer and Product Designer.',
          inLanguage: 'en-US',
          publisher: { '@id': `${SITE_URL}/#person` }
        },
        {
          '@type': 'ProfilePage',
          '@id': `${SITE_URL}/#profilepage`,
          url: `${SITE_URL}/`,
          name: 'Layi (Oladejo Muhaz Olayiwola) — Frontend Engineer & Product Designer',
          mainEntity: { '@id': `${SITE_URL}/#person` }
        },
        {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person`,
          name: 'Oladejo Muhaz Olayiwola',
          alternateName: ['Layi', 'L4yi', 'L4yiAgain', 'Muhaz'],
          url: `${SITE_URL}/`,
          image: `${SITE_URL}/images/layi-mirror.jpg`,
          email: 'mailto:muhazoladejo48@gmail.com',
          jobTitle: 'Frontend Engineer & Product Designer',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Lagos',
            addressCountry: 'NG'
          },
          sameAs: ['https://github.com/L4yi', 'https://x.com/L4yiAgain']
        },
        {
          '@type': 'ItemList',
          '@id': `${SITE_URL}/#projects`,
          name: 'Selected Engineering Projects by Layi',
          itemListElement: projectsData.map((project, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${SITE_URL}/projects/${project.id}`,
            name: project.title
          }))
        }
      ]
    }
  });

  return (
    <main className="flex-grow">
      {/* 1. Hero with Staggered Word Blur-Up & Role Rotator */}
      <Hero />

      {/* 2. Interactive Harmonic Wave Banner */}
      <WaveBanner />

      {/* 3. About Section with Floating Polaroid Stack */}
      <About />

      {/* 4. Projects Showcase (Animated Marquee + Slideshow + Stacked Grid) */}
      <Projects />

      {/* 5. Work Experience Timeline (Holdr In Progress, New State, MOB Eki) */}
      <Experience />

      {/* 6. Capabilities Black Card */}
      <Services />

      {/* 7. Get in Touch Contact Form */}
      <Contact />
    </main>
  );
};