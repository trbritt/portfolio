import { profile } from "@/content";

/** 01. Profile text, with a grouped skills list beside it. */
export function Profile() {
  return (
    <div className="profile">
      <div className="reading">
        {profile.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
      <dl className="data data-list skills" aria-label="Skills">
        {profile.skills.map(([label, items]) => (
          <div className="datum" key={label}>
            <dt>{label}</dt>
            <dd>{items.join(" \u00b7 ")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
