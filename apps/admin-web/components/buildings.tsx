export function Buildings({ width = 300, height = 240 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 300 240" role="img" aria-label="Apartment buildings">
      <defs>
        <radialGradient id="sunGrad" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFE9A8" />
          <stop offset="1" stopColor="#F2A100" />
        </radialGradient>
        <radialGradient id="limeGrad" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#E4FA9C" />
          <stop offset="1" stopColor="#85AB1C" />
        </radialGradient>
        <radialGradient id="skyGrad" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#CFE1FF" />
          <stop offset="1" stopColor="#5E8CE0" />
        </radialGradient>
      </defs>
      <circle cx="232" cy="52" r="30" fill="url(#sunGrad)" />
      <rect x="30" y="80" width="70" height="140" rx="14" fill="#B7A5FF" />
      {[98, 130, 162].map((y) =>
        [44, 70].map((x) => <rect key={`l-${x}-${y}`} x={x} y={y} width="16" height="18" rx="4" fill="#FFF6E5" />),
      )}
      <rect x="105" y="35" width="85" height="185" rx="14" fill="#FF6A33" />
      {[53, 85, 117, 149, 181].map((y) =>
        [119, 160].map((x) => <rect key={`o-${x}-${y}`} x={x} y={y} width="16" height="18" rx="4" fill="#FFF6E5" />),
      )}
      <rect x="195" y="100" width="75" height="120" rx="14" fill="#141414" />
      {[118, 150, 182].map((y) =>
        [209, 240].map((x) => <rect key={`i-${x}-${y}`} x={x} y={y} width="16" height="18" rx="4" fill="#FFF6E5" />),
      )}
      <circle cx="46" cy="212" r="22" fill="url(#limeGrad)" />
      <circle cx="262" cy="214" r="18" fill="url(#skyGrad)" />
      <rect x="10" y="218" width="280" height="6" rx="3" fill="#141414" />
    </svg>
  );
}
