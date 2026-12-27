import type { Note } from "@/lib/blogPosts";

/** 04. Notes, newest first. Each row links out to the note. */
export function Notes({ notes }: { notes: Note[] }) {
  return (
    <div className="ledger">
      <div className="ledger-head" aria-hidden="true">
        <span className="label">Published</span>
        <span className="label">Title</span>
        <span className="label">Filed under</span>
        <span className="label">Reading</span>
      </div>
      <ol>
        {notes.map((note) => (
          <li key={note.slug}>
            <a className="row" href={note.href}>
              <span className="when">
                <time dateTime={note.date}>{note.date}</time>
              </span>
              <span className="what">{note.title}</span>
              <span className="note">{note.tags.join(" \u00b7 ")}</span>
              <span className="more">
                {note.minutes} min <span aria-hidden="true">{"\u2197"}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
