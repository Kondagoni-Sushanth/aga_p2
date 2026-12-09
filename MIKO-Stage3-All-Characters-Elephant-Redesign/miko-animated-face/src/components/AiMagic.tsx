import { useState } from 'react';
import { Camera, Brain, ArrowRight, MonitorPlay } from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { getCharacter } from '../data/characters';

const STAGES = [
  { icon: <Camera size={22} />, label: 'CAMERA SEES' },
  { icon: <Brain size={22} />, label: 'AI UNDERSTANDS' },
  { icon: <ArrowRight size={22} />, label: 'CHARACTER MAPPING' },
  { icon: <MonitorPlay size={22} />, label: 'CHARACTER RESPONDS' },
];

const EXPRESSIONS = ['neutral', 'smile', 'blink', 'surprise', 'open-mouth', 'brows'] as const;
const LABELS: Record<(typeof EXPRESSIONS)[number], string> = {
  neutral: 'Neutral',
  smile: 'Smile',
  blink: 'Blink',
  surprise: 'Surprise',
  'open-mouth': 'Open Mouth',
  brows: 'Raised Eyebrows',
};

export function AiMagic({ character }: { character: string }) {
  const [expression, setExpression] = useState<(typeof EXPRESSIONS)[number]>('smile');
  const selected = getCharacter(character);

  return (
    <section className="ai-magic" id="ai-magic">
      <h2 className="section-title">From your face to a living character.</h2>
      <div className="ai-stages">
        {STAGES.map((stage) => (
          <div className="ai-stage" key={stage.label}>
            {stage.icon}
            <span>{stage.label}</span>
          </div>
        ))}
      </div>

      <div className="ai-demo">
        <div className="ai-side">
          <CharacterAvatar character="You" expression={expression === 'open-mouth' ? 'surprise' : expression} />
          <span className="ai-caption">You</span>
        </div>
        <div className="ai-transform">
          <div className="ai-pulse" />
          <span>AI</span>
        </div>
        <div className="ai-side">
          <CharacterAvatar
            character={selected.name}
            expression={expression === 'open-mouth' ? 'surprise' : expression}
          />
          <span className="ai-caption">{selected.name}</span>
        </div>
      </div>

      <div className="ai-expressions">
        {EXPRESSIONS.map((exp) => (
          <button
            key={exp}
            className={'chip' + (expression === exp ? ' chip-active' : '')}
            onClick={() => setExpression(exp)}
            aria-pressed={expression === exp}
          >
            {LABELS[exp]}
          </button>
        ))}
      </div>
      <p className="ai-note">Demonstration preview. Full expression rendering runs live in the studio.</p>
    </section>
  );
}
