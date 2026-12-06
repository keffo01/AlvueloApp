// navigation/CustomDrawerContent.tsx
import { useAuth } from '@/context/authContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Colors from '../../constants/colors';
import Sizes from '../../constants/Sizes';

type CustomDrawerProps = DrawerContentComponentProps;

function isValidImageUri(uri?: string): uri is string {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed || trimmed.includes('logo.png')) return false;
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://')
  );
}

const CustomDrawerContent: React.FC<CustomDrawerProps> = (props) => {
  const { logout, userData } = useAuth();
  const router = useRouter();
  const [imageError, setImageError] = useState(false);

  // Animación de entrada suave para el encabezado y metadatos
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // Cada vez que cambie la URL de photoProfile en el contexto, reintentamos cargarla
  useEffect(() => {
    setImageError(false);
  }, [userData?.photoProfile]);

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar la sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sí, Cerrar',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const primaryColor = Colors.primary || '#1E88E5';
  const showAvatarImage = isValidImageUri(userData?.photoProfile) && !imageError;
  const displayName = userData?.name?.trim() || 'Usuario';
  const initialLetter = displayName.charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      {/* 1. Área Desplazable */}
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado con acento de marca y tarjeta flotante */}
        <View style={[styles.headerBanner, { backgroundColor: primaryColor }]}>
          <View style={styles.brandBadge}>
            <Ionicons name="airplane" size={12} color="#FFFFFF" />
            <Text style={styles.brandBadgeText}>AL VUELO</Text>
          </View>
        </View>

        <Animated.View
          style={[
            styles.profileCard,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={[styles.avatarRing, { borderColor: primaryColor }]}>
            {showAvatarImage ? (
              <Image
                source={{ uri: userData!.photoProfile }}
                style={styles.profileImage}
                onError={() => setImageError(true)}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={[styles.avatarInitial, { color: primaryColor }]}>
                  {initialLetter}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.userName} numberOfLines={1}>
            Hola, {displayName}
          </Text>
          <Text style={styles.userEmail} numberOfLines={1}>
            {userData?.email || 'Sin correo'}
          </Text>

          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Sesión activa</Text>
          </View>
        </Animated.View>

        {/* Links de navegación estándar */}
        <View style={styles.drawerItemsWrapper}>
          <DrawerItemList
            {...props}
          />
        </View>

        {/* Información de la app en tarjeta suave */}
        <Animated.View
          style={[
            styles.staticSection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.metaRow}>
            <Ionicons
              name="phone-portrait-outline"
              size={15}
              color={primaryColor}
            />
            <Text style={styles.staticText}>Versión de la App: 1.0.0</Text>
          </View>
          <View style={[styles.metaRow, { marginBottom: 0 }]}>
            <Ionicons name="language-outline" size={15} color={primaryColor} />
            <Text style={styles.staticText}>Idioma: Español</Text>
          </View>
        </Animated.View>
      </DrawerContentScrollView>

      {/* 2. Área Fija: Botón de Cerrar Sesión */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons
            name="log-out-outline"
            size={Sizes.icon || 20}
            color={Colors.error || '#D32F2F'}
          />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background || '#F4F7FB',
  },
  scrollContainer: {
    paddingTop: 0,
    paddingBottom: Sizes.padding,
  },
  headerBanner: {
    height: 92,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingTop: Sizes.largePadding,
    paddingHorizontal: Sizes.padding,
    alignItems: 'flex-start',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  brandBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: Sizes.smallPadding + 4,
    marginTop: -42,
    borderRadius: 20,
    paddingVertical: Sizes.padding,
    paddingHorizontal: Sizes.smallPadding + 4,
    alignItems: 'center',
    shadowColor: Colors.primary || '#1E88E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: Sizes.smallPadding,
  },
  avatarRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2.5,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: Sizes.smallPadding,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
    resizeMode: 'cover',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 28,
    fontWeight: '800',
  },
  userName: {
    fontSize: Sizes.title,
    fontWeight: '800',
    color: Colors.text || '#1E293B',
  },
  userEmail: {
    fontSize: Sizes.subtitle,
    color: Colors.lightText || '#64748B',
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    marginTop: Sizes.smallPadding,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2E7D32',
    marginRight: 5,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2E7D32',
  },
  drawerItemsWrapper: {
    paddingHorizontal: 6,
    marginTop: 4,
  },
  drawerItem: {
    borderRadius: 14,
    marginVertical: 2,
  },
  drawerItemLabel: {
    fontSize: Sizes.font,
    fontWeight: '600',
    marginLeft: -6,
  },
  staticSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: Sizes.smallPadding + 4,
    marginTop: Sizes.padding,
    padding: Sizes.smallPadding + 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  staticText: {
    fontSize: Sizes.subtitle,
    color: Colors.lightText || '#64748B',
    fontWeight: '500',
  },
  bottomSection: {
    paddingHorizontal: Sizes.padding,
    paddingVertical: Sizes.smallPadding + 4,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: Sizes.smallPadding + 2,
    borderRadius: 14,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FED7D7',
  },
  logoutText: {
    fontSize: Sizes.font,
    color: Colors.error || '#D32F2F',
    fontWeight: '700',
  },
});

export default CustomDrawerContent;