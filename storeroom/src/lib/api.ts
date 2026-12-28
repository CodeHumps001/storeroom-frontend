import { deleteToken } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:3000/api/v1"
    : "");

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  if (!API_URL) {
    throw new Error("The backend URL is not configured. Set NEXT_PUBLIC_API_URL to your API's /api/v1 address.");
  }
  const url = `${API_URL}${endpoint}`;
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  options.headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  const activeBranchId = localStorage.getItem("activeBranchId");
  if (activeBranchId) {
    options.headers = {
      ...options.headers,
      "X-Branch-Id": activeBranchId,
    };
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));

    // Login expired or token rejected: clear it and go to login, then come back
    if (response.status === 401 && token && !endpoint.startsWith("/auth/login")) {
      deleteToken();
      if (!window.location.pathname.startsWith("/login")) {
        const here = window.location.pathname + window.location.search;
        window.location.href = `/login?next=${encodeURIComponent(here)}`;
      }
    }

    const requestError = new Error(error.message || "Something went wrong") as Error & {
      status: number;
    };
    requestError.status = response.status;
    throw requestError;
  }

  return response.json();
};

export default apiRequest;