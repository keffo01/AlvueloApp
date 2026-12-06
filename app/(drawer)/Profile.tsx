import { useAuth } from '@/context/authContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ProfileOption from '../../components/profile/options';
import ProfileHeader from '../../components/profile/profileHeader';
import Colors from '../../constants/colors';
import Sizes from '../../constants/Sizes';

const ProfileScreen: React.FC = () => {
  const router = useRouter();
  const { logout } = useAuth();

  // Animaciones de entrada suaves para dar vida a la vista
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 55,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleNavigation = (path: any) => {
    router.push(path);
  };

  const ACCOUNT_OPTIONS = [
    {
      iconName: 'location-outline',
      title: 'Mis Direcciones',
      onPress: () => handleNavigation('/addresses'),
    },
    {
      iconName: 'person-outline',
      title: 'Actualizar Datos Personales',
      onPress: () => handleNavigation('/personal'),
    },
    {
      iconName: 'receipt-outline',
      title: 'Mis Pedidos',
      onPress: () => handleNavigation('/orders'),
    },
  ];

  const GENERAL_OPTIONS = [
    {
      iconName: 'help-circle-outline',
      title: 'Ayuda y Soporte',
      onPress: () => handleNavigation('/help'),
    },
    {
      iconName: 'document-text-outline',
      title: 'Términos y Condiciones',
      onPress: () => handleNavigation('/terms'),
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que deseas cerrar la sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen
        options={{
          title: 'Mi Perfil',
          headerStyle: { backgroundColor: primaryColor },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
        }}
      />

      {/* Franja superior de color de marca para dar profundidad */}
      <View style={[styles.topAccent, { backgroundColor: primaryColor }]} />

      <Animated.View
        style={[
          styles.contentWrapper,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Encabezado del usuario con foto, nombre y correo */}
        <View style={styles.headerCard}>
          <ProfileHeader />
        </View>

        {/* --- SECCIÓN DE LA CUENTA --- */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.sectionDot, { backgroundColor: primaryColor }]} />
            <Text style={styles.sectionTitle}>Mi Cuenta</Text>
          </View>

          <View style={styles.cardGroup}>
            {ACCOUNT_OPTIONS.map((option, index) => (
              <ProfileOption
                key={option.title}
                iconName={option.iconName as any}
                title={option.title}
                onPress={option.onPress}
                isLast={index === ACCOUNT_OPTIONS.length - 1}
              />
            ))}
          </View>
        </View>

        {/* --- SECCIÓN GENERAL --- */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.sectionDot, { backgroundColor: primaryColor }]} />
            <Text style={styles.sectionTitle}>General</Text>
          </View>

          <View style={styles.cardGroup}>
            {GENERAL_OPTIONS.map((option, index) => (
              <ProfileOption
                key={option.title}
                iconName={option.iconName as any}
                title={option.title}
                onPress={option.onPress}
                isLast={index === GENERAL_OPTIONS.length - 1}
              />
            ))}
          </View>
        </View>

        {/* --- BOTÓN DE CERRAR SESIÓN --- */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons
            name="log-out-outline"
            size={20}
            color={Colors.error || '#D32F2F'}
          />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background || '#F4F7FB',
  },
  scrollContent: {
    paddingBottom: Sizes.largePadding * 1.5,
  },
  topAccent: {
    height: 92,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  contentWrapper: {
    marginTop: -64,
    paddingHorizontal: Sizes.padding,
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    paddingVertical: Sizes.smallPadding,
    shadowColor: Colors.primary || '#1E88E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 14,
    elevation: 5,
  },
  section: {
    marginTop: Sizes.largePadding,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Sizes.smallPadding,
    paddingHorizontal: 4,
  },
  sectionDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: '700',
    color: Colors.lightText || '#64748B',
    letterSpacing: 0.4,
  },
  cardGroup: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFF5F5',
    paddingVertical: Sizes.padding,
    borderRadius: 16,
    marginTop: Sizes.largePadding,
    borderWidth: 1,
    borderColor: '#FED7D7',
  },
  logoutText: {
    fontSize: Sizes.font,
    color: Colors.error || '#D32F2F',
    fontWeight: '700',
  },
});

export default ProfileScreen;