import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { IUserDocument } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ecolinkr_super_secret_jwt_key_2026_dev_env';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const REFRESH_TOKEN_EXPIRES_DAYS = 30;

export interface TokenPayload {
  id: string;
  email: string;
  role: string;
  name: string;
  tokenVersion?: number;
}

export function generateAccessToken(user: IUserDocument): string {
  const payload: TokenPayload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    name: user.name,
    tokenVersion: user.tokenVersion || 0,
  };

  const options: SignOptions = {
    expiresIn: (JWT_EXPIRES_IN as any) || '7d',
  };

  return jwt.sign(payload, JWT_SECRET, options);
}

export function generateRefreshTokenString(): { token: string; expiresAt: Date } {
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
  return { token, expiresAt };
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}
