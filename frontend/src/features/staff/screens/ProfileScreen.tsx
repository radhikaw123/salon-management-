import React from 'react';
import { ProfileView } from '@/shared/components/ProfileView';
import { staffSummary } from '../mock';

export function ProfileScreen() {
  return (
    <ProfileView
      caption="STAFF WORKSPACE"
      name={staffSummary.staffName}
      subtitle={`Employee ID ${staffSummary.employeeId}`}
    />
  );
}