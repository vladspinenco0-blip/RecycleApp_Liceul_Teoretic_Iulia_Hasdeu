import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, FlatList, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';

export default function NearestPointsScreen({ navigation }) {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPoints() {
      try {
        const data = await api.getPoints();
        setPoints(data.points || []);
      } catch (error) {
        Alert.alert('Eroare', error.message);
      } finally {
        setLoading(false);
      }
    }

    loadPoints();
  }, []);

  function openMaps(point) {
    const url = `https://www.google.com/maps?q=${point.lat},${point.lng}`;
    Linking.openURL(url);
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text>Se incarca punctele de reciclare...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.title}>Nearest Recycling Points</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.mapPlaceholder}>
        <Ionicons name="map" size={48} color="#2D9B5A" />
        <Text style={styles.mapText}>Map View</Text>
        <Text style={styles.mapSub}>Tap a location below to open in Google Maps</Text>
      </View>

      <FlatList
        data={points}
        keyExtractor={(item) => item.id}
        style={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.pointCard} onPress={() => openMaps(item)} activeOpacity={0.8}>
            <View style={styles.pointIcon}>
              <Ionicons name="location" size={20} color="#2D9B5A" />
            </View>

            <View style={styles.pointInfo}>
              <Text style={styles.pointName}>{item.name}</Text>
              <Text style={styles.pointAddress}>{item.address}</Text>
            </View>

            <View style={styles.distanceWrap}>
              <Text style={styles.pointDistance}>{item.distance}</Text>
              <Ionicons name="chevron-forward" size={16} color="#CCC" />
            </View>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 17, fontWeight: '700', color: '#111' },
  mapPlaceholder: { height: 200, backgroundColor: '#E8F8EF', alignItems: 'center', justifyContent: 'center', gap: 8 },
  mapText: { fontSize: 18, fontWeight: '700', color: '#2D9B5A' },
  mapSub: { fontSize: 13, color: '#888', textAlign: 'center', paddingHorizontal: 40 },
  list: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  pointCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  pointIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8F8EF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  pointInfo: { flex: 1 },
  pointName: { fontSize: 15, fontWeight: '600', color: '#111' },
  pointAddress: { fontSize: 13, color: '#888', marginTop: 2 },
  distanceWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pointDistance: { fontSize: 13, color: '#2D9B5A', fontWeight: '600' },
  separator: { height: 1, backgroundColor: '#F0F0F0' },
});
