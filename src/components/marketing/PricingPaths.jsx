import { Link } from "react-router-dom";
import { Check } from "lucide-react";

/*
 * The two ways to start (approved decision: pricing shared on request until real
 * prices exist). Self-serve is the recommended path; rollout help goes to Contact.
 */
const paths = [
  {
    name: "Self-serve",
    fit: "Create your workspace and set it up yourself in three steps.",
    price: "Pricing on request",
    points: ["Every module included", "Defaults ready on day one", "Invite employees by email"],
    cta: { to: "/company/get-started", label: "Create your workspace", primary: true },
    recommended: true,
  },
  {
    name: "Guided rollout",
    fit: "Talk to us about company size, rollout scope and pricing before you start.",
    price: "Pricing on request",
    points: ["Same modules as self-serve", "Discuss your leave and salary setup", "Get answers before you sign up"],
    cta: { to: "/company/contact", label: "Talk to us", primary: false },
  },
];

const PricingPaths = ({ headingLevel = "h3" }) => {
  const Heading = headingLevel;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {paths.map((plan) => (
        <div key={plan.name} className={`mk-card mk-card--plan ${plan.recommended ? "mk-card--recommended" : ""}`}>
          {plan.recommended && <span className="mk-badge">Recommended</span>}
          <Heading className="mk-h4">{plan.name}</Heading>
          <p className="mk-price">{plan.price}</p>
          <p className="mk-small">{plan.fit}</p>
          <ul className="mk-checklist mt-2">
            {plan.points.map((point) => (
              <li key={point}>
                <Check aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <Link
            to={plan.cta.to}
            className={`mk-btn mt-4 self-start ${plan.cta.primary ? "mk-btn--primary" : "mk-btn--secondary"}`}
          >
            {plan.cta.label}
          </Link>
        </div>
      ))}
    </div>
  );
};

export default PricingPaths;
