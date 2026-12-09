import { useState } from 'react';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { HowToUse } from './components/HowToUse';
import { AiMagic } from './components/AiMagic';
import { Studio } from './components/Studio';
import { Impact } from './components/Impact';

export default function App() {
  // Single shared selection: kept here so future sections can read the Studio's character.
  const [studioCharacter] = useState('monkey');

  const navigate = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <main className="app">
      <Nav />
      <Hero onStart={() => navigate('studio')} onExplore={() => navigate('ai-magic')} />
      <HowToUse />
      <AiMagic character={studioCharacter} />      <Studio />
      <Impact />
      <footer className="footer">
        <span>MIKO · Multi-Character Face Studio</span>
        <span>Face tracking runs locally in your browser. No video is uploaded.</span>
      </footer>
    </main>
  );
}
