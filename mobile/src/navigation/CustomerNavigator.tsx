import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme';
import { HomeScreen } from '../screens/customer/HomeScreen';
import { DateSelectionScreen } from '../screens/customer/DateSelectionScreen';
import { VendorListScreen } from '../screens/customer/VendorListScreen';
import { VendorDetailScreen } from '../screens/customer/VendorDetailScreen';
import { BookingCartScreen } from '../screens/customer/BookingCartScreen';
import { ConfirmationTrackingScreen } from '../screens/customer/ConfirmationTrackingScreen';
import { PaymentScreen } from '../screens/customer/PaymentScreen';
import { ReviewScreen } from '../screens/customer/ReviewScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="DateSelection" component={DateSelectionScreen} />
      <Stack.Screen name="VendorList" component={VendorListScreen} />
      <Stack.Screen name="VendorDetail" component={VendorDetailScreen} />
      <Stack.Screen name="BookingCart" component={BookingCartScreen} />
      <Stack.Screen name="ConfirmationTracking" component={ConfirmationTrackingScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} />
    </Stack.Navigator>
  );
}

export function CustomerNavigator() {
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
            HomeTab: focused ? 'home' : 'home-outline',
            BookingsTab: focused ? 'calendar' : 'calendar-outline',
            ProfileTab: focused ? 'person' : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: t('home.greeting', { name: '' }).replace(', !', '') }} />
    </Tab.Navigator>
  );
}
