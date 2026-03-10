const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
const ACCESS_TOKEN_KEY = "civiclink_access_token";

export class ApiClientError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  set: (token) => localStorage.setItem(ACCESS_TOKEN_KEY, token),
  clear: () => localStorage.removeItem(ACCESS_TOKEN_KEY)
};

const parseResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();

  const text = await response.text();
  return text ? { message: text } : {};
};

const request = async (path, { method = "GET", body, headers = {} } = {}) => {
  const token = tokenStore.get();
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const finalHeaders = {
    ...headers
  };

  if (!isFormData) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: finalHeaders,
    credentials: "include",
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined
  });

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new ApiClientError(
      payload?.message || "Request failed",
      response.status,
      payload?.details || null
    );
  }

  return payload;
};

export const apiClient = {
  get: (path) => request(path),
  post: (path, body, options = {}) => request(path, { method: "POST", body, ...options }),
  patch: (path, body, options = {}) => request(path, { method: "PATCH", body, ...options }),
  put: (path, body, options = {}) => request(path, { method: "PUT", body, ...options }),
  delete: (path, options = {}) => request(path, { method: "DELETE", ...options })
};
