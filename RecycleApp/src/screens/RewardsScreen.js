import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, SafeAreaView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const CONFETTI_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];
const CONFETTI_COUNT = 30;

function ConfettiPiece({ index }) {
  const translateY = useRef(new Animated.Value(-20)).current;
  const translateX = useRef(new Animated.Value(Math.random() * width)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const delay = Math.random() * 800;
    Animated.parallel([
      Animated.timing(translateY, { toValue: height + 50, duration: 2000 + Math.random() * 1000, delay, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 2500, delay, useNativeDriver: true }),
      Animated.timing(rotate, { toValue: 360 * (Math.random() > 0.5 ? 1 : -1), duration: 2000, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
  const size = 8 + Math.random() * 8;
  const isCircle = index % 3 === 0;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: Math.random() * width,
        top: -20,
        opacity,
        transform: [{ translateY }, { rotate: rotate.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] }) }],
        width: size,
        height: isCircle ? size : size * 0.5,
        borderRadius: isCircle ? size / 2 : 2,
        backgroundColor: color,
      }}
    />
  );
}

export default function RewardsScreen({ navigation }) {
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 40, friction: 6, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -8, duration: 600, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Confetti */}
      {[...Array(CONFETTI_COUNT)].map((_, i) => <ConfettiPiece key={i} index={i} />)}

      <View style={styles.content}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }, { translateY: bounceAnim }] }}>
          <View style={styles.giftBox}>
            <Ionicons name="gift" size={80} color="#2D9B5A" />
          </View>
        </Animated.View>

        <View style={styles.pointsBadge}>
          <Text style={styles.pointsText}>You received{'\n'}243 points!</Text>
        </View>

        <Text style={styles.subtitle}>Keep recycling to earn more rewards!</Text>

        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => navigation.navigate('MainTabs')}
          activeOpacity={0.85}
        >
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  giftBox: { width: 160, height: 160, backgroundColor: '#E8F8EF', borderRadius: 80, alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  pointsBadge: { backgroundColor: '#2D9B5A', borderRadius: 20, paddingHorizontal: 32, paddingVertical: 20, marginBottom: 24 },
  pointsText: { color: '#FFF', fontSize: 24, fontWeight: '700', textAlign: 'center', lineHeight: 32 },
  subtitle: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 40 },
  homeBtn: { backgroundColor: '#1A1A1A', borderRadius: 14, paddingHorizontal: 40, paddingVertical: 16 },
  homeBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
});
