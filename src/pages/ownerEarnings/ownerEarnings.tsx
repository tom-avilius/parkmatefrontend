import { useMemo, useState } from "react";
import type { LoggedInUser } from "../../components/login/loginView";
import "../../components/login/login.css";
import "./ownerEarnings.css";

interface OwnerEarningsPageProps {
  user: LoggedInUser | null;
  onBackDashboard: () => void;
  onBackHome: () => void;
}

interface SettlementCycle {
  id: string;
  windowLabel: string;
  payoutDateLabel: string;
  status: "Accruing (Pending)" | "Initiated (Processing)" | "Paid";
  bankRef: string;
  grossBookings: number;
  grossExtensions: number;
  refundsAndDisputes: number;
}

const SETTLEMENT_CYCLES: SettlementCycle[] = [
  {
    id: "W-2026-50",
    windowLabel: "Mon, Dec 07 – Sun, Dec 13, 2026",
    payoutDateLabel: "Mon, Dec 14, 2026 (Following Monday)",
    status: "Initiated (Processing)",
    bankRef: "HDFC •••• 4829 · UTR-94820114",
    grossBookings: 2480,
    grossExtensions: 420,
    refundsAndDisputes: 120,
  },
  {
    id: "W-2026-49",
    windowLabel: "Mon, Nov 30 – Sun, Dec 06, 2026",
    payoutDateLabel: "Mon, Dec 07, 2026",
    status: "Paid",
    bankRef: "HDFC •••• 4829 · UTR-93711890",
    grossBookings: 2190,
    grossExtensions: 315,
    refundsAndDisputes: 60,
  },
  {
    id: "W-2026-48",
    windowLabel: "Mon, Nov 23 – Sun, Nov 29, 2026",
    payoutDateLabel: "Mon, Nov 30, 2026",
    status: "Paid",
    bankRef: "HDFC •••• 4829 · UTR-92500412",
    grossBookings: 1940,
    grossExtensions: 255,
    refundsAndDisputes: 0,
  },
];

