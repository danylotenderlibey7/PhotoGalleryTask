import { apiClient } from "./apiClient";

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  email: string;
  token: string;
  roles: string[];
  expiresAt: string;
};

export type CurrentUser = {
  userId: string;
  email: string;
  roles: string[];
};

export async function login(request: LoginRequest) {
  const response = await apiClient.post<LoginResponse>("/auth/login", request);
  return response.data;
}

export async function getMe() {
  const response = await apiClient.get<CurrentUser>("/auth/me");
  return response.data;
}