import { useEffect, useState, useCallback } from "react";
import { Activity, Plus, Search, AlertTriangle } from "lucide-react";
import { getIncidents, getStats, createIncident } from "./api/incidents";
import { StatusBadge, SeverityBadge } from "./components/Badges";
import CreateIncidentModal from "./components/CreateIncidentModal";
import DeveloperTools from "./components/DeveloperTools";
import IncidentDetail from "./pages/IncidentDetail";
import "./index.css";

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, activeP1: 0, byStatus: {} });
  const [filters, setFilters] = useState({ status: "", severity: "", q: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, summary] = await Promise.all([
        getIncidents(filters),
        getStats(),
      ]);
      setIncidents(list);
      setStats(summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(loadData, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleCreate = async (payload) => {
    await createIncident(payload);
    await loadData();
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand" onClick={() => setSelected(null)}>
          <Activity size={22} className="accent" />
          <span>IncidentPulse</span>
        </div>
        <button className="btn primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> New Incident
        </button>
      </header>

      <main className="container">
        {selected ? (
          <IncidentDetail
            incident={selected}
            onBack={() => setSelected(null)}
            onUpdated={(updated) => {
              setSelected(updated);
              loadData();
            }}
            onDeleted={() => {
              setSelected(null);
              loadData();
            }}
          />
        ) : (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <span className="muted">Total Incidents</span>
                <strong>{stats.total}</strong>
              </div>
              <div className="stat-card">
                <span className="muted">Open Incidents</span>
                <strong>{stats.open}</strong>
              </div>
              <div className="stat-card p1-card">
                <span className="muted">Active P1</span>
                <strong>{stats.activeP1}</strong>
              </div>
              <div className="stat-card">
                <span className="muted">Resolved</span>
                <strong>{stats.byStatus?.Resolved || 0}</strong>
              </div>
            </section>

            <DeveloperTools onImported={loadData} />

            <section className="filters card">
              <div className="search-box">
                <Search size={16} className="muted" />
                <input
                  placeholder="Search by title, service, or owner..."
                  value={filters.q}
                  onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                />
              </div>

              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">All Statuses</option>
                <option value="Investigating">Investigating</option>
                <option value="Identified">Identified</option>
                <option value="Monitoring">Monitoring</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                value={filters.severity}
                onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              >
                <option value="">All Severities</option>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
                <option value="P4">P4</option>
              </select>
            </section>

            {error && (
              <div className="alert error">
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {loading ? (
              <div className="empty">Loading incidents...</div>
            ) : incidents.length === 0 ? (
              <div className="empty">No incidents match your filters.</div>
            ) : (
              <section className="incident-list">
                {incidents.map((inc) => (
                  <article
                    key={inc._id}
                    className="card incident-card"
                    onClick={() => setSelected(inc)}
                  >
                    <div className="incident-main">
                      <div className="badges">
                        <SeverityBadge severity={inc.severity} />
                        <StatusBadge status={inc.status} />
                        <span className="pill">{inc.service}</span>
                      </div>
                      <h3>{inc.title}</h3>
                      <p className="muted">{inc.description}</p>
                    </div>
                    <div className="incident-meta">
                      <span>{inc.owner}</span>
                      <span className="muted">
                        {new Date(inc.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}
      </main>

      {showCreate && (
        <CreateIncidentModal
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}
