// All communication with the Express API lives in this one file.
// Components never call fetch() directly - they call these functions instead.
// Benefits: the base URL and token handling are written once, errors are handled
// consistently, and the UI code stays focused on presentation (separation of concerns).

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const TOKEN_KEY = "token";

// An Error that also carries the HTTP status and any per-field validation errors
// returned by the server, e.g. { deadline: "Deadline cannot be in the past" }
export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// AuthContext registers a function here so that ANY request that comes back
// 401 (token missing/expired) logs the user out automatically.
let handleUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  handleUnauthorized = fn;
};

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch only throws when the server can't be reached at all
    throw new ApiError(
      "Can't reach the server. Check the API is running on port 3000.",
      0
    );
  }

  // Some responses may have no JSON body, so parse defensively
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth) handleUnauthorized();
    throw new ApiError(
      data.error || `Request failed (${response.status})`,
      response.status,
      data.errors || {}
    );
  }

  return data;
}

// ---------- Users ----------
export const loginUser = (credentials) =>
  request("/users/login", { method: "POST", body: credentials, auth: false });

export const registerUser = (details) =>
  request("/users/register", { method: "POST", body: details, auth: false });

// ---------- Tasks ----------
export const getTasks = () => request("/tasks");

export const getTask = (id) => request(`/tasks/${id}`);

export const createTask = (task) =>
  request("/tasks", { method: "POST", body: task });

export const updateTask = (id, changes) =>
  request(`/tasks/${id}`, { method: "PUT", body: changes });

export const updateTaskStatus = (id, status) =>
  request(`/tasks/${id}/status`, { method: "PATCH", body: { status } });

export const deleteTask = (id) => request(`/tasks/${id}`, { method: "DELETE" });
