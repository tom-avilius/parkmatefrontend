import { useState, type MouseEvent } from "react";
import "./featured.css";

interface ParkingSpace {
  id: string;
  name: string;
  address: string;
  rate: string;
  availabilityLabel: string;
  availabilityTone: "green" | "amber";
  imageUrl: string;
  imageAlt: string;
  tags: string[];
  highlightTag: string;
  href: string;
}

interface FeaturedSpacesProps {
  onViewAllLocations?: () => void;
  onSelectSpace?: (space: ParkingSpace) => void;
}

const FEATURED_SPACES: ParkingSpace[] = [
  {
    id: "apex-garage",
    name: "Apex Downtown Garage",
    address: "420 Market St · 0.2 mi from Financial District",
    rate: "$6.50/hr",
    availabilityLabel: "14 spaces left",
    availabilityTone: "green",
    imageUrl:
      "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Multi-level concrete parking garage ramp with parked cars",
    tags: ["Covered", "24/7 Access"],
    highlightTag: "LPR Entry",
    href: "#space-apex",
  },
  {
    id: "voltgrid-hub",
    name: "VoltGrid Midtown Hub",
    address: "105 Pine Ave · 0.4 mi from Arts Center",
    rate: "$5.25/hr",
    availabilityLabel: "8 EV bays open",
    availabilityTone: "green",
    imageUrl:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80",
    imageAlt:
      "Electric vehicle charging port connected in a modern parking hub",
    tags: ["150kW Fast EV", "CCTV"],
    highlightTag: "Valet Option",
    href: "#space-voltgrid",
  },
  {
    id: "skyline-deck",
    name: "Skyline Terminal Deck",
    address: "Terminal 2 Express · 3 min walk to gates",
    rate: "$8.00/hr",
    availabilityLabel: "4 spaces left",
    availabilityTone: "amber",
    imageUrl:
      "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Parking structure with rows of parked vehicles",
    tags: ["Covered", "SUV Friendly"],
    highlightTag: "Shuttle",
    href: "#space-skyline",
  },
];

function SpaceImage({
  src,
  alt,
  label,
}: {
  src: string;
  alt: string;
  label: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="space-card__fallback" aria-label={alt}>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="space-card__image"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function FeaturedSpaces({
  onViewAllLocations,
  onSelectSpace,
}: FeaturedSpacesProps) {
  const handleViewAllClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!onViewAllLocations) return;
    event.preventDefault();
    onViewAllLocations();
  };

  const handleCardClick = (
    event: MouseEvent<HTMLAnchorElement>,
    space: ParkingSpace,
  ): void => {
    if (!onSelectSpace) return;
    event.preventDefault();
    onSelectSpace(space);
  };

  return (
    <section
      className="featured"
      id="find-parking"
      aria-labelledby="featured-heading"
    >
      <div className="featured__inner">
        <div className="featured__header">
          <div>
            <h2 id="featured-heading" className="featured__title">
              Featured parking spaces
            </h2>
            <p className="featured__subtitle">
              Real-time bay counts and guaranteed hourly pricing in high-demand
              districts.
            </p>
          </div>

          <a
            href="#all-locations"
            onClick={handleViewAllClick}
            className="featured__all-link"
          >
            <span>View all 128 locations</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="featured__grid">
          {FEATURED_SPACES.map((space) => (
            <a
              key={space.id}
              href={space.href}
              onClick={(e) => handleCardClick(e, space)}
              className="space-card"
            >
              <div className="space-card__media">
                <SpaceImage
                  src={space.imageUrl}
                  alt={space.imageAlt}
                  label={space.name}
                />

                <span
                  className={`space-card__badge space-card__badge--${space.availabilityTone}`}
                >
                  <span className="space-card__badge-dot" aria-hidden="true" />
                  <span>{space.availabilityLabel}</span>
                </span>

                <span className="space-card__rate">{space.rate}</span>
              </div>

              <div className="space-card__body">
                <h3 className="space-card__name">{space.name}</h3>

                <p className="space-card__address">
                  <span className="space-card__pin" aria-hidden="true">
                    ◎
                  </span>
                  <span>{space.address}</span>
                </p>

                <div className="space-card__tags">
                  {space.tags.map((tag) => (
                    <span key={tag} className="space-card__tag">
                      {tag}
                    </span>
                  ))}
                  <span className="space-card__tag space-card__tag--highlight">
                    {space.highlightTag}
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
