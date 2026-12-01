import { User, IUserDocument } from '../models/User.js';
import { RefreshToken, IRefreshTokenDocument } from '../models/RefreshToken.js';
import { Types } from 'mongoose';

export class UserRepository {
  async findById(id: string | Types.ObjectId): Promise<IUserDocument | null> {
    return User.findById(id);
  }

  async findByEmail(email: string, includePassword = false): Promise<IUserDocument | null> {
    const query = User.findOne({ email: email.toLowerCase().trim() });
    if (includePassword) {
      query.select('+password');
    }
    return query.exec();
  }

  async create(userData: Partial<IUserDocument>): Promise<IUserDocument> {
    const user = new User(userData);
    return user.save();
  }

  async deleteById(id: string | Types.ObjectId): Promise<void> {
    await User.deleteOne({ _id: id });
    await RefreshToken.deleteMany({ userId: id });
  }

  async updateById(id: string | Types.ObjectId, updates: Partial<IUserDocument>): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  }

  async findUsers(filter: Record<string, any>, sort = { createdAt: -1 }): Promise<IUserDocument[]> {
    return User.find(filter).sort(sort as any);
  }

  async countUsers(filter: Record<string, any>): Promise<number> {
    return User.countDocuments(filter);
  }

  async createRefreshToken(tokenData: Partial<IRefreshTokenDocument>): Promise<IRefreshTokenDocument> {
    const token = new RefreshToken(tokenData);
    return token.save();
  }

  async findRefreshToken(token: string): Promise<IRefreshTokenDocument | null> {
    return RefreshToken.findOne({ token });
  }

  async revokeRefreshToken(token: string, ipAddress?: string): Promise<IRefreshTokenDocument | null> {
    return RefreshToken.findOneAndUpdate(
      { token },
      { $set: { revokedAt: new Date(), revokedByIp: ipAddress } },
      { returnDocument: 'after' }
    );
  }

  async revokeAllUserTokens(userId: string | Types.ObjectId): Promise<void> {
    await RefreshToken.updateMany(
      { userId, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } }
    );
  }
}

export const userRepository = new UserRepository();
