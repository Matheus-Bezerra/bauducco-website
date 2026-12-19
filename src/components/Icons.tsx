type IconProps = { className?: string };

export function StarIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="currentColor"
        d="M12 0l2.2 7.1L20.5 3.5 16.9 9.8 24 12l-7.1 2.2 3.6 6.3-6.3-3.6L12 24l-2.2-7.1-6.3 3.6 3.6-6.3L0 12l7.1-2.2L3.5 3.5l6.3 3.6z"
      />
    </svg>
  );
}

export function ArrowUpRightIcon({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={`fill-none stroke-current stroke-[2.25] ${className}`}
    >
      <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
