import { useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { HowToUse } from './components/HowToUse';
import { AiTechnology } from './components/AiTechnology';
import { Studio } from './components/Studio';
import { Impact } from './components/Impact';

const PAGES = ['home', 'ai-technology', 'studio', 'impact'] as const;
type Page = (typeof PAGES)[number];

function pageFromHash(): Page {
  const hash = window.location.hash.replace('#', '');
  return (PAGES as readonly string[]).includes(hash) ? (hash as Page) : 'home';
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash);

  useEffect(() => {
    const onHashChange = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  const navigate = (target: string) => {
    window.location.hash = target;
    setPage(pageFromHash());
  };

  return (
    <main className="app">
      <Nav page={page} onNavigate={navigate} />
      {page === 'home' && <Home navigate={navigate} />}
      {page === 'ai-technology' && <AiTechnology onTry={() => navigate('studio')} />}
      {page === 'studio' && <Studio />}
      {page === 'impact' && <Impact />}
      <footer className="footer">
        <span>MIKO · Multi-Character Face Studio</span>
        <span>Face tracking runs locally in your browser. No video is uploaded.</span>
      </footer>
    </main>
  );
}

function Home({ navigate }: { navigate: (target: string) => void }) {
  return (
    <>
      <Hero onStart={() => navigate('studio')} onExplore={() => navigate('ai-technology')} />
      <HowToUse />
    </>
  );
}
