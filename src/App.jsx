import { Background } from './components/Background';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Events } from './components/Events';
import { Footer } from './components/Footer';
import { useScrollY } from './hooks/useScrollY';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

export default function App() {
  const scrollY = useScrollY();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="page">
      <Background scrollY={scrollY} reducedMotion={reducedMotion} />
      <Nav scrolled={scrollY > 20} />
      <Hero reducedMotion={reducedMotion} />
      <Events reducedMotion={reducedMotion} />
      <Footer />
    </div>
  );
}
