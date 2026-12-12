import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const SkeletonBlock: React.FC<{
  style?: any;
  pulseAnim: Animated.Value;
}> = ({ style, pulseAnim }) => {
  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0.9],
  });

  return <Animated.View style={[styles.block, { opacity }, style]} />;
};

export const HomeSkeleton: React.FC = () => {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <View style={styles.container}>
      {/* Banner skeleton */}
      <View style={styles.section}>
        <SkeletonBlock style={styles.bannerBox} pulseAnim={pulseAnim} />
        <View style={styles.dotsRow}>
          <SkeletonBlock style={styles.dotActive} pulseAnim={pulseAnim} />
          <SkeletonBlock style={styles.dotItem} pulseAnim={pulseAnim} />
          <SkeletonBlock style={styles.dotItem} pulseAnim={pulseAnim} />
        </View>
      </View>

      {/* Categorías skeleton */}
      <View style={styles.section}>
        <SkeletonBlock style={styles.titleBar} pulseAnim={pulseAnim} />
        <View style={styles.categoriesGrid}>
          <SkeletonBlock style={styles.bigCategoryCard} pulseAnim={pulseAnim} />
          <View style={styles.rightCategoriesCol}>
            <SkeletonBlock style={styles.smallCategoryCard} pulseAnim={pulseAnim} />
            <View style={styles.rowPair}>
              <SkeletonBlock style={styles.miniCard} pulseAnim={pulseAnim} />
              <SkeletonBlock style={styles.miniCard} pulseAnim={pulseAnim} />
            </View>
            <SkeletonBlock style={styles.smallCategoryCard} pulseAnim={pulseAnim} />
          </View>
        </View>
      </View>

      {/* Destacados / Carrusel skeleton */}
      <View style={styles.section}>
        <SkeletonBlock style={styles.titleBar} pulseAnim={pulseAnim} />
        <SkeletonBlock style={styles.subtitleBar} pulseAnim={pulseAnim} />
        <View style={styles.horizontalCardsRow}>
          <SkeletonBlock style={styles.productCard} pulseAnim={pulseAnim} />
          <SkeletonBlock style={styles.productCard} pulseAnim={pulseAnim} />
        </View>
      </View>

      {/* Favoritos de la zona skeleton */}
      <View style={styles.section}>
        <SkeletonBlock style={styles.titleBar} pulseAnim={pulseAnim} />
        <SkeletonBlock style={styles.subtitleBar} pulseAnim={pulseAnim} />
        <SkeletonBlock style={styles.establishmentCard} pulseAnim={pulseAnim} />
        <SkeletonBlock style={styles.establishmentCard} pulseAnim={pulseAnim} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  block: {
    backgroundColor: '#DCE6F2',
    borderRadius: 14,
  },
  bannerBox: {
    width: '100%',
    height: 165,
    borderRadius: 18,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  dotActive: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#93C5FD',
  },
  dotItem: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  titleBar: {
    width: 170,
    height: 18,
    borderRadius: 8,
    marginBottom: 8,
  },
  subtitleBar: {
    width: 220,
    height: 12,
    borderRadius: 6,
    marginBottom: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  bigCategoryCard: {
    flex: 1,
    height: 210,
    borderRadius: 16,
  },
  rightCategoriesCol: {
    flex: 1.15,
    gap: 10,
  },
  smallCategoryCard: {
    height: 58,
    borderRadius: 14,
  },
  rowPair: {
    flexDirection: 'row',
    gap: 10,
  },
  miniCard: {
    flex: 1,
    height: 70,
    borderRadius: 14,
  },
  horizontalCardsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  productCard: {
    width: 175,
    height: 185,
    borderRadius: 16,
  },
  establishmentCard: {
    width: '100%',
    height: 86,
    borderRadius: 16,
    marginBottom: 12,
  },
});

export default HomeSkeleton;