import { useMemo, useState, type FormEvent } from "react";
import type { LoggedInUser } from "../../components/login/loginView";
import "../../components/login/login.css";
import "./ownerDash.css";

interface OwnerDashboardPageProps {
  user: LoggedInUser | null;
  onLogout: () => void;
  onBackHome: () => void;
  onOpenEarnings?: () => void;
}

type OwnerTab = "spaces" | "reservations" | "payouts";

interface ParkingSpaceItem {
  id: string;
  name: string;
  address: string;
  coords: string;
  category: "Basement" | "Surface Lot" | "Multi-Level Deck" | "EV Hub";
  totalSlots: number;
  occupiedSlots: number;
  hourlyRate: number;
  operatingHours: string;
  supportedVehicles: string;
  facilities: string;
  security: string;
  approvalStatus: "Approved" | "Pending Approval";
  isOpen: boolean;
}

interface OwnerReservationItem {
  bookingId: string;
  facilityName: string;
  slotCode: string;
  vehicleLabel: string;
  windowLabel: string;
  lockedRate: number;
  amount: number;
  status: "Upcoming" | "Checked-In" | "Completed" | "Overstay / Grace";
}

const INITIAL_SPACES: ParkingSpaceItem[] = [
  {
    id: "sp-1",
    name: "Hazratganj Basement B1",
    address: "MG Marg, Hazratganj, Lucknow",
    coords: "26.8505, 80.9462",
    category: "Basement",
    totalSlots: 8,
    occupiedSlots: 5,
    hourlyRate: 60,
    operatingHours: "06:00 AM – 11:30 PM",
    supportedVehicles: "2-Wheeler, 4-Wheeler (Sedan/SUV), EV",
    facilities: "Covered, EV Charger, Restroom",
    security: "24/7 CCTV, Guarded Entry",
    approvalStatus: "Approved",
    isOpen: true,
  },
  {
    id: "sp-2",
    name: "Gomti Nagar Courtyard Bay",
    address: "Vibhuti Khand, Gomti Nagar, Lucknow",
    coords: "26.8634, 81.0056",
    category: "Surface Lot",
    totalSlots: 10,
    occupiedSlots: 4,
    hourlyRate: 40,
    operatingHours: "24 Hours",
    supportedVehicles: "2-Wheeler, 4-Wheeler (Sedan/SUV)",
    facilities: "Well-Lit, Fast Exit",
    security: "ANPR Camera, Night Patrol",
    approvalStatus: "Approved",
    isOpen: true,
  },
];

const INITIAL_RESERVATIONS: OwnerReservationItem[] = [
  {
    bookingId: "PM-80492",
    facilityName: "Hazratganj Basement B1",
    slotCode: "B1-04",
    vehicleLabel: "UP 32 MX 4821",
    windowLabel: "10:00 AM – 12:00 PM (+15m grace)",
    lockedRate: 60,
    amount: 120,
    status: "Checked-In",
  },
  {
    bookingId: "PM-80525",
    facilityName: "Gomti Nagar Courtyard Bay",
    slotCode: "C2-05",
    vehicleLabel: "UP 32 CN 1904",
    windowLabel: "04:00 PM – 06:00 PM",
    lockedRate: 40,
    amount: 80,
    status: "Upcoming",
  },
];

