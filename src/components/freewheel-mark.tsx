const MARK_ROLLERS = [0, 60, 120, 180, 240, 300] as const;

export function FreewheelMark() {
  return (
    <span className="fw-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="20.25" stroke="currentColor" strokeWidth="1.25" opacity="0.52" />
        <g className="fw-mark-rotor">
          <circle cx="24" cy="24" r="11.75" stroke="currentColor" strokeWidth="1.35" opacity="0.82" />
          {MARK_ROLLERS.map((angle) => (
            <g key={angle} transform={`rotate(${angle} 24 24)`}>
              <path d="M24 6.75v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
              <circle cx="24" cy="15" r="1.85" fill="currentColor" opacity="0.9" />
            </g>
          ))}
          <path
            d="m24 18.25 4.75 5.75-4.75 5.75-4.75-5.75 4.75-5.75Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </g>
        <circle cx="24" cy="24" r="1.8" fill="currentColor" />
      </svg>
    </span>
  );
}
