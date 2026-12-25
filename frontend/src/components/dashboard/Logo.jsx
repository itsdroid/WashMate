export function LogoMark({ className = "size-9" }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-primary text-primary-foreground ${className}`}
    >
      <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M27 22a5 5 0 1 1 7.5 4.3c-1.6.9-2.5 2-2.5 3.7V31" />
          <path d="M32 31 14.5 41.5c-1.8 1.1-1 3.5 1 3.5h33c2 0 2.8-2.4 1-3.5L32 31Z" />
        </g>
      </svg>
    </span>
  );
}
