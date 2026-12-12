// app/(drawer)/_layout.tsx

import CartIcon from '@/components/CartIcon';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Drawer } from 'expo-router/drawer';
import React from 'react';
import CustomDrawerContent from '../../components/navigation/CustomDrawerContent';
import Colors from '../../constants/colors';

export default function DrawerLayout() {
  const primaryColor = Colors.primary || '#1E88E5';

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: primaryColor,
        drawerLabelStyle: { marginLeft: 5 },
        headerShown: true,
        headerStyle: {
          backgroundColor: primaryColor,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '700',
          color: '#FFFFFF',
        },
        headerShadowVisible: false,
        headerRightContainerStyle: {
          paddingRight: 12,
        },
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          title: 'Inicio',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
          headerRight: () => <CartIcon />,
        }}
      />

      <Drawer.Screen
        name="Profile"
        options={{
          title: 'Mi Perfil',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person-outline" color={color} size={size} />
          ),
          headerRight: () => <CartIcon />,
        }}
      />
    </Drawer>
  );
}