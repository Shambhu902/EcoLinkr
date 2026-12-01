import { userRepository } from '../repositories/userRepository.js';
import { auditRepository } from '../repositories/auditRepository.js';
import { generateAccessToken, generateRefreshTokenString } from '../utils/tokenUtils.js';
import { hashToken, generateRandomToken, generateOtp, safeEqual } from '../utils/passwordUtils.js';
import { sendOtpEmail } from '../utils/mailer.js';

const OTP_TTL_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
import { IUserDocument } from '../models/User.js';

export class AuthService {
  async register(
    data: any,
    clientInfo: { ip?: string; userAgent?: string } = {}
  ): Promise<{ email: string; message: string }> {
    const email = data.email.toLowerCase().trim();
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      if (existing.isEmailVerified || existing.role === 'ADMIN') {
        throw new Error('An account with this email address already exists.');
      }
      // Abandoned signup (never verified): discard it so the person can register again
      await userRepository.deleteById(existing._id as any);
    }

    const role = data.role === 'RECYCLER' ? 'RECYCLER' : 'COLLECTOR';
    const verificationStatus = role === 'RECYCLER' ? 'PENDING' : 'VERIFIED';

    // Generate email verification OTP (stored hashed)
    const otp = generateOtp();
    const emailVerificationExpires = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

    const newUser = await userRepository.create({
      name: data.name.trim(),
      email,
      password: data.password,
      role,
      phone: data.phone,
      preferredLanguage: data.preferredLanguage || 'en',
      profilePicture: data.profilePicture,
      address: data.address || {
        street: data.street || '',
        city: data.city || 'New Delhi',
        state: data.state || 'Delhi',
        pincode: data.pincode || '110001',
        coordinates: data.coordinates || { lat: 28.6139, lng: 77.2090 },
      },
      // Recycler attributes
      companyName: data.companyName || (role === 'RECYCLER' ? data.name : undefined),
      contactPerson: data.contactPerson || data.name,
      registrationNumber: data.registrationNumber || data.licenseNumber,
      registeredBusinessAddress: data.registeredBusinessAddress || data.facilityAddress,
      licenseNumber: data.licenseNumber,
      facilityAddress: data.facilityAddress || data.registeredBusinessAddress,
      acceptedMaterials: data.acceptedMaterials || data.acceptedCategories || [],
      acceptedCategories: data.acceptedCategories || data.acceptedMaterials || [],
      operatingLocations: data.operatingLocations || [data.city || 'New Delhi'],
      documents: data.documents || [],
      serviceRadiusKm: Number(data.serviceRadiusKm) || 30,
      verificationStatus,
      isEmailVerified: false,
      emailVerificationToken: hashToken(otp),
      emailVerificationExpires,
      emailOtpAttempts: 0,
      emailOtpLastSentAt: new Date(),
      unverifiedExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });

    try {
      await sendOtpEmail(newUser.email, newUser.name, otp, OTP_TTL_MINUTES);
    } catch (err) {
      // Don't keep a user whose verification email could not be delivered
      console.error('Failed to send verification OTP:', err);
      await userRepository.deleteById(newUser._id as any);
      throw new Error('We could not send the verification email. Please check the address and try again.');
    }

    await auditRepository.log({
      userId: newUser._id,
      userEmail: newUser.email,
      role: newUser.role,
      action: 'USER_REGISTERED',
      ipAddress: clientInfo.ip,
      userAgent: clientInfo.userAgent,
      details: { role, verificationStatus },
    });

    let message =
      role === 'RECYCLER'
        ? 'Recycler account registered. Verification is pending administrative review.'
        : 'Collector registered successfully.';
    message += ' Enter the verification code sent to your email to activate your account.';

