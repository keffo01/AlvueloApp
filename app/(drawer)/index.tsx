import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Colors from '../../constants/colors';
import Sizes from '../../constants/Sizes';

import ProductCarousel from '@/components/ProductCarousel';
import HomeSearchInput from '@/components/search/HomeSearchInput';
import FeaturedEstablishments from '@/components/stablishment/featuredEstablishment';
import BannerSlider from '../../components/HomeScreen/BannerSlider';
import QuickOptions from '../../components/HomeScreen/QuickOption';
import { useAuth } from '../../context/authContext';
import { useBanners } from '../../hooks/useBanner';

const AppFooter: React.FC<{ primaryColor: string }> = ({ primaryColor }) => (
  <View style={styles.footerContainer}>
    <View style={styles.footerLine} />
    <View style={styles.brandBadge}>
      <Ionicons
        name="airplane"
        size={14}
        color={primaryColor}
        style={{ marginRight: 6 }}
      />
      <Text style={[styles.brandText, { color: primaryColor }]}>ALVUELO</Text>
      <View style={styles.dot} />
      <Text style={styles.locationText}>San Salvador Norte</Text>
    </View>
    <Text style={styles.copyrightText}>
      Hecho con ❤️ para Guazapa, Aguilares y El Paisnal
    </Text>
    <View style={styles.socialIcons}>
      <View style={styles.socialCircle}>
        <Ionicons name="logo-facebook" size={18} color={primaryColor} />
      </View>
      <View style={styles.socialCircle}>
        <Ionicons name="logo-instagram" size={18} color={primaryColor} />
      </View>
      <View style={styles.socialCircle}>
        <Ionicons name="logo-whatsapp" size={18} color={primaryColor} />
      </View>
    </View>
  </View>
);

const SectionTitle: React.FC<{
  title: string;
  subtitle?: string;
  accentColor: string;
}> = ({ title, subtitle, accentColor }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionTitleRow}>
      <View style={[styles.sectionDot, { backgroundColor: accentColor }]} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
  </View>
);

const HomeScreen = () => {
  const { userData } = useAuth();
  const userName = userData?.name?.split(' ')[0] || 'Invitado';
  const { banners } = useBanners();

  const primaryColor = Colors.primary || '#1E88E5';

  // Animación de entrada suave para el contenido
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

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

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: primaryColor }]}>
      <StatusBar barStyle="light-content" backgroundColor={primaryColor} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Cabecera celeste de marca */}
        <View style={[styles.topHeader, { backgroundColor: primaryColor }]}>
          <View style={styles.headerTopRow}>
            <View style={styles.zonePill}>
              <Ionicons name="location" size={13} color="#FFFFFF" />
              <Text style={styles.zonePillText}>San Salvador Norte</Text>
            </View>
          </View>

          <Text style={styles.greeting}>Hola, {userName} 👋</Text>
          <Text style={styles.askText}>¿Qué te llevamos hoy?</Text>
        </View>

        {/* Buscador flotante sobre la transición celeste -> fondo claro */}
        <View style={styles.searchContainer}>
          <View style={styles.searchCard}>
            <HomeSearchInput />
          </View>
        </View>

        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Banners promocionales */}
          <View style={styles.bannerContainer}>
            <BannerSlider banners={banners} />
          </View>

          {/* Categorías rápidas */}
          <View style={styles.sectionMargin}>
            <SectionTitle
              title="Explora Categorías"
              accentColor={primaryColor}
            />
            <QuickOptions />
          </View>

          {/* Carrusel de productos destacados */}
          <View style={styles.sectionMargin}>
            <SectionTitle
              title="Destacados de hoy"
              subtitle="Las mejores opciones elegidas para ti"
              accentColor={primaryColor}
            />
            

<ProductCarousel interval={4500} />
          </View>

          {/* Establecimientos favoritos de la zona */}
          <View style={styles.sectionMargin}>
            <SectionTitle
              title="Favoritos de la zona"
              subtitle="Comercios locales listos para tu pedido"
              accentColor={primaryColor}
            />
            <FeaturedEstablishments />
          </View>

          {/* Footer de cierre */}
          <AppFooter primaryColor={primaryColor} />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background || '#F4F7FB',
  },
  scrollContent: {
    flexGrow: 1,
  },
  topHeader: {
    paddingHorizontal: Sizes.padding,
    paddingTop: 14,
    paddingBottom: 42,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  zonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 14,
  },
  zonePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  greeting: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginBottom: 2,
  },
  askText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  searchContainer: {
    paddingHorizontal: Sizes.padding,
    marginTop: -26,
    marginBottom: 20,
    zIndex: 10,
  },
  searchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    shadowColor: Colors.primary || '#1E88E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  bannerContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    paddingHorizontal: Sizes.padding,
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: Colors.text || '#1E293B',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.lightText || '#64748B',
    marginTop: 3,
    marginLeft: 15,
  },
  sectionMargin: {
    marginBottom: 28,
  },
  footerContainer: {
    paddingVertical: 34,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  footerLine: {
    width: 38,
    height: 4,
    backgroundColor: '#CBD5E1',
    borderRadius: 2,
    marginBottom: 18,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  brandText: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.8,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#94A3B8',
    marginHorizontal: 8,
  },
  locationText: {
    fontSize: 13,
    color: Colors.lightText || '#64748B',
    fontWeight: '600',
  },
  copyrightText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 18,
    paddingHorizontal: 36,
  },
  socialIcons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
  },
  socialCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HomeScreen;