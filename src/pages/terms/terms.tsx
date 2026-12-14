import "./terms.css";

interface TermsPageProps {
  onBack?: () => void;
}

export default function TermsPage({ onBack }: TermsPageProps) {
  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    window.history.back();
  };

  return (
    <section className="pm-terms" aria-labelledby="terms-heading">
      <div className="pm-terms__container">
        <div className="pm-terms__top">
          <button type="button" onClick={handleBack} className="pm-terms__back">
            ← Back
          </button>
          <span className="pm-terms__badge">ParkMate Terms of Service</span>
        </div>

        <header className="pm-terms__header">
          <h1 id="terms-heading" className="pm-terms__title">
            Terms of Service
          </h1>
          <p className="pm-terms__lead">
            These Terms of Service govern access to and use of ParkMate, a
            web-based smart parking reservation and management platform
            connecting customers with verified private and commercial parking
            providers.
          </p>
        </header>

        <div className="pm-terms__sections">
          <article className="pm-terms__section">
            <h2>1. Platform Overview &amp; Scope</h2>
            <p>
              ParkMate enables users to discover nearby parking facilities,
              check slot availability for a specific date and time, reserve
              parking in advance, complete online payments, and navigate to
              booked locations. Property owners and commercial operators may
              list parking spaces to generate income subject to verification and
              platform rules.
            </p>
          </article>

          <article className="pm-terms__section">
            <h2>2. User Roles &amp; Responsibilities</h2>
            <ul>
              <li>
                <strong>Customers:</strong> Maintain accurate account and
                vehicle details, select compatible vehicle types and valid
                dates/times, complete online payments, adhere to reservation
                windows and grace periods, and leave accurate reviews.
              </li>
              <li>
                <strong>Parking Owners:</strong> Submit accurate verification
                and payout details, provide truthful facility information,
                coordinates, capacity, rates, operating hours, photos, and
                security details, confirm check-in and check-out, and maintain
                listed availability.
              </li>
              <li>
                <strong>Administrators:</strong> Verify parking owners, approve
                or reject submitted listings, monitor bookings, transactions,
                and platform revenue, handle complaints, refunds, and disputes,
                and oversee weekly settlements and operational integrity.
              </li>
            </ul>
          </article>

          <article className="pm-terms__section">
            <h2>3. Facility Listings, Discovery &amp; Navigation</h2>
            <p>
              Owners submit facility name, address, map coordinates, category,
              slot capacity, supported vehicle types, hourly rates, operating
              hours, photographs, amenities, and security arrangements. Listings
              become available for reservations only after administrative
              verification and approval.
            </p>
            <p>
              Customers search by destination, arrival date and time, duration,
              and vehicle type using map and list views. Map discovery, distance
              and travel-time estimates, route visualization, and turn-by-turn
              navigation rely on mapping and routing services (including React
              Leaflet, OpenStreetMap, routing services, and Google Maps
              integration) and may vary based on GPS permissions, traffic, or
              network conditions.
            </p>
          </article>

          <article className="pm-terms__section">
            <h2>
              4. Reservations, Check-In, Check-Out &amp; Availability Rules
            </h2>
            <p>
              When a customer requests a reservation, ParkMate checks compatible
              slot availability across existing bookings, requested timings,
              capacity, vehicle compatibility, operating hours, grace periods,
              and extensions, and temporarily holds a slot during payment
              processing. Upon payment verification, a booking confirmation is
              issued with a booking ID, facility and slot details, arrival and
              departure times, payment summary, and navigation access.
            </p>
            <ul>
              <li>
                <strong>No Double Booking &amp; Timing Rules:</strong>{" "}
                Overlapping reservations on the same slot are prevented through
                validation and database constraints. Reservations for past
                dates, closed operating hours, or unsupported vehicle types are
                rejected, and simultaneous conflicting requests are resolved
                transactionally.
              </li>
              <li>
                <strong>Payment Failure &amp; Arrivals:</strong> If payment
                fails, temporary holds are released. Confirmed bookings lock in
                the agreed rate even if owner charges change later. Late
                arrivals retain the original departure time, while early
                arrivals are subject to availability and owner approval.
              </li>
              <li>
                <strong>Check-In &amp; Check-Out:</strong> Owners verify the
                booking ID and confirm check-in upon arrival, and confirm
                check-out once the vehicle leaves so the slot can be released
                and the booking marked completed.
              </li>
            </ul>
          </article>

          <article className="pm-terms__section">
            <h2>5. Grace Period, Extensions &amp; Notifications</h2>
            <p>
              A complimentary <strong>15-minute grace period</strong> applies
              after the scheduled departure time (for example, a 10:00 AM to
              12:00 PM reservation includes a grace window until 12:15 PM),
              during which the slot remains reserved at no additional charge.
              Departing within the grace period incurs no extra fee; exceeding
              it may be recorded as an overstay with notice to the owner.
            </p>
            <p>
              Customers may request booking extensions in{" "}
              <strong>15-minute increments</strong>, priced proportionally to
              the facility&apos;s hourly rate (for example, at ₹60/hr: ₹15 for
              15 minutes, ₹30 for 30 minutes, ₹60 for 60 minutes, and ₹120 for
              120 minutes). Extensions are approved only if the added time and
              any applicable grace period do not conflict with upcoming
              reservations and payment succeeds; if an extension request is
              rejected or payment fails, the original reservation remains
              unchanged.
            </p>
            <p>
              ParkMate may send notifications regarding upcoming bookings,
              approaching departure, extension options, grace period start and
              expiry, payment status, confirmations, and cancellations.
            </p>
          </article>

          <article className="pm-terms__section">
            <h2>
              6. Revenue Split, Refunds, Disputes &amp; Weekly Settlements
            </h2>
            <p>
              ParkMate operates on a commission-based marketplace model
              applicable to both initial bookings and paid extensions. By
              default, the <strong>Parking Owner receives 80%</strong> and{" "}
              <strong>ParkMate retains 20%</strong> commission (for example, on
              a ₹500 booking, ₹400 goes to the owner and ₹100 is platform
              commission). Commission represents gross platform revenue before
              taxes, payment processing charges, and operational expenses, and
              existing bookings preserve their agreed terms if commission rates
              are later modified.
            </p>
            <ul>
              <li>
                <strong>Settlement Cycle:</strong> Earnings are calculated on a
                weekly <strong>Monday to Sunday</strong> cycle for eligible paid
                and completed bookings, with payouts initiated on the{" "}
                <strong>following Monday</strong> to the owner&apos;s verified
                bank account (for example, ₹10,000 gross weekly revenue yields
                ₹2,000 commission and ₹8,000 net owner settlement).
              </li>
              <li>
                <strong>Refunds, Disputes &amp; Payouts:</strong> Full refunds
                are excluded from eligible earnings, partial refunds adjust
                eligible earnings, disputed transactions may be withheld until
                resolved, bookings spanning into the following week are included
                after completion, and failed payouts are recorded for controlled
                retry without duplicating payouts.
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
