import { useState } from "react";
import { X } from "lucide-react";

export default function CreateIncidentModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    title: "",
    service: "",
    severity: "P2",
    owner: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onCreate(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Report New Incident</h2>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          {error && <div className="alert error">{error}</div>}

          <label>
            Title
            <input
              required
              minLength={5}
              placeholder="e.g., API Gateway 502 spikes in ap-south-1"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>

          <div className="form-row">
            <label>
              Service
              <input
                required
                placeholder="e.g., api-gateway"
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
              />
            </label>

            <label>
              Severity
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                <option value="P1">P1 — Critical</option>
                <option value="P2">P2 — High</option>
                <option value="P3">P3 — Medium</option>
                <option value="P4">P4 — Low</option>
              </select>
            </label>
          </div>

          <label>
            Owner
            <input
              required
              placeholder="e.g., Koushik"
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
            />
          </label>

          <label>
            Description
            <textarea
              required
              minLength={10}
              rows={3}
              placeholder="Describe impact, error rate, and initial observations..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={saving}>
              {saving ? "Creating..." : "Create Incident"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
