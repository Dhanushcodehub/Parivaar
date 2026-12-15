type LogoProps = {
  size?: number;
  tone?: "orange" | "ink" | "white";
};

export function LogoMark({ size = 40 }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Parivaar logo">
      <rect width="48" height="48" rx="14" fill="#ff6a33" />
      <rect x="8" y="22" width="9" height="18" rx="2" fill="#b7a5ff" />
      <rect x="19" y="10" width="11" height="30" rx="2" fill="#ffffff" />
      <rect x="32" y="18" width="8" height="22" rx="2" fill="#141414" />
      <rect x="22" y="15" width="2.4" height="3" rx="0.6" fill="#ff6a33" />
      <rect x="26" y="15" width="2.4" height="3" rx="0.6" fill="#ff6a33" />
      <rect x="22" y="22" width="2.4" height="3" rx="0.6" fill="#ff6a33" />
      <rect x="26" y="22" width="2.4" height="3" rx="0.6" fill="#ff6a33" />
      <rect x="22" y="29" width="2.4" height="3" rx="0.6" fill="#ff6a33" />
      <rect x="26" y="29" width="2.4" height="3" rx="0.6" fill="#ff6a33" />
    </svg>
  );
}

export function Logo({ size = 40, tone = "ink", showText = true }: LogoProps & { showText?: boolean }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      {showText ? (
        <span className="logo__text" style={{ color: tone === "white" ? "#ffffff" : "#141414" }}>
          Parivaar
        </span>
      ) : null}
    </span>
  );
}
