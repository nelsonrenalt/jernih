type Props = { className?: string; title?: string };

/** Tanda Jernih: setetes air bening dengan dua garis kontur di dalamnya. */
export function TandaJernih({ className, title = "Jernih" }: Props) {
  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      <path
        d="M16 3.2C13 7 7 13.6 7 19.4a9 9 0 0 0 18 0C25 13.6 19 7 16 3.2Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M10.6 18.6c1.8-1.3 3.6-1.3 5.4 0s3.6 1.3 5.4 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12.2 23c1.3-.9 2.5-.9 3.8 0s2.5.9 3.8 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
