import ProductMockup from "./ProductMockup";

/*
 * Product proof: a screenshot in a browser frame with 1–3 numbered notes.
 * Pass `src` + `alt` for a real screenshot; until those exist, `view` renders the
 * illustrative ProductMockup in the same frame. Note positions are percentages
 * of the frame ({ x: "30%", y: "24%" }). The dots are decorative; the notes list
 * below carries the meaning for screen readers.
 */
const ScreenshotFrame = ({ src, alt = "", view = "dashboard", notes = [], className = "" }) => (
  <figure className={`mk-shot ${className}`}>
    <div className="mk-shot__stage">
      {src ? (
        <div className="mk-window">
          <div className="mk-window__bar" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <img src={src} alt={alt} loading="lazy" />
        </div>
      ) : (
        <ProductMockup view={view} />
      )}
      {notes.map((note, i) =>
        note.x && note.y ? (
          <span key={note.label} className="mk-dot hidden sm:block" style={{ left: note.x, top: note.y }} aria-hidden="true">
            {i + 1}
          </span>
        ) : null
      )}
    </div>
    {notes.length > 0 && (
      <figcaption>
        <ol className="mk-notes">
          {notes.map((note, i) => (
            <li key={note.label}>
              <b aria-hidden="true">{i + 1}</b>
              {note.label}
            </li>
          ))}
        </ol>
      </figcaption>
    )}
  </figure>
);

export default ScreenshotFrame;
