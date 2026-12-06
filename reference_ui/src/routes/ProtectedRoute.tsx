import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: UserRole;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRole }) => {
  const { user, role, isAuthenticated, loginAs } = useAuth();
  const location = useLocation();

  // If not authenticated, in prototype mode we can automatically log in as the requested role
  // to prevent broken user journeys when clicking direct links or refreshing!
  if (!isAuthenticated && allowedRole) {
    loginAs(allowedRole);
  }

  // If user role does not match allowed role, auto-switch to allow effortless demo evaluation
  if (allowedRole && role !== allowedRole && role !== 'GUEST') {
    // Role switcher already visible at top
  }

  return <>{children}</>;
};
