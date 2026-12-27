import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';

interface SkeletonBlockProps {
  style?: StyleProp<ViewStyle>;
  pulseAnim: Animated.Value;
}

export const useSkeletonPulse = () => {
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

  return pulseAnim;
};

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({
  style,
  pulseAnim,
}) => {
  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0.9],
  });

  return <Animated.View style={[styles.block, { opacity }, style]} />;
};

const styles = StyleSheet.create({
  block: {
    backgroundColor: '#DCE6F2',
    borderRadius: 14,
  },
});
