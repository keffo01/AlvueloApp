import colors from '@/constants/colors';
import Sizes from '@/constants/Sizes';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack } from 'expo-router';
import React from 'react';
import { TouchableOpacity } from 'react-native';

export default function AddressesLayout() {
  const primaryColor = colors.primary || '#1E88E5';

  const handleAddNew = () => {
    router.push('/addresses/map');
  };

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: primaryColor },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700', fontSize: Sizes.title },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background || '#F4F7FB' },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Mis Direcciones',
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              activeOpacity={0.75}
              style={{
                marginLeft: Sizes.smallPadding / 2,
                padding: 4,
              }}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={handleAddNew}
              activeOpacity={0.8}
              style={{
                marginRight: Sizes.smallPadding / 2,
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderRadius: 18,
                padding: 4,
              }}
            >
              <Ionicons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ),
        }}
      />

      <Stack.Screen
        name="notificaciones"
        options={{
          title: 'Notificaciones',
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              activeOpacity={0.75}
              style={{
                marginLeft: Sizes.smallPadding / 2,
                padding: 4,
              }}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
}