import { userRepository } from '../repositories/userRepository.js';
import { auditRepository } from '../repositories/auditRepository.js';
import { generateAccessToken, generateRefreshTokenString } from '../utils/tokenUtils.js';
import { hashToken, generateRandomToken, generateSixDigitOtp } from '../utils/passwordUtils.js';
import { IUserDocument } from '../models/User.js';

export class AuthService {
  async register(
    data: any,
    clientInfo: { ip?: string; userAgent?: string } = {}
  ): Promise<{ user: any; token: string; refreshToken: string; message: string }> {
    const email = data.email.toLowerCase().trim();
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const role = data.role === 'RECYCLER' ? 'RECYCLER' : 'COLLECTOR';
    const verificationStatus = role === 'RECYCLER' ? 'PENDING' : 'VERIFIED';

    // Generate email verification token
    const emailToken = generateRandomToken(16);
    const emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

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
      emailVerificationToken: hashToken(emailToken),
      emailVerificationExpires,
    });

    const token = generateAccessToken(newUser);
    const { token: refTokenString, expiresAt } = generateRefreshTokenString();

    await userRepository.createRefreshToken({
      userId: newUser._id as any,
      token: refTokenString,
      expiresAt,
      createdByIp: clientInfo.ip,
      userAgent: clientInfo.userAgent,
    });

    await auditRepository.log({
      userId: newUser._id,
      userEmail: newUser.email,
      role: newUser.role,
      action: 'USER_REGISTERED',
      ipAddress: clientInfo.ip,
      userAgent: clientInfo.userAgent,
      details: { role, verificationStatus },
    });

    const userObj = newUser.toObject();
    delete (userObj as any).password;
    delete (userObj as any).emailVerificationToken;

    const message =
      role === 'RECYCLER'
        ? 'Recycler account registered. Verification is pending administrative review.'
        : 'Collector registered successfully.';

    return { user: userObj, token, refreshToken: refTokenString, message };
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

  async forgotPassword(emailRaw: string, ip?: string): Promise<{ resetToken: string }> {
    const email = emailRaw.toLowerCase().trim();
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // Avoid user enumeration
      return { resetToken: '' };
    }

    const rawToken = generateRandomToken(20);
    user.resetPasswordToken = hashToken(rawToken);
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      action: 'FORGOT_PASSWORD_REQUESTED',
      ipAddress: ip,
    });

    return { resetToken: rawToken };
  }

  async resetPassword(tokenRaw: string, newPasswordRaw: string, ip?: string): Promise<void> {
    const hashed = hashToken(tokenRaw);
    const user = await (userRepository as any).findByEmail('', false); // or find via query
    const matchingUser = await (userRepository as any).findUsers({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!matchingUser || matchingUser.length === 0) {
      throw new Error('Password reset token is invalid or has expired.');
    }

    const targetUser = matchingUser[0];
    targetUser.password = newPasswordRaw;
    targetUser.resetPasswordToken = undefined;
    targetUser.resetPasswordExpires = undefined;
    targetUser.tokenVersion = (targetUser.tokenVersion || 0) + 1;
    await targetUser.save();

    await userRepository.revokeAllUserTokens(targetUser._id);

    await auditRepository.log({
      userId: targetUser._id,
      userEmail: targetUser.email,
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

  async verifyEmail(tokenRaw: string): Promise<boolean> {
    const hashed = hashToken(tokenRaw);
    const users = await userRepository.findUsers({
      emailVerificationToken: hashed,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!users || users.length === 0) {
      throw new Error('Email verification link is invalid or expired.');
    }

    const user = users[0];
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    await auditRepository.log({
      userId: user._id,
      userEmail: user.email,
      action: 'EMAIL_VERIFIED',
    });

    return true;
  }

  async requestPhoneOtp(userId: string, phone: string): Promise<{ otp: string }> {
    const otp = generateSixDigitOtp();
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');

    user.phone = phone;
    user.phoneOtp = otp;
    user.phoneOtpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Phone verification integration interface:
    // In production, an SMS gateway (e.g. Twilio, Gupshup, Fast2SMS) is invoked here.
    console.log(`[SMS Gateway Integration] Generated phone verification OTP for ${phone}: ${otp}`);

    return { otp };
  }

  async verifyPhoneOtp(userId: string, otp: string): Promise<boolean> {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found.');

    if (!user.phoneOtp || user.phoneOtp !== otp || !user.phoneOtpExpires || Date.now() > user.phoneOtpExpires.getTime()) {
      throw new Error('Invalid or expired phone verification code.');
    }

    user.isPhoneVerified = true;
    user.phoneOtp = undefined;
    user.phoneOtpExpires = undefined;
    await user.save();

    await auditRepository.log({
      userId: user._id,
      action: 'PHONE_VERIFIED',
      details: { phone: user.phone },
    });

    return true;
  }
}

export const authService = new AuthService();
