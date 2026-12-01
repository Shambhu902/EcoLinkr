import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { userController } from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Reject malformed ids with 400 instead of a mongoose CastError (500)
router.param('id', (_req, res, next, value) => {
  if (!/^[0-9a-fA-F]{24}$/.test(String(value))) {
    res.status(400).json({ success: false, message: 'Invalid id.' });
    return;
  }
  next();
});

// Authentication Endpoints
router.post('/register', (req, res) => authController.register(req, res));
router.post('/register-admin', (req, res) => authController.registerAdmin(req, res));
router.post('/login', (req, res) => authController.login(req, res));
router.post('/refresh-token', (req, res) => authController.refreshToken(req, res));
router.post('/logout', (req, res) => authController.logout(req, res));

// Password Management
router.post('/forgot-password', (req, res) => authController.forgotPassword(req, res));
router.post('/reset-password', (req, res) => authController.resetPassword(req, res));
router.post('/change-password', authenticate, (req, res) => authController.changePassword(req, res));

// Email & Phone Verification
router.post('/verify-email', (req, res) => authController.verifyEmail(req, res));
router.post('/resend-otp', (req, res) => authController.resendEmailOtp(req, res));

// User Profile
router.get('/profile', authenticate, (req, res) => userController.getProfile(req, res));
router.get('/me', authenticate, (req, res) => userController.getProfile(req, res));
router.put('/profile', authenticate, (req, res) => userController.updateProfile(req, res));

// Public / Shared Queries
router.get('/recyclers/nearby', (req, res) => userController.getNearbyRecyclers(req, res));
router.get('/users/:id', (req, res) => userController.getUserPublicInfo(req, res));

// Administrative Operations
router.get('/users', authenticate, authorize('ADMIN'), (req, res) => userController.listUsers(req, res));
router.get('/recyclers/pending', authenticate, authorize('ADMIN'), (req, res) =>
  userController.getPendingRecyclers(req, res)
);
router.put('/recyclers/:id/verify', authenticate, authorize('ADMIN'), (req, res) =>
  userController.verifyRecycler(req, res)
);
router.put('/users/:id/status', authenticate, authorize('ADMIN'), (req, res) =>
  userController.updateAccountStatus(req, res)
);
router.get('/stats', authenticate, authorize('ADMIN'), (req, res) => userController.getStats(req, res));

export default router;
