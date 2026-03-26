import { useEffect, useMemo, useState } from "react";
import { collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type ProviderStatus = "pending" | "approved" | "rejected";

type ProviderRecord = {
  id: string;
  name?: string;
  service?: string;
  location?: string;
  status?: ProviderStatus;
};

export default function Providers() {
  const [providers, setProviders] = useState<ProviderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusDrafts, setStatusDrafts] = useState<Record<string, ProviderStatus>>({});
  const [updatingId, setUpdatingId] = useState("");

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

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Management"
        title="Service Providers"
        subtitle="Track provider onboarding and profile status across regions."
      />

      <div className="metrics-grid metrics-grid-compact">
        <article className="metric-card">
          <p className="metric-label">Total providers</p>
          <p className="metric-value">{loading ? "..." : providers.length}</p>
        </article>
        <article className="metric-card metric-accent">
          <p className="metric-label">Approved providers</p>
          <p className="metric-value">{loading ? "..." : approvedCount}</p>
        </article>
      </div>

      <article className="panel-card">
        <h2>Provider directory</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Service</th>
                <th>Location</th>
                <th>Status</th>
                <th>Change status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="state-cell">
                    Loading providers...
                  </td>
                </tr>
              ) : providers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="state-cell">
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
                      <td>{provider.service ?? "-"}</td>
                      <td>{provider.location ?? "-"}</td>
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
