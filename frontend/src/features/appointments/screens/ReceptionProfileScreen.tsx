import React from 'react';
import { ProfileView } from '@/shared/components/ProfileView';
import { receptionist } from '../mock';

export function ReceptionProfileScreen() {
  return (
    <ProfileView
      caption="RECEPTION DESK"
      name={receptionist.name}
      subtitle="Front desk · Salonova"
    />
  );
}
