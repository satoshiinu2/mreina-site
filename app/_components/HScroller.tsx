"use client";

import { useEffect, useRef, type ReactNode } from "react";

const SHIFT = 56; // 右からのズレ(px)
const EASE = 0.18; // 小さいほどヌルっと追従

export default function HScroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(box.children) as HTMLElement[];
    const cards = items.map((el) => el.firstElementChild as HTMLElement);

    // 0 = 右の外, 1 = 完全に見えている
    const target = () => {
      const right = box.scrollLeft + box.clientWidth;
      return items.map((el) =>
        Math.min(1, Math.max(0, (right - el.offsetLeft) / el.offsetWidth)),
      );
    };

    const cur = target(); // 初期表示では動かさない
    let raf = 0;

    const tick = () => {
      const t = target();
      let moving = false;
      t.forEach((v, i) => {
        cur[i] += (v - cur[i]) * EASE;
        if (Math.abs(v - cur[i]) < 0.002) cur[i] = v;
        else moving = true;
        cards[i].style.opacity = String(cur[i]);
        cards[i].style.translate = `${(1 - cur[i]) * SHIFT}px 0`;
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    tick();
    box.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);

  return (
    <div className="tools-scroll" ref={ref}>
      {children}
    </div>
  );
}
