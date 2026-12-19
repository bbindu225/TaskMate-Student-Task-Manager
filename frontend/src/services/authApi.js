import { ApiError } from "./taskApi";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(
  /\/+$/,
  ""
);

const TOKEN_STORAGE_KEY = "taskmate_token";

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function clearStoredToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

async function authRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  let response;

  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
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
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}.`,
      response.status,
      payload?.errors || null
    );
  }

  return payload;
}

export async function signupUser({ name, email, password }) {
  const result = await authRequest("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  return result;
}

export async function loginUser({ email, password }) {
  const result = await authRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return result;
}

export async function fetchCurrentUser(token) {
  const result = await authRequest("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return result.data.user;
}
