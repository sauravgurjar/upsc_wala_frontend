export interface Profile {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: "USER" | "ADMIN";
}

export interface Credentials {
  user: Profile;
  accessToken: string;
  expiresIn: number;
}

export interface Device {
  id: string;
  device: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
}

type ApiEnvelope<T> = { success: true; data: T } | { success: false; error: { code: string; message: string } };

export class ApiError extends Error {
  constructor(message: string, public readonly code: string, public readonly status: number) {
    super(message);
  }
}

const baseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api/v1").replace(/\/$/, "");

export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", "NETWORK", 0);
  }
  let result: ApiEnvelope<T>;
  try {
    result = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError("The server returned an unexpected response.", "INVALID_RESPONSE", response.status);
  }
  if (!response.ok || !result.success) {
    const error = result.success ? null : result.error;
    throw new ApiError(error?.message ?? "Something went wrong. Please try again.", error?.code ?? "UNKNOWN", response.status);
  }
  return result.data;
}

export const authApi = {
  sendCode: (email: string, resend = false) => apiRequest<null>(`/auth/email/${resend ? "resend-otp" : "send-otp"}`, { method: "POST", body: JSON.stringify({ email }) }),
  verifyCode: (email: string, code: string) => apiRequest<Credentials>("/auth/email/verify-otp", { method: "POST", body: JSON.stringify({ email, code }) }),
  signInGoogle: (idToken: string) => apiRequest<Credentials>("/auth/google", { method: "POST", body: JSON.stringify({ idToken }) }),
  linkGoogle: (idToken: string, code: string) => apiRequest<Credentials>("/auth/link", { method: "POST", body: JSON.stringify({ idToken, code }) }),
  refresh: () => apiRequest<Credentials>("/auth/refresh", { method: "POST", headers: { "X-CSRF": "1" } }),
  profile: (token: string) => apiRequest<Profile>("/auth/me", {}, token),
  updateName: (token: string, name: string) => apiRequest<Profile>("/users/me", { method: "PATCH", body: JSON.stringify({ name }) }, token),
  devices: (token: string) => apiRequest<Device[]>("/auth/sessions", {}, token),
  revoke: (token: string, id: string) => apiRequest<null>(`/auth/sessions/${encodeURIComponent(id)}`, { method: "DELETE" }, token),
  logout: (token: string, all = false) => apiRequest<null>(`/auth/logout${all ? "-all" : ""}`, { method: "POST" }, token),
};
