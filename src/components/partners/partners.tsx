import "./partners.css";

interface ForPartnersProps {
  onGetStarted?: () => void;
}

interface PartnerStat {
  id: string;
  value: string;
  label: string;
  accent?: boolean;
}

interface PartnerBenefit {
  id: string;
  icon: string;
  title: string;
  description: string;
}

const PARTNER_STATS: PartnerStat[] = [
  {
    id: "owner-share",
    value: "80%",
    label: "Owner revenue share on bookings & extensions",
    accent: true,
  },
  {
    id: "payout-cycle",
    value: "Weekly",
    label: "Mon–Sun earnings settled every Monday",
  },
];

const PARTNER_BENEFITS: PartnerBenefit[] = [
  {
    id: "verified-listings",
    icon: "✓",
    title: "Verified Listing Onboarding",
    description:
      "Submit property details, map coordinates, photos, security setup, and verification info for admin approval.",
  },
  {
    id: "slot-rate-control",
    icon: "◫",
    title: "Capacity, Rate & Check-In Control",
    description:
      "Set parking slots, supported vehicle types, hourly rates, and operating hours, plus confirm check-in and check-out.",
  },
  {
    id: "transparent-settlements",
    icon: "₹",
    title: "Weekly Bank Settlements",
    description:
      "Track gross revenue, 20% commission deductions, net earnings, refunds, and weekly payouts to your verified bank.",
  },
  {
    id: "conflict-free-slots",
    icon: "◎",
    title: "Conflict-Free Slot & Extension Rules",
    description:
      "Prevent overlapping bookings, account for 15-minute grace periods, and approve paid 15-minute extensions only when free.",
  },
];

export default function ForPartners({ onGetStarted }: ForPartnersProps) {
  const handleGetStarted = () => {
    if (onGetStarted) {
      onGetStarted();
      return;
    }
    window.location.hash = "#login";
  };

  return (
    <section
      className="partners"
      id="for-partners"
      aria-labelledby="partners-heading"
    >
      <div className="partners__inner">
        <div className="partners__overview">
          <h2 id="partners-heading" className="partners__title">
            Built for parking partners
          </h2>

          <p className="partners__subtitle">
            Turn unused private spaces or commercial facilities into steady
            income with admin-verified listings, real-time slot management, and
            transparent weekly payouts.
          </p>

          <div className="partners__stats">
            {PARTNER_STATS.map((stat) => (
              <div key={stat.id} className="partner-stat">
                <span
                  className={`partner-stat__value ${stat.accent ? "partner-stat__value--accent" : ""
                    }`}
                >
                  {stat.value}
                </span>
                <span className="partner-stat__label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="partners__grid">
          {PARTNER_BENEFITS.map((item) => (
            <article key={item.id} className="partner-card">
              <div className="partner-card__icon" aria-hidden="true">
                {item.icon}
              </div>
              <h3 className="partner-card__title">{item.title}</h3>
              <p className="partner-card__description">{item.description}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="partners__cta-row">
        <button
          type="button"
          onClick={handleGetStarted}
          className="partners__cta"
        >
          Get Started
        </button>
      </div>
    </section>
  );
}