    return { email: newUser.email, message };
  }

  async registerAdmin(
    data: any,
    secretKey: string,
    clientInfo: { ip?: string; userAgent?: string } = {}
  ): Promise<{ user: any; token: string; refreshToken: string }> {
    const requiredSecret = process.env.ADMIN_SECRET_KEY || 'admin_secret_bootstrap_key_2026';
    if (!secretKey || secretKey !== requiredSecret) {
      throw new Error('Unauthorized: Invalid administrative bootstrap key.');
    }

    const email = data.email.toLowerCase().trim();
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new Error('User already exists.');
    }

    const admin = await userRepository.create({
      name: data.name.trim(),
      email,
      password: data.password,
      role: 'ADMIN',
      verificationStatus: 'VERIFIED',
      accountStatus: 'ACTIVE',
      isEmailVerified: true,
    });

    const token = generateAccessToken(admin);
    const { token: refTokenString, expiresAt } = generateRefreshTokenString();

    await userRepository.createRefreshToken({
      userId: admin._id as any,
      token: refTokenString,
      expiresAt,
      createdByIp: clientInfo.ip,
      userAgent: clientInfo.userAgent,
    });

    await auditRepository.log({
      userId: admin._id,
      userEmail: admin.email,
      role: 'ADMIN',
      action: 'ADMIN_PROVISIONED',
      ipAddress: clientInfo.ip,
      userAgent: clientInfo.userAgent,
    });

    const userObj = admin.toObject();
    delete (userObj as any).password;

    return { user: userObj, token, refreshToken: refTokenString };
  }

  async login(
    emailRaw: string,
    passwordRaw: string,
    clientInfo: { ip?: string; userAgent?: string } = {}
  ): Promise<{ user: any; token: string; refreshToken: string }> {
    const email = emailRaw.toLowerCase().trim();
    const user = await userRepository.findByEmail(email, true);

    if (!user) {
      await auditRepository.log({
        userEmail: email,
        action: 'LOGIN_FAILED_UNKNOWN_EMAIL',
        ipAddress: clientInfo.ip,
        userAgent: clientInfo.userAgent,
        status: 'FAILURE',
      });
      throw new Error('Invalid email address or password.');
    }

    const isMatch = await user.comparePassword(passwordRaw);
    if (!isMatch) {
      await auditRepository.log({
        userId: user._id,
        userEmail: user.email,
        role: user.role,
        action: 'LOGIN_FAILED_WRONG_PASSWORD',
        ipAddress: clientInfo.ip,
        userAgent: clientInfo.userAgent,
        status: 'FAILURE',
      });
      throw new Error('Invalid email address or password.');
    }

    if (user.accountStatus === 'SUSPENDED') {
      throw new Error('Your account has been suspended. Please contact support.');
    }

    if (!user.isEmailVerified && user.role !== 'ADMIN') {
      throw new Error('EMAIL_NOT_VERIFIED');
    }

    if (user.role === 'RECYCLER' && user.verificationStatus === 'SUSPENDED') {
      throw new Error('Your recycler license/account is currently suspended.');
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateAccessToken(user);
    const { token: refTokenString, expiresAt } = generateRefreshTokenString();

    await userRepository.createRefreshToken({
      userId: user._id as any,
      token: refTokenString,
      expiresAt,
      createdByIp: clientInfo.ip,
      userAgent: clientInfo.userAgent,
    });

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      role: user.role,
      action: 'LOGIN_SUCCESS',
      ipAddress: clientInfo.ip,
      userAgent: clientInfo.userAgent,
    });

    const userObj = user.toObject();
    delete (userObj as any).password;

    return { user: userObj, token, refreshToken: refTokenString };
  }

  async rotateRefreshToken(
    oldTokenStr: string,
    clientInfo: { ip?: string; userAgent?: string } = {}
  ): Promise<{ token: string; refreshToken: string }> {
    const existing = await userRepository.findRefreshToken(oldTokenStr);
    if (!existing || existing.revokedAt || Date.now() >= existing.expiresAt.getTime()) {
      throw new Error('Invalid or expired refresh token.');
    }

    const user = await userRepository.findById(existing.userId);
    if (!user || user.accountStatus === 'SUSPENDED') {
      throw new Error('User inactive or suspended.');
    }

    // Revoke old token and issue new pair
    const { token: newRefreshTokenStr, expiresAt } = generateRefreshTokenString();
    existing.revokedAt = new Date();
    existing.revokedByIp = clientInfo.ip;
    existing.replacedByToken = newRefreshTokenStr;
    await existing.save();

    await userRepository.createRefreshToken({
      userId: user._id as any,
      token: newRefreshTokenStr,
      expiresAt,
      createdByIp: clientInfo.ip,
      userAgent: clientInfo.userAgent,
    });

    const newAccessToken = generateAccessToken(user);
    return { token: newAccessToken, refreshToken: newRefreshTokenStr };
  }

  async logout(refreshTokenStr?: string, userId?: string, ip?: string): Promise<void> {
    if (refreshTokenStr) {
      await userRepository.revokeRefreshToken(refreshTokenStr, ip);
    }
    if (userId) {
      await auditRepository.log({
        userId,
        action: 'LOGOUT',
        ipAddress: ip,
      });
    }
  }

  async revokeAllSessions(userId: string, adminId?: string): Promise<void> {
    await userRepository.revokeAllUserTokens(userId);
    await userRepository.updateById(userId, { tokenVersion: Date.now() });
    await auditRepository.log({
      userId,
      action: 'ALL_SESSIONS_REVOKED',
      details: { revokedBy: adminId || 'SELF' },
    });
  }

  async forgotPassword(emailRaw: string, ip?: string): Promise<void> {
    // Always resolve silently for unknown accounts to avoid user enumeration
    const user = await userRepository.findByEmail(emailRaw);
    if (!user) return;

    if (user.resetOtpLastSentAt && Date.now() - user.resetOtpLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
      throw new Error('Please wait a minute before requesting another code.');
    }

    const otp = generateOtp();
    user.resetPasswordToken = hashToken(otp);
    user.resetPasswordExpires = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
    user.resetOtpAttempts = 0;
    user.resetOtpLastSentAt = new Date();
    await user.save();

    await sendOtpEmail(user.email, user.name, otp, OTP_TTL_MINUTES, 'reset');

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      action: 'FORGOT_PASSWORD_REQUESTED',
      ipAddress: ip,
    });
  }

  async resetPassword(emailRaw: string, otpRaw: string, newPasswordRaw: string, ip?: string): Promise<void> {
    const invalid = new Error('Reset code is invalid or expired.');
    const user = await userRepository.findByEmail(emailRaw);
    if (
      !user ||
      !user.resetPasswordToken ||
      !user.resetPasswordExpires ||
      user.resetPasswordExpires.getTime() <= Date.now()
    ) {
      throw invalid;
    }

    if ((user.resetOtpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
      throw new Error('Too many incorrect attempts. Please request a new code.');
    }

    if (!safeEqual(user.resetPasswordToken, hashToken(String(otpRaw).trim()))) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      throw invalid;
    }

    user.password = newPasswordRaw;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.resetOtpAttempts = 0;
    user.resetOtpLastSentAt = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    await userRepository.revokeAllUserTokens(user._id);

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      action: 'PASSWORD_RESET_SUCCESS',
      ipAddress: ip,
    });
  }

  async changePassword(userId: string, currentPass: string, newPass: string, ip?: string): Promise<void> {
    const user = await (userRepository as any).findById(userId);
    if (!user) throw new Error('User not found.');

    const userWithPass = await userRepository.findByEmail(user.email, true);
    if (!userWithPass) throw new Error('User not found.');

    const isMatch = await userWithPass.comparePassword(currentPass);
    if (!isMatch) {
      throw new Error('Incorrect current password.');
    }

    userWithPass.password = newPass;
    userWithPass.tokenVersion = (userWithPass.tokenVersion || 0) + 1;
    await userWithPass.save();

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      action: 'PASSWORD_CHANGED',
      ipAddress: ip,
    });
  }

  async verifyEmail(
    emailRaw: string,
    otpRaw: string,
    clientInfo: { ip?: string; userAgent?: string } = {}
  ): Promise<{ user: any; token: string; refreshToken: string }> {
    const invalid = new Error('Verification code is invalid or expired.');
    const user = await userRepository.findByEmail(emailRaw);
    if (!user || user.isEmailVerified) throw invalid;

    if (
      !user.emailVerificationToken ||
      !user.emailVerificationExpires ||
      user.emailVerificationExpires.getTime() <= Date.now()
    ) {
      throw invalid;
    }

    if ((user.emailOtpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
      throw new Error('Too many incorrect attempts. Please request a new code.');
    }

    if (!safeEqual(user.emailVerificationToken, hashToken(String(otpRaw).trim()))) {
      user.emailOtpAttempts = (user.emailOtpAttempts || 0) + 1;
      await user.save();
      throw invalid;
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    user.emailOtpAttempts = 0;
    user.emailOtpLastSentAt = undefined;
    user.unverifiedExpiresAt = undefined;
    await user.save();

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      action: 'EMAIL_VERIFIED',
    });

    // Verification completes signup: start the session now
    const token = generateAccessToken(user);
    const { token: refTokenString, expiresAt } = generateRefreshTokenString();
    await userRepository.createRefreshToken({
      userId: user._id as any,
      token: refTokenString,
      expiresAt,
      createdByIp: clientInfo.ip,
      userAgent: clientInfo.userAgent,
    });

    const userObj = user.toObject();
    delete (userObj as any).password;
    return { user: userObj, token, refreshToken: refTokenString };
  }

  async resendEmailOtp(emailRaw: string): Promise<void> {
    // Always resolve silently for unknown/verified accounts to avoid user enumeration
    const user = await userRepository.findByEmail(emailRaw);
    if (!user || user.isEmailVerified) return;

    if (
      user.emailOtpLastSentAt &&
      Date.now() - user.emailOtpLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
    ) {
      throw new Error('Please wait a minute before requesting another code.');
    }

    const otp = generateOtp();
    user.emailVerificationToken = hashToken(otp);
    user.emailVerificationExpires = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
    user.emailOtpAttempts = 0;
    user.emailOtpLastSentAt = new Date();
    user.unverifiedExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await sendOtpEmail(user.email, user.name, otp, OTP_TTL_MINUTES);

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      action: 'EMAIL_OTP_RESENT',
    });
  }

}

export const authService = new AuthService();
