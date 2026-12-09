import { api } from './client';

export type Credentials = {
  email: string;
  password: string;
};

export type AuthResponse = {
  token: string;
  user: {
    id: number;
    email: string;
  };
};

export type RegisterResponse = {
  email: string;
  needsVerification: true;
  resendIn: number;
  demoCode?: string;
};

export type CodeSentResponse = { resendIn: number; demoCode?: string };

export const register = async (data: Credentials): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>('/auth/register', data);
  return response.data;
};

export const login = async (data: Credentials): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', data);
  return response.data;
};

export const verifyEmail = async (data: { email: string; code: string }): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/verify', data);
  return response.data;
};

export const resendCode = async (email: string): Promise<CodeSentResponse> => {
  const response = await api.post<CodeSentResponse>('/auth/resend', { email });
  return response.data;
};

export const forgotPassword = async (email: string): Promise<{ resendIn: number }> => {
  const response = await api.post<{ resendIn: number }>('/auth/forgot', { email });
  return response.data;
};

export const resetPassword = async (data: {
  email: string;
  code: string;
  password: string;
}): Promise<void> => {
  await api.post('/auth/reset', data);
};
