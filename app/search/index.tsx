import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import Colors from '../../constants/colors';
import Sizes from '../../constants/Sizes';
import { useSearch } from '../../hooks/useSearch';
import SearchResultEstablishment from './SearchResultEstablishment';
import SearchResultProductCard from './SearchResultProductCard';

function resolveImageUrl(item: any, candidates: string[]): string {
  for (const key of candidates) {
    const val = item?.[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return '';
}

function parseMinutes(timeStr?: string): number | null {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

function isWithinActiveSchedule(item: any, establishment?: any): boolean {
  // Flags explícitos de disponibilidad
  if (item?.isAvailable === false || item?.available === false || item?.isActive === false) {
    return false;
  }
  if (establishment?.isOpen === false || establishment?.isActive === false) {
    return false;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Soporta horarios en producto o en comercio (ej. openTime: "08:00", closeTime: "21:00")
  const openRaw =
    item?.openTime ??
    item?.startTime ??
    establishment?.openTime ??
    establishment?.openingTime;
  const closeRaw =
    item?.closeTime ??
    item?.endTime ??
    establishment?.closeTime ??
    establishment?.closingTime;

  const openMins = parseMinutes(openRaw);
  const closeMins = parseMinutes(closeRaw);

  if (openMins !== null && closeMins !== null) {
    // Horario que cruza medianoche (ej. 18:00 a 02:00)
    if (closeMins < openMins) {
      return currentMinutes >= openMins || currentMinutes <= closeMins;
    }
    return currentMinutes >= openMins && currentMinutes <= closeMins;
  }

  return true;
}

const SearchScreen: React.FC = () => {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [onlyOpenNow, setOnlyOpenNow] = useState(true);

  const { establishments, products, popularTags, loading } = useSearch(searchText);

  const establishmentMap = useMemo(() => {
    const map = new Map<string, any>();
    (establishments || []).forEach((est: any) => {
      const id = est?.id || est?.establishmentId;
      if (id) map.set(String(id), est);
      if (est?.name) map.set(String(est.name).toLowerCase(), est);
    });
    return map;
  }, [establishments]);

  const normalizedEstablishments = useMemo(() => {
    return (establishments || []).map((e: any, idx: number) => {
      const logoUrl = resolveImageUrl(e, [
        'logoUrl',
        'logo',
        'imageUri',
        'imageUrl',
        'image',
        'photoProfile',
        'bannerUrl',
      ]);
      const isOpen = isWithinActiveSchedule(e);
      return {
        ...e,
        id: e?.id || e?.establishmentId || `est-${idx}`,
        logoUrl,
        imageUri: e?.imageUri || logoUrl,
        isOpen,
      };
    });
  }, [establishments]);

  const adaptedProducts = useMemo(() => {
    return (products || [])
      .map((p: any, idx: number) => {
        const linkedEst =
          p?.establishment ||
          establishmentMap.get(String(p?.establishmentId || '')) ||
          establishmentMap.get(String(p?.establishmentName || '').toLowerCase()) ||
          {};

        const activeNow = isWithinActiveSchedule(p, linkedEst);
        if (onlyOpenNow && !activeNow) {
          return null;
        }

        const productImage = resolveImageUrl(p, [
          'imageUri',
          'imageUrl',
          'image',
          'photoUrl',
          'thumbnail',
        ]);

        const estLogo = resolveImageUrl(linkedEst, [
          'logoUrl',
          'logo',
          'imageUri',
          'imageUrl',
          'image',
        ]);

        const stableId = String(p?.productId || p?.id || `prod-${idx}`);

        return {
          ...p,
          productId: stableId,
          id: stableId,
          name: p?.name || '',
          price: Number(p?.price || 0),
          establishmentName: p?.establishmentName || linkedEst?.name || '',
          description: p?.description || '',
          imageUri: productImage,
          imageUrl: productImage,
          isAvailableNow: activeNow,
          category: typeof p?.category === 'string' ? p.category : 'Combo',
          options: Array.isArray(p?.options) ? p.options : [],
          establishment: {
            id: linkedEst?.id || p?.establishmentId || '',
            name: p?.establishmentName || linkedEst?.name || '',
            logoUrl: estLogo,
            deliveryCost: Number(linkedEst?.deliveryCost ?? p?.establishment?.deliveryCost ?? 0),
          },
        };
      })
      .filter(Boolean);
  }, [products, establishmentMap, onlyOpenNow]);

  const hasQuery = searchText.trim().length >= 3;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER MODERNO */}
      <View style={styles.header}>
        {router.canGoBack() && (
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
        )}

        <View style={styles.searchInputContainer}>
          <Ionicons
            name="search"
            size={20}
            color={Colors.lightText}
            style={styles.searchIcon}
          />

          <TextInput
            style={styles.textInput}
            placeholder="Busca locales, platos o categorías..."
            placeholderTextColor={Colors.lightText}
            value={searchText}
            onChangeText={setSearchText}
            autoCapitalize="none"
            autoFocus={true}
            returnKeyType="search"
            selectionColor={Colors.primary}
          />

          {searchText.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchText('')}
              style={styles.clearButton}
            >
              <Ionicons name="close-circle" size={20} color={Colors.lightText} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* BARRA DE FILTRO DE HORARIO ACTIVO */}
      {hasQuery && (
        <View style={styles.filterBar}>
          <TouchableOpacity
            style={[styles.filterPill, onlyOpenNow && styles.filterPillActive]}
            onPress={() => setOnlyOpenNow((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={onlyOpenNow ? 'time' : 'time-outline'}
              size={15}
              color={onlyOpenNow ? '#FFFFFF' : Colors.text}
            />
            <Text
              style={[
                styles.filterPillText,
                onlyOpenNow && styles.filterPillTextActive,
              ]}
            >
              {onlyOpenNow ? 'En horario activo' : 'Todos los horarios'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {loading && hasQuery ? (
          <ActivityIndicator
            size="large"
            color={Colors.primary}
            style={{ marginTop: 40 }}
          />
        ) : !hasQuery ? (
          <View style={styles.recentContainer}>
            <Text style={styles.sectionTitleModern}>Búsquedas populares</Text>
            <View style={styles.chipsContainer}>
              {(popularTags || []).map((item: string, index: number) => (
                <TouchableOpacity
                  key={`${item}-${index}`}
                  style={styles.chip}
                  onPress={() => setSearchText(item)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="trending-up-outline"
                    size={16}
                    color={Colors.primary}
                  />
                  <Text style={styles.chipText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Locales</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {normalizedEstablishments.length}
                </Text>
              </View>
            </View>

            {normalizedEstablishments.length > 0 ? (
              normalizedEstablishments.map((e: any) => (
                <SearchResultEstablishment key={e.id} establishment={e} />
              ))
            ) : (
              <Text style={styles.noResultsText}>No se encontraron locales.</Text>
            )}

            <View style={styles.sectionDivider} />

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Platos / Productos</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{adaptedProducts.length}</Text>
              </View>
            </View>

            {adaptedProducts.length > 0 ? (
              adaptedProducts.map((p: any) => (
                <SearchResultProductCard key={p.productId} product={p} />
              ))
            ) : (
              <Text style={styles.noResultsText}>
                {onlyOpenNow
                  ? 'No hay productos disponibles en este horario.'
                  : 'No se encontraron productos.'}
              </Text>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? 32 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.padding,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    marginRight: 10,
    padding: 6,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
  },
  searchIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    height: '100%',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Sizes.padding,
    paddingVertical: 8,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: Sizes.padding,
    paddingBottom: 40,
  },
  recentContainer: {
    marginTop: 8,
  },
  sectionTitleModern: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 14,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginLeft: 6,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Sizes.smallPadding,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: Sizes.subtitle,
    fontWeight: '700',
    color: Colors.text,
  },
  countBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.lightText,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: Sizes.padding,
  },
  noResultsText: {
    fontSize: Sizes.font,
    color: Colors.lightText,
    marginBottom: Sizes.padding,
    fontStyle: 'italic',
  },
});

export default SearchScreen;