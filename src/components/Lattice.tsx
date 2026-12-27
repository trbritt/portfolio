import { useEffect, useRef } from "react";
import type { Surface } from "../../design/light";

/**
 * The hero lattice, in the columns the text does not use. design/light.js
 * draws it and is loaded after first paint. The light follows the pointer
 * while it is over the hero.
 */
export function Lattice() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let surface: Surface | undefined;
    let gone = false;
    import("../../design/light.js")
      .then((kit) => kit.getLight())
      .then((light) => {
        if (!gone && host.current) surface = light.opening(host.current);
      });
    return () => {
      gone = true;
      surface?.destroy();
    };
  }, []);

  return <div className="hero-light keyed" ref={host} aria-hidden="true" />;
}
