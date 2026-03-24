import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type BookingRecord = {
  id: string;
  customerName?: string;
  providerName?: string;
  service?: string;
  status?: string;
  scheduledAt?: string | { toDate: () => Date };
};

function formatDate(rawDate?: string | { toDate: () => Date }) {
  if (!rawDate) {
    return "-";
  }

  if (typeof rawDate === "object" && "toDate" in rawDate) {
    return rawDate.toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const parsedDate = new Date(rawDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return rawDate;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Bookings() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const bookingsSnapshot = await getDocs(collection(db, "bookings"));
        const records: BookingRecord[] = bookingsSnapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...(docSnapshot.data() as Omit<BookingRecord, "id">),
        }));
        setBookings(records);
      } catch (error) {
        console.error("Failed to fetch bookings:", error);
      } finally {
        setLoading(false);
      }
    }

    void fetchBookings();
  }, []);

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Monitoring"
        title="Bookings"
        subtitle="Watch all customer bookings and service completion states."
      />

      <article className="panel-card">
        <h2>Booking monitor</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Provider</th>
                <th>Service</th>
                <th>Scheduled</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="state-cell">
                    Loading bookings...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="state-cell">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.customerName ?? "-"}</td>
                    <td>{booking.providerName ?? "-"}</td>
                    <td>{booking.service ?? "-"}</td>
                    <td>{formatDate(booking.scheduledAt)}</td>
                    <td>
                      <span className={`status-badge status-${(booking.status ?? "pending").toLowerCase()}`}>
                        {booking.status ?? "pending"}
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
