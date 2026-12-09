import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Smile, Sparkles } from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { ALL_CHARACTERS, getCharacter } from '../data/characters';

const STEPS = [
  { icon: <Smile size={26} />, title: 'CHOOSE A CHARACTER', description: 'Pick from 19 characters.' },
  { icon: <Camera size={26} />, title: 'LOOK INTO THE CAMERA', description: 'Allow camera access.' },
  { icon: <Sparkles size={26} />, title: 'MAKE EXPRESSIONS', description: 'Watch them come alive.' },
];

export function HowToUse() {
  const [step, setStep] = useState(0);
  const character = getCharacter(ALL_CHARACTERS[0].id);

  return (
    <section className="how-to-use" id="how">
      <h2 className="section-title">Three simple steps. One magical experience.</h2>
      <div className="how-steps">
        {STEPS.map((s, i) => (
          <motion.button
            key={s.title}
            className={'how-card' + (step === i ? ' how-card-active' : '')}
            onClick={() => setStep(i)}
            whileHover={{ scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          >
            <span className="how-num">0{i + 1}</span>
            {s.icon}
            <strong>{s.title}</strong>
            <span className="how-desc">{s.description}</span>
          </motion.button>
        ))}
      </div>
      <motion.div
        className="how-demo"
        key={step}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <CharacterAvatar character={character.name} expression={step === 2 ? 'smile' : 'neutral'} />
      </motion.div>
    </section>
  );
}
