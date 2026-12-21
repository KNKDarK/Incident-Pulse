import { useState } from "react";
import { ArrowLeft, Trash2, Clock, CheckCircle2, Plus } from "lucide-react";
import { StatusBadge, SeverityBadge } from "../components/Badges";
import { addTimelineUpdate, updateIncident, deleteIncident } from "../api/incidents";

export default function IncidentDetail({ incident, onBack, onUpdated, onDeleted }) {
  const [message, setMessage] = useState("");
  const [author, setAuthor] = useState(incident.owner || "");
  const [nextStatus, setNextStatus] = useState(incident.status);
  const [rootCause, setRootCause] = useState(incident.postmortem?.rootCause || "");
  const [newTask, setNewTask] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleTimelineSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const updated = await addTimelineUpdate(incident._id, {
        message,
        author,
        status: nextStatus,
      });
      setMessage("");
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSavePostmortem = async () => {
    setError("");
    setBusy(true);
    try {
      const updated = await updateIncident(incident._id, {
        postmortem: {
          rootCause,
          actionItems: incident.postmortem?.actionItems || [],
        },
      });
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAddActionItem = async () => {
    if (!newTask.trim()) return;
    setError("");
    try {
      const items = [
        ...(incident.postmortem?.actionItems || []),
        { task: newTask.trim(), done: false },
      ];
      const updated = await updateIncident(incident._id, {
        postmortem: { rootCause, actionItems: items },
      });
      setNewTask("");
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleItem = async (idx) => {
    setError("");
    try {
      const items = (incident.postmortem?.actionItems || []).map((item, i) =>
        i === idx ? { task: item.task, done: !item.done } : { task: item.task, done: item.done }
      );
      const updated = await updateIncident(incident._id, {
        postmortem: { rootCause, actionItems: items },
      });
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this incident permanently?")) return;
    setError("");
    try {
      await deleteIncident(incident._id);
      onDeleted(incident._id);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="detail-view">
      <div className="detail-topbar">
        <button className="btn secondary" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <button className="btn danger" onClick={handleDelete}>
          <Trash2 size={16} /> Delete
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="card detail-header">
        <div className="badges">
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
          <span className="pill">{incident.service}</span>
        </div>
        <h1>{incident.title}</h1>
        <p className="muted">{incident.description}</p>
        <div className="meta-row">
          <span>Owner: <strong>{incident.owner}</strong></span>
          <span>Opened: {new Date(incident.createdAt).toLocaleString()}</span>
          {incident.postmortem?.durationMinutes && (
            <span>MTTR: <strong>{incident.postmortem.durationMinutes} min</strong></span>
          )}
        </div>
      </div>

      <div className="detail-grid">
        <div className="card">
          <h3><Clock size={16} /> Timeline Updates</h3>
          <div className="timeline">
            {incident.timeline.map((entry, idx) => (
              <div key={entry._id || idx} className="timeline-item">
                <div className="timeline-meta">
                  <StatusBadge status={entry.status} />
                  <span className="muted">
                    {entry.author} · {new Date(entry.createdAt).toLocaleString()}
                  </span>
                </div>
                <p>{entry.message}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleTimelineSubmit} className="form timeline-form">
            <div className="form-row">
              <input
                required
                placeholder="Author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="Investigating">Investigating</option>
                <option value="Identified">Identified</option>
                <option value="Monitoring">Monitoring</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Add status update (e.g., Rolled back ingress config)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit" className="btn primary" disabled={busy}>
              Post Update
            </button>
          </form>
        </div>

        <div className="card">
          <h3><CheckCircle2 size={16} /> Postmortem & Action Items</h3>
          <div className="form">
            <label>
              Root Cause Summary
              <textarea
                rows={4}
                placeholder="Document what caused the incident and how it was mitigated..."
                value={rootCause}
                onChange={(e) => setRootCause(e.target.value)}
              />
            </label>
            <button className="btn secondary" onClick={handleSavePostmortem} disabled={busy}>
              Save Root Cause
            </button>

            <div className="action-items">
              <h4>Follow-up Action Items</h4>
              {(incident.postmortem?.actionItems || []).map((item, idx) => (
                <label key={item._id || idx} className="check-item">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => handleToggleItem(idx)}
                  />
                  <span className={item.done ? "done" : ""}>{item.task}</span>
                </label>
              ))}
              <div className="inline-add">
                <input
                  placeholder="New action item..."
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                />
                <button type="button" className="btn primary" onClick={handleAddActionItem}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
