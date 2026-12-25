import { useEffect } from 'react';
import { Header } from './components/Header';
import { PointerFX } from './components/PointerFX';
import { Aurora } from './components/Aurora';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Build } from './sections/Build';
import { Projects } from './sections/Projects';
import { SideQuests } from './sections/SideQuests';
import { Archive } from './sections/Archive';
import { Bands } from './sections/Bands';
import { Stack } from './sections/Stack';
import { Process } from './sections/Process';
import { Contact, Footer } from './sections/Contact';
import { ScrollTrigger, startSmoothScroll } from './lib/motion';

export default function App() {
  useEffect(() => {
    const stop = startSmoothScroll();
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      stop();
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <>
      <Aurora />
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Build />
        <Projects />
        <SideQuests />
        <Archive />
        <Bands />
        <Stack />
        <Process />
        <Contact />
      </main>
      <Footer />
      <div className="grain" aria-hidden />
      <PointerFX />
    </>
  );
}
