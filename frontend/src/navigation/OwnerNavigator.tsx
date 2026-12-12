import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import type { OwnerTabParamList } from './types';
import { GradientTabBar } from '@/shared/components/GradientTabBar';
import { DashboardScreen } from '@/features/analytics/screens/DashboardScreen';
import { ServicesScreen } from '@/features/services/screens/ServicesScreen';
import { StaffScreen } from '@/features/staff/screens/StaffScreen';
import { FinanceScreen } from '@/features/analytics/screens/FinanceScreen';
import { ProfileScreen } from '@/features/staff/screens/ProfileScreen';

const Tab = createBottomTabNavigator<OwnerTabParamList>();

export const OwnerNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      // Profile is a real screen but has no button in the bar
      tabBar={(props) => <GradientTabBar {...props} hidden={['Profile']} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Feather name="grid" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Services"
        component={ServicesScreen}
        options={{
          title: 'Services',
          tabBarIcon: ({ color, size }) => <Feather name="scissors" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Staff"
        component={StaffScreen}
        options={{
          title: 'Staff',
          tabBarIcon: ({ color, size }) => <Feather name="users" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Finance"
        component={FinanceScreen}
        options={{
          title: 'Finance',
          tabBarIcon: ({ color, size }) => <Feather name="credit-card" size={size} color={color} />,
        }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

export default OwnerNavigator;