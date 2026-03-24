import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import MetricCard from "../components/MetricCard";
import PageHeader from "../components/PageHeader";

type AnalyticsState = {
  completedBookings: number;
  cancelledBookings: number;
  totalBookings: number;
  approvedProviders: number;
};

const INITIAL_ANALYTICS: AnalyticsState = {
  completedBookings: 0,
  cancelledBookings: 0,
  totalBookings: 0,
  approvedProviders: 0,
};

export default function AnalyticsReports() {
  const [analytics, setAnalytics] = useState<AnalyticsState>(INITIAL_ANALYTICS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const [bookingsSnapshot, providersSnapshot] = await Promise.all([
          getDocs(collection(db, "bookings")),
          getDocs(collection(db, "providers")),
        ]);

        const bookingStatus = bookingsSnapshot.docs.map(
          (docSnapshot) => (docSnapshot.data() as { status?: string }).status?.toLowerCase() ?? "pending",
        );

        const completedBookings = bookingStatus.filter((status) => status === "completed").length;
        const cancelledBookings = bookingStatus.filter((status) => status === "cancelled").length;
        const approvedProviders = providersSnapshot.docs.filter(
          (docSnapshot) => (docSnapshot.data() as { status?: string }).status === "approved",
        ).length;

        setAnalytics({
          completedBookings,
          cancelledBookings,
          totalBookings: bookingsSnapshot.size,
          approvedProviders,
        });
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setLoading(false);
      }
    }

    void fetchAnalytics();
  }, []);

  const completionRate = useMemo(() => {
    if (!analytics.totalBookings) {
      return 0;
    }

    return Math.round((analytics.completedBookings / analytics.totalBookings) * 100);
  }, [analytics.completedBookings, analytics.totalBookings]);

  const cancellationRate = useMemo(() => {
    if (!analytics.totalBookings) {
      return 0;
    }

    return Math.round((analytics.cancelledBookings / analytics.totalBookings) * 100);
  }, [analytics.cancelledBookings, analytics.totalBookings]);

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Insights"
        title="Analytics & Reports"
        subtitle="Check operational performance and booking outcomes."
      />

      <div className="metrics-grid">
        <MetricCard label="Completed bookings" value={loading ? "..." : analytics.completedBookings} />
        <MetricCard label="Cancelled bookings" value={loading ? "..." : analytics.cancelledBookings} />
        <MetricCard label="Booking completion rate" value={loading ? "..." : `${completionRate}%`} tone="accent" />
        <MetricCard label="Approved providers" value={loading ? "..." : analytics.approvedProviders} />
      </div>

      <article className="panel-card">
        <h2>Report summary</h2>
        <div className="report-bars">
          <div>
            <p>Completion</p>
            <div className="bar-track">
              <span className="bar-fill" style={{ width: `${completionRate}%` }} />
            </div>
            <strong>{loading ? "..." : `${completionRate}%`}</strong>
          </div>
          <div>
            <p>Cancellation</p>
            <div className="bar-track">
              <span className="bar-fill bar-fill-muted" style={{ width: `${cancellationRate}%` }} />
            </div>
            <strong>{loading ? "..." : `${cancellationRate}%`}</strong>
          </div>
        </div>
      </article>
    </section>
  );
}
