import { pieces, type Piece } from "@/content";
import { closeOnBackdrop, openDialog } from "@/lib/dialog";
import { usePaper } from "@/lib/usePaper";

const number = (i: number) => `Pl. ${String(i + 1).padStart(2, "0")}`;
const idOf = (piece: Piece) => `piece-${piece.slug}`;

/** 03. Research pieces as plates: figure, title and source. A plate opens a dialog with the details. */
export function Research() {
  const [paper, togglePaper] = usePaper();

  return (
    <>
      <ol className="plates">
        {pieces.map((piece, i) => (
          <li key={piece.slug}>
            <button className="plate keyed" type="button" aria-haspopup="dialog" onClick={() => openDialog(idOf(piece))}>
              <span className="plate-head">
                <span className="label index">{number(i)}</span>
                <span className="more">Open</span>
              </span>
              <span className={piece.image.onWhite ? "figure well on-white" : "figure well"}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the site is a static export; the figures are already sized and encoded */}
                <img src={piece.image.src} alt="" width={piece.image.width} height={piece.image.height} loading="lazy" decoding="async" />
              </span>
              <span className="plate-title">{piece.title}</span>
              <span className="plate-src">{piece.source}</span>
              <span className="plate-note">{piece.note}</span>
            </button>
          </li>
        ))}
      </ol>

      {pieces.map((piece, i) => (
        <dialog key={piece.slug} className={paper ? "dialog sheet paper" : "dialog sheet"} id={idOf(piece)} aria-labelledby={`${idOf(piece)}-title`} onClick={closeOnBackdrop}>
          <header className="dialog-head">
            <p className="label">
              <span className="index">{number(i)}</span>
              Research
            </p>
            <span className="dialog-tools">
              <button className="btn-quiet theme-switch" type="button" onClick={togglePaper}>
                {paper ? "Dark" : "Light"}
                <span className="visually-hidden"> theme</span>
              </button>
              <form method="dialog">
                <button className="btn-quiet" type="submit">
                  Close
                </button>
              </form>
            </span>
          </header>
          <div className="dialog-body">
            <h3 className="title" id={`${idOf(piece)}-title`}>
              {piece.title}
            </h3>
            <figure className={piece.image.onWhite ? "figure dialog-figure on-white" : "figure dialog-figure"}>
              {/* eslint-disable-next-line @next/next/no-img-element -- as above. Width and height reserve the figure's room before it loads. */}
              <img src={piece.image.src} alt={piece.image.alt} width={piece.image.width} height={piece.image.height} loading="lazy" decoding="async" />
            </figure>
            {piece.body.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <dl className="data data-bleed piece-facts">
              {piece.facts.map(([label, value]) => (
                <div className="datum" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div className="datum">
                <dt>Appeared</dt>
                <dd>{piece.source}</dd>
              </div>
            </dl>
            {piece.results ? (
              <ul className="list">
                {piece.results.map((result) => (
                  <li key={result}>{result}</li>
                ))}
              </ul>
            ) : null}
            <p className="dialog-foot">
              <a className="btn btn-primary" href={piece.link.href} target="_blank" rel="noopener noreferrer">
                {piece.link.label} <span aria-hidden="true">{"\u2197"}</span>
              </a>
            </p>
          </div>
        </dialog>
      ))}
    </>
  );
}
