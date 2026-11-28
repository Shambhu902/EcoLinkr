import { userRepository } from '../repositories/userRepository.js';
import { auditRepository } from '../repositories/auditRepository.js';
import { IUserDocument, VerificationStatus } from '../models/User.js';

export class UserService {
  async getProfile(userId: string): Promise<IUserDocument | null> {
    return userRepository.findById(userId);
  }

  async updateProfile(userId: string, updates: Partial<IUserDocument>): Promise<IUserDocument | null> {
    const allowed = [
      'name',
      'phone',
      'profilePicture',
      'preferredLanguage',
      'address',
      'preferredPaymentMethod',
      'paymentDetails',
      'companyName',
      'contactPerson',
      'registrationNumber',
      'registeredBusinessAddress',
      'facilityAddress',
      'acceptedMaterials',
      'acceptedCategories',
      'operatingLocations',
      'serviceRadiusKm',
      'documents',
    ];

    const safeUpdates: Record<string, any> = {};
    for (const key of allowed) {
      if ((updates as any)[key] !== undefined) {
        safeUpdates[key] = (updates as any)[key];
      }
    }

    const updatedUser = await userRepository.updateById(userId, safeUpdates);
    await auditRepository.log({
      userId,
      action: 'PROFILE_UPDATED',
      details: safeUpdates,
    });
    return updatedUser;
  }

  async listUsers(filter: { role?: string; verificationStatus?: string; search?: string }): Promise<IUserDocument[]> {
    const query: Record<string, any> = {};
    if (filter.role) query.role = filter.role;
    if (filter.verificationStatus) query.verificationStatus = filter.verificationStatus;
    if (filter.search) {
      query.$or = [
        { name: { $regex: filter.search, $options: 'i' } },
        { email: { $regex: filter.search, $options: 'i' } },
        { companyName: { $regex: filter.search, $options: 'i' } },
      ];
    }
    return userRepository.findUsers(query);
  }

  async verifyRecycler(
    recyclerId: string,
    status: VerificationStatus,
    notes: string,
    adminId: string
  ): Promise<IUserDocument | null> {
    const recycler = await userRepository.updateById(recyclerId, {
      verificationStatus: status,
      verificationNotes: notes,
      verifiedAt: status === 'VERIFIED' ? new Date() : undefined,
      verifiedBy: adminId,
    });

    await auditRepository.log({
      userId: recyclerId,
      action: `RECYCLER_${status}`,
      details: { verifiedBy: adminId, notes },
    });

    return recycler;
  }

  async updateAccountStatus(
    userId: string,
    accountStatus: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED',
    reason: string,
    adminId: string
  ): Promise<IUserDocument | null> {
    const user = await userRepository.updateById(userId, { accountStatus });
    if (accountStatus === 'SUSPENDED') {
      await userRepository.revokeAllUserTokens(userId);
    }

    await auditRepository.log({
      userId,
      action: `ACCOUNT_${accountStatus}`,
      details: { changedBy: adminId, reason },
    });

    return user;
  }

  async getNearbyRecyclers(lat = 28.6139, lng = 77.2090): Promise<any[]> {
    const recyclers = await userRepository.findUsers({
      role: 'RECYCLER',
      verificationStatus: 'VERIFIED',
    });

    return recyclers.map((r) => {
      const rLat = r.address?.coordinates?.lat || lat;
      const rLng = r.address?.coordinates?.lng || lng;
      const dLat = (rLat - lat) * 111;
      const dLng = (rLng - lng) * 111 * Math.cos(lat * (Math.PI / 180));
      const distanceKm = Math.round(Math.sqrt(dLat * dLat + dLng * dLng) * 10) / 10;
      return {
        ...r.toObject(),
        distanceKm: distanceKm || 2.5,
      };
    });
  }

  async getStats(): Promise<any> {
    const [totalUsers, totalCollectors, totalRecyclers, pendingVerifications] = await Promise.all([
      userRepository.countUsers({}),
      userRepository.countUsers({ role: 'COLLECTOR' }),
      userRepository.countUsers({ role: 'RECYCLER' }),
      userRepository.countUsers({ role: 'RECYCLER', verificationStatus: 'PENDING' }),
    ]);

    return { totalUsers, totalCollectors, totalRecyclers, pendingVerifications };
  }
}

export const userService = new UserService();
