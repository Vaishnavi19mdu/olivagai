'use client';

import React from 'react';
import { useStore } from '../../data/services/storeContext';
import { CustomerDashboardScreen } from './CustomerDashboardScreen';
import { OwnerDashboardScreen } from './OwnerDashboardScreen';
import { StaffDashboardScreen } from './StaffDashboardScreen';

export const DashboardScreen: React.FC = () => {
  const { role } = useStore();

  if (role === 'customer') {
    return <CustomerDashboardScreen />;
  }
  if (role === 'staff') {
    return <StaffDashboardScreen />;
  }
  return <OwnerDashboardScreen />;
};
