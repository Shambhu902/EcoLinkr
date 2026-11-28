import { Request, Response } from 'express';
import { userService } from '../services/userService.js';

export class UserController {
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const user = await userService.getProfile(req.user!.id);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found.' });
        return;
      }
      res.json({ success: true, user });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const user = await userService.updateProfile(req.user!.id, req.body);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found.' });
        return;
      }
      res.json({ success: true, message: 'Profile updated successfully.', user });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async listUsers(req: Request, res: Response): Promise<void> {
    try {
      const { role, verificationStatus, search } = req.query;
      const users = await userService.listUsers({
        role: role as string,
        verificationStatus: verificationStatus as string,
        search: search as string,
      });
      res.json({ success: true, count: users.length, users });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getPendingRecyclers(_req: Request, res: Response): Promise<void> {
    try {
      const recyclers = await userService.listUsers({ role: 'RECYCLER', verificationStatus: 'PENDING' });
      res.json({ success: true, count: recyclers.length, recyclers });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async verifyRecycler(req: Request, res: Response): Promise<void> {
    try {
      const id = String(req.params.id);
      const { status, notes } = req.body;

      if (!['VERIFIED', 'REJECTED', 'SUSPENDED'].includes(status)) {
        res.status(400).json({
          success: false,
          message: "Invalid status. Must be 'VERIFIED', 'REJECTED', or 'SUSPENDED'.",
        });
        return;
      }

      const recycler = await userService.verifyRecycler(id, status, notes || '', req.user!.id);
      if (!recycler) {
        res.status(404).json({ success: false, message: 'Recycler not found.' });
        return;
      }

      res.json({
        success: true,
        message: `Recycler verification status updated to ${status}.`,
        recycler,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateAccountStatus(req: Request, res: Response): Promise<void> {
    try {
      const id = String(req.params.id);
      const { accountStatus, reason } = req.body;

      if (!['ACTIVE', 'SUSPENDED', 'DEACTIVATED'].includes(accountStatus)) {
        res.status(400).json({
          success: false,
          message: "Invalid status. Must be 'ACTIVE', 'SUSPENDED', or 'DEACTIVATED'.",
        });
        return;
      }

      const user = await userService.updateAccountStatus(id, accountStatus, reason || '', req.user!.id);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found.' });
        return;
      }

      res.json({
        success: true,
        message: `User account status updated to ${accountStatus}.`,
        user,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getNearbyRecyclers(req: Request, res: Response): Promise<void> {
    try {
      const lat = Number(req.query.lat) || 28.6139;
      const lng = Number(req.query.lng) || 77.2090;

      const recyclers = await userService.getNearbyRecyclers(lat, lng);
      res.json({ success: true, count: recyclers.length, recyclers });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getUserPublicInfo(req: Request, res: Response): Promise<void> {
    try {
      const user = await userService.getProfile(String(req.params.id));
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found.' });
        return;
      }
      res.json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          role: user.role,
          companyName: user.companyName,
          verificationStatus: user.verificationStatus,
          facilityAddress: user.facilityAddress,
          acceptedCategories: user.acceptedCategories,
          acceptedMaterials: user.acceptedMaterials,
          operatingLocations: user.operatingLocations,
          address: user.address,
          createdAt: user.createdAt,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await userService.getStats();
      res.json({ success: true, stats });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

export const userController = new UserController();
