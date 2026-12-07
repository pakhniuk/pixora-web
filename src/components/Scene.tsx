import { useId } from 'react';

/**
 * A drawn stand-in for a photo: a cat on a hill at sunset. The demo shows a burst of the same
 * moment, so every variant draws the same scene with the cat moved a little.
 */
export function Scene({ shift = 0 }: { shift?: number }) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0eaf5" />
          <stop offset="0.7" stopColor="#f7e6a8" />
        </linearGradient>
      </defs>
      <rect width="120" height="150" fill={`url(#${id}-sky)`} />
      <circle cx="84" cy="62" r="17" fill="#f2c86b" />
      <path d="M0 108 Q30 82 62 98 T120 92 V150 H0Z" fill="#b9c4a6" />
      <path d="M0 124 Q40 104 80 118 T120 114 V150 H0Z" fill="#8e9c7c" />
      <g transform={`translate(${40 + shift} 0)`} fill="#2b2a27">
        <ellipse cx="14" cy="104" rx="13" ry="9" />
        <circle cx="27" cy="92" r="7" />
        <path d="M22 87 L23 79 L27 85Z M29 85 L32 79 L33 88Z" />
        <path d="M2 102 Q-8 96 -4 86" stroke="#2b2a27" strokeWidth="3" fill="none" />
      </g>
    </svg>
  );
}
