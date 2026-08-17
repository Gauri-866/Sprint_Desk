import { create } from "zustand";

const AUTH_BASE = "https://dummyjson.com/auth";
const REFRESH_KEY = "sprintdesk_refresh_token";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

interface AuthResponse {
  accessToken?: string;
  refreshToken?: string;
  token?: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  id: number;
  image?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  checking: boolean;
  error: string | null;
  login: (username: string, password: string, remember: boolean) => Promise<void>;
  restore: () => Promise<void>;
  logout: () => void;
}

let memoryToken: string | null = null;

function mapUser(data: AuthResponse): AuthUser {
  return {
    id: data.id,
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    image: data.image,
  };
}

async function request(path: string, body: Record<string, unknown>): Promise<AuthResponse> {
  const response = await fetch(`${AUTH_BASE}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? "Authentication failed");
  }
  return (await response.json()) as AuthResponse;
}

export function getAccessToken(): string | null {
  return memoryToken;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  checking: true,
  error: null,

  login: async (username, password, remember) => {
    const data = await request("login", { username, password, expiresInMins: 30 });
    memoryToken = data.accessToken ?? data.token ?? null;
    if (remember && data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
    if (!remember) localStorage.removeItem(REFRESH_KEY);
    set({ user: mapUser(data), accessToken: memoryToken, checking: false, error: null });
  },

  restore: async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    if (!refreshToken) {
      set({ checking: false });
      return;
    }
    try {
      const data = await request("refresh", { refreshToken, expiresInMins: 30 });
      memoryToken = data.accessToken ?? data.token ?? null;
      set({ user: mapUser(data), accessToken: memoryToken, checking: false, error: null });
    } catch {
      localStorage.removeItem(REFRESH_KEY);
      memoryToken = null;
      set({ checking: false, user: null, accessToken: null });
    }
  },

  logout: () => {
    memoryToken = null;
    localStorage.removeItem(REFRESH_KEY);
    set({ user: null, accessToken: null, error: null });
  },
}));

export async function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (memoryToken) headers.set("Authorization", `Bearer ${memoryToken}`);
  const response = await fetch(input, { ...init, headers });
  return response;
}
