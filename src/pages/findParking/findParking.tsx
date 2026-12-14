import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { HeroSearchValues } from "../../components/hero/hero";
import "../../components/login/login.css";
import "./findParking.css";

export interface ParkingFacility {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  hourlyRate: number;
  availableSlots: number;
  totalSlots: number;
  supportedVehicles: Array<"2-Wheeler" | "4-Wheeler (Sedan/SUV)" | "EV">;
  operatingHours: string;
  rating: number;
}

export interface ConfirmedReservation {
  bookingId: string;
  paymentId: string;
  paymentMethod: "UPI" | "Card" | "NetBanking";
  facility: ParkingFacility;
  slotCode: string;
  vehicleType: ParkingFacility["supportedVehicles"][number];
  vehiclePlate: string;
  hours: number;
  totalAmount: number;
  ownerShare: number;
  platformFee: number;
}

interface FindParkingPageProps {
  initialSearch?: HeroSearchValues | null;
  onBackDashboard: () => void;
  onReserveFacility?: (
    facility: ParkingFacility,
    confirmation?: ConfirmedReservation,
  ) => void;
}

type PaymentMethod = "UPI" | "Card" | "NetBanking";

const INITIAL_FACILITIES: ParkingFacility[] = [
  {
    id: "fac-1",
    name: "Hazratganj Basement B1",
    address: "MG Marg, Hazratganj, Lucknow",
    lat: 26.8505,
    lng: 80.9462,
    hourlyRate: 60,
    availableSlots: 3,
    totalSlots: 8,
    supportedVehicles: ["2-Wheeler", "4-Wheeler (Sedan/SUV)", "EV"],
    operatingHours: "06:00 AM – 11:30 PM",
    rating: 4.8,
  },
  {
    id: "fac-2",
    name: "Gomti Nagar Courtyard Bay",
    address: "Vibhuti Khand, Gomti Nagar, Lucknow",
    lat: 26.8634,
    lng: 81.0056,
    hourlyRate: 40,
    availableSlots: 5,
    totalSlots: 10,
    supportedVehicles: ["2-Wheeler", "4-Wheeler (Sedan/SUV)"],
    operatingHours: "24 Hours",
    rating: 4.6,
  },
  {
    id: "fac-3",
    name: "Alambagh Metro Plaza",
    address: "Kanpur Rd, Alambagh, Lucknow",
    lat: 26.8017,
    lng: 80.8965,
    hourlyRate: 30,
    availableSlots: 2,
    totalSlots: 12,
    supportedVehicles: ["2-Wheeler", "4-Wheeler (Sedan/SUV)", "EV"],
    operatingHours: "05:30 AM – 11:00 PM",
    rating: 4.4,
  },
];

