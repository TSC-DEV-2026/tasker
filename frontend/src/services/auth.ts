import type { AuthResponse, User } from '../types'
import { api } from './client'

type MessageResponse = { message: string }

export async function login(cpf: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', { cpf, password })
  return data
}

export async function logout(refreshToken: string | null): Promise<void> {
  await api.post('/auth/logout', { refresh_token: refreshToken })
}

export async function logoutAll(): Promise<void> {
  await api.post('/auth/logout-all')
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await api.post('/auth/change-password', {
    current_password: currentPassword,
    new_password: newPassword,
  })
}

export async function forgotPassword(email: string): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/auth/forgot-password', { email })
  return data
}

export async function resetPassword(token: string, newPassword: string): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/auth/reset-password', {
    token,
    new_password: newPassword,
  })
  return data
}

export async function fetchMe(): Promise<User> {
  const { data } = await api.get<User>('/auth/me')
  return data
}
