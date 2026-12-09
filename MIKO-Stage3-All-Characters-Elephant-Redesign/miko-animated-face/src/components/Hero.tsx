import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Play, Heart, Rocket } from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { ALL_CHARACTERS, HERO_CHARACTERS, getCharacter } from '../data/characters';

const FEATURES = [
  { icon: <Sparkles size={22} />, label: '19+ Characters' },
  { icon: <Play size={22} />, label: 'Real-Time Interaction' },
  { icon: <Rocket size={22} />, label: 'AI Powered' },
  { icon: <Heart size={22} />, label: 'Learning and Creativity' },
];

export function Hero({ onStart, onExplore }: { onStart: () => void; onExplore: () => void }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const heroCharacters = HERO_CHARACTERS.map(getCharacter);

  return (
    <section className="hero" id="home">
      <div className="hero-inner">
        <motion.p
          className="hero-eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          MULTI-CHARACTER FACE STUDIO
        </motion.p>
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          Your expressions.
          <br />
          Their personality.
        </motion.h1>
        <motion.p
          className="hero-sub"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Meet MIKO. Your favourite characters come to life with you.
        </motion.p>
        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <button className="btn-primary" onClick={onStart}>
            Try MIKO
          </button>
          <button className="btn-ghost" onClick={onExplore}>
            See the magic
          </button>
        </motion.div>
      </div>

      <div className="hero-characters">
        {heroCharacters.map((character, index) => (
          <motion.div
            key={character.id}
            className={'hero-character hero-character-' + index + (hovered === character.id ? ' hero-character-active' : '')}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 + index * 0.12 }}
            onMouseEnter={() => setHovered(character.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <CharacterAvatar character={character.name} expression={hovered === character.id ? 'smile' : 'neutral'} />
          </motion.div>
        ))}
        <div className="hero-count">{ALL_CHARACTERS.length} characters and growing</div>
      </div>

      <div className="hero-features">
        {FEATURES.map((feature) => (
          <div className="hero-feature" key={feature.label}>
            {feature.icon}
            <span>{feature.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
