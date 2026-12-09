import { Video, ScanFace, ArrowRight, MonitorPlay, ShieldCheck, Sparkles } from 'lucide-react';
import { AiMagic } from './AiMagic';
import { FaceDots } from './FaceDots';

const HOW_STEPS = [
  {
    icon: <Video size={24} />,
    title: 'Your camera shows you',
    text: 'When you press Start Camera, your webcam feed is read frame by frame inside your browser. The video never leaves your device.',
    photo: 'https://images.pexels.com/photos/7699965/pexels-photo-7699965.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Young boy looking directly into the camera',
  },
  {
    icon: <ScanFace size={24} />,
    title: 'AI reads your face',
    text: 'An on-device AI model places hundreds of tiny tracking dots on your face and measures them every frame: smiles, blinks, eyebrow raises, mouth opening and gaze direction.',
    photo: 'https://images.pexels.com/photos/39964721/pexels-photo-39964721.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Young girl making a playful face outdoors',
  },
  {
    icon: <ArrowRight size={24} />,
    title: 'Expressions map to the character',
    text: 'Your smile becomes the character’s smile. Your blink closes its eyes. Each character has its own face proportions, so the same signals fit every face.',
    photo: 'https://images.pexels.com/photos/5985667/pexels-photo-5985667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Happy little boy with an open-mouth smile',
  },
  {
    icon: <MonitorPlay size={24} />,
    title: 'The character responds live',
    text: 'The character is redrawn up to 30 times per second, so it reacts instantly — smile, blink, surprise and open mouth all happen while you do them.',
    photo: 'https://images.pexels.com/photos/35512481/pexels-photo-35512481.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Joyful young girl smiling energetically',
  },
];

export function AiTechnology({ onTry }: { onTry: () => void }) {
  return (
    <>
      <section className="ai-tech-intro">
        <p className="hero-eyebrow">AI TECHNOLOGY</p>
        <h1 className="section-title">From your face to a living character.</h1>
        <p className="section-sub">
          Try it first, then see exactly how it works. Everything happens inside your browser — no video is recorded, stored or uploaded.
        </p>
        <button className="btn-primary" onClick={onTry}>
          <Sparkles size={16} /> Try it in the Studio
        </button>
      </section>

      <AiMagic character="elephant" />

      <section className="ai-how">
        <h2 className="section-title">How the AI traces your face.</h2>
        <p className="section-sub">
          The AI places hundreds of tiny dots on your face — here is what it sees and follows.
        </p>

        <div className="face-dots-demo">
          <div className="face-dots-card">
            <FaceDots className="face-dots-svg" />
            <span className="face-dots-caption">The tracking dots the AI follows (simplified)</span>
          </div>
          <div className="face-dots-explain">
            <div className="face-dots-point">
              <strong>Dots on your face</strong>
              <p>Each dot is a landmark: eye corners, eyebrows, nose tip, lips and jaw. The AI finds them in every camera frame.</p>
            </div>
            <div className="face-dots-point">
              <strong>Lines become a face mesh</strong>
              <p>Connecting the dots forms a mesh. When the mesh changes shape — eyes closing, mouth widening — that is your expression.</p>
            </div>
            <div className="face-dots-point">
              <strong>Mesh drives the character</strong>
              <p>The character's eyes, brows and mouth are redrawn to match your mesh, so it copies you in real time.</p>
            </div>
          </div>
        </div>

        <div className="ai-how-grid">
          {HOW_STEPS.map((step, index) => (
            <div className="ai-how-card" key={step.title}>
              <img className="ai-how-photo" src={step.photo} alt={step.alt} loading="lazy" />
              <div className="ai-how-body">
                <span className="ai-how-num">0{index + 1}</span>
                <span className="ai-how-icon">{step.icon}</span>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="ai-privacy">
          <ShieldCheck size={20} />
          <span>On-device tracking. Your camera feed is processed locally and never uploaded.</span>
        </div>
      </section>
    </>
  );
}
