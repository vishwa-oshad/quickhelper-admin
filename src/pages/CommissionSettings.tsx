import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import PageHeader from "../components/PageHeader";

type CommissionConfig = {
  defaultRate: number;
  expressRate: number;
  minimumPayout: number;
};

const DEFAULT_CONFIG: CommissionConfig = {
  defaultRate: 15,
  expressRate: 20,
  minimumPayout: 500,
};

export default function CommissionSettings() {
  const [config, setConfig] = useState<CommissionConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchConfig() {
      try {
        const configDoc = await getDoc(doc(db, "settings", "commission"));
        if (configDoc.exists()) {
          const incoming = configDoc.data() as Partial<CommissionConfig>;
          setConfig((currentConfig) => ({
            defaultRate: incoming.defaultRate ?? currentConfig.defaultRate,
            expressRate: incoming.expressRate ?? currentConfig.expressRate,
            minimumPayout: incoming.minimumPayout ?? currentConfig.minimumPayout,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch commission settings:", error);
      } finally {
        setLoading(false);
      }
    }

    void fetchConfig();
  }, []);

  async function saveSettings() {
    setSaving(true);
    setMessage("");

    try {
      await setDoc(doc(db, "settings", "commission"), config, { merge: true });
      setMessage("Commission settings saved.");
    } catch (error) {
      console.error("Failed to save commission settings:", error);
      setMessage("Could not save settings. Check permissions.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-section">
      <PageHeader
        eyebrow="Finance"
        title="Commission Settings"
        subtitle="Configure rates used for worker payouts and admin revenue."
      />

      <article className="panel-card form-card">
        <h2>Commission configuration</h2>

        <label className="form-field">
          <span>Default commission (%)</span>
          <input
            className="admin-input"
            type="number"
            min={0}
            max={100}
            disabled={loading}
            value={config.defaultRate}
            onChange={(event) =>
              setConfig((currentConfig) => ({
                ...currentConfig,
                defaultRate: Number(event.target.value),
              }))
            }
          />
        </label>

        <label className="form-field">
          <span>Express service commission (%)</span>
          <input
            className="admin-input"
            type="number"
            min={0}
            max={100}
            disabled={loading}
            value={config.expressRate}
            onChange={(event) =>
              setConfig((currentConfig) => ({
                ...currentConfig,
                expressRate: Number(event.target.value),
              }))
            }
          />
        </label>

        <label className="form-field">
          <span>Minimum payout threshold</span>
          <input
            className="admin-input"
            type="number"
            min={0}
            disabled={loading}
            value={config.minimumPayout}
            onChange={(event) =>
              setConfig((currentConfig) => ({
                ...currentConfig,
                minimumPayout: Number(event.target.value),
              }))
            }
          />
        </label>

        <div className="form-actions">
          <button type="button" className="row-btn row-btn-primary" onClick={() => void saveSettings()} disabled={saving || loading}>
            {saving ? "Saving..." : "Save settings"}
          </button>
          {message ? <p className="form-message">{message}</p> : null}
        </div>
      </article>
    </section>
  );
}
