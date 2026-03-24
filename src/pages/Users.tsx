import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type UserRecord = {
  id: string;
  name?: string;
  email?: string;
  location?: string;
};

export default function Users() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchUsers() {
      try {
        const usersSnapshot = await getDocs(collection(db, "users"));
        const records: UserRecord[] = usersSnapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...(docSnapshot.data() as Omit<UserRecord, "id">),
        }));
        setUsers(records);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      } finally {
        setLoading(false);
      }
    }

    void fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return users;
    }

    return users.filter((user) => {
      const fields = [user.name ?? "", user.email ?? "", user.location ?? ""];
      return fields.some((field) => field.toLowerCase().includes(query));
    });
  }, [search, users]);

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Management"
        title="Users"
        subtitle="Manage registered customers and quickly find profiles."
        action={
          <input
            className="admin-input"
            placeholder="Search users"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        }
      />

      <article className="panel-card">
        <h2>User directory</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="state-cell">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="state-cell">
                    No users matched your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name ?? "Unknown"}</td>
                    <td>{user.email ?? "-"}</td>
                    <td>{user.location ?? "-"}</td>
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
