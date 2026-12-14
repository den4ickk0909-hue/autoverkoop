export function Logo({ compact = false }) {
  return (
    <span className="logo">
      <svg className="logo__mark" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="av-logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4b86ff" />
            <stop offset="1" stopColor="#1f55e0" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#121822" />
        <path d="M14 46 29 16h6l15 30h-8l-3.4-7.2H25.4L22 46z" fill="url(#av-logo-g)" />
        <path d="m28.3 32.6 3.7-8 3.7 8z" fill="#121822" />
        <rect x="21" y="49" width="22" height="4" rx="2" fill="#ffb224" />
      </svg>
      {!compact && (
        <span className="logo__text">
          Auto<b>Verkoop</b>
        </span>
      )}
    </span>
  )
}
