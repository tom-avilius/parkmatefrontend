import "./works.css";

interface HowItWorksStep {
  id: string;
  icon: string;
  title: string;
  description: string;
}

const STEPS: HowItWorksStep[] = [
  {
    id: "discover-spaces",
    icon: "◎",
    title: "Discover verified spaces",
    description:
      "Search by location, pincode, date, arrival time, duration, and vehicle type on an interactive map, then compare price, distance, and amenities.",
  },
  {
    id: "reserve-and-pay",
    icon: "◫",
    title: "Reserve & pay upfront",
    description:
      "Check real-time slot compatibility, lock in your booking with online payment, get a booking ID and directions, and use a 15-minute grace period or 15-minute extensions.",
  },
  {
    id: "checkin-checkout",
    icon: "✓",
    title: "Check in & drive out",
    description:
      "Navigate straight to your parking facility, verify your booking ID at arrival for check-in, and complete check-out when you vacate the space.",
  },
];

export default function HowItWorks() {
  return (
    <section
      className="how-it-works"
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
    >
      <div className="how-it-works__inner">
        <div className="how-it-works__header">
          <h2 id="how-it-works-heading" className="how-it-works__title">
            How ParkMate works
          </h2>
          <p className="how-it-works__subtitle">
            From location discovery to verified check-in and flexible departure
            in three predictable steps.
          </p>
        </div>

        <div className="how-it-works__grid">
          {STEPS.map((step) => (
            <article key={step.id} className="step-card">
              <div className="step-card__icon" aria-hidden="true">
                {step.icon}
              </div>
              <h3 className="step-card__title">{step.title}</h3>
              <p className="step-card__description">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
