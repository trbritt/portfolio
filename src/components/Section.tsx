import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  index: string;
  title: string;
  /** Optional content at the right of the section head. */
  meta?: ReactNode;
  /** True when this section is in view. */
  here: boolean;
  children: ReactNode;
};

/** A numbered page section with a ruled head. */
export function Section({ id, index, title, meta, here, children }: SectionProps) {
  return (
    <section className="sec" id={id} aria-labelledby={`h-${id}`}>
      <div className="shell">
        <header className="sec-head">
          <h2 className="sec-title" id={`h-${id}`}>
            <span className={here ? "index is-here" : "index"}>{index}</span>
            {title}
          </h2>
          {meta ? <p className="sec-meta">{meta}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );
}
