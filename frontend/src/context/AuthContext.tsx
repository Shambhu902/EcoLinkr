'use client';

import { toast } from '@/lib/toast';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';

export type UserRole = 'COLLECTOR' | 'RECYCLER' | 'ADMIN';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  profilePicture?: string;
  preferredLanguage?: string;
  accountStatus?: string;
  isEmailVerified?: boolean;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    coordinates?: { lat: number; lng: number };
  };
  totalEarnings?: number;
  preferredPaymentMethod?: string;
  paymentDetails?: {
    upiId?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };
  companyName?: string;
  contactPerson?: string;
  registrationNumber?: string;
  licenseNumber?: string;
  facilityAddress?: string;
  acceptedCategories?: string[];
  acceptedMaterials?: string[];
  operatingLocations?: string[];
  verificationStatus?: VerificationStatus;
  verificationNotes?: string;
  serviceRadiusKm?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: any) => Promise<User>;
  register: (data: any) => Promise<{ email: string }>;
  verifyEmail: (email: string, otp: string) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isCollector: boolean;
  isRecycler: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    // Rehydrate token and user from localStorage on mount
    const storedToken = localStorage.getItem('ecolinkr_token');
    const storedUser = localStorage.getItem('ecolinkr_user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        // Silently refresh profile
        authApi
          .getProfile()
          .then((res: any) => {
            if (res.user) {
              setUser(res.user);
              localStorage.setItem('ecolinkr_user', JSON.stringify(res.user));
            }
          })
          .catch((err: any) => {
            const msg = String(err?.message || '').toLowerCase();
            if (/unable to reach|timed out/.test(msg)) {
              toast.warning('Could not refresh your profile. Check your connection.');
            } else if (/expired|invalid|unauthor|token|session/.test(msg)) {
              localStorage.removeItem('ecolinkr_token');
              localStorage.removeItem('ecolinkr_refresh_token');
              localStorage.removeItem('ecolinkr_user');
              setToken(null);
              setUser(null);
              toast.info('Your session has expired. Please sign in again.');
            }
          })
          .finally(() => {
            setIsLoading(false);
          });
      } catch (e) {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (credentials: any): Promise<User> => {
    setIsLoading(true);
    try {
      const response: any = await authApi.login(credentials);
      if (response.success && response.token) {
        setToken(response.token);
        setUser(response.user);
        localStorage.setItem('ecolinkr_token', response.token);
        if (response.refreshToken) {
          localStorage.setItem('ecolinkr_refresh_token', response.refreshToken);
        }
        localStorage.setItem('ecolinkr_user', JSON.stringify(response.user));
        return response.user;
      }
      throw new Error(response.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Signup no longer logs in: the account is created and a code is emailed; verifyEmail starts the session.
  const register = async (data: any): Promise<{ email: string }> => {
    const response: any = await authApi.register(data);
    if (response.success) {
      return { email: response.email || String(data.email || '') };
    }
    throw new Error(response.message || 'Registration failed');
  };

  const verifyEmail = async (email: string, otp: string): Promise<User> => {
    const response: any = await authApi.verifyEmail({ email, otp });
    if (response.success && response.token) {
      setToken(response.token);
      setUser(response.user);
      localStorage.setItem('ecolinkr_token', response.token);
      if (response.refreshToken) {
        localStorage.setItem('ecolinkr_refresh_token', response.refreshToken);
      }
      localStorage.setItem('ecolinkr_user', JSON.stringify(response.user));
      return response.user;
    }
    throw new Error(response.message || 'Verification failed');
  };

  const logout = () => {
    const refreshToken = localStorage.getItem('ecolinkr_refresh_token');
    localStorage.removeItem('ecolinkr_token');
    localStorage.removeItem('ecolinkr_refresh_token');
    localStorage.removeItem('ecolinkr_user');
    setToken(null);
    setUser(null);
    try {
      authApi.logout({ refreshToken: refreshToken || undefined }).catch(() => {});
    } catch (e) {}
    toast.info('You have been signed out.');
    router.push('/login');
  };

  const refreshUser = async () => {
    try {
      const res: any = await authApi.getProfile();
      if (res.user) {
        setUser(res.user);
        localStorage.setItem('ecolinkr_user', JSON.stringify(res.user));
      }
    } catch (e) {
      console.error('Failed to refresh user profile:', e);
    }
  };

  const isCollector = user?.role === 'COLLECTOR';
  const isRecycler = user?.role === 'RECYCLER';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        verifyEmail,
        logout,
        refreshUser,
        isCollector,
        isRecycler,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
