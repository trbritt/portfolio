import { useEffect, useState } from "react";

/**
 * Returns the id of the section at the middle of the window, which the bar
 * highlights.
 */
export function useCurrentSection(ids: readonly string[]) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const inView = new Set<string>();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inView.add(entry.target.id);
          else inView.delete(entry.target.id);
        }
        setCurrent(ids.find((id) => inView.has(id)) ?? null);
      },
      // A thin band across the middle of the window: one section at a time.
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) watch.observe(section);
    }
    return () => watch.disconnect();
  }, [ids]);

  return current;
}
