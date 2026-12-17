/** A continuous river cut through two ridgelines. */
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" fill="currentColor">
      <path d="M1 26 12.8 6.6a2 2 0 0 1 3.4 0l4.1 6.5 2.7-4.3a2 2 0 0 1 3.4 0L39 29.5c-4.2-2.6-7.9-5.8-14.7-7.9-4.9-1.5-6.4-3.1-2-5.1-9.3 1.3-3 5.2-.3 7.8-6.9-2.9-14.3-2.2-21 1.7Z"/>
      <path d="M0 31c7.1-6.9 15.8-7.2 24.9-3.5 5.6 2.2 9.9 5.3 15.1 4.6-7.6 4-12.8 1.5-18.7-.8C14.3 28.5 8.7 27.8 0 31Z"/>
    </svg>
  );
}
