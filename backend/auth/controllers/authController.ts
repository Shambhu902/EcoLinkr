import { Request, Response } from 'express';
import { authService } from '../services/authService.js';
import { validateRegistration, validateLogin } from '../validators/authValidators.js';

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const validation = validateRegistration(req.body);
      if (!validation.isValid) {
        res.status(400).json({ success: false, message: validation.errors.join(' ') });
        return;
      }

      if (req.body.role === 'ADMIN') {
        res.status(403).json({
          success: false,
          message: 'Public registration for ADMIN role is not permitted.',
        });
        return;
      }

      const clientInfo = {
        ip: req.ip || (req.headers['x-forwarded-for'] as string),
        userAgent: req.headers['user-agent'],
      };

      const result = await authService.register(req.body, clientInfo);

      res.status(201).json({
        success: true,
        requiresVerification: true,
        email: result.email,
        message: result.message,
      });
    } catch (error: any) {
      const statusCode = error.message.includes('already exists') ? 409 : error.message.includes('verification email') ? 502 : 500;
      res.status(statusCode).json({ success: false, message: error.message });
    }
  }

  async registerAdmin(req: Request, res: Response): Promise<void> {
    try {
      const { adminSecretKey } = req.body;
      const clientInfo = {
        ip: req.ip || (req.headers['x-forwarded-for'] as string),
        userAgent: req.headers['user-agent'],
      };

      const result = await authService.registerAdmin(req.body, adminSecretKey, clientInfo);

      res.status(201).json({
        success: true,
        message: 'Admin account created successfully.',
        token: result.token,
        refreshToken: result.refreshToken,
        user: result.user,
      });
    } catch (error: any) {
      const statusCode = error.message.includes('Unauthorized') ? 403 : 400;
      res.status(statusCode).json({ success: false, message: error.message });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const validation = validateLogin(req.body);
      if (!validation.isValid) {
        res.status(400).json({ success: false, message: validation.errors.join(' ') });
        return;
      }

      const clientInfo = {
        ip: req.ip || (req.headers['x-forwarded-for'] as string),
        userAgent: req.headers['user-agent'],
      };

      const result = await authService.login(req.body.email, req.body.password, clientInfo);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json({
        success: true,
        message: 'Logged in successfully.',
        token: result.token,
        refreshToken: result.refreshToken,
        user: result.user,
      });
    } catch (error: any) {
      if (error.message === 'EMAIL_NOT_VERIFIED') {
        res.status(403).json({
          success: false,
          code: 'EMAIL_NOT_VERIFIED',
          email: String(req.body?.email || '').toLowerCase().trim(),
          message: 'Please verify your email address to continue.',
        });
        return;
      }
      const isAuthErr = error.message.includes('Invalid email') || error.message.includes('suspended');
      res.status(isAuthErr ? 401 : 500).json({ success: false, message: error.message });
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const token = req.body.refreshToken || req.cookies?.refreshToken;
      if (!token) {
        res.status(400).json({ success: false, message: 'Refresh token is required.' });
        return;
      }

      const clientInfo = {
        ip: req.ip || (req.headers['x-forwarded-for'] as string),
        userAgent: req.headers['user-agent'],
      };

      const result = await authService.rotateRefreshToken(token, clientInfo);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json({
        success: true,
        message: 'Token refreshed successfully.',
        token: result.token,
        refreshToken: result.refreshToken,
      });
    } catch (error: any) {
      res.status(401).json({ success: false, message: error.message });
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    try {
      const token = req.body.refreshToken || req.cookies?.refreshToken;
      const userId = req.user?.id;
      const ip = req.ip || (req.headers['x-forwarded-for'] as string);

      await authService.logout(token, userId, ip);
      res.clearCookie('refreshToken');

      res.json({ success: true, message: 'Logged out successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      if (!email || typeof email !== 'string') {
        res.status(400).json({ success: false, message: 'Email is required.' });
        return;
      }

      await authService.forgotPassword(email, req.ip);
      res.json({
        success: true,
        message: 'If an account exists for this email, a 6-digit reset code has been sent.',
      });
    } catch (error: any) {
      const status = error.message.includes('wait') ? 429 : 500;
      res.status(status).json({ success: false, message: error.message });
    }
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email, otp, newPassword } = req.body;
      if (!email || typeof email !== 'string' || !/^\d{6}$/.test(String(otp ?? '').trim())) {
        res.status(400).json({ success: false, message: 'Email and a 6-digit reset code are required.' });
        return;
      }
      if (typeof newPassword !== 'string' || newPassword.length < 8) {
        res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
        return;
      }

      await authService.resetPassword(email, String(otp), newPassword, req.ip);
      res.json({ success: true, message: 'Password has been reset successfully. You can now log in.' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        res.status(400).json({ success: false, message: 'Current password and new password are required.' });
        return;
      }
      if (typeof newPassword !== 'string' || newPassword.length < 8) {
        res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
        return;
      }

      await authService.changePassword(req.user!.id, currentPassword, newPassword, req.ip);
      res.json({ success: true, message: 'Password changed successfully.' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { email, otp } = req.body;
      if (!email || typeof email !== 'string' || !otp || !/^\d{6}$/.test(String(otp).trim())) {
        res.status(400).json({ success: false, message: 'Email and a 6-digit verification code are required.' });
        return;
      }
      const result = await authService.verifyEmail(email, String(otp), {
        ip: req.ip || (req.headers['x-forwarded-for'] as string),
        userAgent: req.headers['user-agent'],
      });

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json({
        success: true,
        message: 'Email verified. Welcome to EcoLinkr!',
        token: result.token,
        refreshToken: result.refreshToken,
        user: result.user,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async resendEmailOtp(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      if (!email || typeof email !== 'string') {
        res.status(400).json({ success: false, message: 'Email is required.' });
        return;
      }
      await authService.resendEmailOtp(email);
      res.json({ success: true, message: 'If the account exists and is unverified, a new code has been sent.' });
    } catch (error: any) {
      const status = error.message.includes('wait') ? 429 : 500;
      res.status(status).json({ success: false, message: error.message });
    }
  }

}

export const authController = new AuthController();
