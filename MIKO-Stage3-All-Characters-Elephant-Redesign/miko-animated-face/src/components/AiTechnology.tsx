import { Video, ScanFace, ArrowRight, MonitorPlay, ShieldCheck, Sparkles } from 'lucide-react';
import { AiMagic } from './AiMagic';

const HOW_STEPS = [
  {
    icon: <Video size={24} />,
    title: 'Your camera shows you',
    text: 'When you press Start Camera, your webcam feed is read frame by frame inside your browser. The video never leaves your device.',
  },
  {
    icon: <ScanFace size={24} />,
    title: 'AI reads your face',
    text: 'An on-device AI model finds your face and measures your expressions every frame: smiles, blinks, eyebrow raises, mouth opening and gaze direction.',
  },
  {
    icon: <ArrowRight size={24} />,
    title: 'Expressions map to the character',
    text: 'Your smile becomes the character’s smile. Your blink closes its eyes. Each character has its own face proportions, so the same signals fit every face.',
  },
  {
    icon: <MonitorPlay size={24} />,
    title: 'The character responds live',
    text: 'The character is redrawn up to 30 times per second, so it reacts instantly — smile, blink, surprise and open mouth all happen while you do them.',
  },
];

export function AiTechnology({ onTry }: { onTry: () => void }) {
  return (
    <>
      <section className="ai-tech-intro">
        <p className="hero-eyebrow">AI TECHNOLOGY</p>
        <h1 className="section-title">How MIKO uses AI.</h1>
        <p className="section-sub">
          Everything happens inside your browser. No video is recorded, stored or uploaded — the AI runs on your own device.
        </p>
        <button className="btn-primary" onClick={onTry}>
          <Sparkles size={16} /> Try it in the Studio
        </button>
      </section>

      <section className="ai-how">
        <div className="ai-how-grid">
          {HOW_STEPS.map((step, index) => (
            <div className="ai-how-card" key={step.title}>
              <span className="ai-how-num">0{index + 1}</span>
              <span className="ai-how-icon">{step.icon}</span>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
        <div className="ai-privacy">
          <ShieldCheck size={20} />
          <span>On-device tracking. Your camera feed is processed locally and never uploaded.</span>
        </div>
      </section>

      <AiMagic character="elephant" />
    </>
  );
}
