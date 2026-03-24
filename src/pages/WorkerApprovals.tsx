import { useEffect, useMemo, useState } from "react";
import { collection, doc, getDocs, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type ProviderRecord = {
  id: string;
  name?: string;
  service?: string;
  location?: string;
  status?: "pending" | "approved" | "rejected";
};

export default function WorkerApprovals() {
  const [providers, setProviders] = useState<ProviderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionKey, setActionKey] = useState("");

  useEffect(() => {
    async function fetchProviders() {
      try {
        const providersSnapshot = await getDocs(collection(db, "providers"));
        const records: ProviderRecord[] = providersSnapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...(docSnapshot.data() as Omit<ProviderRecord, "id">),
        }));
        setProviders(records);
      } catch (error) {
        console.error("Failed to fetch worker approvals:", error);
      } finally {
        setLoading(false);
      }
    }

    void fetchProviders();
  }, []);

  const pendingProviders = useMemo(
    () => providers.filter((provider) => provider.status === "pending"),
    [providers],
  );

  async function updateStatus(id: string, status: "approved" | "rejected") {
    setActionKey(`${id}-${status}`);
    try {
      await updateDoc(doc(db, "providers", id), { status });
      setProviders((currentProviders) =>
        currentProviders.map((provider) =>
          provider.id === id ? { ...provider, status } : provider,
        ),
      );
    } catch (error) {
      console.error("Failed to update worker status:", error);
    } finally {
      setActionKey("");
    }
  }

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Approvals"
        title="Worker Registrations"
        subtitle="Approve or reject new worker applications before they go live."
      />

      <article className="panel-card">
        <h2>Pending approvals</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Worker</th>
                <th>Service</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="state-cell">
                    Loading worker registrations...
                  </td>
                </tr>
              ) : pendingProviders.length === 0 ? (
                <tr>
                  <td colSpan={4} className="state-cell">
                    No pending requests right now.
                  </td>
                </tr>
              ) : (
                pendingProviders.map((provider) => {
                  const approving = actionKey === `${provider.id}-approved`;
                  const rejecting = actionKey === `${provider.id}-rejected`;
                  const disabled = Boolean(actionKey);

                  return (
                    <tr key={provider.id}>
                      <td>{provider.name ?? "Unknown"}</td>
                      <td>{provider.service ?? "-"}</td>
                      <td>{provider.location ?? "-"}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="row-btn row-btn-primary"
                            disabled={disabled}
                            onClick={() => void updateStatus(provider.id, "approved")}
                          >
                            {approving ? "Approving..." : "Approve"}
                          </button>
                          <button
                            type="button"
                            className="row-btn row-btn-danger"
                            disabled={disabled}
                            onClick={() => void updateStatus(provider.id, "rejected")}
                          >
                            {rejecting ? "Rejecting..." : "Reject"}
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
