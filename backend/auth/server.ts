import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { User } from './models/User.js';

const PORT = Number(process.env.PORT || 3000);

async function seedInitialUsers() {
  try {
    const adminExists = await User.findOne({ role: 'ADMIN' });
    if (!adminExists) {
      const admin = new User({
        name: 'EcoLinkr Admin',
        email: 'admin@ecolinkr.com',
        password: 'AdminPassword@2026',
        role: 'ADMIN',
        phone: '+91 9876543210',
        verificationStatus: 'VERIFIED',
        accountStatus: 'ACTIVE',
        isEmailVerified: true,
      });
      await admin.save();
      console.log('[Auth] Seeded default admin: admin@ecolinkr.com / AdminPassword@2026');
    }

    const collectorExists = await User.findOne({ email: 'collector@ecolinkr.com' });
    if (!collectorExists) {
      const collector = new User({
        name: 'Rahul Sharma (Collector)',
        email: 'collector@ecolinkr.com',
        password: 'Collector@123',
        role: 'COLLECTOR',
        phone: '+91 9811122233',
        address: {
          street: '42 Green Park Ext',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110016',
          coordinates: { lat: 28.5584, lng: 77.2023 },
        },
        preferredPaymentMethod: 'UPI',
        paymentDetails: {
          upiId: 'rahul@okaxis',
        },
        verificationStatus: 'VERIFIED',
        accountStatus: 'ACTIVE',
        isEmailVerified: true,
      });
      await collector.save();
      console.log('[Auth] Seeded default collector: collector@ecolinkr.com / Collector@123');
    }

    const recyclerExists = await User.findOne({ email: 'recycler@ecolinkr.com' });
    if (!recyclerExists) {
      const recycler = new User({
        name: 'GreenTech Recyclers Pvt Ltd',
        email: 'recycler@ecolinkr.com',
        password: 'Recycler@123',
        role: 'RECYCLER',
        phone: '+91 9922334455',
        companyName: 'GreenTech E-Waste Recyclers',
        contactPerson: 'Arun Verma',
        registrationNumber: 'GSTIN07AAACG1234F1Z5',
        licenseNumber: 'CPCB-E-WASTE-2024-9842',
        facilityAddress: 'Plot 18, Okhla Industrial Area Phase III, New Delhi',
        address: {
          street: 'Plot 18, Okhla Ind Area Phase III',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110020',
          coordinates: { lat: 28.5355, lng: 77.2732 },
        },
        acceptedMaterials: ['Mobile Devices', 'Computers', 'Batteries', 'Consumer Electronics'],
        acceptedCategories: ['mobile-devices', 'computers', 'batteries', 'consumer-electronics'],
        operatingLocations: ['Delhi NCR', 'Noida', 'Gurugram'],
        verificationStatus: 'VERIFIED',
        accountStatus: 'ACTIVE',
        serviceRadiusKm: 30,
        isEmailVerified: true,
      });
      await recycler.save();
      console.log('[Auth] Seeded default verified recycler: recycler@ecolinkr.com / Recycler@123');
    }
  } catch (error) {
    console.error('[Auth] Error seeding default users:', error);
  }
}

async function startServer() {
  try {
    await connectDB();
    await seedInitialUsers();

    const server = app.listen(PORT, () => {
      console.log(`[Auth] Service is running on port ${PORT}`);
    });

    const handleShutdown = async (signal: string) => {
      console.log(`[Auth] Received ${signal}. Initiating graceful shutdown...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[Auth] HTTP server and database connections closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => handleShutdown('SIGINT'));
    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  } catch (error) {
    console.error('[Auth] Failed to start Auth service:', error);
    process.exit(1);
  }
}

startServer();
