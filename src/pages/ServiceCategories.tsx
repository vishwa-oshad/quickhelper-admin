import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type CategoryRecord = {
  id: string;
  categoryId: string;
  name: string;
  imageUrl: string;
};

type CategoryForm = {
  categoryId: string;
  name: string;
  imageUrl: string;
};

const emptyForm: CategoryForm = {
  categoryId: "",
  name: "",
  imageUrl: "",
};

export default function ServiceCategories() {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [message, setMessage] = useState("");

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
              imageUrl: data.imageUrl ?? "",
            };
          })
          .sort((a, b) => a.categoryId.localeCompare(b.categoryId));

        setCategories(records);
        if (records.length > 0) {
          setSelectedId(records[0].id);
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

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === selectedId) ?? categories[0],
    [categories, selectedId],
  );

  function onFormChange<K extends keyof CategoryForm>(key: K, value: CategoryForm[K]) {
    setForm((currentForm) => ({
      ...currentForm,
      [key]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
  }

  function startEdit(category: CategoryRecord) {
    setEditingId(category.id);
    setForm({
      categoryId: category.categoryId,
      name: category.name,
      imageUrl: category.imageUrl,
    });
    setMessage("");
  }

  async function submitCategory() {
    if (!form.categoryId.trim() || !form.name.trim()) {
      setMessage("Category ID and Name are required.");
      return;
    }

    const payload = {
      categoryId: form.categoryId.trim(),
      name: form.name.trim(),
      imageUrl: form.imageUrl.trim(),
    };

    setSaving(true);
    setMessage("");

    try {
      if (editingId) {
        await updateDoc(doc(db, "categories", editingId), payload);
        setCategories((currentCategories) =>
          currentCategories
            .map((category) =>
              category.id === editingId ? { ...category, ...payload } : category,
            )
            .sort((a, b) => a.categoryId.localeCompare(b.categoryId)),
        );
        setMessage("Category updated successfully.");
      } else {
        const createdDoc = await addDoc(collection(db, "categories"), payload);
        const createdRecord: CategoryRecord = {
          id: createdDoc.id,
          ...payload,
        };
        setCategories((currentCategories) =>
          [...currentCategories, createdRecord].sort((a, b) => a.categoryId.localeCompare(b.categoryId)),
        );
        setSelectedId(createdDoc.id);
        setMessage("Category added successfully.");
      }

      resetForm();
    } catch (error) {
      console.error("Failed to save category:", error);
      setMessage("Failed to save category.");
    } finally {
      setSaving(false);
    }
  }

  async function removeCategory(categoryId: string) {
    setDeletingId(categoryId);
    setMessage("");

    try {
      await deleteDoc(doc(db, "categories", categoryId));
      setCategories((currentCategories) => currentCategories.filter((category) => category.id !== categoryId));

      if (selectedId === categoryId) {
        const fallback = categories.find((category) => category.id !== categoryId);
        setSelectedId(fallback?.id ?? "");
      }

      if (editingId === categoryId) {
        resetForm();
      }

      setMessage("Category deleted successfully.");
    } catch (error) {
      console.error("Failed to delete category:", error);
      setMessage("Failed to delete category.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Service Management"
        title="Categories"
        subtitle="Manage service categories with full Firebase CRUD operations."
      />

      <div className="two-column-grid">
        <article className="panel-card form-card">
          <h2>{editingId ? "Update category" : "Add new category"}</h2>

          <label className="form-field">
            <span>Category ID</span>
            <input
              className="admin-input"
              value={form.categoryId}
              placeholder="cat_002"
              onChange={(event) => onFormChange("categoryId", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Name</span>
            <input
              className="admin-input"
              value={form.name}
              placeholder="Plumbing"
              onChange={(event) => onFormChange("name", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Image URL</span>
            <input
              className="admin-input"
              value={form.imageUrl}
              placeholder="https://images.unsplash.com/..."
              onChange={(event) => onFormChange("imageUrl", event.target.value)}
            />
          </label>

          <div className="form-actions">
            <button type="button" className="row-btn row-btn-primary" disabled={saving} onClick={() => void submitCategory()}>
              {saving ? "Saving..." : editingId ? "Update category" : "Add category"}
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
          <h2>Main category details</h2>
          {selectedCategory ? (
            <div className="category-main-details">
              <p>
                <strong>categoryId:</strong> {selectedCategory.categoryId}
              </p>
              <p>
                <strong>name:</strong> {selectedCategory.name}
              </p>
              <p>
                <strong>imageUrl:</strong> {selectedCategory.imageUrl || "-"}
              </p>
              {selectedCategory.imageUrl ? (
                <img
                  src={selectedCategory.imageUrl}
                  alt={selectedCategory.name}
                  className="category-preview"
                  loading="lazy"
                />
              ) : (
                <div className="category-preview category-preview-empty">No image preview</div>
              )}
            </div>
          ) : (
            <p className="form-message">Select a category to view details.</p>
          )}
        </article>
      </div>

      <article className="panel-card">
        <h2>All categories</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Category ID</th>
                <th>Name</th>
                <th>Image URL</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="state-cell">
                    Loading categories...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="state-cell">
                    No categories available.
                  </td>
                </tr>
              ) : (
                categories.map((category) => {
                  const deleting = deletingId === category.id;
                  const disabled = Boolean(deletingId) || saving;

                  return (
                    <tr key={category.id}>
                      <td>{category.categoryId}</td>
                      <td>{category.name}</td>
                      <td>{category.imageUrl || "-"}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="row-btn"
                            disabled={disabled}
                            onClick={() => {
                              setSelectedId(category.id);
                              startEdit(category);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="row-btn row-btn-danger"
                            disabled={disabled}
                            onClick={() => void removeCategory(category.id)}
                          >
                            {deleting ? "Deleting..." : "Delete"}
                          </button>
                          <button
                            type="button"
                            className="row-btn row-btn-primary"
                            disabled={disabled}
                            onClick={() => setSelectedId(category.id)}
                          >
                            View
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
