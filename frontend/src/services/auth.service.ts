import api from "../lib/axios";

export interface User {
  id: string;
  username: string;
  email: string;
  avatar: string | null;
  role: "USER" | "ADMIN";
}

interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

export async function login(email: string, password: string) {
  const response = await api.post<AuthResponse>("/auth/login", { email, password });
  return response.data.data;
}

export async function register(username: string, email: string, password: string) {
  const response = await api.post<AuthResponse>("/auth/register", { username, email, password });
  return response.data.data;
}