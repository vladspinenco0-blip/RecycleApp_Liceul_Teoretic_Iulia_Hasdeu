import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen({ navigation }) {
  const points = 1432;
  const kgRecycled = 20;
  const maxKg = 50;
  const progress = kgRecycled / maxKg;
  const circumference = 2 * Math.PI * 54;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Your Profile</Text>

        {/* Avatar */}
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={56} color="#2D9B5A" />
          </View>
          <TouchableOpacity style={styles.editBtn}>
            <Ionicons name="camera" size={16} color="#FFF" />
          </TouchableOpacity>
        </View>

        <Text style={styles.userName}>EcoWarrior</Text>
        <Text style={styles.userEmail}>user@email.com</Text>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{points.toLocaleString()}</Text>
            <Text style={styles.statLabel}>points</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{kgRecycled}</Text>
            <Text style={styles.statLabel}>KG recycled</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>4</Text>
            <Text style={styles.statLabel}>week streak</Text>
          </View>
        </View>

        {/* Streak Banner */}
        <View style={styles.streakCard}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <View>
            <Text style={styles.streakTitle}>4-week recycling streak</Text>
            <Text style={styles.streakSubtitle}>Keep it up! You're on a roll.</Text>
          </View>
        </View>

        {/* KG Circle */}
        <View style={styles.kgSection}>
          <View style={styles.kgCircle}>
            <Text style={styles.kgValue}>{kgRecycled} KG</Text>
            <Text style={styles.kgLabel}>this month</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menu}>
          {[
            { icon: 'bar-chart-outline', label: 'My Impact', screen: 'Impact' },
            { icon: 'receipt-outline', label: 'Recycling History', screen: 'RecycledList' },
            { icon: 'gift-outline', label: 'My Rewards', screen: 'Rewards' },
            { icon: 'settings-outline', label: 'Settings', screen: null },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.menuItem}
              onPress={() => item.screen && navigation.navigate(item.screen)}
              activeOpacity={0.7}
            >
              <Ionicons name={item.icon} size={22} color="#2D9B5A" />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color="#CCC" />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={() => navigation.replace('Login')}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  title: { fontSize: 22, fontWeight: '700', color: '#111', textAlign: 'center', paddingTop: 20, marginBottom: 20 },
  avatarWrap: { alignSelf: 'center', position: 'relative', marginBottom: 12 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#E8F8EF', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#2D9B5A' },
  editBtn: { position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: '#2D9B5A', alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 18, fontWeight: '700', color: '#111', textAlign: 'center' },
  userEmail: { fontSize: 13, color: '#888', textAlign: 'center', marginBottom: 24 },
  statsRow: { flexDirection: 'row', marginHorizontal: 20, backgroundColor: '#F5F5F5', borderRadius: 16, padding: 16, marginBottom: 16 },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700', color: '#111' },
  statLabel: { fontSize: 11, color: '#888', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#DDD' },
  streakCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 20, padding: 16, backgroundColor: '#FFF8E8', borderRadius: 14, borderWidth: 1, borderColor: '#FFE0A0', marginBottom: 20 },
  streakEmoji: { fontSize: 28 },
  streakTitle: { fontSize: 15, fontWeight: '700', color: '#111' },
  streakSubtitle: { fontSize: 12, color: '#888', marginTop: 2 },
  kgSection: { alignItems: 'center', marginBottom: 24 },
  kgCircle: { width: 140, height: 140, borderRadius: 70, borderWidth: 8, borderColor: '#2D9B5A', alignItems: 'center', justifyContent: 'center' },
  kgValue: { fontSize: 26, fontWeight: '700', color: '#111' },
  kgLabel: { fontSize: 12, color: '#888' },
  menu: { marginHorizontal: 20, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#F0F0F0', marginBottom: 20 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', backgroundColor: '#FFF' },
  menuLabel: { flex: 1, fontSize: 15, color: '#111' },
  logoutBtn: { marginHorizontal: 20, padding: 16, borderRadius: 14, borderWidth: 1.5, borderColor: '#EEE', alignItems: 'center' },
  logoutText: { fontSize: 15, color: '#888', fontWeight: '500' },
});
