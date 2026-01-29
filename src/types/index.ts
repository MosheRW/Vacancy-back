import { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'USER';
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export interface GoogleTokenPayload {
  email: string;
  name: string;
  picture?: string;
  email_verified?: boolean;
}

export interface DeclarationInput {
  date: string;
  location: 'OFFICE' | 'OPEN_SPACE';
}

export interface UserUpdateInput {
  name?: string;
  role?: 'ADMIN' | 'USER';
  keyType?: 'NONE' | 'DIGITAL' | 'PHYSICAL';
}
