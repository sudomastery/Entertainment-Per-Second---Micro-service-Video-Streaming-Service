import { api } from "./client";
import type { User, AuthTokens } from "@/types";

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  /** Email or username — sent as OAuth2 `username` field */
  username: string;
  password: string;
}

export const userApi = {
  register: (payload: RegisterPayload) =>
    api.post<User>("/api/v1/users/register", payload),

  login: async (payload: LoginPayload): Promise<{ user: User; token: string }> => {
    // OAuth2 password flow expects form data
    const form = new URLSearchParams();
    form.append("username", payload.username);
    form.append("password", payload.password);

    const tokens = await api.post<AuthTokens>("/api/v1/auth/token", form, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    const user = await api.get<User>("/api/v1/users/me");
    return { user, token: tokens.access_token };
  },

  getMe: () => api.get<User>("/api/v1/users/me"),

  getUser: (id: string) => api.get<User>(`/api/v1/users/${id}`),
};
