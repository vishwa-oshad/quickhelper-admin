import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

interface User {
  id: string;
  name: string;
  email: string;
  location: string;
  registeredDate: string; // ISO string or Firestore Timestamp
}

function formatDate(value: unknown): string {
  if (!value) return "—";
  // Handle Firestore Timestamp
  if (typeof value === "object" && value !== null && "toDate" in value) {
    return (value as { toDate: () => Date }).toDate().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
  const d = new Date(value as string);
  if (isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const AVATAR_PALETTE = [
  "#174781", "#3387D1", "#EB802B", "#EF8E3A",
  "#1a6b9e", "#2d7fcc", "#c96e20", "#0f3360",
];

function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "users"));
        const data: User[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<User, "id">),
        }));
        setUsers(data);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.location?.toLowerCase().includes(q)
    );
  });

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
          --border-strong: #b4c4d8;
          --text: #1a2840;
          --text-muted: #4d6178;
          --text-dim: #8fa3ba;
          --accent: #EB802B;
          --accent-light: rgba(235, 128, 43, 0.10);
          --rule: #dde5f0;
        }

        .users-root {
          font-family: 'Inter', sans-serif;
          background: var(--bg);
          min-height: 100vh;
          color: var(--text);
          padding: 40px 44px;
        }

        /* ── Header ── */
        .header {
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: end;
          margin-bottom: 36px;
          gap: 20px;
        }

        .header-eyebrow {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          font-weight: 400;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #3387D1;
          margin-bottom: 8px;
        }

        .header-title {
          font-family: 'Inter', sans-serif;
          font-size: 32px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--text);
          line-height: 1;
        }

        .header-subtitle {
          font-size: 13px;
          color: var(--text-muted);
          margin-top: 6px;
          font-weight: 400;
        }

        /* ── Search ── */
        .search-wrap {
          position: relative;
        }

        .search-wrap svg {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-dim);
          pointer-events: none;
        }

        .search-input {
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 10px 14px 10px 38px;
          color: var(--text);
          width: 240px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }

        .search-input::placeholder { color: var(--text-dim); }
        .search-input:focus {
          border-color: #3387D1;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(51, 135, 209, 0.12);
        }

        /* ── Divider ── */
        .rule {
          height: 1px;
          background: var(--rule);
          margin-bottom: 28px;
        }

        /* ── Stats row ── */
        .stats-row {
          display: flex;
          gap: 32px;
          margin-bottom: 28px;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .stat-value {
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 700;
          color: #174781;
          line-height: 1;
        }

        .stat-label {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text-muted);
        }

        .stat-divider {
          width: 1px;
          background: var(--border);
          align-self: stretch;
        }

        /* ── Table ── */
        .table-card {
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
          padding: 13px 20px;
          text-align: left;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--text-muted);
        }

        tbody tr {
          border-bottom: 1px solid var(--border);
          transition: background 0.12s;
        }

        tbody tr:last-child { border-bottom: none; }
        tbody tr:hover { background: var(--surface-2); }

        td {
          padding: 15px 20px;
          vertical-align: middle;
        }

        /* ── Avatar + Name cell ── */
        .name-cell-inner {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          font-weight: 600;
          color: #fff;
          flex-shrink: 0;
          letter-spacing: 0.02em;
        }

        .user-name {
          font-weight: 700;
          font-size: 14px;
          color: var(--text);
          letter-spacing: -0.01em;
        }

        /* ── Email cell ── */
        .email-cell {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          font-weight: 400;
          color: var(--text-muted);
        }

        /* ── Location cell ── */
        .location-cell-inner {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: var(--text-muted);
          font-weight: 300;
        }

        .location-cell-inner svg { color: var(--text-dim); flex-shrink: 0; }

        /* ── Date cell ── */
        .date-cell {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: var(--text-dim);
          font-weight: 300;
        }

        /* ── Loading ── */
        .loading-cell {
          text-align: center;
          padding: 72px 20px;
        }

        .skeleton-rows {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .skeleton-row {
          display: grid;
          grid-template-columns: 2fr 2fr 1.5fr 1.2fr;
          gap: 16px;
          padding: 16px 20px;
          border-bottom: 1px solid var(--border);
          align-items: center;
          animation: shimmer 1.4s ease-in-out infinite;
        }

        .skeleton-row:last-child { border-bottom: none; }

        .skel {
          height: 12px;
          border-radius: 4px;
          background: linear-gradient(90deg, var(--surface-2) 25%, var(--border) 50%, var(--surface-2) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.4s ease-in-out infinite;
        }

        .skel-name { width: 60%; height: 14px; }
        .skel-email { width: 80%; }
        .skel-location { width: 50%; }
        .skel-date { width: 65%; }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        /* ── Empty ── */
        .empty-state {
          text-align: center;
          padding: 80px 20px;
        }

        .empty-glyph {
          font-size: 40px;
          color: var(--border-strong);
          margin-bottom: 14px;
          line-height: 1;
        }

        .empty-text {
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          color: var(--text-dim);
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .users-root { padding: 28px 16px; }
          .header { grid-template-columns: 1fr; }
          .search-input { width: 100%; }
          td.location-col, th.location-col { display: none; }
          .stats-row { gap: 20px; }
        }
      `}</style>

      <div className="users-root">
        {/* Header */}
        <div className="header">
          <div>
            <p className="header-eyebrow">Admin · Management</p>
            <h1 className="header-title">Users</h1>
            <p className="header-subtitle">
              All registered accounts on the platform
            </p>
          </div>
          <div className="search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="search-input"
              type="text"
              placeholder="Search users…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="rule" />

        {/* Stats */}
        {!loading && (
          <div className="stats-row">
            <div className="stat">
              <span className="stat-value">{users.length}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-value">{filtered.length}</span>
              <span className="stat-label">Showing</span>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>User Name</th>
                <th>Email</th>
                <th className="location-col">Location</th>
                <th>Registered Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={4} style={{ padding: 0 }}>
                      <div className="skeleton-row">
                        <div className="skel skel-name" />
                        <div className="skel skel-email" />
                        <div className="skel skel-location" />
                        <div className="skel skel-date" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-state">
                      <div className="empty-glyph">∅</div>
                      <p className="empty-text">
                        {search ? "No users match your search" : "No users found"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr key={user.id}>
                    {/* Name */}
                    <td>
                      <div className="name-cell-inner">
                        <div
                          className="avatar"
                          style={{ background: avatarColor(user.name ?? "") }}
                        >
                          {getInitials(user.name ?? "?")}
                        </div>
                        <span className="user-name">{user.name}</span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="email-cell">{user.email}</td>

                    {/* Location */}
                    <td className="location-col">
                      <div className="location-cell-inner">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                        {user.location || "—"}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="date-cell">
                      {formatDate(user.registeredDate)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}