import { useRef, useState, type ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { Video, VideoOff, RotateCcw, Maximize, Download, CircleStop } from 'lucide-react';
import { useMonkeyFilter } from '../hooks/useMonkeyFilter';
import type { TrackingStatus } from '../types/face';
import { CHARACTER_CATEGORIES, getCharacter, CharacterChip } from '../data/characters';

const STATUS_LABELS: Record<TrackingStatus, string> = {
  idle: 'Ready',
  requesting: 'Starting Camera…',
  loading: 'Loading AI Model…',
  tracking: 'Tracking Active',
  'no-face': 'Find Your Face',
  error: 'Camera Unavailable',
};

function Metric({ label, value }: { label: string; value: number }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div className="metric-row">
      <div className="metric-label">
        <span>{label}</span>
        <strong>{percent}%</strong>
      </div>
      <div className="metric-track">
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function Studio() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const filter = useMonkeyFilter(videoRef, canvasRef);
  const [category, setCategory] = useState(CHARACTER_CATEGORIES[0].id);

  const selected = getCharacter(filter.selectedCharacter);
  const busy = filter.status === 'requesting' || filter.status === 'loading';
  const active = filter.status === 'tracking' || filter.status === 'no-face';
  const currentCategory = CHARACTER_CATEGORIES.find((c) => c.id === category) ?? CHARACTER_CATEGORIES[0];

  const goFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    } else {
      stageRef.current.requestFullscreen().catch(() => undefined);
    }
  };

  return (
    <section className="studio" id="studio">
      <h2 className="section-title">The MIKO Studio.</h2>
      <p className="section-sub">Your expressions. Their personality. Live.</p>

      <div className="studio-layout">
        <div className="studio-stage" ref={stageRef}>
          <video ref={videoRef} className="camera-video" playsInline muted aria-label="Live camera preview" />
          <canvas ref={canvasRef} className="filter-canvas" aria-label="Animated character face overlay" />
          {filter.status === 'idle' && (
            <div className="studio-empty">
              <span className="studio-empty-emoji">{selected.emoji}</span>
              <h3>Your {selected.name} appears here</h3>
              <p>Start the camera. Your selected character follows your face while your body and background stay unchanged.</p>
              <button className="btn-primary" onClick={filter.start} disabled={busy}>
                Start Camera
              </button>
              <p className="studio-privacy">Camera access is requested only when you press Start. Nothing is uploaded.</p>
            </div>
          )}
          {busy && (
            <div className="overlay-message">
              <span className="spinner" />
              {filter.status === 'requesting' ? 'Waiting for camera permission…' : 'Loading local face tracking…'}
            </div>
          )}
          {filter.status === 'no-face' && <div className="hint-chip">Move into view and look toward the camera</div>}
          {filter.status === 'error' && (
            <div className="error-card">
              <strong>Could not start MIKO</strong>
              <span>{filter.message}</span>
            </div>
          )}
          <div className="studio-status">
            <span className={'status-dot status-' + filter.status} />
            {STATUS_LABELS[filter.status]}
          </div>
        </div>

        <aside className="studio-panel">
          <div className="studio-selected">
            <span className="studio-selected-emoji">{selected.emoji}</span>
            <div>
              <strong>{selected.name}</strong>
              <span>Live face + pose tracking</span>
            </div>
          </div>

          <div className="studio-section">
            <h4>Choose your face</h4>
            <div className="category-tabs">
              {CHARACTER_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  className={'category-tab' + (category === cat.id ? ' active' : '')}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <motion.div layout className="character-grid">
              {currentCategory.characters.map((character) => (
                <CharacterChip
                  key={character.id}
                  character={character}
                  active={filter.selectedCharacter === character.id}
                  onClick={() => filter.setSelectedCharacter(character.id)}
                />
              ))}
            </motion.div>
          </div>

          <div className="studio-section">
            <h4>Camera controls</h4>
            <div className="button-row">
              <button className="btn-primary" onClick={filter.start} disabled={busy || active}>
                <Video size={16} /> {busy ? 'Starting…' : 'Start Camera'}
              </button>
              <button className="btn-secondary" onClick={filter.stop} disabled={filter.status === 'idle'}>
                <VideoOff size={16} /> Stop
              </button>
            </div>
            <div className="button-row">
              <button className="btn-secondary" onClick={filter.capture} disabled={filter.status !== 'tracking'}>
                <Download size={16} /> Capture Photo
              </button>
              <button className="btn-secondary" onClick={goFullscreen}>
                <Maximize size={16} /> Full Screen
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  filter.stop();
                  filter.setSelectedCharacter(selected.id);
                }}
                disabled={filter.status === 'idle'}
              >
                <CircleStop size={16} /> Reset
              </button>
            </div>
            <div className="button-row">
              <button
                className="btn-secondary"
                onClick={() => {
                  filter.stop();
                  window.setTimeout(() => filter.start(), 250);
                }}
                disabled={busy}
              >
                <RotateCcw size={16} /> Restart Experience
              </button>
            </div>
          </div>

          <div className="studio-section">
            <h4>Motion smoothing</h4>
            <div className="slider-heading">
              <label htmlFor="smoothing">Reduce small movements</label>
              <strong>{Math.round(filter.smoothing * 100)}%</strong>
            </div>
            <input
              id="smoothing"
              type="range"
              min="0"
              max="0.85"
              step="0.05"
              value={filter.smoothing}
              onChange={(event: ChangeEvent<HTMLInputElement>) => filter.setSmoothing(Number(event.target.value))}
            />
          </div>

          <div className="studio-section">
            <h4>Live expression signals</h4>
            <Metric label="Smile" value={filter.metrics.smile} />
            <Metric label="Mouth opening" value={filter.metrics.jawOpen} />
            <Metric label="Left blink" value={filter.metrics.leftBlink} />
            <Metric label="Right blink" value={filter.metrics.rightBlink} />
            <Metric label="Eyebrow raise" value={filter.metrics.browRaise} />
            <Metric label="Frown / tear cue" value={filter.metrics.frown} />
          </div>

          <div className="system-stats">
            <div>
              <span>Tracking FPS</span>
              <strong>{filter.trackingFps || '—'}</strong>
            </div>
            <div>
              <span>Inference</span>
              <strong>{filter.inferenceMs ? `${filter.inferenceMs.toFixed(1)} ms` : '—'}</strong>
            </div>
            <div>
              <span>Delegate</span>
              <strong>{filter.delegate ?? '—'}</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