export default function FindParkingPage({
  initialSearch,
  onBackDashboard,
  onReserveFacility,
}: FindParkingPageProps) {
  const [facilities, setFacilities] =
    useState<ParkingFacility[]>(INITIAL_FACILITIES);
  const [searchQuery, setSearchQuery] = useState<string>(
    () => initialSearch?.pincode ?? "",
  );
  const [vehicleFilter, setVehicleFilter] = useState<string>("ALL");
  const [maxRate, setMaxRate] = useState<number>(100);
  const [selectedId, setSelectedId] = useState<string>(
    INITIAL_FACILITIES[0].id,
  );
  const [reservedMsg, setReservedMsg] = useState<string>("");

  // Booking & payment portal state
  const [bookingTarget, setBookingTarget] = useState<ParkingFacility | null>(
    null,
  );
  const [step, setStep] = useState<"details" | "payment">("details");
  const [durationHours, setDurationHours] = useState<number>(2);
  const [selectedVehicleType, setSelectedVehicleType] = useState<
    ParkingFacility["supportedVehicles"][number]
  >("4-Wheeler (Sedan/SUV)");
  const [vehiclePlate, setVehiclePlate] = useState<string>("UP 32 MX 4821");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState<string>("driver@okaxis");
  const [cardNumber, setCardNumber] = useState<string>("4532 •••• •••• 8821");
  const [cardExpiry, setCardExpiry] = useState<string>("08/29");
  const [cardCvv, setCardCvv] = useState<string>("412");
  const [bankName, setBankName] = useState<string>("HDFC Bank");
  const [paymentError, setPaymentError] = useState<string>("");
  const [isPaying, setIsPaying] = useState<boolean>(false);

  const [latestConfirmation, setLatestConfirmation] =
    useState<ConfirmedReservation | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const filteredFacilities = useMemo(() => {
    return facilities.filter((fac) => {
      const matchesQuery =
        !searchQuery.trim() ||
        fac.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fac.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVehicle =
        vehicleFilter === "ALL" ||
        fac.supportedVehicles.includes(
          vehicleFilter as ParkingFacility["supportedVehicles"][number],
        );
      const matchesPrice = fac.hourlyRate <= maxRate;
      return matchesQuery && matchesVehicle && matchesPrice;
    });
  }, [facilities, searchQuery, vehicleFilter, maxRate]);

  const selectedFacility =
    filteredFacilities.find((f) => f.id === selectedId) ??
    filteredFacilities[0] ??
    null;

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [26.8467, 80.9462],
      zoom: 12,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    filteredFacilities.forEach((fac) => {
      const isSelected = selectedFacility?.id === fac.id;
      const marker = L.circleMarker([fac.lat, fac.lng], {
        radius: isSelected ? 11 : 8,
        color: "#07140b",
        weight: 2,
        fillColor: fac.availableSlots > 0 ? "#41e56f" : "#f05c5c",
        fillOpacity: 0.95,
      });

      marker.bindPopup(
        `<strong>${fac.name}</strong><br/>₹${fac.hourlyRate}/hr · ${fac.availableSlots}/${fac.totalSlots} slots free`,
      );

      marker.on("click", () => {
        setSelectedId(fac.id);
      });

      marker.addTo(layerGroup);
    });

    if (selectedFacility) {
      map.panTo([selectedFacility.lat, selectedFacility.lng], {
        animate: true,
      });
    }
  }, [filteredFacilities, selectedFacility]);

  const openReserveFlow = (fac: ParkingFacility): void => {
    if (fac.availableSlots <= 0) return;
    setSelectedId(fac.id);
    setBookingTarget(fac);
    setStep("details");
    setDurationHours(2);
    setSelectedVehicleType(fac.supportedVehicles[0] ?? "4-Wheeler (Sedan/SUV)");
    setPaymentError("");
  };

  const handleProceedToPayment = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!bookingTarget) return;
    setPaymentError("");
    setStep("payment");
  };

  const handleCompletePayment = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!bookingTarget || bookingTarget.availableSlots <= 0 || isPaying) return;

    if (paymentMethod === "UPI" && !upiId.includes("@")) {
      setPaymentError("Enter a valid UPI ID (e.g. name@okaxis).");
      return;
    }
    if (paymentMethod === "Card" && cardNumber.replace(/\s+/g, "").length < 8) {
      setPaymentError("Enter a valid card number.");
      return;
    }

    setPaymentError("");
    setIsPaying(true);

    const cleanHours = Math.max(1, Math.min(24, Number(durationHours) || 1));
    const totalAmount = bookingTarget.hourlyRate * cleanHours;
    const platformFee = Math.round(totalAmount * 0.2);
    const ownerShare = totalAmount - platformFee;
    const bookingId = `PM-${Math.floor(81000 + Math.random() * 8999)}`;
    const paymentId = `PAY-${Math.floor(900000 + Math.random() * 99999)}`;
    const slotPrefix = bookingTarget.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    const slotCode = `${slotPrefix || "S"}-${Math.floor(10 + Math.random() * 89)}`;

    setTimeout(() => {
      const updatedFacility: ParkingFacility = {
        ...bookingTarget,
        availableSlots: Math.max(0, bookingTarget.availableSlots - 1),
      };

      setFacilities((prev) =>
        prev.map((f) => (f.id === updatedFacility.id ? updatedFacility : f)),
      );

      const confirmation: ConfirmedReservation = {
        bookingId,
        paymentId,
        paymentMethod,
        facility: updatedFacility,
        slotCode,
        vehicleType: selectedVehicleType,
        vehiclePlate: vehiclePlate.trim().toUpperCase() || "UP 32 MX 4821",
        hours: cleanHours,
        totalAmount,
        ownerShare,
        platformFee,
      };

      setIsPaying(false);
      setLatestConfirmation(confirmation);
      setReservedMsg(
        `Paid ₹${totalAmount} via ${paymentMethod} (${paymentId}) · Booking #${bookingId} confirmed at ${updatedFacility.name} · Slot ${slotCode} (+15m free grace).`,
      );
      setBookingTarget(null);
      setStep("details");
      onReserveFacility?.(updatedFacility, confirmation);
    }, 450);
  };

  const cleanHoursPreview = Math.max(
    1,
    Math.min(24, Number(durationHours) || 1),
  );
  const totalPreview = bookingTarget
    ? bookingTarget.hourlyRate * cleanHoursPreview
    : 0;
  const feePreview = Math.round(totalPreview * 0.2);
  const ownerPreview = totalPreview - feePreview;

  return (
    <section className="pm-auth" aria-labelledby="find-parking-heading">
      <div className="pm-dash">
        <div className="pm-dash__header">
          <div>
            <div className="pm-dash__badge">
              <span className="pm-auth__dot" aria-hidden="true" />
              <span>Interactive Map & Discovery</span>
            </div>
            <h1 id="find-parking-heading" className="pm-dash__title">
              Find Parking Nearby
            </h1>
            <p className="pm-dash__meta">
              Click a map marker or parking card to inspect live slot counts and
              hourly rates.
            </p>
          </div>

          <div className="pm-dash__controls">
            <button
              type="button"
              onClick={onBackDashboard}
              className="pm-auth__secondary"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        <div className="pm-fp__filters">
          <input
            type="text"
            placeholder="Search area or facility (e.g. Hazratganj, Gomti Nagar)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pm-auth__input pm-fp__search"
          />

          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="pm-fp__select"
            aria-label="Filter by vehicle type"
          >
            <option value="ALL">All Vehicle Types</option>
            <option value="2-Wheeler">2-Wheeler</option>
            <option value="4-Wheeler (Sedan/SUV)">4-Wheeler (Sedan/SUV)</option>
            <option value="EV">EV</option>
          </select>

          <label className="pm-fp__rate-filter">
            <span>Max ₹{maxRate}/hr</span>
            <input
              type="range"
              min={20}
              max={120}
              step={10}
              value={maxRate}
              onChange={(e) => setMaxRate(Number(e.target.value))}
            />
          </label>
        </div>

        {reservedMsg && (
          <p className="pm-cdash__notice" role="status">
            {reservedMsg}
          </p>
        )}

        {latestConfirmation && (
          <div className="pm-fp__confirm-banner">
            <div>
              <strong className="pm-fp__card-title">
                Paid & Confirmed · #{latestConfirmation.bookingId} (
                {latestConfirmation.paymentId})
              </strong>
              <p className="pm-fp__card-meta">
                {latestConfirmation.facility.name} · Slot{" "}
                {latestConfirmation.slotCode} ·{" "}
                {latestConfirmation.vehiclePlate} · {latestConfirmation.hours}h
                · ₹{latestConfirmation.totalAmount} via{" "}
                {latestConfirmation.paymentMethod} (Owner ₹
                {latestConfirmation.ownerShare} / Fee ₹
                {latestConfirmation.platformFee}) · +15m grace
              </p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${latestConfirmation.facility.lat},${latestConfirmation.facility.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pm-fp__mini-cta"
            >
              Navigate
            </a>
          </div>
        )}

        {bookingTarget && step === "details" && (
          <form
            onSubmit={handleProceedToPayment}
            className="pm-fp__booking-box"
          >
            <div className="pm-fp__booking-head">
              <div>
                <strong className="pm-fp__card-title">
                  Reserve at {bookingTarget.name}
                </strong>
                <p className="pm-fp__card-meta">
                  {bookingTarget.address} · ₹{bookingTarget.hourlyRate}/hr ·{" "}
                  {bookingTarget.availableSlots} slots left
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                className="pm-fp__cancel-btn"
              >
                Cancel
              </button>
            </div>

            <div className="pm-fp__booking-fields">
              <label className="pm-fp__field">
                <span>Duration (Hours)</span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="pm-auth__input"
                  required
                />
              </label>

              <label className="pm-fp__field">
                <span>Vehicle Type</span>
                <select
                  value={selectedVehicleType}
                  onChange={(e) =>
                    setSelectedVehicleType(
                      e.target
                        .value as ParkingFacility["supportedVehicles"][number],
                    )
                  }
                  className="pm-fp__select"
                >
                  {bookingTarget.supportedVehicles.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="pm-fp__field">
                <span>Vehicle Number</span>
                <input
                  type="text"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  className="pm-auth__input"
                  required
                />
              </label>
            </div>

            <div className="pm-fp__booking-foot">
              <span className="pm-fp__total-text">
                Total: ₹{totalPreview} (Owner 80%: ₹{ownerPreview} · Fee 20%: ₹
                {feePreview})
              </span>
              <button
                type="submit"
                className="pm-auth__submit pm-fp__reserve-btn"
              >
                Continue to Payment
              </button>
            </div>
          </form>
        )}

        {bookingTarget && step === "payment" && (
          <form onSubmit={handleCompletePayment} className="pm-fp__booking-box">
            <div className="pm-fp__booking-head">
              <div>
                <strong className="pm-fp__card-title">
                  ParkMate Payment Portal · ₹{totalPreview}
                </strong>
                <p className="pm-fp__card-meta">
                  {bookingTarget.name} · {cleanHoursPreview}h ·{" "}
                  {vehiclePlate.toUpperCase()} · 15-min departure grace included
                </p>
              </div>
              <div className="pm-fp__pay-head-actions">
                <button
                  type="button"
                  onClick={() => setStep("details")}
                  className="pm-fp__cancel-btn"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBookingTarget(null);
                    setStep("details");
                  }}
                  className="pm-fp__cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </div>

            <div className="pm-fp__pay-methods" role="tablist">
              {(["UPI", "Card", "NetBanking"] as PaymentMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(m);
                    setPaymentError("");
                  }}
                  className={`pm-fp__method-btn ${paymentMethod === m ? "pm-fp__method-btn--active" : ""
                    }`}
                >
                  {m === "NetBanking" ? "Net Banking" : m}
                </button>
              ))}
            </div>

            {paymentMethod === "UPI" && (
              <div className="pm-fp__booking-fields">
                <label className="pm-fp__field">
                  <span>UPI ID / VPA</span>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okaxis"
                    className="pm-auth__input"
                    required
                  />
                </label>
              </div>
            )}

            {paymentMethod === "Card" && (
              <div className="pm-fp__booking-fields">
                <label className="pm-fp__field">
                  <span>Card Number</span>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="pm-auth__input"
                    required
                  />
                </label>
                <label className="pm-fp__field">
                  <span>Expiry</span>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="pm-auth__input"
                    required
                  />
                </label>
                <label className="pm-fp__field">
                  <span>CVV</span>
                  <input
                    type="password"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="pm-auth__input"
                    required
                  />
                </label>
              </div>
            )}

            {paymentMethod === "NetBanking" && (
              <div className="pm-fp__booking-fields">
                <label className="pm-fp__field">
                  <span>Select Bank</span>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="pm-fp__select"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="State Bank of India">
                      State Bank of India
                    </option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                  </select>
                </label>
              </div>
            )}

            {paymentError && (
              <p className="pm-fp__pay-error" role="alert">
                {paymentError}
              </p>
            )}

            <div className="pm-fp__booking-foot">
              <span className="pm-fp__total-text">
                Payable: ₹{totalPreview} · Settlement: 80% Owner (₹
                {ownerPreview}) / 20% Platform (₹{feePreview})
              </span>
              <button
                type="submit"
                disabled={isPaying}
                className="pm-auth__submit pm-fp__reserve-btn"
              >
                {isPaying ? "Processing..." : `Pay ₹${totalPreview}`}
              </button>
            </div>
          </form>
        )}

        <div className="pm-fp__layout">
          <div className="pm-fp__map-box">
            <div
              ref={mapContainerRef}
              className="pm-fp__map-canvas"
              aria-label="Interactive parking map"
            />
            {selectedFacility && (
              <div className="pm-fp__selected-bar">
                <div>
                  <strong className="pm-fp__card-title">
                    {selectedFacility.name}
                  </strong>
                  <p className="pm-fp__card-meta">
                    {selectedFacility.address} ·{" "}
                    {selectedFacility.operatingHours}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={selectedFacility.availableSlots === 0}
                  onClick={() => openReserveFlow(selectedFacility)}
                  className="pm-auth__submit pm-fp__reserve-btn"
                >
                  {selectedFacility.availableSlots === 0
                    ? "Full"
                    : `Reserve · ₹${selectedFacility.hourlyRate}/hr`}
                </button>
              </div>
            )}
          </div>

          <div className="pm-fp__list" aria-label="Available parking locations">
            {filteredFacilities.length === 0 ? (
              <div className="pm-fp__empty">
                No parking facilities match those filters. Try raising the max
                hourly rate or clearing search.
              </div>
            ) : (
              filteredFacilities.map((fac) => {
                const isSelected = selectedFacility?.id === fac.id;
                return (
                  <div
                    key={fac.id}
                    onClick={() => setSelectedId(fac.id)}
                    className={`pm-fp__card ${isSelected ? "pm-fp__card--active" : ""
                      }`}
                  >
                    <div className="pm-fp__card-top">
                      <strong className="pm-fp__card-title">{fac.name}</strong>
                      <span className="pm-fp__rate-badge">
                        ₹{fac.hourlyRate}/hr
                      </span>
                    </div>
                    <p className="pm-fp__card-meta">{fac.address}</p>
                    <div className="pm-fp__card-foot">
                      <span className="pm-fp__slots">
                        {fac.availableSlots}/{fac.totalSlots} slots open · ★{" "}
                        {fac.rating}
                      </span>
                      <button
                        type="button"
                        disabled={fac.availableSlots === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          openReserveFlow(fac);
                        }}
                        className="pm-fp__mini-cta"
                      >
                        {fac.availableSlots === 0 ? "Full" : "Reserve"}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