export default function OwnerDashboardPage({
  user,
  onLogout,
  onBackHome,
  onOpenEarnings,
}: OwnerDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<OwnerTab>("spaces");
  const [spaces, setSpaces] = useState<ParkingSpaceItem[]>(INITIAL_SPACES);
  const [reservations, setReservations] =
    useState<OwnerReservationItem[]>(INITIAL_RESERVATIONS);

  const [showAddListing, setShowAddListing] = useState<boolean>(false);
  const [showSettlementDrawer, setShowSettlementDrawer] =
    useState<boolean>(false);
  const [verifyBookingId, setVerifyBookingId] = useState<string>("");
  const [statusBanner, setStatusBanner] = useState<string>("");

  // New parking listing form state (submitted for admin approval)
  const [newName, setNewName] = useState<string>("");
  const [newAddress, setNewAddress] = useState<string>("");
  const [newCoords, setNewCoords] = useState<string>("26.8467, 80.9462");
  const [newCategory, setNewCategory] =
    useState<ParkingSpaceItem["category"]>("Basement");
  const [newSlots, setNewSlots] = useState<number>(6);
  const [newRate, setNewRate] = useState<number>(50);
  const [newHours, setNewHours] = useState<string>("06:00 AM – 11:00 PM");
  const [newVehicles, setNewVehicles] = useState<string>(
    "2-Wheeler, 4-Wheeler (Sedan/SUV), EV",
  );
  const [newFacilities, setNewFacilities] = useState<string>("Covered, EV Bay");
  const [newSecurity, setNewSecurity] = useState<string>("CCTV, Attendant");

  // Payout & verification state
  const [bankAccountMasked, setBankAccountMasked] = useState<string>(
    "HDFC Bank •••• 4829 (IFSC: HDFC0001204)",
  );
  const [accountHolder, setAccountHolder] = useState<string>(
    user?.fullName || "ParkMate Partner",
  );
  const [editingBank, setEditingBank] = useState<boolean>(false);

  const ownerLabel = user?.fullName || user?.email || "owner@parkmate.app";

  const occupancySummary = useMemo(() => {
    const activeSpaces = spaces.filter((s) => s.isOpen);
    const totalCap = activeSpaces.reduce((acc, s) => acc + s.totalSlots, 0);
    const occupied = activeSpaces.reduce(
      (acc, s) => acc + Math.min(s.occupiedSlots, s.totalSlots),
      0,
    );
    const pct = totalCap > 0 ? Math.round((occupied / totalCap) * 100) : 0;
    return { totalCap, occupied, pct };
  }, [spaces]);

  // Weekly Mon-Sun earnings with 80% owner / 20% platform split
  const earningsSummary = useMemo(() => {
    const grossBookings = reservations.reduce((sum, r) => sum + r.amount, 0);
    const grossRevenue = grossBookings + 640; // includes weekly extensions/sessions
    const refundAdjustments = 40;
    const netGross = Math.max(0, grossRevenue - refundAdjustments);
    const commissionShare = Math.round(netGross * 0.2);
    const ownerNetShare = netGross - commissionShare;
    return {
      grossRevenue,
      refundAdjustments,
      commissionShare,
      ownerNetShare,
    };
  }, [reservations]);

  const handleToggleOpen = (id: string): void => {
    setSpaces((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isOpen: !s.isOpen } : s)),
    );
  };

  const handleAdjustSlots = (id: string, delta: number): void => {
    setSpaces((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextTotal = Math.max(1, s.totalSlots + delta);
        const nextOccupied = Math.min(s.occupiedSlots, nextTotal);
        return { ...s, totalSlots: nextTotal, occupiedSlots: nextOccupied };
      }),
    );
  };

  const handleUpdateRate = (id: string, nextRate: number): void => {
    if (Number.isNaN(nextRate) || nextRate < 10) return;
    setSpaces((prev) =>
      prev.map((s) => (s.id === id ? { ...s, hourlyRate: nextRate } : s)),
    );
    setStatusBanner(
      `Updated future hourly rate to ₹${nextRate}/hr. Existing confirmed bookings keep their locked rate.`,
    );
  };

  const handleCheckIn = (bookingId: string): void => {
    setReservations((prev) =>
      prev.map((r) =>
        r.bookingId === bookingId ? { ...r, status: "Checked-In" } : r,
      ),
    );
    setStatusBanner(`Verified check-in for Booking #${bookingId}.`);
  };

  const handleCheckOut = (bookingId: string): void => {
    const target = reservations.find((r) => r.bookingId === bookingId);
    setReservations((prev) =>
      prev.map((r) =>
        r.bookingId === bookingId ? { ...r, status: "Completed" } : r,
      ),
    );
    if (target) {
      setSpaces((prev) =>
        prev.map((s) =>
          s.name === target.facilityName
            ? { ...s, occupiedSlots: Math.max(0, s.occupiedSlots - 1) }
            : s,
        ),
      );
    }
    setStatusBanner(
      `Checked out Booking #${bookingId} and released slot back to inventory.`,
    );
  };

  const handleFlagOverstay = (bookingId: string): void => {
    setReservations((prev) =>
      prev.map((r) =>
        r.bookingId === bookingId ? { ...r, status: "Overstay / Grace" } : r,
      ),
    );
    setStatusBanner(
      `Flagged Booking #${bookingId} for 15-min grace / overstay tracking.`,
    );
  };

  const handleQuickVerifySubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const code = verifyBookingId.trim().toUpperCase();
    if (!code) return;
    const match = reservations.find((r) => r.bookingId.toUpperCase() === code);
    if (match) {
      handleCheckIn(match.bookingId);
      setVerifyBookingId("");
    } else {
      setStatusBanner(`No active reservation found matching "${code}".`);
    }
    setActiveTab("reservations");
  };

  const handleCreateListing = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!newName.trim() || !newAddress.trim()) return;

    const created: ParkingSpaceItem = {
      id: `sp-${Date.now()}`,
      name: newName.trim(),
      address: newAddress.trim(),
      coords: newCoords.trim() || "26.8467, 80.9462",
      category: newCategory,
      totalSlots: Math.max(1, Number(newSlots) || 1),
      occupiedSlots: 0,
      hourlyRate: Math.max(10, Number(newRate) || 40),
      operatingHours: newHours.trim() || "24 Hours",
      supportedVehicles: newVehicles.trim() || "4-Wheeler (Sedan/SUV)",
      facilities: newFacilities.trim() || "Standard Bay",
      security: newSecurity.trim() || "CCTV",
      approvalStatus: "Pending Approval",
      isOpen: false,
    };

    setSpaces((prev) => [created, ...prev]);
    setNewName("");
    setNewAddress("");
    setShowAddListing(false);
    setActiveTab("spaces");
    setStatusBanner(
      `Submitted "${created.name}" for admin approval before going live.`,
    );
  };

  return (
    <section className="pm-auth" aria-labelledby="owner-dash-heading">
      <div className="pm-dash pm-odash">
        {/* Top Overview & KPI Strip */}
        <div className="pm-dash__header">
          <div>
            <div className="pm-dash__badge">
              <span className="pm-auth__dot" aria-hidden="true" />
              <span>Parking Owner Dashboard</span>
            </div>
            <h1 id="owner-dash-heading" className="pm-dash__title">
              Facility & Operations Hub
            </h1>
            <p className="pm-dash__meta">
              Signed in as {ownerLabel} · Weekly Settlement Cycle: Mon–Sun
              (payout initiated following Monday)
            </p>
          </div>

          <div className="pm-dash__controls">
            <button
              type="button"
              onClick={() => {
                setShowAddListing((v) => !v);
                setActiveTab("spaces");
              }}
              className="pm-auth__submit pm-odash__cta"
            >
              + Add Parking Listing
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("reservations");
                document.getElementById("owner-verify-input")?.focus();
              }}
              className="pm-auth__secondary"
            >
              Verify Check-In / Check-Out
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenEarnings) {
                  onOpenEarnings();
                } else {
                  setShowSettlementDrawer((v) => !v);
                  setActiveTab("payouts");
                }
              }}
              className="pm-auth__secondary"
            >
              Earnings & Settlements
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="pm-auth__secondary"
            >
              Home
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="pm-auth__secondary"
            >
              Logout
            </button>
          </div>
        </div>

        {/* KPI Cards: Live Occupancy + Weekly 80/20 Earnings */}
        <div className="pm-dash__grid">
          <div className="pm-dash__card">
            <span className="pm-dash__card-label">Live Slot Occupancy</span>
            <strong className="pm-dash__card-value">
              {occupancySummary.occupied} / {occupancySummary.totalCap} slots
            </strong>
            <span className="pm-dash__card-sub">
              {occupancySummary.pct}% utilized across active spaces
            </span>
          </div>

          <div className="pm-dash__card">
            <span className="pm-dash__card-label">
              Weekly Gross Revenue (Mon–Sun)
            </span>
            <strong className="pm-dash__card-value">
              ₹{earningsSummary.grossRevenue}
            </strong>
            <span className="pm-dash__card-sub">
              Refund/dispute adj: -₹{earningsSummary.refundAdjustments}
            </span>
          </div>

          <div className="pm-dash__card">
            <span className="pm-dash__card-label">
              ParkMate Commission (20%)
            </span>
            <strong className="pm-dash__card-value">
              ₹{earningsSummary.commissionShare}
            </strong>
            <span className="pm-dash__card-sub">
              Platform fee on net bookings & extensions
            </span>
          </div>

          <div className="pm-dash__card">
            <span className="pm-dash__card-label">
              Net Owner Share (80%) · Pending
            </span>
            <strong className="pm-dash__card-value pm-odash__green">
              ₹{earningsSummary.ownerNetShare}
            </strong>
            <span className="pm-dash__card-sub">
              Next payout: Monday after Sun close
            </span>
          </div>
        </div>

        {statusBanner && (
          <p className="pm-odash__notice" role="status">
            {statusBanner}
          </p>
        )}

        {/* Inline Add Parking Listing Form (Admin Approval Queue) */}
        {showAddListing && (
          <form onSubmit={handleCreateListing} className="pm-odash__panel">
            <div className="pm-odash__panel-head">
              <h2 className="pm-odash__heading">
                Add Parking Listing (Submitted for Admin Approval)
              </h2>
              <button
                type="button"
                onClick={() => setShowAddListing(false)}
                className="pm-odash__btn"
              >
                Close
              </button>
            </div>

            <div className="pm-odash__form-grid">
              <input
                type="text"
                required
                placeholder="Facility Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="pm-auth__input"
              />
              <input
                type="text"
                required
                placeholder="Full Street Address"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="pm-auth__input"
              />
              <input
                type="text"
                placeholder="Map Coordinates (lat, lng)"
                value={newCoords}
                onChange={(e) => setNewCoords(e.target.value)}
                className="pm-auth__input"
              />
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as ParkingSpaceItem["category"])
                }
                className="pm-odash__select"
              >
                <option value="Basement">Basement</option>
                <option value="Surface Lot">Surface Lot</option>
                <option value="Multi-Level Deck">Multi-Level Deck</option>
                <option value="EV Hub">EV Hub</option>
              </select>
              <input
                type="number"
                min={1}
                placeholder="Total Slot Capacity"
                value={newSlots}
                onChange={(e) => setNewSlots(Number(e.target.value))}
                className="pm-auth__input"
              />
              <input
                type="number"
                min={10}
                placeholder="Hourly Charge (₹)"
                value={newRate}
                onChange={(e) => setNewRate(Number(e.target.value))}
                className="pm-auth__input"
              />
              <input
                type="text"
                placeholder="Operating Hours"
                value={newHours}
                onChange={(e) => setNewHours(e.target.value)}
                className="pm-auth__input"
              />
              <input
                type="text"
                placeholder="Supported Vehicle Types"
                value={newVehicles}
                onChange={(e) => setNewVehicles(e.target.value)}
                className="pm-auth__input"
              />
              <input
                type="text"
                placeholder="Facilities / Amenities"
                value={newFacilities}
                onChange={(e) => setNewFacilities(e.target.value)}
                className="pm-auth__input"
              />
              <input
                type="text"
                placeholder="Security Arrangements"
                value={newSecurity}
                onChange={(e) => setNewSecurity(e.target.value)}
                className="pm-auth__input"
              />
            </div>

            <div className="pm-odash__form-actions">
              <button
                type="submit"
                className="pm-auth__submit pm-odash__submit-sm"
              >
                Submit for Admin Approval
              </button>
            </div>
          </form>
        )}

        {/* Section Tabs */}
        <div
          className="pm-odash__tabs"
          role="tablist"
          aria-label="Owner dashboard sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "spaces"}
            onClick={() => setActiveTab("spaces")}
            className={`pm-odash__tab ${activeTab === "spaces" ? "pm-odash__tab--active" : ""
              }`}
          >
            My Parking Spaces & Capacity
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "reservations"}
            onClick={() => setActiveTab("reservations")}
            className={`pm-odash__tab ${activeTab === "reservations" ? "pm-odash__tab--active" : ""
              }`}
          >
            Reservations & Check-In / Check-Out Queue
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "payouts"}
            onClick={() => setActiveTab("payouts")}
            className={`pm-odash__tab ${activeTab === "payouts" ? "pm-odash__tab--active" : ""
              }`}
          >
            Owner Verification & Payout Settings
          </button>
        </div>

        {/* Tab 1: My Parking Spaces & Capacity */}
        {activeTab === "spaces" && (
          <div className="pm-odash__panel">
            <h2 className="pm-odash__heading">My Parking Spaces & Capacity</h2>
            <div className="pm-odash__list">
              {spaces.map((space) => (
                <div key={space.id} className="pm-odash__row">
                  <div className="pm-odash__row-main">
                    <div className="pm-odash__row-top">
                      <strong className="pm-odash__row-title">
                        {space.name}
                      </strong>
                      <span className="pm-odash__tag">
                        {space.approvalStatus}
                      </span>
                      <span className="pm-odash__tag">{space.category}</span>
                      <span className="pm-odash__tag">
                        {space.isOpen ? "Open" : "Paused"}
                      </span>
                    </div>
                    <p className="pm-odash__row-meta">
                      {space.address} ({space.coords}) · {space.operatingHours}
                    </p>
                    <p className="pm-odash__row-meta">
                      Slots: {space.occupiedSlots}/{space.totalSlots} occupied ·
                      Vehicles: {space.supportedVehicles} · {space.facilities} ·{" "}
                      {space.security}
                    </p>
                  </div>

                  <div className="pm-odash__row-actions">
                    <button
                      type="button"
                      onClick={() => handleAdjustSlots(space.id, -1)}
                      className="pm-odash__btn"
                      title="Decrease slot capacity"
                    >
                      - Slot
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustSlots(space.id, 1)}
                      className="pm-odash__btn"
                      title="Increase slot capacity"
                    >
                      + Slot
                    </button>
                    <label className="pm-odash__rate-inline">
                      <span>₹/hr</span>
                      <input
                        type="number"
                        min={10}
                        value={space.hourlyRate}
                        onChange={(e) =>
                          handleUpdateRate(space.id, Number(e.target.value))
                        }
                        className="pm-odash__rate-input"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggleOpen(space.id)}
                      className="pm-odash__btn pm-odash__btn--accent"
                    >
                      {space.isOpen ? "Pause" : "Go Live"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Reservations & Check-In / Check-Out Queue */}
        {activeTab === "reservations" && (
          <div className="pm-odash__panel">
            <h2 className="pm-odash__heading">
              Reservations & Check-In / Check-Out Queue
            </h2>

            <form
              onSubmit={handleQuickVerifySubmit}
              className="pm-odash__verify-bar"
            >
              <input
                id="owner-verify-input"
                type="text"
                placeholder="Enter Booking ID to verify arrival (e.g. PM-80525)"
                value={verifyBookingId}
                onChange={(e) => setVerifyBookingId(e.target.value)}
                className="pm-auth__input"
              />
              <button
                type="submit"
                className="pm-auth__submit pm-odash__submit-sm"
              >
                Verify Arrival
              </button>
            </form>

            <div className="pm-odash__list">
              {reservations.map((res) => (
                <div key={res.bookingId} className="pm-odash__row">
                  <div className="pm-odash__row-main">
                    <div className="pm-odash__row-top">
                      <strong className="pm-odash__row-title">
                        #{res.bookingId} · {res.facilityName}
                      </strong>
                      <span className="pm-odash__tag">Slot {res.slotCode}</span>
                      <span className="pm-odash__tag">{res.status}</span>
                    </div>
                    <p className="pm-odash__row-meta">
                      Vehicle: {res.vehicleLabel} · {res.windowLabel} · Locked
                      rate: ₹{res.lockedRate}/hr · Total: ₹{res.amount}
                    </p>
                  </div>

                  <div className="pm-odash__row-actions">
                    {res.status === "Upcoming" && (
                      <button
                        type="button"
                        onClick={() => handleCheckIn(res.bookingId)}
                        className="pm-odash__btn pm-odash__btn--accent"
                      >
                        Confirm Check-In
                      </button>
                    )}
                    {res.status !== "Completed" && (
                      <button
                        type="button"
                        onClick={() => handleCheckOut(res.bookingId)}
                        className="pm-odash__btn"
                      >
                        Confirm Check-Out
                      </button>
                    )}
                    {res.status === "Checked-In" && (
                      <button
                        type="button"
                        onClick={() => handleFlagOverstay(res.bookingId)}
                        className="pm-odash__btn"
                      >
                        Flag Grace/Overstay
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Owner Verification, Payout Settings & Weekly Settlement Breakdown */}
        {activeTab === "payouts" && (
          <div className="pm-odash__panel">
            <h2 className="pm-odash__heading">
              Owner Verification & Payout Settings
            </h2>

            <div className="pm-odash__row">
              <div className="pm-odash__row-main">
                <div className="pm-odash__row-top">
                  <strong className="pm-odash__row-title">
                    KYC & Account Verification: Verified
                  </strong>
                  <span className="pm-odash__tag">Mon–Sun Cycle</span>
                </div>
                <p className="pm-odash__row-meta">
                  Account Holder: {accountHolder} · Bank: {bankAccountMasked}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBank((v) => !v)}
                className="pm-odash__btn"
              >
                {editingBank ? "Done" : "Update Bank"}
              </button>
            </div>

            {editingBank && (
              <div className="pm-odash__bank-edit">
                <input
                  type="text"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="Account Holder Name"
                  className="pm-auth__input"
                />
                <input
                  type="text"
                  value={bankAccountMasked}
                  onChange={(e) => setBankAccountMasked(e.target.value)}
                  placeholder="Bank Account & IFSC"
                  className="pm-auth__input"
                />
              </div>
            )}

            <h3 className="pm-odash__subheading">
              Weekly Earnings & Settlement Breakdown (Mon–Sun)
            </h3>
            <div className="pm-odash__settlement-box">
              <div className="pm-odash__settle-line">
                <span>Gross Bookings & 15-Min Extensions</span>
                <strong>₹{earningsSummary.grossRevenue}</strong>
              </div>
              <div className="pm-odash__settle-line">
                <span>Refunds & Dispute Adjustments</span>
                <strong>-₹{earningsSummary.refundAdjustments}</strong>
              </div>
              <div className="pm-odash__settle-line">
                <span>ParkMate Platform Commission (20%)</span>
                <strong>-₹{earningsSummary.commissionShare}</strong>
              </div>
              <div className="pm-odash__settle-line pm-odash__settle-total">
                <span>Net Owner Payout (80% · Initiated Monday)</span>
                <strong className="pm-odash__green">
                  ₹{earningsSummary.ownerNetShare}
                </strong>
              </div>
              {showSettlementDrawer && (
                <p className="pm-odash__row-meta">
                  Previous cycle (Mon–Sun): Settled and paid out on Monday.
                  Current cycle accrues through Sunday 11:59 PM.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