export default function OwnerEarningsPage({
  user,
  onBackDashboard,
  onBackHome,
}: OwnerEarningsPageProps) {
  const [selectedCycleId, setSelectedCycleId] = useState<string>(
    SETTLEMENT_CYCLES[0].id,
  );
  const [downloadedNote, setDownloadedNote] = useState<string>("");

  const ownerName = user?.fullName || user?.email || "owner@parkmate.app";

  const selectedCycle = useMemo(
    () =>
      SETTLEMENT_CYCLES.find((c) => c.id === selectedCycleId) ??
      SETTLEMENT_CYCLES[0],
    [selectedCycleId],
  );

  const breakdown = useMemo(() => {
    const grossRevenue =
      selectedCycle.grossBookings + selectedCycle.grossExtensions;
    const netAdjustableGross = Math.max(
      0,
      grossRevenue - selectedCycle.refundsAndDisputes,
    );
    const commissionDeduction = Math.round(netAdjustableGross * 0.2);
    const netOwnerEarnings = netAdjustableGross - commissionDeduction;

    return {
      grossRevenue,
      netAdjustableGross,
      commissionDeduction,
      netOwnerEarnings,
    };
  }, [selectedCycle]);

  const handleExportStatement = (): void => {
    setDownloadedNote(
      `Statement summary ready for cycle ${selectedCycle.id} (${selectedCycle.windowLabel}) · Net 80% share: ₹${breakdown.netOwnerEarnings}.`,
    );
  };

  return (
    <section className="pm-auth" aria-labelledby="owner-earnings-heading">
      <div className="pm-dash pm-earn">
        {/* Header */}
        <div className="pm-dash__header">
          <div>
            <div className="pm-dash__badge">
              <span className="pm-auth__dot" aria-hidden="true" />
              <span>Earnings & Weekly Settlements</span>
            </div>
            <h1 id="owner-earnings-heading" className="pm-dash__title">
              Revenue Split & Payout Ledger
            </h1>
            <p className="pm-dash__meta">
              Partner: {ownerName} · Settlement rule: Mon–Sun window, payout
              initiated following Monday (80% Owner / 20% ParkMate)
            </p>
          </div>

          <div className="pm-dash__controls">
            <button
              type="button"
              onClick={handleExportStatement}
              className="pm-auth__submit pm-earn__cta"
            >
              Download Cycle Summary
            </button>
            <button
              type="button"
              onClick={onBackDashboard}
              className="pm-auth__secondary"
            >
              Back to Dashboard
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="pm-auth__secondary"
            >
              Home
            </button>
          </div>
        </div>

        {/* Cycle Selector */}
        <div className="pm-earn__cycle-bar">
          <label className="pm-earn__cycle-label">
            <span>Settlement Window (Mon–Sun)</span>
            <select
              value={selectedCycleId}
              onChange={(e) => {
                setSelectedCycleId(e.target.value);
                setDownloadedNote("");
              }}
              className="pm-earn__select"
            >
              {SETTLEMENT_CYCLES.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  {cycle.id} · {cycle.windowLabel} ({cycle.status})
                </option>
              ))}
            </select>
          </label>

          <div className="pm-earn__payout-meta">
            <span className="pm-earn__pill">{selectedCycle.status}</span>
            <span className="pm-dash__meta">
              Payout target: {selectedCycle.payoutDateLabel}
            </span>
          </div>
        </div>

        {downloadedNote && (
          <p className="pm-earn__notice" role="status">
            {downloadedNote}
          </p>
        )}

        {/* KPI Summary Strip */}
        <div className="pm-dash__grid">
          <div className="pm-dash__card">
            <span className="pm-dash__card-label">Gross Revenue</span>
            <strong className="pm-dash__card-value">
              ₹{breakdown.grossRevenue}
            </strong>
            <span className="pm-dash__card-sub">
              Bookings ₹{selectedCycle.grossBookings} + Extensions ₹
              {selectedCycle.grossExtensions}
            </span>
          </div>

          <div className="pm-dash__card">
            <span className="pm-dash__card-label">Refunds & Disputes</span>
            <strong className="pm-dash__card-value">
              -₹{selectedCycle.refundsAndDisputes}
            </strong>
            <span className="pm-dash__card-sub">
              Adjusted before commission split
            </span>
          </div>

          <div className="pm-dash__card">
            <span className="pm-dash__card-label">
              ParkMate Commission (20%)
            </span>
            <strong className="pm-dash__card-value">
              -₹{breakdown.commissionDeduction}
            </strong>
            <span className="pm-dash__card-sub">
              20% of ₹{breakdown.netAdjustableGross} net gross
            </span>
          </div>

          <div className="pm-dash__card">
            <span className="pm-dash__card-label">Net Owner Share (80%)</span>
            <strong className="pm-dash__card-value pm-earn__green">
              ₹{breakdown.netOwnerEarnings}
            </strong>
            <span className="pm-dash__card-sub">{selectedCycle.bankRef}</span>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="pm-earn__panel">
          <h2 className="pm-earn__heading">
            Calculation Breakdown · {selectedCycle.windowLabel}
          </h2>

          <div className="pm-earn__rows">
            <div className="pm-earn__line">
              <span>Confirmed Base Reservations</span>
              <strong>₹{selectedCycle.grossBookings}</strong>
            </div>
            <div className="pm-earn__line">
              <span>15-Minute Proportional Booking Extensions</span>
              <strong>₹{selectedCycle.grossExtensions}</strong>
            </div>
            <div className="pm-earn__line">
              <span>Cancellations, Refunds & Dispute Adjustments</span>
              <strong>-₹{selectedCycle.refundsAndDisputes}</strong>
            </div>
            <div className="pm-earn__line">
              <span>ParkMate Platform Commission (20%)</span>
              <strong>-₹{breakdown.commissionDeduction}</strong>
            </div>
            <div className="pm-earn__line pm-earn__line--total">
              <span>Net Owner Settlement (80%)</span>
              <strong className="pm-earn__green">
                ₹{breakdown.netOwnerEarnings}
              </strong>
            </div>
          </div>
        </div>

        {/* Payout History */}
        <div className="pm-earn__panel">
          <h2 className="pm-earn__heading">Weekly Payout History</h2>
          <div className="pm-earn__list">
            {SETTLEMENT_CYCLES.map((cycle) => {
              const gross = cycle.grossBookings + cycle.grossExtensions;
              const netGross = Math.max(0, gross - cycle.refundsAndDisputes);
              const comm = Math.round(netGross * 0.2);
              const ownerNet = netGross - comm;

              return (
                <div
                  key={cycle.id}
                  onClick={() => setSelectedCycleId(cycle.id)}
                  className={`pm-earn__history-card ${cycle.id === selectedCycle.id
                      ? "pm-earn__history-card--active"
                      : ""
                    }`}
                >
                  <div>
                    <div className="pm-earn__row-top">
                      <strong className="pm-earn__row-title">
                        {cycle.windowLabel}
                      </strong>
                      <span className="pm-earn__tag">{cycle.status}</span>
                    </div>
                    <p className="pm-earn__row-meta">
                      Payout: {cycle.payoutDateLabel} · {cycle.bankRef}
                    </p>
                  </div>

                  <div className="pm-earn__history-right">
                    <strong className="pm-earn__green">₹{ownerNet}</strong>
                    <span className="pm-earn__row-meta">
                      Gross ₹{gross} · Fee -₹{comm}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
