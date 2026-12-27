import { roles, timeline } from "@/content";

/** Legend for the three span colours, shown at the right of the section head. */
export function ExperienceKey() {
  return (
    <>
      <span className="key">
        <i className="swatch now" />
        Now
      </span>
      <span className="key">
        <i className="swatch" />
        Work
      </span>
      <span className="key">
        <i className="swatch study" />
        Study
      </span>
    </>
  );
}

/** 02. Roles as a ledger. Each row expands in place and shows its years on a shared time axis. */
export function Experience() {
  const { from, to, marks } = timeline;

  return (
    <div className="ledger ledger-spans" style={{ "--t0": from, "--t1": to }}>
      <div className="ledger-head" aria-hidden="true">
        <span className="label">When</span>
        <span className="label">Role</span>
        <span className="label">In short</span>
        <span className="label axis">
          {marks.map((year) => (
            <i key={year} style={{ "--at": (year - from) / (to - from) }}>
              {year}
            </i>
          ))}
        </span>
        <span />
      </div>
      <ol>
        {roles.map((role) => (
          <li key={`${role.when} ${role.what}`} className={role.kind}>
            <details open={role.open}>
              <summary className="row">
                <span className="when">{role.when}</span>
                <span className="what">
                  {role.what} <span className="who">{role.who}</span>
                </span>
                <span className="note">{role.note}</span>
                <span className="track" aria-hidden="true">
                  <i className="span" style={{ "--from": role.from, "--to": role.to }} />
                </span>
                <span className="more toggle" aria-hidden="true" />
              </summary>
              <div className="entry">
                {role.body?.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                {role.facts ? (
                  <dl className="data">
                    {role.facts.map(([label, value]) => (
                      <div className="datum" key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {role.results ? (
                  <ul className="list small">
                    {role.results.map((result) => (
                      <li key={result}>{result}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}
