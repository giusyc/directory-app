import { useEffect, useState } from "react";
import { fetchEmployeeDetail, NotImplementedError } from "../apis/finchClient";
import type { EmployeeDetail } from "../types";

interface Props {
  providerId: string;
  individualId: string;
  managerName: string | null;
  onClose: () => void;
}

function Row({ label, value, color }: { label: string; value: string | null | undefined; color: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color, marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 14, color: "#1a1a2e" }}>{value || "—"}</div>
    </div>
  );
}

function Section({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        fontSize: 12,
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: 1.5,
        color,
        borderBottom: `2px solid ${color}`,
        paddingBottom: 4,
        marginBottom: 12,
      }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function formatIncome(income: EmployeeDetail["income"]): string {
  if (!income?.amount) return "—";
  const dollars = (income.amount / 100).toLocaleString("en-US", { style: "currency", currency: income.currency ?? "USD" });
  return `${dollars} / ${income.unit ?? "year"}`;
}

function formatAddress(residence: EmployeeDetail["residence"]): string {
  if (!residence) return "—";
  return [residence.line1, residence.line2, residence.city, residence.state, residence.postal_code]
    .filter(Boolean)
    .join(", ");
}

export default function EmployeeDetailPanel({ providerId, individualId, managerName, onClose }: Props) {
  const [detail, setDetail] = useState<EmployeeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [endpointError, setEndpointError] = useState<string | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);

  useEffect(() => {
    setDetail(null);
    setEndpointError(null);
    setLoading(true);
    fetchEmployeeDetail(providerId, individualId)
      .then((data: EmployeeDetail) => setDetail(data))
      .catch((err: unknown) => {
        if (err instanceof NotImplementedError) {
          setEndpointError(err.message);
        } else {
          console.error("Failed to load employee detail:", err);
        }
      })
      .finally(() => setLoading(false));
  }, [providerId, individualId]);

  return (
    <div style={{
      width: 320,
      height: 500,
      background: "#fff",
      borderRadius: 16,
      boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
      padding: 20,
      overflowY: "auto",
      flexShrink: 0,
    }}>
      <div style={{ position: "relative", textAlign: "center", marginBottom: 16 }}>
        <button
          onClick={onClose}
          style={{ position: "absolute", top: 0, right: 0, background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#9ca3af", lineHeight: 1 }}
        >
          ✕
        </button>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#4f46e5" }}>
          {detail ? `${detail.firstName ?? ""} ${detail.lastName ?? ""}`.trim() : "Loading..."}
        </div>
        {detail?.title && (
          <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{detail.title}</div>
        )}
      </div>

      {loading && <p style={{ color: "#9ca3af" }}>Loading...</p>}

      {endpointError && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 8, padding: "10px 12px", color: "#b91c1c", fontSize: 13 }}>
          ⚠️ {endpointError}
        </div>
      )}

      {!loading && detail && (
        <>
          <Section title="Work" color="#4f46e5">
            <Row label="Department" value={detail.department} color="#4f46e5" />
            <Row label="Manager" value={managerName} color="#4f46e5" />
            <Row label="Employment Type" value={detail.employmentType} color="#4f46e5" />
            <Row label="Status" value={detail.isActive ? "Active" : "Inactive"} color="#4f46e5" />
            <Row label="Income" value={formatIncome(detail.income)} color="#4f46e5" />
          </Section>

          <Section title="Dates" color="#059669">
            <Row label="Start Date" value={detail.startDate} color="#059669" />
            <Row label="End Date" value={detail.endDate} color="#059669" />
            {detail.dob && <Row label="Date of Birth" value={detail.dob} color="#059669" />}
          </Section>

          <Section title="Contact" color="#d97706">
            <Row label="Email" value={detail.emails?.[0]?.data} color="#d97706" />
            <Row label="Phone" value={detail.phoneNumbers?.[0]?.data} color="#d97706" />
            <Row label="Address" value={formatAddress(detail.residence)} color="#d97706" />
          </Section>

          <Section title="Personal" color="#db2777">
            <Row label="Gender" value={detail.gender} color="#db2777" />
            <Row label="Ethnicity" value={detail.ethnicity} color="#db2777" />
          </Section>

          <button
            onClick={() => setShowPayModal(true)}
            style={{
              width: "100%",
              padding: "10px 0",
              background: "#4f46e5",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              marginTop: 4,
            }}
          >
            💸 Pay Employee
          </button>
        </>
      )}

      {showPayModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
        }}>
          <div style={{
            background: "#fff",
            borderRadius: 16,
            padding: 28,
            width: 340,
            boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
            position: "relative",
          }}>
            <button
              onClick={() => setShowPayModal(false)}
              style={{ position: "absolute", top: 12, right: 16, background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#9ca3af" }}
            >
              ✕
            </button>
            <div style={{ fontSize: 32, textAlign: "center", marginBottom: 12 }}>⚠️</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a2e", textAlign: "center", marginBottom: 8 }}>
              Endpoint Not Implemented
            </div>
            <div style={{ fontSize: 14, color: "#6b7280", textAlign: "center", lineHeight: 1.5 }}>
              This provider does not support the <strong>pay</strong> endpoint.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
