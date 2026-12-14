import { useEffect, useState, type FormEvent } from "react";
import type { LoggedInUser } from "../../components/login/loginView";
import CustomerOverview, {
  type ActiveBookingOverview,
} from "../../components/custDash/custOverview";
import type { ParkingFacility } from "../findParking/findParking";
import "../../components/login/login.css";
import "./customerDash.css";

interface CustomerDashboardPageProps {
  user: LoggedInUser | null;
  onLogout: () => void;
  onFindParking: () => void;
  newlyReservedFacility?: ParkingFacility | null;
  onConsumeReservedFacility?: () => void;
}

type CustomerTab = "bookings" | "history" | "vehicles";

interface BookingRecord {
  id: string;
  facilityName: string;
  slotCode: string;
  timeWindow: string;
  amountPaid: number;
  status: "Active" | "Upcoming" | "Completed" | "Refunded";
  rated?: boolean;
}

interface SavedVehicle {
  id: string;
  plate: string;
  model: string;
  vehicleType: "2-Wheeler" | "4-Wheeler (Sedan/SUV)" | "EV";
}

const INITIAL_BOOKING: ActiveBookingOverview = {
  bookingId: "PM-80492",
  facilityName: "Hazratganj Basement B1",
  address: "MG Marg, Hazratganj, Lucknow",
  slotCode: "B1-04",
  vehicleLabel: "UP 32 MX 4821",
  vehicleType: "4-Wheeler (Sedan/SUV)",
  arrivalLabel: "10:00 AM",
  scheduledDepartureMs: Date.now() + 25 * 60 * 1000,
  departureLabel: "12:00 PM",
  hourlyRate: 60,
  status: "Active",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=26.8505,80.9462",
};

const INITIAL_UPCOMING: BookingRecord[] = [
  {
    id: "PM-80518",
    facilityName: "Gomti Nagar Courtyard Bay",
    slotCode: "C2-02",
    timeWindow: "Tomorrow · 09:00 AM – 11:30 AM",
    amountPaid: 75,
    status: "Upcoming",
  },
];

const INITIAL_HISTORY: BookingRecord[] = [
  {
    id: "PM-80340",
    facilityName: "Hazratganj Basement B1",
    slotCode: "B1-09",
    timeWindow: "Last Week · 02:00 PM – 04:00 PM",
    amountPaid: 120,
    status: "Completed",
    rated: false,
  },
  {
    id: "PM-80211",
    facilityName: "Alambagh Metro Plaza",
    slotCode: "M1-14",
    timeWindow: "2 Weeks Ago · 11:00 AM – 12:00 PM",
    amountPaid: 40,
    status: "Refunded",
    rated: true,
  },
];

const INITIAL_VEHICLES: SavedVehicle[] = [
  {
    id: "veh-1",
    plate: "UP 32 MX 4821",
    model: "Honda City",
    vehicleType: "4-Wheeler (Sedan/SUV)",
  },
];

