// SVG art primitives ported from the v2 prototype (src/art.jsx).
// Each icon is a stateless React component with sensible defaults.

interface IconProps {
  size?: number;
  color?: string;
}

export function HiddenLion({ size = 160, color = 'var(--gold)', hidden = false }: IconProps & { hidden?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: 'block' }}>
      <defs>
        <pattern id="lionTex" width="3" height="3" patternUnits="userSpaceOnUse">
          <rect width="3" height="3" fill={color} />
          <circle cx="1.5" cy="1.5" r="0.3" fill="rgba(0,0,0,0.18)" />
        </pattern>
      </defs>
      <path
        d="M100 30 Q60 30 45 60 Q30 75 35 100 Q25 115 30 135 Q25 150 40 160 Q50 175 75 170 Q90 180 100 180 Q110 180 125 170 Q150 175 160 160 Q175 150 170 135 Q175 115 165 100 Q170 75 155 60 Q140 30 100 30 Z"
        fill="url(#lionTex)"
        stroke={color}
        strokeWidth="2"
      />
      <ellipse cx="100" cy="115" rx="38" ry="42" fill={color} opacity="0.95" />
      {hidden ? (
        <>
          <rect x="78" y="105" width="14" height="3" fill="#0a0e1f" />
          <rect x="108" y="105" width="14" height="3" fill="#0a0e1f" />
        </>
      ) : (
        <>
          <circle cx="85" cy="108" r="3.5" fill="#0a0e1f" />
          <circle cx="115" cy="108" r="3.5" fill="#0a0e1f" />
        </>
      )}
      <path d="M100 120 L92 130 L100 135 L108 130 Z" fill="#0a0e1f" opacity="0.55" />
      <path
        d="M100 135 Q90 148 82 142 M100 135 Q110 148 118 142"
        stroke="#0a0e1f"
        strokeWidth="1.8"
        fill="none"
      />
    </svg>
  );
}

export function RevolutionFist({ size = 120, color = 'var(--revolution)' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 140" style={{ display: 'block' }}>
      <path
        d="M45 130 L75 130 L78 95 L85 90 L88 70 L85 55 L88 40 L85 25 L78 20 L72 28 L70 42 L65 25 L58 22 L53 30 L55 48 L48 35 L42 35 L40 48 L46 60 L38 55 L32 58 L33 72 L42 82 L45 130 Z"
        fill={color}
        stroke="#0a0e1f"
        strokeWidth="2"
      />
      <path
        d="M45 130 L75 130 L78 95 L72 88 L50 88 L42 95 L45 130 Z"
        fill="#0a0e1f"
        opacity="0.28"
      />
    </svg>
  );
}

export function RegimeEagle({ size = 120, color = 'var(--regime)' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" style={{ display: 'block' }}>
      <path
        d="M70 20 L50 35 L30 30 L20 45 L35 55 L25 70 L45 65 L40 85 L60 80 L55 100 L70 95 L85 100 L80 80 L100 85 L95 65 L115 70 L105 55 L120 45 L110 30 L90 35 Z"
        fill={color}
        stroke={color}
        strokeWidth="1"
      />
      <circle cx="70" cy="75" r="8" fill="var(--gold)" />
    </svg>
  );
}

export function HiddenEye({ size = 40, color = 'var(--gold)' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 40">
      <path d="M5 20 Q30 3 55 20 Q30 37 5 20 Z" fill="none" stroke={color} strokeWidth="2" />
      <circle cx="30" cy="20" r="8" fill={color} />
      <circle cx="30" cy="20" r="3" fill="#0a0e1f" />
      <path d="M8 6 L52 34" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function TargetIcon({ size = 40, color = 'var(--regime)' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx="20" cy="20" r="9" fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx="20" cy="20" r="3" fill={color} />
      <line x1="20" y1="2" x2="20" y2="8" stroke={color} strokeWidth="1.5" />
      <line x1="20" y1="32" x2="20" y2="38" stroke={color} strokeWidth="1.5" />
      <line x1="2" y1="20" x2="8" y2="20" stroke={color} strokeWidth="1.5" />
      <line x1="32" y1="20" x2="38" y2="20" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

export function ChamberIcon({ size = 40, color = 'var(--gold)' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <rect x="4" y="18" width="32" height="20" fill="none" stroke={color} strokeWidth="1.5" />
      <path d="M20 6 L4 18 L36 18 Z" fill="none" stroke={color} strokeWidth="1.5" />
      <rect x="10" y="24" width="3" height="14" fill={color} />
      <rect x="17" y="24" width="3" height="14" fill={color} />
      <rect x="24" y="24" width="3" height="14" fill={color} />
      <circle cx="20" cy="11" r="2" fill={color} />
    </svg>
  );
}

export function ScrollIcon({ size = 40, color = 'var(--gold)' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <rect x="8" y="6" width="24" height="28" fill="rgba(244,236,214,0.08)" stroke={color} strokeWidth="1.5" />
      <line x1="12" y1="13" x2="28" y2="13" stroke={color} strokeWidth="1" />
      <line x1="12" y1="18" x2="28" y2="18" stroke={color} strokeWidth="1" />
      <line x1="12" y1="23" x2="24" y2="23" stroke={color} strokeWidth="1" />
      <line x1="12" y1="28" x2="26" y2="28" stroke={color} strokeWidth="1" />
    </svg>
  );
}

export function Arabesque({ width = 300, color = 'var(--gold)' }: { width?: number; color?: string }) {
  const segs = Math.floor(width / 30);
  const pattern = [];
  for (let i = 0; i < segs; i++) {
    pattern.push(
      <path
        key={i}
        d={`M${i * 30} 8 Q${i * 30 + 7.5} 0 ${i * 30 + 15} 8 Q${i * 30 + 22.5} 16 ${i * 30 + 30} 8`}
        stroke={color}
        strokeWidth="1.2"
        fill="none"
      />
    );
  }
  return (
    <svg width={width} height={16} viewBox={`0 0 ${width} 16`}>
      {pattern}
    </svg>
  );
}

export function DoubleChevron({ flip = false }: { flip?: boolean }) {
  return (
    <span
      style={{
        display: 'inline-block',
        transform: flip ? 'scaleX(-1)' : 'none',
        fontFamily: 'var(--font-display)',
        fontSize: 14,
        letterSpacing: '-2px',
        opacity: 0.8,
      }}
    >
      ≫≫
    </span>
  );
}

export function WheatSprig({ color }: { color: string }) {
  return (
    <svg
      width="14"
      style={{ flexShrink: 0, opacity: 0.85, alignSelf: 'stretch' }}
      viewBox="0 0 14 120"
      preserveAspectRatio="none"
    >
      <g fill={color}>
        <rect x="6" y="10" width="2" height="100" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g key={i}>
            <ellipse
              cx="3"
              cy={18 + i * 12}
              rx="2.5"
              ry="4"
              transform={`rotate(-35 3 ${18 + i * 12})`}
            />
            <ellipse
              cx="11"
              cy={18 + i * 12}
              rx="2.5"
              ry="4"
              transform={`rotate(35 11 ${18 + i * 12})`}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
