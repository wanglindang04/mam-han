export function RabbitMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="44"
      height="48"
      viewBox="0 0 64 70"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M21 35C10 6 16 0 22 4c6 4 8 20 7 29M35 34C35 9 44 0 49 5c6 6-1 23-7 31"
        fill="#fff9e9"
        stroke="#795a44"
        strokeWidth="2.5"
      />
      <path
        d="M22 27 20 12M40 27l5-15"
        stroke="#edba9d"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M9 47c0-15 9-22 23-22s24 8 24 23c0 13-11 19-24 19S9 60 9 47Z"
        fill="#fff9e9"
        stroke="#795a44"
        strokeWidth="2.5"
      />
      <ellipse cx="23" cy="45" rx="2.3" ry="3.2" fill="#534d41" />
      <ellipse cx="42" cy="45" rx="2.3" ry="3.2" fill="#534d41" />
      <path
        d="m30 51 3 2 3-2m-3 2v3m-4 0q4 4 8 0"
        stroke="#795a44"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse cx="17" cy="53" rx="4" ry="2.4" fill="#efb8a0" />
      <ellipse cx="48" cy="53" rx="4" ry="2.4" fill="#efb8a0" />
    </svg>
  );
}
