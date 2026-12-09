import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Palette, Smile, Rocket } from 'lucide-react';

const SCENES = [
  {
    icon: <BookOpen size={28} />,
    title: 'Interactive Learning',
    label: 'Make learning playful.',
    detail: 'A friendly character can help keep young learners engaged while they practise new skills.',
  },
  {
    icon: <Palette size={28} />,
    title: 'Creativity and Storytelling',
    label: 'Create your own stories.',
    detail: 'Children can bring characters to life and act out their own imaginative stories.',
  },
  {
    icon: <Smile size={28} />,
    title: 'Expression Exploration',
    label: 'Explore expressions.',
    detail: 'Playfully explore smiles, blinks and surprises in the mirror of a friendly character.',
  },
  {
    icon: <Rocket size={28} />,
    title: 'Future Experiences',
    label: "Imagine what's next.",
    detail: 'A possibility we are excited to explore, not a deployed feature: richer interactive digital characters.',
  },
];

export function Impact() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="impact" id="impact">
      <h2 className="section-title">Beyond expressions. A world of possibilities.</h2>
      <div className="impact-grid">
        {SCENES.map((scene, index) => (
          <motion.button
            key={scene.title}
            className={'impact-card' + (open === index ? ' impact-card-open' : '')}
            onClick={() => setOpen(open === index ? null : index)}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <span className="impact-icon">{scene.icon}</span>
            <strong>{scene.title}</strong>
            <span className="impact-label">{scene.label}</span>
            {open === index && (
              <motion.span
                className="impact-detail"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
              >
                {scene.detail}
              </motion.span>
            )}
          </motion.button>
        ))}
      </div>
    </section>
  );
}
