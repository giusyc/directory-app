import { useEffect, useState } from "react";
import "./App.css";
import {
  createSandboxConnection,
  fetchCompany,
  fetchDirectory,
  NotImplementedError,
} from "./apis/finchClient";
import EmployeeTable from "./components/EmployeeTable";
import EmployeeDetailPanel from "./components/EmployeeDetailPanel";
import type { CompanyData, EmployeeRow } from "./types";
import { PROVIDERS } from "./types";

function App() {
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [endpointError, setEndpointError] = useState<string | null>(null);

  // Step 1: when provider changes, establish a server-side connection
  useEffect(() => {
    if (!selectedProvider) return;
    setLoading(true);
    setIsConnected(false);
    setCompany(null);
    setEmployees([]);
    setSelectedEmployee(null);
    setEndpointError(null);

    // Check if server already has a connection for this provider this session
    const alreadyConnected = sessionStorage.getItem(`finch_connected_${selectedProvider}`);
    if (alreadyConnected) {
      setIsConnected(true);
      return;
    }

    createSandboxConnection(selectedProvider)
      .then(() => {
        sessionStorage.setItem(`finch_connected_${selectedProvider}`, "true");
        setIsConnected(true);
      })
      .catch((err: unknown) => {
        console.error("Sandbox connection failed:", err);
        setLoading(false);
      });
  }, [selectedProvider]);

  // Step 2: once connected, fetch company + directory using only the providerId
  useEffect(() => {
    if (!selectedProvider || !isConnected) return;

    Promise.all([fetchCompany(selectedProvider), fetchDirectory(selectedProvider)])
      .then(([companyData, directoryData]: [CompanyData, EmployeeRow[]]) => {
        setCompany(companyData);
        setEmployees(directoryData);
      })
      .catch((err: unknown) => {
        if (err instanceof NotImplementedError) {
          setEndpointError(err.message);
        } else {
          console.error("Data fetch failed:", err);
        }
      })
      .finally(() => setLoading(false));
  }, [selectedProvider, isConnected]);

  return (
    <div style={{ padding: 24, maxWidth: 1300, margin: 0 }}>
      <h1>Employee Directory</h1>

      <div style={{ marginBottom: 24 }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <select
            onChange={(e) => setSelectedProvider(e.target.value)}
            defaultValue=""
            style={{
              padding: "10px 40px 10px 16px",
              fontSize: 15,
              fontWeight: 600,
              color: "#4f46e5",
              background: "#fff",
              border: "2px solid #4f46e5",
              borderRadius: 8,
              cursor: "pointer",
              outline: "none",
              appearance: "none",
              minWidth: 220,
            }}
          >
            <option value="" disabled>
              Choose a provider...
            </option>
            {PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <span
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
              color: "#4f46e5",
              fontSize: 12,
            }}
          >
            ▼
          </span>
        </div>
      </div>

      {company && <h2 style={{ marginBottom: 16 }}>{company.legalName}</h2>}

      {endpointError && (
        <div style={{
          background: "#fef2f2",
          border: "1px solid #fca5a5",
          borderRadius: 8,
          padding: "12px 16px",
          color: "#b91c1c",
          fontWeight: 500,
          marginBottom: 16,
        }}>
          ⚠️ {endpointError}
        </div>
      )}

      {loading && <p>Loading...</p>}

      {!loading && employees.length > 0 && (
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <EmployeeTable
              employees={employees}
              onEmployeeClick={(id) => setSelectedEmployee(id)}
            />
          </div>
          <div style={{ width: 320, flexShrink: 0 }}>
            {selectedEmployee && selectedProvider && (
              <EmployeeDetailPanel
                providerId={selectedProvider}
                individualId={selectedEmployee}
                managerName={employees.find((e) => e.id === selectedEmployee)?.managerName ?? null}
                onClose={() => setSelectedEmployee(null)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
