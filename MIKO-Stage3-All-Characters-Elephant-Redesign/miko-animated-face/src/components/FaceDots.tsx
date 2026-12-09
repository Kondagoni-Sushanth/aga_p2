import { useId } from 'react';

/** Simplified face-landmark visualization: dots where the AI looks, lines showing the mesh it forms. */
export function FaceDots({ className }: { className?: string }) {
  const eid = useId().replace(/:/g, '');

  // Face outline (simplified 16-point oval), eyes (4 points each), brows, nose, mouth (6 points).
  const outline = [
    [-30, -46], [-14, -52], [2, -54], [18, -51], [31, -43], [40, -30],
    [44, -14], [43, 3], [38, 19], [29, 33], [16, 44], [0, 48],
    [-16, 44], [-29, 33], [-38, 19], [-43, 3], [-44, -14], [-40, -30],
  ];
  const leftEye = [[-26, -12], [-19, -15], [-12, -12], [-19, -9]];
  const rightEye = [[12, -12], [19, -15], [26, -12], [19, -9]];
  const leftBrow = [[-29, -24], [-19, -27], [-10, -25]];
  const rightBrow = [[10, -25], [19, -27], [29, -24]];
  const nose = [[0, -6], [-5, 8], [5, 8], [0, 14]];
  const mouth = [[-16, 28], [-8, 30], [0, 31], [8, 30], [16, 28], [0, 36]];
  const allGroups = [outline, leftEye, rightEye, leftBrow, rightBrow, nose, mouth];

  return (
    <svg className={className} viewBox="-60 -60 120 120" role="img" aria-label="Illustration of face tracking dots that the AI follows">
      <defs>
        <linearGradient id={`scan-${eid}`} x1="0" y1="-1" x2="0" y2="1">
          <stop offset="0%" stopColor="#4267F5" stopOpacity="0" />
          <stop offset="50%" stopColor="#4267F5" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#4267F5" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* connecting mesh lines */}
      <g stroke="#4267F5" strokeWidth="0.8" opacity="0.45" fill="none">
        {outline.map(([x, y], i) => {
          const next = outline[(i + 1) % outline.length];
          return <line key={`o${i}`} x1={x} y1={y} x2={next[0]} y2={next[1]} />;
        })}
        {leftEye.map(([x, y], i) => {
          const next = leftEye[(i + 1) % leftEye.length];
          return <line key={`le${i}`} x1={x} y1={y} x2={next[0]} y2={next[1]} />;
        })}
        {rightEye.map(([x, y], i) => {
          const next = rightEye[(i + 1) % rightEye.length];
          return <line key={`re${i}`} x1={x} y1={y} x2={next[0]} y2={next[1]} />;
        })}
        <line x1="-19" y1="-15" x2="0" y2="-6" />
        <line x1="19" y1="-15" x2="0" y2="-6" />
        <line x1="0" y1="14" x2="0" y2="31" />
        {mouth.slice(0, mouth.length - 1).map(([x, y], i) => {
          const next = mouth[i + 1];
          return <line key={`m${i}`} x1={x} y1={y} x2={next[0]} y2={next[1]} />;
        })}
        <line x1="-16" y1="28" x2="0" y2="36" />
        <line x1="16" y1="28" x2="0" y2="36" />
      </g>

      {/* landmark dots */}
      {allGroups.flat().map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.9" fill="#8055F5" className="face-dot" style={{ animationDelay: `${(i % 12) * 0.12}s` }} />
      ))}

      {/* moving scan line */}
      <rect x="-58" y="-54" width="116" height="14" fill={`url(#scan-${eid})`} className="face-scan" />
    </svg>
  );
}
