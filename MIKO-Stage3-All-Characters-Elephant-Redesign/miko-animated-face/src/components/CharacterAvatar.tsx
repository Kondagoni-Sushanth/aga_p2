import { useId } from 'react';

interface Props {
  character: string;
  expression?: string;
  className?: string;
  onClick?: () => void;
}

export function CharacterAvatar({ character, expression = 'neutral', className, onClick }: Props) {
  const eid = useId().replace(/:/g, '');
  const draw = expression === 'smile' || expression === 'blink';
  const eyeHeight = expression === 'blink' ? 0 : draw ? 2.6 : 3.2;
  const mouthPath =
    expression === 'smile'
      ? 'M -5.5 0 Q 0 5.5 5.5 0'
      : expression === 'surprise'
        ? 'M 0 0 m -3.6 0 a 3.6 4.4 0 1 0 7.2 0 a 3.6 4.4 0 1 0 -7.2 0'
        : 'M -4.5 0 L 4.5 0';

  return (
    <svg
      className={className}
      viewBox="-50 -50 100 100"
      role="img"
      aria-label={`${character} character illustration`}
      onClick={onClick}
    >
      <defs>
        <radialGradient id={`bg-${eid}`} cx="0.3" cy="0.25" r="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#4267F5" stopOpacity="0.18" />
        </radialGradient>
      </defs>
      <circle cx="0" cy="0" r="47" fill={`url(#bg-${eid})`} />
      <circle cx="0" cy="0" r="33" fill="#F3A8D4" opacity="0.45" />
      <circle cx="0" cy="0" r="30" fill="#8055F5" opacity="0.55" />
      <circle cx="-10" cy="-12" r="4.4" fill="#ffffff" opacity="0.9" />
      <circle cx="12" cy="6" r="3" fill="#ffffff" opacity="0.55" />
      <g fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round">
        <ellipse cx="-9" cy="-4" rx="5" ry={eyeHeight} fill="#ffffff" stroke="none" />
        <ellipse cx="9" cy="-4" rx="5" ry={eyeHeight} fill="#ffffff" stroke="none" />
        <circle cx="-9" cy="-4" r="1.6" fill="#17152D" stroke="none" />
        <circle cx="9" cy="-4" r="1.6" fill="#17152D" stroke="none" />
        <path d={mouthPath} />
      </g>
    </svg>
  );
}
