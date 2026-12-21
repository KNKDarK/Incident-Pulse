import { useState } from "react";
import { Bug, FileUp } from "lucide-react";
import { importIncidents } from "../api/incidents";
import { parseIncidentDataset } from "../utils/datasetImport";

export default function DeveloperTools({ onImported }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setMessage("");
    setUploading(true);
    try {
      const incidents = await parseIncidentDataset(file);
      const result = await importIncidents(incidents);
      await onImported();
      setMessage(`Imported ${result.imported} incident${result.imported === 1 ? "" : "s"}.`);
    } catch (err) {
      setError(err.message || "Dataset import failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <section className="developer-tools" aria-label="Developer tools">
      <section className="card tool-panel">
        <h2><FileUp size={18} /> Import dataset</h2>
        <p className="muted">
          Add incident records from CSV or Excel. Uploads append to the current dataset.
        </p>
        <label className="file-label" htmlFor="incident-dataset">
          Dataset file
          <input
            id="incident-dataset"
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
        <p className="muted">
          Required columns: title, service, description, owner. Severity defaults to P3;
          status defaults to Investigating. Maximum 500 rows and 5 MB.
        </p>
        {uploading && <p role="status">Importing dataset...</p>}
        {message && <p className="alert success" role="status">{message}</p>}
        {error && <p className="alert error" role="alert">{error}</p>}
      </section>

      <section className="card tool-panel">
        <h2><Bug size={18} /> Report a bug</h2>
        <p className="muted">
          Found a problem? Send the steps to reproduce it and what you expected to happen.
        </p>
        <a
          className="btn secondary report-link"
          href="mailto:knkssmk@gmail.com?subject=IncidentPulse%20bug%20report"
        >
          Email the IncidentPulse team
        </a>
      </section>
    </section>
  );
}
