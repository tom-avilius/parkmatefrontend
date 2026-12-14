import { useEffect, useState } from "react";
import "../../components/login/loginView.tsx";
import "./customerOverview.css";

export interface ActiveBookingOverview {
  bookingId: string;
  facilityName: string;
  address: string;
  slotCode: string;
  vehicleLabel: string;
  vehicleType: string;
  arrivalLabel: string;
  scheduledDepartureMs: number;
  departureLabel: string;
  hourlyRate: number;
  status: "Upcoming" | "Active" | "Grace Period" | "Overstay";
  mapsUrl?: string;
}

interface CustomerOverviewProps {
  displayName: string;
  booking: ActiveBookingOverview | null;
  onExtendBooking: (booking: ActiveBookingOverview) => void;
  onNavigateBooking: (booking: ActiveBookingOverview) => void;
  onFindParking: () => void;
  onLogout: () => void;
}

const GRACE_WINDOW_MS = 15 * 60 * 1000;

function formatDuration(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSeconds = Math.floor(clamped / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function CustomerOverview({
  displayName,
  booking,
  onExtendBooking,
  onNavigateBooking,
  onFindParking,
  onLogout,
}: CustomerOverviewProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const graceEndsMs = booking
    ? booking.scheduledDepartureMs + GRACE_WINDOW_MS
    : 0;

  const isInGraceWindow =
    Boolean(booking) &&
    nowMs >= (booking?.scheduledDepartureMs ?? 0) &&
    nowMs <= graceEndsMs;

  const isOverstay = Boolean(booking) && nowMs > graceEndsMs;

  const graceRemainingLabel = formatDuration(graceEndsMs - nowMs);
  const overstayElapsedLabel = formatDuration(nowMs - graceEndsMs);

  const graceEndFormatted = booking
    ? new Date(graceEndsMs).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
    : "--:--";

  const statusText = !booking
    ? "No Active Session"
    : isOverstay
      ? "Overstay Alert"
      : isInGraceWindow
        ? "15m Grace Window"
        : booking.status;

  const statusModifier = !booking
    ? "pm-cov__status--idle"
    : isOverstay
      ? "pm-cov__status--alert"
      : isInGraceWindow
        ? "pm-cov__status--grace"
        : "pm-cov__status--active";

  return (
    <div className="pm-cov">
      <div className="pm-dash__header">
        <div>
          <div className="pm-dash__badge">
            <span className="pm-auth__dot" aria-hidden="true" />
            <span>Customer Dashboard</span>
          </div>
          <h1 className="pm-dash__title">Driver Overview</h1>
          <p className="pm-dash__meta">Signed in as {displayName}</p>
        </div>

        <div className="pm-dash__controls">
          <button
            type="button"
            onClick={onFindParking}
            className="pm-auth__submit"
          >
            Find Parking
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="pm-auth__secondary pm-auth__secondary--muted"
          >
            Logout
          </button>
        </div>
      </div>

      {booking ? (
        <div
          className={`pm-cov__banner ${isOverstay
              ? "pm-cov__banner--overstay"
              : isInGraceWindow
                ? "pm-cov__banner--grace"
                : ""
            }`}
          role="region"
          aria-label="Active reservation session"
        >
          <div className="pm-cov__banner-top">
            <div>
              <div className="pm-cov__id-row">
                <span className="pm-cov__booking-id">
                  Booking #{booking.bookingId}
                </span>
                <span className={`pm-cov__status ${statusModifier}`}>
                  {statusText}
                </span>
              </div>
              <h2 className="pm-cov__facility">{booking.facilityName}</h2>
              <p className="pm-cov__address">{booking.address}</p>
            </div>

            <div className="pm-cov__actions">
              <button
                type="button"
                onClick={() => onExtendBooking(booking)}
                className="pm-auth__submit pm-cov__action-btn"
              >
                Extend Booking
              </button>
              <button
                type="button"
                onClick={() => onNavigateBooking(booking)}
                className="pm-auth__secondary pm-cov__action-btn"
              >
                Navigate (Directions)
              </button>
              <button
                type="button"
                onClick={onFindParking}
                className="pm-auth__secondary pm-auth__secondary--muted pm-cov__action-btn"
              >
                Find Parking
              </button>
            </div>
          </div>

          <div className="pm-cov__meta-grid">
            <div className="pm-cov__cell">
              <span className="pm-cov__label">Allocated Slot</span>
              <strong className="pm-cov__value pm-cov__value--accent">
                {booking.slotCode}
              </strong>
              <span className="pm-cov__sub">₹{booking.hourlyRate}/hr</span>
            </div>

            <div className="pm-cov__cell">
              <span className="pm-cov__label">Vehicle</span>
              <strong className="pm-cov__value">{booking.vehicleLabel}</strong>
              <span className="pm-cov__sub">{booking.vehicleType}</span>
            </div>

            <div className="pm-cov__cell">
              <span className="pm-cov__label">Arrival → Departure</span>
              <strong className="pm-cov__value">
                {booking.arrivalLabel} → {booking.departureLabel}
              </strong>
              <span className="pm-cov__sub">
                Grace ends at {graceEndFormatted}
              </span>
            </div>

            <div className="pm-cov__cell">
              <span className="pm-cov__label">
                {isOverstay
                  ? "Grace Exceeded By"
                  : isInGraceWindow
                    ? "Complimentary Grace Left"
                    : "Post-Departure Grace"}
              </span>
              <strong
                className={`pm-cov__value ${isOverstay
                    ? "pm-cov__value--danger"
                    : isInGraceWindow
                      ? "pm-cov__value--warn"
                      : ""
                  }`}
              >
                {isOverstay
                  ? `+${overstayElapsedLabel}`
                  : isInGraceWindow
                    ? graceRemainingLabel
                    : "15:00 window"}
              </strong>
              <span className="pm-cov__sub">
                {isOverstay
                  ? "Overstay recorded — extend or vacate now"
                  : isInGraceWindow
                    ? "Slot held free until grace window closes"
                    : "15 mins free after scheduled departure"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="pm-cov__banner pm-cov__banner--empty">
          <div>
            <h2 className="pm-cov__facility">No active or upcoming booking</h2>
            <p className="pm-cov__address">
              Search nearby facilities by date, time, price, and vehicle type to
              reserve a slot.
            </p>
          </div>
          <div className="pm-cov__actions">
            <button
              type="button"
              onClick={onFindParking}
              className="pm-auth__submit pm-cov__action-btn"
            >
              Find Parking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
