import { useState, type FormEvent, type MouseEvent } from "react";
import "./hero.css";

export interface HeroSearchValues {
  pincode: string;
  date: string;
  arrival: string;
}

interface HeroProps {
  onFindParking?: (search: HeroSearchValues) => void;
  onNavigate?: (href: string) => void;
}

export default function Hero({ onFindParking, onNavigate }: HeroProps) {
  const [pincode, setPincode] = useState<string>("");
  const [date, setDate] = useState<string>("2026-12-14");
  const [arrival, setArrival] = useState<string>("09:00");
  const [statusMessage, setStatusMessage] = useState<string>("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const payload: HeroSearchValues = {
      pincode: pincode.trim(),
      date,
      arrival,
    };

    setStatusMessage(
      `Searching spots near ${payload.pincode || "Any pincode"} on ${payload.date} at ${payload.arrival}`,
    );

    onFindParking?.(payload);
  };

  const handleListSpaceClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate("#list-space");
  };

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__inner">
        <div className="hero__content">
          <div className="hero__badge">
            <span className="hero__dot" aria-hidden="true" />
            <span>18,400+ live spots across 42 metro hubs</span>
          </div>

          <h1 id="hero-heading" className="hero__title">
            Parking made effortless.
          </h1>

          <p className="hero__tagline">
            Reserve verified bays by pincode in seconds, skip ticket queues, and
            pull straight in with zero guesswork.
          </p>

          <form className="hero__search-card" onSubmit={handleSubmit}>
            <div className="hero__fields">
              <label className="hero__field">
                <span className="hero__label">Pincode</span>
                <div className="hero__input-wrap">
                  <span className="hero__pin" aria-hidden="true">
                    ◎
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="e.g. 226001"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="hero__input"
                  />
                </div>
              </label>

              <label className="hero__field">
                <span className="hero__label">Date</span>
                <div className="hero__input-wrap">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="hero__input"
                    required
                  />
                </div>
              </label>

              <label className="hero__field">
                <span className="hero__label">Arrival</span>
                <div className="hero__input-wrap">
                  <input
                    type="time"
                    value={arrival}
                    onChange={(e) => setArrival(e.target.value)}
                    className="hero__input"
                    required
                  />
                </div>
              </label>
            </div>

            <div className="hero__actions">
              <button type="submit" className="hero__btn hero__btn--primary">
                <span aria-hidden="true">⌕</span>
                <span>Find Parking</span>
              </button>

              <a
                href="#list-space"
                onClick={handleListSpaceClick}
                className="hero__btn hero__btn--secondary"
              >
                List Space
              </a>
            </div>

            {statusMessage && (
              <p className="hero__status" role="status">
                {statusMessage}
              </p>
            )}
          </form>
        </div>

        <div className="hero__media">
          <div className="hero__image-card">
            <img
              src="https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80"
              alt="Modern underground parking garage with warm lighting and open bays"
              className="hero__image"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
