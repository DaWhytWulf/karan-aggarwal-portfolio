import {useEffect} from 'react';
import {About} from './components/About';
import {Footer, Header} from './components/Chrome';
import {Clients} from './components/Clients';
import {Contact} from './components/Contact';
import {HeroPortrait} from './components/HeroPortrait';
import {HeroSkyline} from './components/HeroSkyline';
import {Process} from './components/Process';
import {Projects} from './components/Projects';
import {Skills} from './components/Skills';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <Header />
      <main>
        <HeroSkyline />
        <HeroPortrait />
        <Projects />
        <Process />
        <Skills />
        <Clients />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
