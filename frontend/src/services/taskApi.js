const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(
  /\/+$/,
  ""
);

export class ApiError extends Error {
  constructor(message, status = 0, fieldErrors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const TOKEN_STORAGE_KEY = "taskmate_token";

function getAuthHeader() {
  try {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeader(),
      ...(options.headers || {}),
    },
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      "Unable to reach the TaskMate server. Ensure the backend is running on port 5000.",
      0
    );
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const message =
      payload?.message || `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status, payload?.errors || null);
  }

  return payload;
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    const data = await res.json();
    return {
      online: res.ok && data?.database === "connected",
      database: data?.database || "disconnected",
    };
  } catch {
    return {
      online: false,
      database: "unreachable",
    };
  }
}

export async function fetchTaskStats() {
  const result = await request("/tasks/stats");
  return result.data;
}

export async function fetchTasks(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      query.set(key, String(value).trim());
    }
  });
  const queryString = query.toString();
  const endpoint = queryString ? `/tasks?${queryString}` : "/tasks";
  const result = await request(endpoint);
  return result.data;
}

export async function createTask(taskData) {
  const result = await request("/tasks", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
  return result;
}

export async function updateTask(taskId, taskData) {
  const result = await request(`/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(taskData),
  });
  return result;
}

export async function toggleTaskStatus(taskId, status) {
  const body = status ? JSON.stringify({ status }) : JSON.stringify({});
  const result = await request(`/tasks/${taskId}/status`, {
    method: "PATCH",
    body,
  });
  return result;
}

export async function deleteTask(taskId) {
  const result = await request(`/tasks/${taskId}`, {
    method: "DELETE",
  });
  return result;
}
