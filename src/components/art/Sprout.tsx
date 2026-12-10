export function Sprout({
  className = "",
  pose = "reading",
}: {
  className?: string;
  pose?: "reading" | "greeting";
}) {
  return (
    <img
      className={`sprout sprout-${pose} ${className}`}
      src="/art/sprout.svg"
      width="240"
      height="260"
      alt=""
      draggable="false"
    />
  );
}
