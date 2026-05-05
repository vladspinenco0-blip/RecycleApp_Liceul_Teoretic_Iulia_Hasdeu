import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';

export default function QRCodeScreen({ navigation }) {
  const [loading, setLoading] = useState(false);

  async function handleSimulateScan() {
    try {
      setLoading(true);

      await api.createScan({
        wasteTypeId: 'plastic',
        weightKg: 1.5,
        pointId: 'point_1',
        source: 'qr-scan',
      });

      navigation.navigate('WellDone');
    } catch (error) {
      Alert.alert('Eroare', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#111" />
      </TouchableOpacity>

      <Text style={styles.title}>QR Code</Text>

      <View style={styles.qrWrap}>
        <View style={styles.qrBox}>
          {[...Array(7)].map((_, row) => (
            <View key={row} style={styles.qrRow}>
              {[...Array(7)].map((_, col) => {
                const isCorner = (row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2);
                const filled = isCorner || Math.random() > 0.55;
                return <View key={col} style={[styles.qrCell, filled && styles.qrCellFilled]} />;
              })}
            </View>
          ))}

          <View style={styles.qrLogo}>
            <Ionicons name="leaf" size={22} color="#2D9B5A" />
          </View>
        </View>
      </View>

      <Text style={styles.instruction}>Scan the QR code</Text>
      <Text style={styles.subInstruction}>
        Hold this code up to the recycling{'\n'}point scanner to log your items
      </Text>

      <TouchableOpacity
        style={styles.doneBtn}
        onPress={handleSimulateScan}
        activeOpacity={0.85}
      >
        <Text style={styles.doneBtnText}>
          {loading ? 'Se trimite...' : 'Simulate Scan'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', alignItems: 'center' },
  back: { alignSelf: 'flex-start', padding: 20 },
  title: { fontSize: 24, fontWeight: '700', color: '#111', marginBottom: 40 },
  qrWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  qrBox: {
    width: 220,
    height: 220,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#EEE',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  qrRow: { flexDirection: 'row' },
  qrCell: { width: 26, height: 26, margin: 0.5, backgroundColor: '#FFF' },
  qrCellFilled: { backgroundColor: '#111' },
  qrLogo: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#2D9B5A',
  },
  instruction: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  subInstruction: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20, marginBottom: 40 },
  doneBtn: {
    marginHorizontal: 28,
    marginBottom: 40,
    backgroundColor: '#2D9B5A',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    width: '80%',
  },
  doneBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
