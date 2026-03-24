import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import MetricCard from "../components/MetricCard";
import PageHeader from "../components/PageHeader";

type DashboardStats = {
  users: number;
  providers: number;
  pendingProviders: number;
  bookings: number;
};

const INITIAL_STATS: DashboardStats = {
  users: 0,
  providers: 0,
  pendingProviders: 0,
  bookings: 0,
};

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [usersSnapshot, providersSnapshot, bookingsSnapshot] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "providers")),
          getDocs(collection(db, "bookings")),
        ]);

        const providers = providersSnapshot.docs.map((providerDoc) => providerDoc.data() as { status?: string });
        const pendingProviders = providers.filter((provider) => provider.status === "pending").length;

        setStats({
          users: usersSnapshot.size,
          providers: providersSnapshot.size,
          pendingProviders,
          bookings: bookingsSnapshot.size,
        });
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    }

    void fetchStats();
  }, []);

  const conversion = useMemo(() => {
    if (!stats.bookings || !stats.providers) {
      return 0;
    }

    return Math.round((stats.bookings / stats.providers) * 10) / 10;
  }, [stats.bookings, stats.providers]);

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Overview"
        title="Admin Dashboard"
        subtitle="Monitor users, approvals, and bookings in one place."
      />

      <div className="metrics-grid">
        <MetricCard label="Total users" value={loading ? "..." : stats.users} />
        <MetricCard label="Providers" value={loading ? "..." : stats.providers} />
        <MetricCard label="Pending approvals" value={loading ? "..." : stats.pendingProviders} tone="accent" />
        <MetricCard
          label="Bookings"
          value={loading ? "..." : stats.bookings}
          hint={loading ? "" : `${conversion} bookings per provider`}
        />
      </div>

      <div className="two-column-grid">
        <article className="panel-card">
          <h2>Live priorities</h2>
          <ul className="simple-list">
            <li>Review pending worker registrations.</li>
            <li>Track booking queue for service delays.</li>
            <li>Adjust commission before next payout cycle.</li>
          </ul>
        </article>

        <article className="panel-card">
          <h2>Today status</h2>
          <div className="status-lines">
            <p>
              <span>Approval queue</span>
              <strong>{loading ? "..." : stats.pendingProviders}</strong>
            </p>
            <p>
              <span>Total active providers</span>
              <strong>{loading ? "..." : stats.providers}</strong>
            </p>
            <p>
              <span>Total bookings monitored</span>
              <strong>{loading ? "..." : stats.bookings}</strong>
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
