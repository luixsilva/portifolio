"use client";

import { useEffect, useRef } from "react";

/** Vídeo mudo que só carrega e toca enquanto está visível. */
export default function ProjectVideo({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={label}
      preload="none"
      loop
      muted
      playsInline
      className="aspect-video w-full border border-line object-cover"
    />
  );
}
