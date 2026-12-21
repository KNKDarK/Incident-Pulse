const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = Array.isArray(data?.details)
      ? data.details.map(({ field, message }) => `${field}: ${message}`).join("; ")
      : "";
    throw new Error([data?.error || `Request failed (${res.status})`, details]
      .filter(Boolean)
      .join(": "));
  }
  return data;
}

export const getIncidents = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== "" && v != null)
  ).toString();
  return request(`/incidents${qs ? `?${qs}` : ""}`);
};

export const getStats = () => request("/incidents/stats");
export const getIncidentById = (id) => request(`/incidents/${id}`);
export const createIncident = (payload) =>
  request("/incidents", { method: "POST", body: JSON.stringify(payload) });
export const importIncidents = (incidents) =>
  request("/incidents/import", {
    method: "POST",
    body: JSON.stringify({ incidents }),
  });
export const updateIncident = (id, payload) =>
  request(`/incidents/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
export const addTimelineUpdate = (id, payload) =>
  request(`/incidents/${id}/timeline`, { method: "POST", body: JSON.stringify(payload) });
export const deleteIncident = (id) =>
  request(`/incidents/${id}`, { method: "DELETE" });
