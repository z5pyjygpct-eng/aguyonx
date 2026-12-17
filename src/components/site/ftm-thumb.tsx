import { useEffect, useRef, useState } from "react";

/** Find the Moment meeting thumbnail (standard; rendered by scripts/ftm-thumbs.py). Lazy, hides itself if missing. */
export function ftmThumbSrc(venue: string, meetingId: string): string {
  return `/thumbs/${venue}/${meetingId}.webp`;
}

export function FtmThumb({ venue, meetingId, href, className = "", top = false }: { venue: string; meetingId: string; href?: string; className?: string; top?: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const src = ftmThumbSrc(venue, meetingId);
  // Catch images that failed before hydration (their error event is missed by onError).
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, [src]);
  // Missing thumbnail: render nothing, so no broken-image icon shows.
  if (failed) return null;
  const img = (
    <img
      ref={ref}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      width={640}
      height={360}
      onError={() => setFailed(true)}
      className={top ? "aspect-video w-full rounded-t-md object-cover" : "aspect-video w-full rounded object-cover"}
    />
  );
  const cls = top ? `-mx-4 -mt-4 mb-3 block w-[calc(100%+2rem)] max-w-none ${className}` : `block w-32 shrink-0 sm:w-36 ${className}`;
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" data-ftm-thumb="1" className={cls} aria-hidden tabIndex={-1}>
      {img}
    </a>
  ) : (
    <span data-ftm-thumb="1" className={cls} aria-hidden>
      {img}
    </span>
  );
}
