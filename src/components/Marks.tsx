export function Flower({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="48"
      height="48"
      viewBox="0 0 48 48"
      aria-hidden="true"
      fill="currentColor"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx="24"
          cy="12"
          rx="5.6"
          ry="11"
          transform={`rotate(${i * 45} 24 24)`}
        />
      ))}
      <circle cx="24" cy="24" r="4" fill="var(--paper)" />
    </svg>
  );
}
export function Icon({
  name,
  size = 18,
}: {
  name:
    | 'mail'
    | 'pin'
    | 'camera'
    | 'film'
    | 'social'
    | 'close'
    | 'menu'
    | 'play';
  size?: number;
}) {
  const paths = {
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    pin: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2.4" />
      </>
    ),
    camera: (
      <>
        <path d="M3 7h4l2-3h6l2 3h4v13H3z" />
        <circle cx="12" cy="13" r="3.5" />
      </>
    ),
    film: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 10h18M6 5l3 5m3-5 3 5m3-5 3 5" />
      </>
    ),
    social: (
      <>
        <path d="M3 4h14v10H9l-4 3v-3H3z" />
        <path d="M9 18h6l4 3v-4h2V8" />
      </>
    ),
    close: <path d="m5 5 14 14M19 5 5 19" />,
    menu: <path d="M3 7h18M3 12h18M3 17h18" />,
    play: <path d="m9 5 10 7-10 7z" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
export function Seal() {
  return (
    <svg className="seal" viewBox="0 0 110 110" aria-hidden="true">
      <defs>
        <path
          id="sealText"
          d="M55,55 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"
        />
      </defs>
      <circle
        cx="55"
        cy="55"
        r="52"
        fill="var(--sky)"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="2.2 2.2"
      />
      <text
        fill="currentColor"
        fontSize="10.4"
        fontFamily="Arial, sans-serif"
        letterSpacing="2.4"
      >
        <textPath href="#sealText" textLength="238">
          CREATIVE PORTFOLIO • BALI •{' '}
        </textPath>
      </text>
      <g transform="translate(32 32) scale(.96)">
        <Flower />
      </g>
    </svg>
  );
}
