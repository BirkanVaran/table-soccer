export function PitchBackground() {
  return (
    <svg
      className="fixed inset-0 w-full h-full opacity-[0.07] pointer-events-none"
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer boundary */}
      <rect x="20" y="20" width="760" height="460" fill="none" stroke="white" strokeWidth="2" />
      {/* Halfway line */}
      <line x1="400" y1="20" x2="400" y2="480" stroke="white" strokeWidth="2" />
      {/* Centre circle */}
      <circle cx="400" cy="250" r="60" fill="none" stroke="white" strokeWidth="2" />
      {/* Centre spot */}
      <circle cx="400" cy="250" r="4" fill="white" />
      {/* Left penalty area */}
      <rect x="20" y="150" width="120" height="200" fill="none" stroke="white" strokeWidth="2" />
      {/* Left goal area */}
      <rect x="20" y="200" width="50" height="100" fill="none" stroke="white" strokeWidth="2" />
      {/* Right penalty area */}
      <rect x="660" y="150" width="120" height="200" fill="none" stroke="white" strokeWidth="2" />
      {/* Right goal area */}
      <rect x="730" y="200" width="50" height="100" fill="none" stroke="white" strokeWidth="2" />
      {/* Left penalty arc */}
      <path d="M140 195 A40 40 0 0 1 140 305" fill="none" stroke="white" strokeWidth="2" />
      {/* Right penalty arc */}
      <path d="M660 195 A40 40 0 0 0 660 305" fill="none" stroke="white" strokeWidth="2" />
      {/* Corner arcs */}
      <path d="M20 35 A15 15 0 0 1 35 20" fill="none" stroke="white" strokeWidth="2" />
      <path d="M765 20 A15 15 0 0 1 780 35" fill="none" stroke="white" strokeWidth="2" />
      <path d="M20 465 A15 15 0 0 0 35 480" fill="none" stroke="white" strokeWidth="2" />
      <path d="M765 480 A15 15 0 0 0 780 465" fill="none" stroke="white" strokeWidth="2" />
    </svg>
  );
}

export function SoccerBall({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="16" cy="16" r="14" fill="white" stroke="#333" strokeWidth="1.5" />
      {/* Classic soccer ball pentagon pattern */}
      <polygon points="16,4 20,8 18,13 14,13 12,8" fill="#222" />
      <polygon points="26,12 30,16 27,21 22,19 22,14" fill="#222" />
      <polygon points="24,25 19,28 14,26 14,21 19,18" fill="#222" />
      <polygon points="8,25 6,20 10,17 15,19 14,25" fill="#222" />
      <polygon points="6,12 9,8 14,10 14,15 8,17" fill="#222" />
    </svg>
  );
}
