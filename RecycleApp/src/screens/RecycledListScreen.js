import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, FlatList, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';

export default function RecycledListScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('month');
  const [expanded, setExpanded] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadItems() {
      try {
        setLoading(true);
        const data = await api.getRecycledItems(activeTab);
        setItems(data.items || []);
      } catch (error) {
        Alert.alert('Eroare', error.message);
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, [activeTab]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text>Se incarca istoricul...</Text>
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
        <Text style={styles.title}>Recently Recycled</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabs}>
        {['month', 'alltime'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'month' ? 'This month' : 'All time'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.itemCard}
            onPress={() => setExpanded(expanded === item.id ? null : item.id)}
            activeOpacity={0.8}
          >
            <View style={styles.itemTop}>
              {item.starred && (
                <Ionicons name="star" size={16} color="#FFB800" style={styles.star} />
              )}

              <View style={[styles.itemIcon, { backgroundColor: item.color + '20' }]}>
                <Ionicons name={item.icon} size={28} color={item.color} />
              </View>

              <View style={styles.itemMeta}>
                <Text style={styles.itemCategory}>Category:</Text>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemKg}>Recycled: {item.weightKg} KGs</Text>

                <View style={styles.kgBar}>
                  <View
                    style={[
                      styles.kgFill,
                      {
                        width: `${Math.min(item.weightKg * 10, 100)}%`,
                        backgroundColor: item.color,
                      },
                    ]}
                  />
                </View>
              </View>

              <TouchableOpacity>
                <Ionicons name="information-circle-outline" size={20} color="#BBB" />
              </TouchableOpacity>
            </View>

            {expanded === item.id && (
              <Text style={styles.itemDesc}>{item.description}</Text>
            )}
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
  tabs: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 16, backgroundColor: '#F0F0F0', borderRadius: 10, padding: 3 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  tabActive: { backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 13, color: '#888', fontWeight: '500' },
  tabTextActive: { color: '#111', fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  itemCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#ECECEC' },
  itemTop: { flexDirection: 'row', alignItems: 'center', position: 'relative' },
  star: { position: 'absolute', top: -4, left: -4, zIndex: 1 },
  itemIcon: { width: 64, height: 64, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  itemMeta: { flex: 1 },
  itemCategory: { fontSize: 11, color: '#888' },
  itemName: { fontSize: 18, fontWeight: '700', color: '#111' },
  itemKg: { fontSize: 13, color: '#888', marginTop: 4 },
  kgBar: { height: 4, backgroundColor: '#F0F0F0', borderRadius: 2, marginTop: 6, width: '80%' },
  kgFill: { height: 4, borderRadius: 2 },
  itemDesc: { marginTop: 12, fontSize: 13, color: '#555', lineHeight: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
});
