const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

export async function fetchRuns(limit = 20) {
  const res = await fetch(`${BASE}/runs?limit=${limit}`);
  return res.json();
}

export async function fetchRunEvents(runId: number) {
  const res = await fetch(`${BASE}/runs/${runId}/events`);
  return res.json();
}
