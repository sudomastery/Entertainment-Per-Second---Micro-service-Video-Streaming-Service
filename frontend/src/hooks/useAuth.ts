import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { userApi } from "@/api/userApi";
import type { RegisterPayload, LoginPayload } from "@/api/userApi";
import toast from "react-hot-toast";

export function useAuth() {
  const navigate = useNavigate();
  const { user, token, isAuthenticated, setAuth, logout: _logout } = useAuthStore();

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const user = await userApi.register(payload);
      await login({ username: payload.email, password: payload.password });
      return user;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const login = useCallback(async (payload: LoginPayload) => {
      const { token, user } = await userApi.login(payload);
    setAuth(user, token);
    toast.success(`Welcome back, ${user.username}!`);
    navigate("/");
  }, [setAuth, navigate]);

  const logout = useCallback(() => {
    _logout();
    toast.success("Signed out");
    navigate("/login");
  }, [_logout, navigate]);

  return { user, token, isAuthenticated, register, login, logout };
}
