import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type ProviderRecord = {
  id: string;
  name?: string;
  service?: string;
  location?: string;
  status?: "pending" | "approved" | "rejected";
};

export default function Providers() {
  const [providers, setProviders] = useState<ProviderRecord[]>([]);
  const [loading, setLoading] = useState(true);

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
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="state-cell">
                    Loading providers...
                  </td>
                </tr>
              ) : providers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="state-cell">
                    No providers available.
                  </td>
                </tr>
              ) : (
                providers.map((provider) => (
                  <tr key={provider.id}>
                    <td>{provider.name ?? "Unknown"}</td>
                    <td>{provider.service ?? "-"}</td>
                    <td>{provider.location ?? "-"}</td>
                    <td>
                      <span className={`status-badge status-${provider.status ?? "pending"}`}>
                        {provider.status ?? "pending"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