export default function CustomerDashboardPage({
  user,
  onLogout,
  onFindParking,
  newlyReservedFacility,
  onConsumeReservedFacility,
}: CustomerDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<CustomerTab>("bookings");
  const [activeBooking, setActiveBooking] =
    useState<ActiveBookingOverview | null>(INITIAL_BOOKING);
  const [upcomingBookings, setUpcomingBookings] =
    useState<BookingRecord[]>(INITIAL_UPCOMING);
  const [historyBookings, setHistoryBookings] =
    useState<BookingRecord[]>(INITIAL_HISTORY);
  const [vehicles, setVehicles] = useState<SavedVehicle[]>(INITIAL_VEHICLES);

  const [extensionIncrements, setExtensionIncrements] = useState<number>(1);
  const [feedbackMsg, setFeedbackMsg] = useState<string>("");

  const [newPlate, setNewPlate] = useState<string>("");
  const [newModel, setNewModel] = useState<string>("");
  const [newVehicleType, setNewVehicleType] = useState<
    SavedVehicle["vehicleType"]
  >("4-Wheeler (Sedan/SUV)");

  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(true);
  const [graceAlertsEnabled, setGraceAlertsEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (!newlyReservedFacility) return;

    const newBookingId = `PM-${Math.floor(80600 + Math.random() * 900)}`;
    const nextRecord: BookingRecord = {
      id: newBookingId,
      facilityName: newlyReservedFacility.name,
      slotCode: `S-${Math.floor(10 + Math.random() * 89)}`,
      timeWindow: "Today · Next Available Slot (1 hr)",
      amountPaid: newlyReservedFacility.hourlyRate,
      status: "Upcoming",
    };

    setUpcomingBookings((prev) => [nextRecord, ...prev]);
    setActiveTab("bookings");
    setFeedbackMsg(
      `Reserved slot at ${newlyReservedFacility.name} (#${newBookingId}, ₹${newlyReservedFacility.hourlyRate}/hr).`,
    );
    onConsumeReservedFacility?.();
  }, [newlyReservedFacility, onConsumeReservedFacility]);

  const displayName = user?.fullName || user?.email || "driver@parkmate.app";

  const extensionMinutes = extensionIncrements * 15;
  const extensionFee = activeBooking
    ? Math.round((activeBooking.hourlyRate * extensionMinutes) / 60)
    : 0;

  const handleExtendBooking = (booking: ActiveBookingOverview): void => {
    const addedMs = extensionMinutes * 60 * 1000;
    const nextDepartureMs = booking.scheduledDepartureMs + addedMs;
    const nextDepartureLabel = new Date(nextDepartureMs).toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    );

    setActiveBooking({
      ...booking,
      scheduledDepartureMs: nextDepartureMs,
      departureLabel: nextDepartureLabel,
      status: "Active",
    });
    setFeedbackMsg(
      `Extended #${booking.bookingId} by +${extensionMinutes} min (₹${extensionFee}). New departure: ${nextDepartureLabel}.`,
    );
  };

  const handleNavigateBooking = (booking: ActiveBookingOverview): void => {
    const url =
      booking.mapsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${booking.facilityName}${booking.address}`,
      )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCancelUpcoming = (id: string): void => {
    const cancelled = upcomingBookings.find((b) => b.id === id);
    setUpcomingBookings((prev) => prev.filter((b) => b.id !== id));
    if (cancelled) {
      setHistoryBookings((prev) => [
        { ...cancelled, status: "Refunded" },
        ...prev,
      ]);
      setFeedbackMsg(`Reservation #${id} cancelled and marked for refund.`);
    }
  };

  const handleMarkRated = (id: string): void => {
    setHistoryBookings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, rated: true } : item)),
    );
    setFeedbackMsg(`Thanks! Rating recorded for booking #${id}.`);
  };

  const handleAddVehicle = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const cleanPlate = newPlate.trim().toUpperCase();
    if (!cleanPlate) return;

    const added: SavedVehicle = {
      id: `veh-${Date.now()}`,
      plate: cleanPlate,
      model: newModel.trim() || "Registered Vehicle",
      vehicleType: newVehicleType,
    };

    setVehicles((prev) => [...prev, added]);
    setNewPlate("");
    setNewModel("");
    setFeedbackMsg(`Added vehicle ${cleanPlate} (${newVehicleType}).`);
  };

  return (
    <section className="pm-auth" aria-labelledby="customer-dash-heading">
      <div className="pm-dash">
        <CustomerOverview
          displayName={displayName}
          booking={activeBooking}
          onExtendBooking={handleExtendBooking}
          onNavigateBooking={handleNavigateBooking}
          onFindParking={onFindParking}
          onLogout={onLogout}
        />

        {activeBooking && (
          <div className="pm-cdash__ext-bar">
            <div className="pm-cdash__ext-info">
              <span className="pm-cdash__ext-title">
                15-Min Extension Increment
              </span>
              <span className="pm-cdash__ext-sub">
                Add +{extensionMinutes} min → ₹{extensionFee} (at ₹
                {activeBooking.hourlyRate}/hr)
              </span>
            </div>

            <div className="pm-cdash__ext-steps">
              {[1, 2, 4].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => setExtensionIncrements(inc)}
                  className={`pm-cdash__step-btn ${extensionIncrements === inc
                      ? "pm-cdash__step-btn--active"
                      : ""
                    }`}
                >
                  +{inc * 15}m
                </button>
              ))}
            </div>
          </div>
        )}

        {feedbackMsg && (
          <p className="pm-cdash__notice" role="status">
            {feedbackMsg}
          </p>
        )}

        <div
          className="pm-cdash__tabs"
          role="tablist"
          aria-label="Customer sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "bookings"}
            onClick={() => setActiveTab("bookings")}
            className={`pm-cdash__tab ${activeTab === "bookings" ? "pm-cdash__tab--active" : ""
              }`}
          >
            Active & Upcoming Bookings
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "history"}
            onClick={() => setActiveTab("history")}
            className={`pm-cdash__tab ${activeTab === "history" ? "pm-cdash__tab--active" : ""
              }`}
          >
            Booking History & Transactions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "vehicles"}
            onClick={() => setActiveTab("vehicles")}
            className={`pm-cdash__tab ${activeTab === "vehicles" ? "pm-cdash__tab--active" : ""
              }`}
          >
            Vehicles & Profile
          </button>
        </div>

        {activeTab === "bookings" && (
          <div className="pm-cdash__panel">
            <h2 className="pm-cdash__heading">Upcoming Reservations</h2>
            {upcomingBookings.length === 0 ? (
              <p className="pm-cdash__empty">No upcoming reservations.</p>
            ) : (
              <div className="pm-cdash__list">
                {upcomingBookings.map((item) => (
                  <div key={item.id} className="pm-cdash__row">
                    <div>
                      <div className="pm-cdash__row-top">
                        <strong className="pm-cdash__row-title">
                          {item.facilityName}
                        </strong>
                        <span className="pm-cdash__tag">#{item.id}</span>
                        <span className="pm-cdash__tag">{item.slotCode}</span>
                      </div>
                      <p className="pm-cdash__row-meta">
                        {item.timeWindow} · ₹{item.amountPaid} · {item.status}
                      </p>
                    </div>

                    <div className="pm-cdash__row-actions">
                      <button
                        type="button"
                        onClick={() => handleCancelUpcoming(item.id)}
                        className="pm-cdash__btn"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div className="pm-cdash__panel">
            <h2 className="pm-cdash__heading">
              Past Trips, Receipts & Reviews
            </h2>
            <div className="pm-cdash__list">
              {historyBookings.map((item) => (
                <div key={item.id} className="pm-cdash__row">
                  <div>
                    <div className="pm-cdash__row-top">
                      <strong className="pm-cdash__row-title">
                        {item.facilityName}
                      </strong>
                      <span className="pm-cdash__tag">#{item.id}</span>
                      <span className="pm-cdash__tag">{item.status}</span>
                    </div>
                    <p className="pm-cdash__row-meta">
                      {item.timeWindow} · Slot {item.slotCode} · Paid ₹
                      {item.amountPaid}
                    </p>
                  </div>

                  <div className="pm-cdash__row-actions">
                    {item.status === "Completed" && !item.rated ? (
                      <button
                        type="button"
                        onClick={() => handleMarkRated(item.id)}
                        className="pm-cdash__btn pm-cdash__btn--accent"
                      >
                        Rate Facility
                      </button>
                    ) : (
                      <span className="pm-cdash__muted-note">
                        {item.rated ? "Rated" : "Receipt ready"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "vehicles" && (
          <div className="pm-cdash__panel">
            <h2 className="pm-cdash__heading">Saved Vehicles</h2>
            <div className="pm-cdash__list">
              {vehicles.map((v) => (
                <div key={v.id} className="pm-cdash__row">
                  <div>
                    <strong className="pm-cdash__row-title">{v.plate}</strong>
                    <p className="pm-cdash__row-meta">
                      {v.model} · {v.vehicleType}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddVehicle}
              className="pm-cdash__vehicle-form"
            >
              <input
                type="text"
                required
                placeholder="Plate (e.g. UP 32 AB 1111)"
                value={newPlate}
                onChange={(e) => setNewPlate(e.target.value)}
                className="pm-auth__input"
              />
              <input
                type="text"
                placeholder="Model (e.g. Nexon EV)"
                value={newModel}
                onChange={(e) => setNewModel(e.target.value)}
                className="pm-auth__input"
              />
              <select
                value={newVehicleType}
                onChange={(e) =>
                  setNewVehicleType(
                    e.target.value as SavedVehicle["vehicleType"],
                  )
                }
                className="pm-cdash__select"
              >
                <option value="2-Wheeler">2-Wheeler</option>
                <option value="4-Wheeler (Sedan/SUV)">
                  4-Wheeler (Sedan/SUV)
                </option>
                <option value="EV">EV</option>
              </select>
              <button
                type="submit"
                className="pm-auth__submit pm-cdash__add-btn"
              >
                Add Vehicle
              </button>
            </form>

            <h2 className="pm-cdash__heading pm-cdash__heading--spaced">
              Notification Preferences
            </h2>
            <div className="pm-cdash__prefs">
              <label className="pm-cdash__check">
                <input
                  type="checkbox"
                  checked={remindersEnabled}
                  onChange={(e) => setRemindersEnabled(e.target.checked)}
                />
                <span>Upcoming reservation & departure reminders</span>
              </label>
              <label className="pm-cdash__check">
                <input
                  type="checkbox"
                  checked={graceAlertsEnabled}
                  onChange={(e) => setGraceAlertsEnabled(e.target.checked)}
                />
                <span>15-minute grace window & extension alerts</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
