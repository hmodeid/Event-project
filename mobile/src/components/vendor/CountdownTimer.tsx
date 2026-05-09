import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, typography } from '../../theme';

interface CountdownTimerProps {
  deadlineIso: string;
  onExpired?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function CountdownTimer({ deadlineIso, onExpired, size = 'md' }: CountdownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const calculate = () => {
      const diff = Math.max(0, Math.floor((new Date(deadlineIso).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
      if (diff === 0) onExpired?.();
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [deadlineIso]);

  useEffect(() => {
    if (secondsLeft <= 1800) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ]),
      ).start();
    }
  }, [secondsLeft <= 1800]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const isWarning = secondsLeft <= 1800;
  const isExpired = secondsLeft === 0;

  const timerColor = isExpired ? colors.error : isWarning ? colors.warning : colors.success;
  const sizeMap = { sm: 40, md: 64, lg: 88 };
  const diameter = sizeMap[size];

  return (
    <Animated.View
      style={[
        styles.circle,
        { width: diameter, height: diameter, borderRadius: diameter / 2, borderColor: timerColor },
        isWarning && { transform: [{ scale: pulseAnim }] },
      ]}
    >
      {isExpired ? (
        <Text style={[styles.expired, { fontSize: size === 'sm' ? 9 : 11 }]}>EXPIRED</Text>
      ) : (
        <>
          <Text style={[styles.time, { fontSize: size === 'sm' ? 12 : size === 'lg' ? 20 : 15, color: timerColor }]}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </Text>
        </>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  time: { fontWeight: '700' },
  expired: { color: colors.error, fontWeight: '700', textAlign: 'center' },
});
