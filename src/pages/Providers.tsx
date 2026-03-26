import { useEffect, useMemo, useState } from "react";
import { collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type ProviderStatus = "pending" | "approved" | "rejected";

type ProviderRecord = {
  id: string;
  uid?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  service?: string;
  location?: string;
  status?: ProviderStatus;
  isAvailable?: boolean;
  profilePicUrl?: string;
  createdAt?: number;
};

export default function Providers() {
  const [providers, setProviders] = useState<ProviderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusDrafts, setStatusDrafts] = useState<Record<string, ProviderStatus>>({});
  const [updatingId, setUpdatingId] = useState("");
  const [actionKey, setActionKey] = useState("");

  useEffect(() => {
    async function fetchProviders() {
      try {
        const providersQuery = query(
          collection(db, "users"),
          where("role", "in", ["provider", "Provider"]),
        );
        const providersSnapshot = await getDocs(providersQuery);
        const records: ProviderRecord[] = providersSnapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...(docSnapshot.data() as Omit<ProviderRecord, "id">),
        }));
        setProviders(records);
        setStatusDrafts(
          records.reduce<Record<string, ProviderStatus>>((drafts, record) => {
            drafts[record.id] = record.status ?? "pending";
            return drafts;
          }, {}),
        );
      } catch (error) {
        console.error("Failed to fetch providers:", error);
      } finally {
        setLoading(false);
      }
    }

    void fetchProviders();
  }, []);

  const approvedCount = useMemo(
    () => providers.filter((provider) => provider.status === "approved").length,
    [providers],
  );

  const pendingCount = useMemo(
    () => providers.filter((provider) => provider.status === "pending").length,
    [providers],
  );

  const pendingProviders = useMemo(
    () => providers.filter((provider) => provider.status === "pending"),
    [providers],
  );

  function formatCreatedAt(timestamp?: number): string {
    if (!timestamp) return "-";
    try {
      return new Date(timestamp).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "-";
    }
  }

  function onStatusDraftChange(providerId: string, nextStatus: ProviderStatus) {
    setStatusDrafts((currentDrafts) => ({
      ...currentDrafts,
      [providerId]: nextStatus,
    }));
  }

  async function saveProviderStatus(providerId: string) {
    const nextStatus = statusDrafts[providerId] ?? "pending";
    setUpdatingId(providerId);

    try {
      await updateDoc(doc(db, "users", providerId), { status: nextStatus });
      setProviders((currentProviders) =>
        currentProviders.map((provider) =>
          provider.id === providerId ? { ...provider, status: nextStatus } : provider,
        ),
      );
    } catch (error) {
      console.error("Failed to update provider status:", error);
    } finally {
      setUpdatingId("");
    }
  }

  async function approveProvider(providerId: string) {
    setActionKey(`${providerId}-approved`);
    try {
      await updateDoc(doc(db, "users", providerId), { status: "approved" });
      setProviders((currentProviders) =>
        currentProviders.map((provider) =>
          provider.id === providerId ? { ...provider, status: "approved" } : provider,
        ),
      );
      setStatusDrafts((currentDrafts) => ({
        ...currentDrafts,
        [providerId]: "approved",
      }));
    } catch (error) {
      console.error("Failed to approve provider:", error);
    } finally {
      setActionKey("");
    }
  }

  async function rejectProvider(providerId: string) {
    setActionKey(`${providerId}-rejected`);
    try {
      await updateDoc(doc(db, "users", providerId), { status: "rejected" });
      setProviders((currentProviders) =>
        currentProviders.map((provider) =>
          provider.id === providerId ? { ...provider, status: "rejected" } : provider,
        ),
      );
      setStatusDrafts((currentDrafts) => ({
        ...currentDrafts,
        [providerId]: "rejected",
      }));
    } catch (error) {
      console.error("Failed to reject provider:", error);
    } finally {
      setActionKey("");
    }
  }

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Management"
        title="Service Providers"
        subtitle="Approve or reject new provider applications and manage provider status."
      />

      <div className="metrics-grid metrics-grid-compact">
        <article className="metric-card">
          <p className="metric-label">Total providers</p>
          <p className="metric-value">{loading ? "..." : providers.length}</p>
        </article>
        <article className="metric-card metric-accent">
          <p className="metric-label">Pending approvals</p>
          <p className="metric-value">{loading ? "..." : pendingCount}</p>
          <p className="metric-hint">{approvedCount} approved</p>
        </article>
      </div>

      {!loading && pendingProviders.length > 0 && (
        <article className="panel-card">
          <h2>Pending provider approvals</h2>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingProviders.map((provider) => {
                  const approving = actionKey === `${provider.id}-approved`;
                  const rejecting = actionKey === `${provider.id}-rejected`;
                  const disabled = Boolean(actionKey);

                  return (
                    <tr key={provider.id}>
                      <td>{provider.name ?? "Unknown"}</td>
                      <td className="text-truncate">{provider.email ?? "-"}</td>
                      <td>{provider.phoneNumber ?? "-"}</td>
                      <td>{formatCreatedAt(provider.createdAt)}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="row-btn row-btn-primary"
                            disabled={disabled}
                            onClick={() => void approveProvider(provider.id)}
                          >
                            {approving ? "Approving..." : "Approve"}
                          </button>
                          <button
                            type="button"
                            className="row-btn row-btn-danger"
                            disabled={disabled}
                            onClick={() => void rejectProvider(provider.id)}
                          >
                            {rejecting ? "Rejecting..." : "Reject"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>
      )}

      <article className="panel-card">
        <h2>Provider directory</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Available</th>
                <th>Created</th>
                <th>Status</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="state-cell">
                    Loading providers...
                  </td>
                </tr>
              ) : providers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="state-cell">
                    No providers available.
                  </td>
                </tr>
              ) : (
                providers.map((provider) => {
                  const currentStatus = provider.status ?? "pending";
                  const selectedStatus = statusDrafts[provider.id] ?? currentStatus;
                  const isUpdating = updatingId === provider.id;
                  const hasStatusChange = selectedStatus !== currentStatus;

                  return (
                    <tr key={provider.id}>
                      <td>{provider.name ?? "Unknown"}</td>
                      <td className="text-truncate">{provider.email ?? "-"}</td>
                      <td>{provider.phoneNumber ?? "-"}</td>
                      <td>
                        <span className={`status-badge ${provider.isAvailable ? "status-approved" : "status-rejected"}`}>
                          {provider.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </td>
                      <td>{formatCreatedAt(provider.createdAt)}</td>
                      <td>
                        <span className={`status-badge status-${currentStatus}`}>{currentStatus}</span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <select
                            className="admin-input status-select"
                            value={selectedStatus}
                            disabled={Boolean(updatingId)}
                            onChange={(event) =>
                              onStatusDraftChange(provider.id, event.target.value as ProviderStatus)
                            }
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                          <button
                            type="button"
                            className="row-btn row-btn-primary"
                            disabled={!hasStatusChange || Boolean(updatingId)}
                            onClick={() => void saveProviderStatus(provider.id)}
                          >
                            {isUpdating ? "Saving..." : "Save"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
