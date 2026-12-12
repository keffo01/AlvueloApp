import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import ProductCarousel from '@/components/ProductCarousel';
import HomeSearchInput from '@/components/search/HomeSearchInput';
import FeaturedEstablishments from '@/components/stablishment/featuredEstablishment';
import BannerSlider from '../../components/HomeScreen/BannerSlider';
import HomeSkeleton from '../../components/HomeScreen/homeSkeleton';
import QuickOptions from '../../components/HomeScreen/QuickOption';
import Colors from '../../constants/colors';
import { useAuth } from '../../context/authContext';
import { useBanners } from '../../hooks/useBanner';


const ZONES = [
  'San Salvador Norte',
  'Chalatenango Norte',
  'San Salvador Centro',
];

const AppColors = {
  primary: Colors.primary || '#1E88E5',
  background: '#F4F7FB',
  text: '#1E293B',
  lightText: '#64748B',
  white: '#FFFFFF',
  border: '#E2E8F0',
  softBlue: '#E3F2FD',
};

const AppSizes = {
  padding: 16,
  smallPadding: 10,
  largePadding: 24,
  radius: 14,
  font: 15,
  subtitle: 18,
};

interface AppFooterProps {
  primaryColor: string;
}

const AppFooter: React.FC<AppFooterProps> = ({ primaryColor }) => (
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

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  accentColor: string;
}

const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  subtitle,
  accentColor,
}) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionTitleRow}>
      <View style={[styles.sectionDot, { backgroundColor: accentColor }]} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
  </View>
);

const HomeScreen: React.FC = () => {
  const { userData } = useAuth();
  const userName = userData?.name?.trim()?.split(' ')?.[0] || 'Invitado';

  const bannerHookResult: any = useBanners();
  const banners = bannerHookResult?.banners || [];
  const bannersLoading = Boolean(bannerHookResult?.loading);

  const [selectedZone, setSelectedZone] = useState<string>(ZONES[0]);
  const [isZoneModalVisible, setIsZoneModalVisible] = useState<boolean>(false);
  const [bootLoading, setBootLoading] = useState<boolean>(true);

  const primaryColor = AppColors.primary;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      setBootLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, []);

  const showSkeleton = bootLoading || (bannersLoading && banners.length === 0);

  useEffect(() => {
    if (showSkeleton) return;

    fadeAnim.setValue(0);
    slideAnim.setValue(16);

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
  }, [showSkeleton, fadeAnim, slideAnim]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: primaryColor }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={primaryColor}
        translucent={Platform.OS === 'android'}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Extensión celeste superior para evitar franja blanca al hacer overscroll */}
        <View style={[styles.topOverscrollFill, { backgroundColor: primaryColor }]} />

        {/* Cabecera celeste continua con el header del Drawer */}
        <View style={[styles.topHeader, { backgroundColor: primaryColor }]}>
          <View style={styles.headerGreetingRow}>
            <Text style={styles.greeting} numberOfLines={1}>
              Hola, {userName} 👋
            </Text>

            <TouchableOpacity
              style={styles.zonePill}
              onPress={() => setIsZoneModalVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="location" size={13} color={AppColors.white} />
              <Text style={styles.zonePillText} numberOfLines={1}>
                {selectedZone}
              </Text>
              <Ionicons name="chevron-down" size={14} color={AppColors.white} />
            </TouchableOpacity>
          </View>

          <Text style={styles.askText}>¿Qué te llevamos hoy?</Text>
        </View>

        {/* Buscador flotante sobre la transición celeste -> fondo claro */}
        <View style={styles.searchContainer}>
          <View style={styles.searchCard}>
            <HomeSearchInput />
          </View>
        </View>

        {showSkeleton ? (
          <HomeSkeleton />
        ) : (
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
              <SectionTitle title="Explora Categorías" accentColor={primaryColor} />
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
        )}
      </ScrollView>

      {/* Selector de zona (mock) */}
      <Modal
        visible={isZoneModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsZoneModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.zoneModalBackdrop}
          activeOpacity={1}
          onPress={() => setIsZoneModalVisible(false)}
        >
          <View
            style={styles.zoneModalCard}
            onStartShouldSetResponder={() => true}
          >
            <Text style={styles.zoneModalTitle}>Selecciona tu zona</Text>
            <Text style={styles.zoneModalSubtitle}>
              Mostraremos comercios disponibles en la zona elegida
            </Text>

            {ZONES.map((zone) => {
              const isSelected = zone === selectedZone;
              return (
                <TouchableOpacity
                  key={zone}
                  style={[
                    styles.zoneOptionItem,
                    isSelected && {
                      backgroundColor: AppColors.softBlue,
                      borderColor: primaryColor,
                    },
                  ]}
                  onPress={() => {
                    setSelectedZone(zone);
                    setIsZoneModalVisible(false);
                  }}
                  activeOpacity={0.75}
                >
                  <View style={styles.zoneOptionLeft}>
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color={isSelected ? primaryColor : AppColors.lightText}
                    />
                    <Text
                      style={[
                        styles.zoneOptionText,
                        isSelected && { color: primaryColor, fontWeight: '700' },
                      ]}
                    >
                      {zone}
                    </Text>
                  </View>

                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={primaryColor}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  topOverscrollFill: {
    position: 'absolute',
    top: -400,
    left: 0,
    right: 0,
    height: 420,
  },
  topHeader: {
    paddingHorizontal: AppSizes.padding,
    paddingTop: 6,
    paddingBottom: 40,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerGreetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 4,
  },
  greeting: {
    flex: 1,
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.94)',
    fontWeight: '600',
  },
  zonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '56%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  zonePillText: {
    flexShrink: 1,
    color: AppColors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  askText: {
    fontSize: 24,
    fontWeight: '800',
    color: AppColors.white,
    letterSpacing: -0.3,
  },
  searchContainer: {
    paddingHorizontal: AppSizes.padding,
    marginTop: -26,
    marginBottom: 20,
    zIndex: 10,
  },
  searchCard: {
    backgroundColor: AppColors.white,
    borderRadius: 18,
    shadowColor: AppColors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  bannerContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    paddingHorizontal: AppSizes.padding,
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
    color: AppColors.text,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: AppColors.lightText,
    marginTop: 3,
    marginLeft: 15,
  },
  sectionMargin: {
    marginBottom: 28,
  },
  footerContainer: {
    paddingVertical: 34,
    alignItems: 'center',
    backgroundColor: AppColors.white,
    marginTop: 8,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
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
    color: AppColors.lightText,
    fontWeight: '600',
  },
  copyrightText: {
    fontSize: 12,
    color: AppColors.lightText,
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
    backgroundColor: AppColors.softBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoneModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  zoneModalCard: {
    backgroundColor: AppColors.white,
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
  },
  zoneModalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.text,
    marginBottom: 4,
  },
  zoneModalSubtitle: {
    fontSize: 13,
    color: AppColors.lightText,
    marginBottom: 16,
  },
  zoneOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
  },
  zoneOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  zoneOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.text,
  },
});

export default HomeScreen;