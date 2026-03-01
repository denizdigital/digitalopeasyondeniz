export default function MiniTrend() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 28"
      className="h-7 w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* baseline */}
      <path
        d="M2 22 H118"
        stroke="rgba(245,245,245,0.10)"
        strokeWidth="1"
      />
      {/* trend */}
      <path
        d="M6 20 C 24 10, 36 18, 52 12 C 66 7, 78 16, 92 9 C 102 4, 110 8, 116 6"
        stroke="rgba(31,165,160,0.80)"
        strokeWidth="1.5"
      />
      {/* nodes */}
      <circle cx="6" cy="20" r="2.2" fill="rgba(31,165,160,0.9)" />
      <circle cx="52" cy="12" r="2.2" fill="rgba(31,165,160,0.9)" />
      <circle cx="92" cy="9" r="2.2" fill="rgba(31,165,160,0.9)" />
      <circle cx="116" cy="6" r="2.2" fill="rgba(31,165,160,0.9)" />
    </svg>
  );
}
