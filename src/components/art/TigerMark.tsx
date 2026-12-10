/** Original tiger cub mark shared by navigation, footer and review completion. */
export function TigerMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`tiger-mark ${className}`}
      data-mascot="tiger"
      width="44"
      height="48"
      viewBox="0 0 64 70"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="15" cy="20" r="11" fill="#70462d" />
      <circle cx="49" cy="20" r="11" fill="#70462d" />
      <circle cx="15" cy="20" r="6.5" fill="#edb78a" />
      <circle cx="49" cy="20" r="6.5" fill="#edb78a" />
      <path
        d="M7 38C7 20 17 12 32 12s25 8 25 26c0 17-11 26-25 26S7 55 7 38Z"
        fill="#efa338"
        stroke="#70462d"
        strokeWidth="2.3"
      />
      <path
        d="m25 16 7 2 7-2-2 5h-3v5h6l-2 4h-4v5h-4v-5h-4l-2-4h6v-5h-3Z"
        fill="#70462d"
      />
      <path
        d="m8 29 12 7-11 1m-1 6 11 2-9 6m46-22-12 7 11 1m1 6-11 2 9 6"
        fill="#70462d"
      />
      <ellipse cx="23" cy="49" rx="13" ry="10" fill="#fff4d9" />
      <ellipse cx="41" cy="49" rx="13" ry="10" fill="#fff4d9" />
      <ellipse cx="23" cy="39" rx="3.4" ry="4.2" fill="#513a29" />
      <ellipse cx="41" cy="39" rx="3.4" ry="4.2" fill="#513a29" />
      <circle cx="24" cy="37.5" r="1" fill="#fff" />
      <circle cx="42" cy="37.5" r="1" fill="#fff" />
      <path d="M28 46q4-3 8 0l-4 4Z" fill="#70462d" />
      <path
        d="M32 50v4m-6 0q3 5 6 0 3 5 6 0"
        stroke="#70462d"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="m11 49 7 1m-6 4 6-2m35-3-7 1m6 4-6-2"
        stroke="#b27e50"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
