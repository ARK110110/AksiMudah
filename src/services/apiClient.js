const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://aksimudah-backend.vercel.app";

const TOKEN_STORAGE_KEY = "aksimudah_token";

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}
  
export function setStoredToken(token) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest(
  path,
  { method = "GET", body, token, isFormData = false } = {}
) {
  const authToken = token ?? getStoredToken();
  const headers = {};
  if (!isFormData) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    cache: "no-store",
  });

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const error = new Error(
      payload?.message || `Request gagal (${res.status})`
    );
    error.status = res.status;
    error.code = payload?.code || null;
    error.details = payload?.details || null;
    error.fieldErrors = payload?.details || payload?.fieldErrors || null;
    throw error;
  }

  return payload;
}
