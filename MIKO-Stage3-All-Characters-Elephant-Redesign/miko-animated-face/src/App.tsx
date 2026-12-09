import { useRef, useState, type ChangeEvent } from 'react';
import { useMonkeyFilter } from './hooks/useMonkeyFilter';
import type { TrackingStatus } from './types/face';

function StatusPill({ status }: { status: TrackingStatus }) {
  const labels: Record<TrackingStatus, string> = {
    idle: 'Camera off',
    requesting: 'Requesting camera',
    loading: 'Loading face model',
    tracking: 'Face locked',
    'no-face': 'Find your face',
    error: 'Needs attention',
  };
  return <span className={`status-pill status-${status}`}><i />{labels[status]}</span>;
}

function Metric({ label, value }: { label: string; value: number }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return <div className="metric-row"><div className="metric-label"><span>{label}</span><strong>{percent}%</strong></div><div className="metric-track"><span style={{ width: `${percent}%` }} /></div></div>;
}

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filter = useMonkeyFilter(videoRef, canvasRef);
  const [category, setCategory] = useState('animals');
  const characters = { animals: [{id:'monkey',name:'Monkey',emoji:'🐵'},{id:'elephant',name:'Elephant',emoji:'🐘'},{id:'cat',name:'Cat',emoji:'🐱'},{id:'puppy',name:'Puppy',emoji:'🐶'},{id:'panda',name:'Panda',emoji:'🐼'},{id:'lion',name:'Lion',emoji:'🦁'},{id:'bunny',name:'Bunny',emoji:'🐰'}], produce:[{id:'tomato',name:'Tomato',emoji:'🍅'},{id:'strawberry',name:'Strawberry',emoji:'🍓'},{id:'pineapple',name:'Pineapple',emoji:'🍍'},{id:'broccoli',name:'Broccoli',emoji:'🥦'},{id:'orange',name:'Orange',emoji:'🍊'},{id:'avocado',name:'Avocado',emoji:'🥑'}], fantasy:[{id:'alien',name:'Alien',emoji:'👽'},{id:'dinosaur',name:'Dinosaur',emoji:'🦖'},{id:'monster',name:'Monster',emoji:'👾'},{id:'robot',name:'Robot',emoji:'🤖'},{id:'ghost',name:'Ghost',emoji:'👻'},{id:'dragon',name:'Baby Dragon',emoji:'🐉'}] };
  const selected = Object.values(characters).flat().find((item) => item.id === filter.selectedCharacter) || characters.animals[0];
  const busy = filter.status === 'requesting' || filter.status === 'loading';
  const active = filter.status === 'tracking' || filter.status === 'no-face';

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="MIKO Animated Face Studio home">
          <span className="brand-mark">M</span><span>MIKO <em>Face Studio</em></span>
        </a>
        <div className="privacy-tag"><span>◈</span> On-device tracking · No upload</div>
      </header>

      <section className="intro" id="top">
        <div>
          <div className="eyebrow">REAL-TIME 2D CHARACTER FILTER</div>
          <h1>Meet your<br /><span>animated twin.</span></h1>
          <p className="intro-copy">Choose an animal, fruit or fantasy face. It follows your live expressions and upper-body movement, including raising and lowering your hands.</p>
        </div>
        <StatusPill status={filter.status} />
      </section>

      <section className="studio-layout">
        <div className="preview-column">
          <div className="preview-header">
            <div><span className="live-indicator" /> LIVE FILTER PREVIEW</div>
            <span className="preview-subtitle">LIVE FACE + UPPER-BODY TRACKING</span>
          </div>
          <div className="camera-stage">
            <video ref={videoRef} className="camera-video" playsInline muted aria-label="Live camera preview" />
            <canvas ref={canvasRef} className="filter-canvas" aria-label="Animated character face overlay" />
            {filter.status === 'idle' && <div className="empty-state"><div className="monkey-icon">{selected.emoji}</div><h2>Your {selected.name} filter appears here</h2><p>Start the camera. Your selected character follows your face while your body and background remain unchanged.</p></div>}
            {busy && <div className="overlay-message"><span className="spinner" />{filter.status === 'requesting' ? 'Waiting for camera permission…' : 'Loading local face tracking…'}</div>}
            {filter.status === 'no-face' && <div className="hint-chip">Move into view and look toward the camera</div>}
            {filter.status === 'error' && <div className="error-card"><strong>Could not start MIKO</strong><span>{filter.message}</span></div>}
            <div className="preview-corner-label">MIKO · {selected.name.toUpperCase()} FACE FILTER</div>
          </div>
          <div className="preview-footnote"><span>✓</span> Face expressions and shoulder–elbow–wrist positions are tracked locally. Character torso and arms follow your upper-body pose.</div>
        </div>

        <aside className="control-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">CONTROL DECK</div><h2>Character studio</h2></div>
            <div className="character-token">{selected.emoji}</div>
          </div>

          <div className="character-card">
            <div className="character-thumb"><span>{selected.emoji}</span></div>
            <div className="character-info"><strong>{selected.name}</strong><span>Animated 2D character · Face + pose tracking</span></div>
            <span className="selected-check">✓</span>
          </div>

          <section className="panel-section character-library">
            <div className="section-title"><span className="section-icon">✦</span> Choose your face</div>
            <div className="category-tabs">
              <button className={category === 'animals' ? 'category-tab active' : 'category-tab'} onClick={() => setCategory('animals')}>Animals</button>
              <button className={category === 'produce' ? 'category-tab active' : 'category-tab'} onClick={() => setCategory('produce')}>Fruits & Veg</button>
              <button className={category === 'fantasy' ? 'category-tab active' : 'category-tab'} onClick={() => setCategory('fantasy')}>Fantasy</button>
            </div>
            <div className="character-grid">
              {characters[category as keyof typeof characters].map((character) => (
                <button key={character.id} className={filter.selectedCharacter === character.id ? 'character-option selected' : 'character-option'} onClick={() => filter.setSelectedCharacter(character.id)} aria-pressed={filter.selectedCharacter === character.id}>
                  <span className="option-emoji">{character.emoji}</span><span>{character.name}</span>
                  {filter.selectedCharacter === character.id && <b>✓</b>}
                </button>
              ))}
            </div>
            <p className="section-description">19 character designs. Each has its own head silhouette and palette. Face expressions and upper-body pose are tracked live.</p>
          </section>

          <section className="panel-section">
            <div className="section-title"><span className="section-icon">◉</span> Camera controls</div>
            <p className="section-description">Camera permission is requested only when you press Start. Microphone access is not needed.</p>
            <div className="button-row">
              <button className="primary-button" onClick={filter.start} disabled={busy || active}>{busy ? 'Starting…' : 'Start camera'}</button>
              <button className="secondary-button" onClick={filter.stop} disabled={filter.status === 'idle'}>Stop</button>
            </div>
            <button className="capture-button" onClick={filter.capture} disabled={filter.status !== 'tracking'}>↓ &nbsp; Capture filtered photo</button>
          </section>

          <section className="panel-section">
            <div className="section-title"><span className="section-icon">⌁</span> Motion smoothing</div>
            <div className="slider-heading"><label htmlFor="smoothing">Reduce small movements</label><strong>{Math.round(filter.smoothing * 100)}%</strong></div>
            <input id="smoothing" type="range" min="0" max="0.85" step="0.05" value={filter.smoothing} onChange={(event: ChangeEvent<HTMLInputElement>) => filter.setSmoothing(Number(event.target.value))} />
            <div className="range-hints"><span>More responsive</span><span>Smoother</span></div>
          </section>

          <section className="panel-section diagnostics">
            <div className="section-title"><span className="section-icon">⌗</span> Live expression signals</div>
            <Metric label="Smile" value={filter.metrics.smile} />
            <Metric label="Mouth opening" value={filter.metrics.jawOpen} />
            <Metric label="Left blink" value={filter.metrics.leftBlink} />
            <Metric label="Right blink" value={filter.metrics.rightBlink} />
            <Metric label="Eyebrow raise" value={filter.metrics.browRaise} />
            <Metric label="Frown / tear cue" value={filter.metrics.frown} />
          </section>

          <div className="system-stats">
            <div><span>Tracking FPS</span><strong>{filter.trackingFps || '—'}</strong></div>
            <div><span>Inference</span><strong>{filter.inferenceMs ? `${filter.inferenceMs.toFixed(1)} ms` : '—'}</strong></div>
            <div><span>Delegate</span><strong>{filter.delegate ?? '—'}</strong></div>
          </div>
        </aside>
      </section>

      <section className="how-it-works">
        <div className="eyebrow">HOW MIKO ANIMATES</div>
        <div className="how-grid">
          <div><b>01</b><strong>Track your face</strong><span>MediaPipe follows facial landmarks and expression coefficients on this device.</span></div>
          <div><b>02</b><strong>Animate the selected character</strong><span>Independent eyes, eyelids, brows and mouth are redrawn every frame.</span></div>
          <div><b>03</b><strong>Keep your real scene</strong><span>Face tracking drives expressions; pose tracking drives the torso and arms. Wrist position follows raised/lowered hands.</span></div>
        </div>
      </section>

      <footer className="footer"><span>MIKO FACE STUDIO · OPTION B · MULTI-CHARACTER 2D FILTERS</span><span>{filter.message}</span></footer>
    </main>
  );
}
