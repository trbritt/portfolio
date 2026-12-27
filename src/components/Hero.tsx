import { facts, person } from "@/content";
import { openDialog } from "@/lib/dialog";
import { Lattice } from "./Lattice";

/** The hero: name, tagline, intro paragraph, and four facts in the strip below. */
export function Hero() {
  const [before, phrase, after] = person.line;

  return (
    <section className="hero" aria-labelledby="h-name">
      <div className="hero-stage">
        <Lattice />
        <div className="shell hero-grid">
          <div className="hero-copy">
            <h1 className="display" id="h-name">
              {person.name}
              <span className="visually-hidden">, </span>
              <span className="degree">{person.degree}</span>
            </h1>
            <p className="hero-line">
              {before}
              <em className="lit">{phrase}</em>
              {after}
            </p>
            <p className="lead">{person.lead}</p>
            <p className="hero-actions">
              <button className="btn btn-primary" type="button" onClick={() => openDialog("write")}>
                Write to me
              </button>
              <a className="link link-block" href={person.notes}>
                Read the notes
              </a>
            </p>
          </div>
        </div>
      </div>

      <div className="hero-foot sheet">
        <div className="shell">
          <dl className="data data-row" aria-label="At a glance">
            {facts.map(([label, value, note]) => (
              <div className="datum" key={label}>
                <dt>{label}</dt>
                <dd>
                  {value}
                  {note ? <span className="note">{note}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
