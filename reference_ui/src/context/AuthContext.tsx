import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, FarmerProfile, ShopProfile } from '../types';
import { INITIAL_USERS } from '../data/mockData';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  login: (email: string, role: UserRole) => boolean;
  loginAs: (role: UserRole) => void;
  logout: () => void;
  registerFarmer: (data: {
    name: string;
    email: string;
    phone: string;
    farmSizeAcres: number;
    soilType: FarmerProfile['soilType'];
    village: string;
    district: string;
    state: string;
  }) => boolean;
  registerShop: (data: {
    ownerName: string;
    shopName: string;
    email: string;
    phone: string;
    licenseNumber: string;
    shopAddress: string;
    city: string;
    district: string;
    state: string;
  }) => boolean;
  updateFarmerProfile: (profile: Partial<FarmerProfile> & { name?: string; phone?: string; location?: string }) => void;
  updateShopProfile: (profile: Partial<ShopProfile> & { phone?: string }) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('agri_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved user', e);
      }
    }
    // Default to guest or preloaded farmer for instant pleasant exploration
    return null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('agri_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('agri_auth_user');
    }
  }, [user]);

  const role: UserRole = user ? user.role : 'GUEST';
  const isAuthenticated = user !== null;

  const loginAs = (targetRole: UserRole) => {
    if (targetRole === 'GUEST') {
      setUser(null);
      showToast('Switched to Public Guest View', 'info');
      return;
    }

    const matchedUser = INITIAL_USERS.find((u) => u.role === targetRole);
    if (matchedUser) {
      setUser(matchedUser);
      showToast(`Logged in as ${matchedUser.name} (${targetRole.replace('_', ' ')})`, 'success');
    }
  };

  const login = (email: string, selectedRole: UserRole): boolean => {
    // Look up in initial users or simulate login
    const found = INITIAL_USERS.find((u) => u.role === selectedRole && u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setUser(found);
      showToast(`Welcome back, ${found.name}!`, 'success');
      return true;
    }

    // Fallback demo user for arbitrary emails
    const genericName = selectedRole === 'FARMER' ? 'Kisan Sahayak' : selectedRole === 'SHOP_OWNER' ? 'Agri Retailer' : 'Agri Admin';
    const fallbackUser: User = {
      id: `usr-${Date.now()}`,
      name: genericName,
      email,
      role: selectedRole,
      phone: '+91 98000 12345',
      location: 'Pune District, Maharashtra',
      farmerProfile: selectedRole === 'FARMER' ? {
        farmSizeAcres: 8.0,
        soilType: 'Black Soil (Regur)',
        village: 'Khed',
        district: 'Pune',
        state: 'Maharashtra',
        irrigationType: 'Borewell'
      } : undefined,
      shopProfile: selectedRole === 'SHOP_OWNER' ? {
        shopName: 'GreenField Agri Inputs',
        ownerName: genericName,
        licenseNumber: 'MH/PUN/RET/2026/99',
        shopAddress: 'Krishi Mandi Complex',
        city: 'Pune',
        district: 'Pune',
        state: 'Maharashtra',
        verificationStatus: 'PENDING',
        verificationNotes: 'Application under review.'
      } : undefined
    };

    setUser(fallbackUser);
    showToast(`Logged in as ${genericName}`, 'success');
    return true;
  };

  const logout = () => {
    setUser(null);
    showToast('Logged out successfully', 'info');
  };

  const registerFarmer = (data: {
    name: string;
    email: string;
    phone: string;
    farmSizeAcres: number;
    soilType: FarmerProfile['soilType'];
    village: string;
    district: string;
    state: string;
  }) => {
    const newFarmer: User = {
      id: `usr-farmer-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: 'FARMER',
      location: `${data.village}, ${data.district}, ${data.state}`,
      farmerProfile: {
        farmSizeAcres: Number(data.farmSizeAcres) || 5,
        soilType: data.soilType,
        village: data.village,
        district: data.district,
        state: data.state,
      }
    };
    setUser(newFarmer);
    showToast('Farmer account registered successfully!', 'success');
    return true;
  };

  const registerShop = (data: {
    ownerName: string;
    shopName: string;
    email: string;
    phone: string;
    licenseNumber: string;
    shopAddress: string;
    city: string;
    district: string;
    state: string;
  }) => {
    const newShop: User = {
      id: `usr-shop-${Date.now()}`,
      name: data.ownerName,
      email: data.email,
      phone: data.phone,
      role: 'SHOP_OWNER',
      location: `${data.city}, ${data.district}, ${data.state}`,
      shopProfile: {
        shopName: data.shopName,
        ownerName: data.ownerName,
        licenseNumber: data.licenseNumber,
        shopAddress: data.shopAddress,
        city: data.city,
        district: data.district,
        state: data.state,
        verificationStatus: 'PENDING',
        verificationNotes: 'Documents submitted. Pending verification by District Agriculture Authority.'
      }
    };
    setUser(newShop);
    showToast('Shop registration submitted! Pending Admin Verification.', 'warning');
    return true;
  };

  const updateFarmerProfile = (profile: Partial<FarmerProfile> & { name?: string; phone?: string; location?: string }) => {
    if (!user) return;
    setUser({
      ...user,
      name: profile.name || user.name,
      phone: profile.phone || user.phone,
      location: profile.location || user.location,
      farmerProfile: user.farmerProfile ? {
        ...user.farmerProfile,
        ...profile,
      } : undefined
    });
    showToast('Profile updated successfully!', 'success');
  };

  const updateShopProfile = (profile: Partial<ShopProfile> & { phone?: string }) => {
    if (!user) return;
    setUser({
      ...user,
      phone: profile.phone || user.phone,
      shopProfile: user.shopProfile ? {
        ...user.shopProfile,
        ...profile
      } : undefined
    });
    showToast('Shop profile updated successfully!', 'success');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        login,
        loginAs,
        logout,
        registerFarmer,
        registerShop,
        updateFarmerProfile,
        updateShopProfile,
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
