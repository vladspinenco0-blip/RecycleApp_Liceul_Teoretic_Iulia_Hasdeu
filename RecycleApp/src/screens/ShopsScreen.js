import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, FlatList, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';




export default function ShopsScreen({ navigation }) {
    const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadShops() {
      try {
        const data = await api.getShops();
        setShops(data.shops || []);
      } catch (error) {
        Alert.alert('Eroare', error.message);
      } finally {
        setLoading(false);
      }
    }

    loadShops();
  }, []);
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text>Se incarca magazinele...</Text>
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
        <Text style={styles.title}>Shops</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.totalBanner}>
        <Text style={styles.totalText}>Total: 90 points</Text>
      </View>

      <FlatList
        data={shops}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.shopCard} activeOpacity={0.8}>
            <View style={[styles.shopLogo, { backgroundColor: item.color + '15' }]}>
              <Text style={[styles.shopLogoText, { color: item.color }]}>{item.name.substring(0, 3).toUpperCase()}</Text>
            </View>
            <View style={styles.shopInfo}>
              <Text style={styles.shopType}>{item.type}:</Text>
              <Text style={styles.shopName}>{item.name}</Text>
              <Text style={styles.shopDetail}>{item.address}</Text>
              <Text style={styles.shopDetail}>Open: {item.hours}</Text>
            </View>
            <TouchableOpacity>
              <Ionicons name="information-circle-outline" size={22} color="#BBB" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 17, fontWeight: '700', color: '#111' },
  totalBanner: { marginHorizontal: 20, marginBottom: 16, padding: 16, backgroundColor: '#F5F5F5', borderRadius: 12 },
  totalText: { fontSize: 20, fontWeight: '700', color: '#111', textAlign: 'center' },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  shopCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#ECECEC', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  shopLogo: { width: 56, height: 56, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  shopLogoText: { fontSize: 12, fontWeight: '900' },
  shopInfo: { flex: 1 },
  shopType: { fontSize: 11, color: '#888' },
  shopName: { fontSize: 16, fontWeight: '700', color: '#111' },
  shopDetail: { fontSize: 12, color: '#888', marginTop: 1 },
});
