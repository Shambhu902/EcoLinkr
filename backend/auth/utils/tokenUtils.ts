import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { IUserDocument } from '../models/User.js';

const DEV_JWT_SECRET = 'ecolinkr_super_secret_jwt_key_2026_dev_env';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' && (!secret || secret === DEV_JWT_SECRET || secret.length < 32)) {
    throw new Error('JWT_SECRET must be set to a strong, unique value (>= 32 chars) in production.');
  }
  return secret || DEV_JWT_SECRET;
}
function getJwtExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN || '7d';
}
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
    expiresIn: (getJwtExpiresIn() as any) || '7d',
  };

  return jwt.sign(payload, getJwtSecret(), options);
}

export function generateRefreshTokenString(): { token: string; expiresAt: Date } {
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
  return { token, expiresAt };
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, getJwtSecret()) as TokenPayload;
}
