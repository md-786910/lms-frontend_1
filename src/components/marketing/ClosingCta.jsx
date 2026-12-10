import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/* Closing call to action: centred, on white, the same two actions as the hero. */
const ClosingCta = ({
  title = "Put HR in one calm place.",
  description = "Your workspace comes with departments, leave types and document categories ready, so you can invite your first employee today.",
  id,
}) => (
  <section id={id} className="mk-section mk-section--surface" aria-labelledby="closing-cta-title">
    <div className="mk-container">
      <div className="mk-narrow text-center">
        <h2 id="closing-cta-title" className="mk-h2">
          {title}
        </h2>
        <p className="mk-lead mx-auto mt-4 max-w-[600px]">{description}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/company/get-started" className="mk-btn mk-btn--primary mk-btn--lg w-full sm:w-auto">
            Create your workspace
            <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/company/contact" className="mk-link px-3 py-3 sm:hidden">
            Talk to us
          </Link>
          <Link to="/company/contact" className="mk-btn mk-btn--secondary mk-btn--lg hidden sm:inline-flex">
            Talk to us
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default ClosingCta;
