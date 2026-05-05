import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function WellDoneScreen({ navigation }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View style={[styles.iconWrap, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Ionicons name="leaf" size={48} color="#FFF" />
            </View>
          </View>
        </Animated.View>

        <Text style={styles.title}>Well done!</Text>
        <Text style={styles.subtitle}>You've successfully recycled{'\n'}your items today.</Text>

        <TouchableOpacity
          style={styles.rewardBtn}
          onPress={() => navigation.navigate('Rewards')}
          activeOpacity={0.85}
        >
          <Text style={styles.rewardBtnText}>See rewards</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  iconWrap: { marginBottom: 32 },
  outerCircle: { width: 160, height: 160, borderRadius: 80, backgroundColor: '#2D9B5A22', alignItems: 'center', justifyContent: 'center' },
  innerCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#2D9B5A', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '700', color: '#2D9B5A', marginBottom: 12 },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center', lineHeight: 24, marginBottom: 40 },
  rewardBtn: { backgroundColor: '#2D9B5A', borderRadius: 24, paddingHorizontal: 32, paddingVertical: 14 },
  rewardBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
});
