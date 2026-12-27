import { useRef } from "react";
import { person, sections } from "@/content";
import { closeOnBackdrop } from "@/lib/dialog";
import { Mark } from "./Mark";

/** The bar: the mark, and the five sections. On a narrow screen the sections fold into a sheet. */
export function Bar({ current }: { current: string | null }) {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  return (
    <header className="bar">
      <a className="mark" href="#top" aria-label={`${person.name}, top of the page`}>
        <Mark />
        <span>tbritt</span>
      </a>

      <nav className="nav" aria-label="Sections">
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={current === s.id ? "true" : undefined}>
                <span className="index">{s.index}</span>
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <button className="btn-quiet menu-button" type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        Menu
      </button>

      <dialog className="menu sheet" ref={menu} aria-label="Sections" onClick={closeOnBackdrop}>
        <div className="menu-head">
          <span className="mark">
            <Mark />
            <span>tbritt</span>
          </span>
          <button className="btn-quiet" type="button" onClick={close}>
            Close
          </button>
        </div>
        <nav aria-label="Sections">
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={current === s.id ? "true" : undefined} onClick={close}>
                  <span className="index">{s.index}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </dialog>
    </header>
  );
}
