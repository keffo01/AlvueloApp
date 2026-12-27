import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  SkeletonBlock,
  useSkeletonPulse,
} from '../SkeletonPlaceholder';

const ComboSkeleton: React.FC = () => {
  const pulseAnim = useSkeletonPulse();

  return (
    <View>
      {[0, 1, 2].map((item) => (
        <View key={item} style={styles.card}>
          <SkeletonBlock style={styles.image} pulseAnim={pulseAnim} />
          <View style={styles.details}>
            <SkeletonBlock style={styles.title} pulseAnim={pulseAnim} />
            <SkeletonBlock style={styles.description} pulseAnim={pulseAnim} />
            <View style={styles.footer}>
              <SkeletonBlock style={styles.price} pulseAnim={pulseAnim} />
              <SkeletonBlock style={styles.action} pulseAnim={pulseAnim} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: 0,
  },
  details: {
    padding: 12,
    gap: 10,
  },
  title: {
    width: '68%',
    height: 17,
  },
  description: {
    width: '90%',
    height: 13,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  price: {
    width: 58,
    height: 18,
  },
  action: {
    width: 104,
    height: 16,
  },
});

export default ComboSkeleton;
