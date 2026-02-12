const BASE = "/api";

async function request(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  // Dashboard
  getStats: () => request("/dashboard/stats"),
  getActivity: (limit = 20) => request(`/activity?limit=${limit}`),

  // Team
  getTeam: () => request("/team"),
  createMember: (data) =>
    request("/team", { method: "POST", body: JSON.stringify(data) }),
  updateMember: (id, data) =>
    request(`/team/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteMember: (id) => request(`/team/${id}`, { method: "DELETE" }),

  // Requirements
  getRequirements: () => request("/requirements"),
  createRequirement: (data) =>
    request("/requirements", { method: "POST", body: JSON.stringify(data) }),
  updateRequirement: (id, data) =>
    request(`/requirements/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteRequirement: (id) =>
    request(`/requirements/${id}`, { method: "DELETE" }),
  convertRequirement: (id, data) =>
    request(`/requirements/${id}/convert`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Roadmap
  getRoadmap: () => request("/roadmap"),
  createRoadmapItem: (data) =>
    request("/roadmap", { method: "POST", body: JSON.stringify(data) }),
  updateRoadmapItem: (id, data) =>
    request(`/roadmap/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteRoadmapItem: (id) => request(`/roadmap/${id}`, { method: "DELETE" }),

  // Tasks
  getTasks: () => request("/tasks"),
  createTask: (data) =>
    request("/tasks", { method: "POST", body: JSON.stringify(data) }),
  updateTask: (id, data) =>
    request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
};
