import { person } from "@/content";
import { Mark } from "./Mark";

/** The foot of the page. */
export function Colophon({ year }: { year: number }) {
  return (
    <footer className="colophon">
      <div className="shell">
        <span className="mark">
          <Mark />
          <span>tbritt</span>
        </span>
        <span className="label">
          {"\u00a9"} {year} {person.name}
        </span>
      </div>
    </footer>
  );
}
