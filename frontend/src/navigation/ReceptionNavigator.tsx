import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import type { ReceptionTabParamList } from './types';
import { GradientTabBar } from '@/shared/components/GradientTabBar';
import { AppointmentsScreen } from '@/features/appointments/screens/AppointmentsScreen';
import { ReceptionProfileScreen } from '@/features/appointments/screens/ReceptionProfileScreen';
import { ReceptionBillingScreen } from '@/features/pos-billing/screens/ReceptionBillingScreen';
import { ReceptionCustomersScreen } from '@/features/customers/screens/ReceptionCustomersScreen';

const Tab = createBottomTabNavigator<ReceptionTabParamList>();

export function ReceptionNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Appointments"
      // Profile is a real screen but has no button in the bar
      tabBar={(props) => <GradientTabBar {...props} hidden={['Profile']} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{ title: 'Appointments', tabBarIcon: ({ color, size }) => <Feather name="calendar" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Customers"
        component={ReceptionCustomersScreen}
        options={{ title: 'Customers', tabBarIcon: ({ color, size }) => <Feather name="users" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Billing"
        component={ReceptionBillingScreen}
        options={{ title: 'Billing', tabBarIcon: ({ color, size }) => <Feather name="credit-card" size={size} color={color} /> }}
      />
      <Tab.Screen name="Profile" component={ReceptionProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default ReceptionNavigator;
