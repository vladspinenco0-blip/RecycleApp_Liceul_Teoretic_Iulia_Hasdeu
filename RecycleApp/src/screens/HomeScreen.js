import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import React, { useEffect, useState, useCallback } from 'react';

const COLORS = {
  green: '#2D9B5A',
  darkGreen: '#1A5C35',
  lightGreen: '#E8F8EF',
  white: '#FFF',
  gray: '#888',
  lightGray: '#F5F5F5',
  border: '#ECECEC',
};

export default function HomeScreen({ navigation }) {
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);

 useFocusEffect(
  useCallback(() => {
    async function loadHome() {
      try {
        const data = await api.getHome();
        setHome(data);
      } catch (error) {
        Alert.alert('Eroare', error.message);
      } finally {
        setLoading(false);
      }
    }
    loadHome();
  }, [])
);

  const points = home?.pointsCard?.currentPoints ?? 0;
  const maxPoints = home?.pointsCard?.maxPoints ?? 500;
  const progress = maxPoints ? points / maxPoints : 0;
  const shops = home?.featuredShops ?? [];
  const recentItems = home?.recentItems ?? [];
  const co2SavedKg = home?.pointsCard?.co2SavedKg ?? 0;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text>Se incarca...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hi there!</Text>
            <Text style={styles.headline}>Let's Recycle</Text>
          </View>

          <TouchableOpacity
            style={styles.avatar}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person" size={22} color={COLORS.green} />
          </TouchableOpacity>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Scan')}
            activeOpacity={0.85}
          >
            <Ionicons name="qr-code" size={18} color="#FFF" />
            <Text style={styles.actionBtnText}>RECYCLE{'\n'}NOW</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnOutline]}
            onPress={() => navigation.navigate('NearestPoints')}
            activeOpacity={0.85}
          >
            <Ionicons name="location" size={18} color={COLORS.green} />
            <Text style={[styles.actionBtnText, { color: COLORS.green }]}>
              Nearest Recycle{'\n'}Points
            </Text>
          </TouchableOpacity>
        </View>

        <LinearGradient colors={['#2D9B5A', '#1A7A42']} style={styles.pointsCard}>
          <View style={styles.pointsLeft}>
            <Text style={styles.pointsLabel}>Waste managed: {co2SavedKg} Kg CO2</Text>
            <Text style={styles.pointsValue}>{points} / {maxPoints} points</Text>

            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
          </View>

          <View style={styles.pointsIcon}>
            <Ionicons name="leaf" size={40} color="rgba(255,255,255,0.3)" />
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>SHOPS</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Shops')}>
              <Text style={styles.seeMore}>see more</Text>
            </TouchableOpacity>
          </View>

          {shops.slice(0, 1).map((shop) => (
            <TouchableOpacity key={shop.id} style={styles.shopCard} activeOpacity={0.8}>
              <View style={[styles.shopLogo, { backgroundColor: shop.color + '15' }]}>
                <Text style={[styles.shopLogoText, { color: shop.color }]}>
                  {shop.name.substring(0, 3).toUpperCase()}
                </Text>
              </View>

              <View style={styles.shopInfo}>
                <Text style={styles.shopType}>{shop.type}:</Text>
                <Text style={styles.shopName}>{shop.name}</Text>
                <Text style={styles.shopAddress}>{shop.address}</Text>
                <Text style={styles.shopHours}>Open: {shop.hours}</Text>
              </View>

              <TouchableOpacity style={styles.infoBtn}>
                <Ionicons name="information-circle-outline" size={20} color={COLORS.gray} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recently Recycled</Text>
            <TouchableOpacity onPress={() => navigation.navigate('RecycledList')}>
              <Text style={styles.seeMore}>see more</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.recentRow}>
            {recentItems.map((item) => (
              <View key={item.id} style={styles.recentItem}>
                <View style={styles.recentIcon}>
                  <Ionicons name={item.icon} size={32} color="#555" />
                </View>
                <Text style={styles.recentName}>{item.name}</Text>
                <Text style={styles.recentPoints}>{item.points} points</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  greeting: { fontSize: 13, color: COLORS.gray },
  headline: { fontSize: 24, fontWeight: '700', color: '#111' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginBottom: 16 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.green, borderRadius: 14, padding: 14 },
  actionBtnOutline: { backgroundColor: COLORS.lightGreen, borderWidth: 1.5, borderColor: COLORS.green },
  actionBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700', lineHeight: 18 },
  pointsCard: { marginHorizontal: 20, borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  pointsLeft: { flex: 1 },
  pointsLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginBottom: 6 },
  pointsValue: { color: '#FFF', fontSize: 26, fontWeight: '700', marginBottom: 10 },
  progressBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3 },
  progressFill: { height: 6, backgroundColor: '#FFF', borderRadius: 3 },
  pointsIcon: { marginLeft: 16 },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111', letterSpacing: 0.3 },
  seeMore: { fontSize: 13, color: COLORS.gray },
  shopCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: COLORS.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  shopLogo: { width: 56, height: 56, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  shopLogoText: { fontSize: 13, fontWeight: '800' },
  shopInfo: { flex: 1 },
  shopType: { fontSize: 11, color: COLORS.gray },
  shopName: { fontSize: 16, fontWeight: '700', color: '#111' },
  shopAddress: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  shopHours: { fontSize: 12, color: COLORS.gray },
  infoBtn: { padding: 4 },
  recentRow: { flexDirection: 'row', gap: 12 },
  recentItem: { flex: 1, alignItems: 'center', backgroundColor: COLORS.lightGray, borderRadius: 14, padding: 12 },
  recentIcon: { width: 56, height: 56, borderRadius: 10, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  recentName: { fontSize: 12, fontWeight: '600', color: '#333', marginBottom: 4 },
  recentPoints: { fontSize: 11, color: COLORS.gray },
});
