import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type CategoryRecord = {
  id: string;
  categoryId: string;
  name: string;
};

type ServiceRecord = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  duration: string;
  price: number;
  providerName: string;
  providerAvatar: string;
  rating: number;
  reviewCount: number;
};

type ServiceForm = {
  name: string;
  description: string;
  duration: string;
  price: string;
  providerName: string;
  providerAvatar: string;
  rating: string;
  reviewCount: string;
};

const emptyForm: ServiceForm = {
  name: "",
  description: "",
  duration: "",
  price: "",
  providerName: "",
  providerAvatar: "",
  rating: "",
  reviewCount: "",
};

export default function ServiceManagement() {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const [message, setMessage] = useState("");

  // Fetch categories on mount
  useEffect(() => {
    async function fetchCategories() {
      try {
        const snapshot = await getDocs(collection(db, "categories"));
        const records: CategoryRecord[] = snapshot.docs
          .map((docSnapshot) => {
            const data = docSnapshot.data() as Partial<CategoryRecord>;
            return {
              id: docSnapshot.id,
              categoryId: data.categoryId ?? "",
              name: data.name ?? "Untitled",
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name));

        setCategories(records);
        if (records.length > 0) {
          setSelectedCategoryId(records[0].id);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        setMessage("Failed to load categories.");
      } finally {
        setLoading(false);
      }
    }

    void fetchCategories();
  }, []);

  // Fetch services when category changes
  useEffect(() => {
    async function fetchServices() {
      if (!selectedCategoryId) return;

      try {
        const selectedCat = categories.find((cat) => cat.id === selectedCategoryId);
        if (!selectedCat) return;

        const servicesQuery = query(
          collection(db, "services"),
          where("categoryId", "==", selectedCat.categoryId),
        );
        const snapshot = await getDocs(servicesQuery);
        const records: ServiceRecord[] = snapshot.docs.map((docSnapshot) => {
          const data = docSnapshot.data() as Partial<ServiceRecord>;
          return {
            id: docSnapshot.id,
            categoryId: data.categoryId ?? selectedCat.categoryId,
            name: data.name ?? "Untitled",
            description: data.description ?? "",
            duration: data.duration ?? "",
            price: typeof data.price === "number" ? data.price : 0,
            providerName: data.providerName ?? "",
            providerAvatar: data.providerAvatar ?? "",
            rating: typeof data.rating === "number" ? data.rating : 0,
            reviewCount: typeof data.reviewCount === "number" ? data.reviewCount : 0,
          };
        });

        setServices(records);
      } catch (error) {
        console.error("Failed to fetch services:", error);
        setMessage("Failed to load services for this category.");
      }
    }

    void fetchServices();
  }, [selectedCategoryId, categories]);

  const selectedCategory = useMemo(
    () => categories.find((cat) => cat.id === selectedCategoryId),
    [categories, selectedCategoryId],
  );

  function onFormChange<K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) {
    setForm((currentForm) => ({
      ...currentForm,
      [key]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
  }

  function startEdit(service: ServiceRecord) {
    setEditingId(service.id);
    setForm({
      name: service.name,
      description: service.description,
      duration: service.duration,
      price: service.price.toString(),
      providerName: service.providerName,
      providerAvatar: service.providerAvatar,
      rating: service.rating.toString(),
      reviewCount: service.reviewCount.toString(),
    });
    setMessage("");
  }

  async function submitService() {
    if (!form.name.trim() || !form.description.trim()) {
      setMessage("Name and Description are required.");
      return;
    }

    if (!selectedCategory) {
      setMessage("Please select a category.");
      return;
    }

    const price = parseFloat(form.price) || 0;
    const rating = parseFloat(form.rating) || 0;
    const reviewCount = parseInt(form.reviewCount, 10) || 0;

    const payload = {
      categoryId: selectedCategory.categoryId,
      name: form.name.trim(),
      description: form.description.trim(),
      duration: form.duration.trim(),
      price,
      providerName: form.providerName.trim(),
      providerAvatar: form.providerAvatar.trim(),
      rating,
      reviewCount,
    };

    setSaving(true);
    setMessage("");

    try {
      if (editingId) {
        await updateDoc(doc(db, "services", editingId), payload);
        setServices((currentServices) =>
          currentServices.map((service) =>
            service.id === editingId
              ? {
                  id: editingId,
                  ...payload,
                }
              : service,
          ),
        );
        setMessage("Service updated successfully.");
      } else {
        const createdDoc = await addDoc(collection(db, "services"), payload);
        const createdRecord: ServiceRecord = {
          id: createdDoc.id,
          ...payload,
        };
        setServices((currentServices) => [...currentServices, createdRecord]);
        setMessage("Service added successfully.");
      }

      resetForm();
    } catch (error) {
      console.error("Failed to save service:", error);
      setMessage("Failed to save service.");
    } finally {
      setSaving(false);
    }
  }

  async function removeService(serviceId: string) {
    setDeletingId(serviceId);
    setMessage("");

    try {
      await deleteDoc(doc(db, "services", serviceId));
      setServices((currentServices) => currentServices.filter((service) => service.id !== serviceId));

      if (editingId === serviceId) {
        resetForm();
      }

      setMessage("Service deleted successfully.");
    } catch (error) {
      console.error("Failed to delete service:", error);
      setMessage("Failed to delete service.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Service Management"
        title="Services"
        subtitle="Manage services under each category with full CRUD operations."
      />

      <div className="two-column-grid">
        <article className="panel-card form-card">
          <div className="form-field">
            <label>
              <span>Select Category</span>
              <select
                className="admin-input"
                value={selectedCategoryId}
                onChange={(event) => {
                  setSelectedCategoryId(event.target.value);
                  resetForm();
                }}
              >
                <option value="">-- Choose a category --</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <h2 style={{ marginTop: "16px" }}>
            {editingId ? "Update service" : "Add new service"}
          </h2>

          <label className="form-field">
            <span>Service Name</span>
            <input
              className="admin-input"
              value={form.name}
              placeholder="Plumbing - Basic"
              onChange={(event) => onFormChange("name", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Description</span>
            <textarea
              className="admin-input"
              value={form.description}
              placeholder="Quick and efficient basic service with full inspection"
              onChange={(event) => onFormChange("description", event.target.value)}
              rows={3}
            />
          </label>

          <label className="form-field">
            <span>Duration</span>
            <input
              className="admin-input"
              value={form.duration}
              placeholder="1-2 hours"
              onChange={(event) => onFormChange("duration", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Price</span>
            <input
              className="admin-input"
              type="number"
              value={form.price}
              placeholder="49"
              onChange={(event) => onFormChange("price", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Provider Name</span>
            <input
              className="admin-input"
              value={form.providerName}
              placeholder="Alex Mitchell"
              onChange={(event) => onFormChange("providerName", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Provider Avatar URL</span>
            <input
              className="admin-input"
              value={form.providerAvatar}
              placeholder="https://..."
              onChange={(event) => onFormChange("providerAvatar", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Rating</span>
            <input
              className="admin-input"
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={form.rating}
              placeholder="4.8"
              onChange={(event) => onFormChange("rating", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Review Count</span>
            <input
              className="admin-input"
              type="number"
              value={form.reviewCount}
              placeholder="128"
              onChange={(event) => onFormChange("reviewCount", event.target.value)}
            />
          </label>

          <div className="form-actions">
            <button
              type="button"
              className="row-btn row-btn-primary"
              disabled={saving || !selectedCategory}
              onClick={() => void submitService()}
            >
              {saving ? "Saving..." : editingId ? "Update service" : "Add service"}
            </button>
            {editingId ? (
              <button type="button" className="row-btn" onClick={resetForm}>
                Cancel edit
              </button>
            ) : null}
          </div>

          {message ? <p className="form-message">{message}</p> : null}
        </article>

        <article className="panel-card category-main-card">
          <h2>Selected category</h2>
          {selectedCategory ? (
            <div className="category-main-details">
              <p>
                <strong>Name:</strong> {selectedCategory.name}
              </p>
              <p>
                <strong>Services:</strong> {services.length}
              </p>
              <p style={{ marginTop: "12px", fontSize: "0.85rem", color: "var(--ink-500)" }}>
                Total services in this category
              </p>
            </div>
          ) : (
            <p className="form-message">Select a category to view or add services.</p>
          )}
        </article>
      </div>

      {selectedCategory && (
        <article className="panel-card">
          <h2>Services in {selectedCategory.name}</h2>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Duration</th>
                  <th>Price</th>
                  <th>Provider</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="state-cell">
                      Loading services...
                    </td>
                  </tr>
                ) : services.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="state-cell">
                      No services in this category yet.
                    </td>
                  </tr>
                ) : (
                  services.map((service) => {
                    const deleting = deletingId === service.id;
                    const disabled = Boolean(deletingId) || saving;

                    return (
                      <tr key={service.id}>
                        <td>{service.name}</td>
                        <td className="text-truncate">{service.description}</td>
                        <td>{service.duration}</td>
                        <td>${service.price.toFixed(2)}</td>
                        <td className="text-truncate">{service.providerName}</td>
                        <td>
                          {service.rating} ({service.reviewCount})
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="row-btn"
                              disabled={disabled}
                              onClick={() => startEdit(service)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="row-btn row-btn-danger"
                              disabled={disabled}
                              onClick={() => void removeService(service.id)}
                            >
                              {deleting ? "Deleting..." : "Delete"}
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
      )}
    </section>
  );
}
