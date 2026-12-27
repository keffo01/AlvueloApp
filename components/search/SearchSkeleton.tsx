import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  SkeletonBlock,
  useSkeletonPulse,
} from '../SkeletonPlaceholder';

const SearchSkeleton: React.FC = () => {
  const pulseAnim = useSkeletonPulse();

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <SkeletonBlock style={styles.sectionTitle} pulseAnim={pulseAnim} />
        <SkeletonBlock style={styles.countBadge} pulseAnim={pulseAnim} />
      </View>

      {[0, 1].map((item) => (
        <View key={`establishment-${item}`} style={styles.establishmentCard}>
          <SkeletonBlock style={styles.establishmentImage} pulseAnim={pulseAnim} />
          <View style={styles.establishmentInfo}>
            <SkeletonBlock style={styles.primaryLine} pulseAnim={pulseAnim} />
            <SkeletonBlock style={styles.secondaryLine} pulseAnim={pulseAnim} />
            <SkeletonBlock style={styles.shortLine} pulseAnim={pulseAnim} />
          </View>
        </View>
      ))}

      <View style={styles.divider} />

      <View style={styles.sectionHeader}>
        <SkeletonBlock style={styles.productsTitle} pulseAnim={pulseAnim} />
        <SkeletonBlock style={styles.countBadge} pulseAnim={pulseAnim} />
      </View>

      {[0, 1, 2].map((item) => (
        <View key={`product-${item}`} style={styles.productCard}>
          <SkeletonBlock style={styles.productImage} pulseAnim={pulseAnim} />
          <View style={styles.productInfo}>
            <SkeletonBlock style={styles.primaryLine} pulseAnim={pulseAnim} />
            <SkeletonBlock style={styles.secondaryLine} pulseAnim={pulseAnim} />
          </View>
          <SkeletonBlock style={styles.price} pulseAnim={pulseAnim} />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    width: 76,
    height: 18,
  },
  productsTitle: {
    width: 150,
    height: 18,
  },
  countBadge: {
    width: 34,
    height: 22,
    borderRadius: 12,
  },
  establishmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  establishmentImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  establishmentInfo: {
    flex: 1,
    gap: 8,
    marginLeft: 12,
  },
  primaryLine: {
    width: '75%',
    height: 14,
    borderRadius: 7,
  },
  secondaryLine: {
    width: '58%',
    height: 11,
    borderRadius: 6,
  },
  shortLine: {
    width: '38%',
    height: 10,
    borderRadius: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  productInfo: {
    flex: 1,
    gap: 9,
    marginHorizontal: 12,
  },
  price: {
    width: 42,
    height: 14,
    borderRadius: 7,
  },
});

export default SearchSkeleton;
