import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme';
import { VendorDashboardScreen } from '../screens/vendor/VendorDashboardScreen';
import { CalendarScreen } from '../screens/vendor/CalendarScreen';
import { ProfileScreen } from '../screens/vendor/ProfileScreen';
import { EarningsScreen } from '../screens/vendor/EarningsScreen';

const Tab = createBottomTabNavigator();

export function VendorNavigator() {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, any> = {
            Dashboard: focused ? 'grid' : 'grid-outline',
            Calendar: focused ? 'calendar' : 'calendar-outline',
            Earnings: focused ? 'cash' : 'cash-outline',
            VendorProfile: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={VendorDashboardScreen} options={{ title: t('vendor.dashboard') }} />
      <Tab.Screen name="Calendar" component={CalendarScreen} options={{ title: t('vendor.calendar') }} />
      <Tab.Screen name="Earnings" component={EarningsScreen} options={{ title: t('vendor.earnings') }} />
      <Tab.Screen name="VendorProfile" component={ProfileScreen} options={{ title: t('vendor.profile') }} />
    </Tab.Navigator>
  );
}
