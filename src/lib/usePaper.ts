import { useEffect, useState } from "react";

const KEY = "theme";

/**
 * Light-theme state for the research dialogs. The page itself stays dark. The
 * choice is stored in localStorage.
 */
export function usePaper(): [boolean, () => void] {
  const [paper, setPaper] = useState(false);

  // Read after the first paint: the exported page is dark, and so is the first frame.
  useEffect(() => {
    try {
      setPaper(localStorage.getItem(KEY) === "paper");
    } catch {
      // Without storage the choice lasts until the page unloads.
    }
  }, []);

  const toggle = () => {
    setPaper((was) => {
      try {
        localStorage.setItem(KEY, was ? "dark" : "paper");
      } catch {
        // As above.
      }
      return !was;
    });
  };

  return [paper, toggle];
}
