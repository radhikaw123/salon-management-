
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import type { ReceptionTabParamList } from './types';
import { GradientTabBar } from '@/shared/components/GradientTabBar';

import { AppointmentsScreen } from '@/features/appointments/screens/AppointmentsScreen';
import { ReceptionBillingScreen } from '@/features/pos-billing/screens/ReceptionBillingScreen';
import { ReceptionCustomersScreen } from '@/features/customers/screens/ReceptionCustomersScreen';
import { ProfileScreen } from '@/features/staff/screens/ProfileScreen';

const Tab = createBottomTabNavigator<ReceptionTabParamList>();

export function ReceptionNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Appointments"
      tabBar={(props) => <GradientTabBar {...props} hidden={['Profile']} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{
          title: 'Appointments',
          tabBarIcon: ({ color, size }) => (
            <Feather name="calendar" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Customers"
        component={ReceptionCustomersScreen}
        options={{
          title: 'Customers',
          tabBarIcon: ({ color, size }) => (
            <Feather name="users" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Billing"
        component={ReceptionBillingScreen}
        options={{
          title: 'Billing',
          tabBarIcon: ({ color, size }) => (
            <Feather name="credit-card" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

export default ReceptionNavigator;
