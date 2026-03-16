import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
interface Provider {
  id: string;
  name: string;
  service: string;
  location: string;
  status: "pending" | "approved" | "rejected";
}

export default function Providers() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchProviders();
  }, []);

  async function fetchProviders() {
    try {
      const querySnapshot = await getDocs(collection(db, "providers"));
      const data: Provider[] = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Provider, "id">),
      }));
      setProviders(data);
    } catch (error) {
      console.error("Failed to fetch providers:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(id: string, action: "approved" | "rejected") {
    setActionLoading(id + action);
    try {
      await updateDoc(doc(db, "providers", id), { status: action });
      setProviders((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: action } : p))
      );
    } catch (error) {
      console.error("Failed to update provider:", error);
    } finally {
      setActionLoading(null);
    }
  }

  const statusConfig: Record<
    Provider["status"],
    { label: string; className: string }
  > = {
    pending: { label: "Pending", className: "status-pending" },
    approved: { label: "Approved", className: "status-approved" },
    rejected: { label: "Rejected", className: "status-rejected" },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=DM+Mono:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #f4f7fb;
          --surface: #ffffff;
          --surface-2: #eef3fb;
          --border: #dde5f0;
          --border-hover: #b4c4d8;
          --text: #1a2840;
          --text-muted: #4d6178;
          --text-dim: #8fa3ba;
          --accent: #3387D1;
          --accent-dim: #174781;
          --approve: #1a9e6f;
          --approve-bg: rgba(26, 158, 111, 0.08);
          --reject: #dc3545;
          --reject-bg: rgba(220, 53, 69, 0.08);
          --pending-color: #EB802B;
          --pending-bg: rgba(235, 128, 43, 0.10);
        }

        .providers-root {
          font-family: 'Inter', sans-serif;
          background: var(--bg);
          min-height: 100vh;
          color: var(--text);
          padding: 40px 40px;
        }

        .header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 40px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border);
        }

        .header-left {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .header-label {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          font-weight: 400;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #3387D1;
        }

        .header-title {
          font-size: 32px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--text);
          line-height: 1;
        }

        .header-count {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: var(--text-muted);
          font-weight: 300;
        }

        .table-wrapper {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(23, 71, 129, 0.08), 0 1px 4px rgba(23, 71, 129, 0.05);
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        thead {
          background: var(--surface-2);
          border-bottom: 1px solid var(--border);
        }

        th {
          padding: 14px 20px;
          text-align: left;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-muted);
        }

        th:last-child { text-align: right; }

        tbody tr {
          border-bottom: 1px solid var(--border);
          transition: background 0.15s;
        }

        tbody tr:last-child { border-bottom: none; }

        tbody tr:hover { background: var(--surface-2); }

        td {
          padding: 16px 20px;
          font-size: 14px;
          font-weight: 500;
          color: var(--text);
          vertical-align: middle;
        }

        td.name-cell {
          font-weight: 600;
          font-size: 14px;
          letter-spacing: -0.01em;
        }

        td.service-cell {
          color: var(--text-dim);
          font-size: 13px;
          font-weight: 400;
        }

        td.location-cell {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          font-weight: 300;
          color: var(--text-dim);
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 20px;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.06em;
        }

        .status-badge::before {
          content: '';
          width: 5px;
          height: 5px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .status-pending {
          background: var(--pending-bg);
          color: var(--pending-color);
          border: 1px solid rgba(235, 128, 43, 0.25);
        }
        .status-pending::before { background: var(--pending-color); }

        .status-approved {
          background: var(--approve-bg);
          color: var(--approve);
          border: 1px solid rgba(26, 158, 111, 0.25);
        }
        .status-approved::before { background: var(--approve); }

        .status-rejected {
          background: var(--reject-bg);
          color: var(--reject);
          border: 1px solid rgba(220, 53, 69, 0.25);
        }
        .status-rejected::before { background: var(--reject); }

        .actions-cell {
          text-align: right;
        }

        .actions-group {
          display: inline-flex;
          gap: 8px;
          align-items: center;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 7px;
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
          cursor: pointer;
          border: 1px solid transparent;
          transition: all 0.15s;
          white-space: nowrap;
        }

        .btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .btn-approve {
          background: var(--approve-bg);
          color: var(--approve);
          border-color: rgba(26, 158, 111, 0.25);
        }
        .btn-approve:hover:not(:disabled) {
          background: rgba(26, 158, 111, 0.15);
          border-color: rgba(26, 158, 111, 0.50);
        }

        .btn-reject {
          background: var(--reject-bg);
          color: var(--reject);
          border-color: rgba(220, 53, 69, 0.25);
        }
        .btn-reject:hover:not(:disabled) {
          background: rgba(220, 53, 69, 0.15);
          border-color: rgba(220, 53, 69, 0.50);
        }

        .btn-done {
          background: transparent;
          color: var(--text-muted);
          border-color: var(--border);
          cursor: default;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
        }

        .spinner {
          width: 11px;
          height: 11px;
          border: 1.5px solid currentColor;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .empty-state {
          padding: 80px 20px;
          text-align: center;
        }

        .empty-icon {
          font-size: 36px;
          margin-bottom: 12px;
          opacity: 0.3;
        }

        .empty-text {
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          color: var(--text-muted);
        }

        .loading-row td {
          padding: 60px 20px;
          text-align: center;
        }

        .loading-dots {
          display: inline-flex;
          gap: 6px;
          align-items: center;
        }

        .loading-dots span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3387D1;
          animation: pulse 1.2s ease-in-out infinite;
        }

        .loading-dots span:nth-child(2) { animation-delay: 0.2s; }
        .loading-dots span:nth-child(3) { animation-delay: 0.4s; }

        @keyframes pulse {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }

        @media (max-width: 768px) {
          .providers-root { padding: 28px 16px; }
          .header { flex-direction: column; align-items: flex-start; gap: 12px; }
          td.location-cell, th:nth-child(3) { display: none; }
        }
      `}</style>

      <div className="providers-root">
        <div className="header">
          <div className="header-left">
            <span className="header-label">Management</span>
            <h1 className="header-title">Providers</h1>
          </div>
          <span className="header-count">
            {loading ? "—" : `${providers.length} total`}
          </span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Service</th>
                <th>Location</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row">
                  <td colSpan={5}>
                    <div className="loading-dots">
                      <span /><span /><span />
                    </div>
                  </td>
                </tr>
              ) : providers.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-icon">◫</div>
                      <p className="empty-text">No providers found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                providers.map((provider) => {
                  const status = statusConfig[provider.status] ?? statusConfig.pending;
                  const isActing = actionLoading?.startsWith(provider.id);
                  const isDone =
                    provider.status === "approved" ||
                    provider.status === "rejected";

                  return (
                    <tr key={provider.id}>
                      <td className="name-cell">{provider.name}</td>
                      <td className="service-cell">{provider.service}</td>
                      <td className="location-cell">{provider.location}</td>
                      <td>
                        <span className={`status-badge ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {isDone ? (
                          <span className="btn btn-done">
                            {provider.status === "approved" ? "✓ Approved" : "✕ Rejected"}
                          </span>
                        ) : (
                          <div className="actions-group">
                            <button
                              className="btn btn-approve"
                              onClick={() => handleAction(provider.id, "approved")}
                              disabled={!!isActing}
                            >
                              {actionLoading === provider.id + "approved" ? (
                                <span className="spinner" />
                              ) : null}
                              Approve
                            </button>
                            <button
                              className="btn btn-reject"
                              onClick={() => handleAction(provider.id, "rejected")}
                              disabled={!!isActing}
                            >
                              {actionLoading === provider.id + "rejected" ? (
                                <span className="spinner" />
                              ) : null}
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}