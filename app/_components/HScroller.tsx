"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function HScroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          box.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  return (
    <div className="tools-scroll" ref={ref}>
      {children}
    </div>
  );
}
