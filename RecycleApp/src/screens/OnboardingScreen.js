import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    icon: 'leaf',
    color: '#2D9B5A',
    bg: ['#E8F8EF', '#C8EAD8'],
    title: 'Recycle & Earn',
    subtitle: 'Scan items at recycling points and earn points for every item you recycle.',
  },
  {
    id: '2',
    icon: 'location',
    color: '#1A7A42',
    bg: ['#D8F4E8', '#B8E8CC'],
    title: 'Find Nearby Points',
    subtitle: 'Discover recycling points and partner shops near you with our live map.',
  },
  {
    id: '3',
    icon: 'bar-chart',
    color: '#0F5C30',
    bg: ['#CCF0DC', '#A8DFC0'],
    title: 'Track Your Impact',
    subtitle: "See how much CO2 you've saved and how many KGs you've recycled over time.",
  },
];

export default function OnboardingScreen({ navigation }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef(null);

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: activeIndex + 1 });
      setActiveIndex(activeIndex + 1);
    } else {
      navigation.replace('MainTabs');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIndex(index);
        }}
        renderItem={({ item }) => (
          <LinearGradient colors={item.bg} style={styles.slide}>
            <View style={[styles.iconCircle, { backgroundColor: item.color + '22' }]}>
              <Ionicons name={item.icon} size={64} color={item.color} />
            </View>
            <Text style={styles.slideTitle}>{item.title}</Text>
            <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
          </LinearGradient>
        )}
        keyExtractor={(item) => item.id}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
        ))}
      </View>

      <TouchableOpacity style={styles.btn} onPress={handleNext} activeOpacity={0.85}>
        <Text style={styles.btnText}>{activeIndex === SLIDES.length - 1 ? "Let's Start!" : 'Next'}</Text>
      </TouchableOpacity>

      {activeIndex < SLIDES.length - 1 && (
        <TouchableOpacity style={styles.skip} onPress={() => navigation.replace('MainTabs')}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  slide: { width, flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  iconCircle: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
  slideTitle: { fontSize: 28, fontWeight: '700', color: '#111', textAlign: 'center', marginBottom: 16 },
  slideSubtitle: { fontSize: 16, color: '#555', textAlign: 'center', lineHeight: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D0D0D0' },
  dotActive: { backgroundColor: '#2D9B5A', width: 24 },
  btn: { marginHorizontal: 28, marginBottom: 12, backgroundColor: '#2D9B5A', borderRadius: 14, padding: 16, alignItems: 'center' },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  skip: { alignItems: 'center', paddingBottom: 16 },
  skipText: { color: '#999', fontSize: 14 },
});
