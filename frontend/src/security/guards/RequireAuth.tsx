import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { httpClient } from '@/shared/api/httpClient';

interface RequireAuthProps {
  portal: 'owner' | 'tenant';
  children: React.ReactNode;
}

export const RequireAuth: React.FC<RequireAuthProps> = ({ portal, children }) => {
  const location = useLocation();
  const token = httpClient.getToken();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  let role = '';
  try {
    const rawUser = localStorage.getItem('hod_user');
    if (rawUser) {
      role = String(JSON.parse(rawUser)?.role || '').toUpperCase();
    }
  } catch {
    role = '';
  }

  if (portal === 'owner' && role === 'TENANT') {
    return <Navigate to="/tenant/home" replace />;
  }

  return <>{children}</>;
};
