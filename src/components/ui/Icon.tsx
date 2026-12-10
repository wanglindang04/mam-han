import type { SVGProps } from "react";
export type IconName =
  | "leaf"
  | "sound"
  | "brush"
  | "cards"
  | "check"
  | "chevron"
  | "play"
  | "clock"
  | "book"
  | "spark"
  | "close"
  | "menu"
  | "sun"
  | "refresh"
  | "mountain"
  | "map"
  | "list"
  | "lock"
  | "locate";
const paths: Record<IconName, React.ReactNode> = {
  leaf: (
    <>
      <path d="M19 4C9 2 3 9 6 15c3 6 13 3 13-11Z" />
      <path d="M4 21 15 9M9 16v-5m0 5h5" />
    </>
  ),
  sound: (
    <>
      <path d="m11 4-6 5H2v6h3l6 5V4Z" />
      <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
    </>
  ),
  brush: (
    <>
      <path d="m10 15 8-12 3 2-9 11M10 15c-5-2-3 6-8 5 5 3 12 1 10-4Z" />
    </>
  ),
  cards: (
    <>
      <rect x="7" y="3" width="14" height="17" rx="3" />
      <path d="M4 7H3v15h13v-1m-5-9h6m-3-3v6" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m8 10 4 4 4-4" />,
  play: <path d="m8 4 12 8-12 8V4Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  book: (
    <>
      <path d="M12 5C7 2 3 4 2 4v15c4-2 7-1 10 1 4-3 7-3 10-1V4c-4-2-7-1-10 1Zm0 0v15" />
    </>
  ),
  spark: (
    <>
      <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z" />
    </>
  ),
  close: <path d="m6 6 12 12M6 18 18 6" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7a9 9 0 1 0 1 9M20 2v6h-6" />
    </>
  ),
  mountain: (
    <>
      <path d="m2 20 8-16 5 10 3-6 5 12H2Z" />
      <path d="m7 10 3 2 3-2" />
    </>
  ),
  map: <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15" />,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
    </>
  ),
};
export function Icon({
  name,
  size = 22,
  title,
  ...props
}: SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...props}
    >
      {title && <title>{title}</title>}
      {paths[name]}
    </svg>
  );
}
