import type { UsuarioResponse } from './users.interfaces';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  email: string;
  password: string;
  confirmPassword: string;
  aceptoTerminos: true;
  aceptoDatosSalud: true;
  versionTerminos: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: 'Bearer';
  usuario: UsuarioResponse;
}

export interface MessageResponse {
  message: string;
}
