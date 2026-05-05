import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, Alert, ActivityIndicator, Image
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';

const RECYCLABLE_OBJECTS = {
  bottle: { name: 'Sticlă', points: 3, icon: 'wine-outline', color: '#2A9D8F' },
  plastic: { name: 'Plastic', points: 2, icon: 'water-outline', color: '#4ECDC4' },
  can: { name: 'Metal', points: 2, icon: 'beer-outline', color: '#E76F51' },
  cardboard: { name: 'Carton', points: 1, icon: 'cube-outline', color: '#F4A261' },
  box: { name: 'Carton', points: 1, icon: 'cube-outline', color: '#F4A261' },
  paper: { name: 'Hârtie', points: 1, icon: 'document-outline', color: '#95C4CB' },
  glass: { name: 'Sticlă', points: 3, icon: 'wine-outline', color: '#2A9D8F' },
  cup: { name: 'Plastic', points: 2, icon: 'cafe-outline', color: '#4ECDC4' },
  container: { name: 'Plastic', points: 2, icon: 'cube-outline', color: '#4ECDC4' },
  aluminum: { name: 'Aluminiu', points: 3, icon: 'beer-outline', color: '#E76F51' },
  tin: { name: 'Metal', points: 2, icon: 'beer-outline', color: '#E76F51' },
  jar: { name: 'Sticlă', points: 3, icon: 'wine-outline', color: '#2A9D8F' },
  newspaper: { name: 'Hârtie', points: 1, icon: 'document-outline', color: '#95C4CB' },
  magazine: { name: 'Hârtie', points: 1, icon: 'document-outline', color: '#95C4CB' },
  bag: { name: 'Plastic', points: 2, icon: 'water-outline', color: '#4ECDC4' },
  packaging: { name: 'Carton', points: 1, icon: 'cube-outline', color: '#F4A261' },
  wrapper: { name: 'Plastic', points: 2, icon: 'water-outline', color: '#4ECDC4' },
  carton: { name: 'Carton', points: 1, icon: 'cube-outline', color: '#F4A261' },
  metal: { name: 'Metal', points: 2, icon: 'beer-outline', color: '#E76F51' },
  steel: { name: 'Metal', points: 2, icon: 'beer-outline', color: '#E76F51' },
  drink: { name: 'Plastic', points: 2, icon: 'water-outline', color: '#4ECDC4' },
  beverage: { name: 'Plastic', points: 2, icon: 'water-outline', color: '#4ECDC4' },
  food: { name: 'Carton', points: 1, icon: 'cube-outline', color: '#F4A261' },
  product: { name: 'Plastic', points: 2, icon: 'cube-outline', color: '#4ECDC4' },
};

function detectObject(labels) {
  console.log('Labels primite:', labels);
  
  const allText = labels.join(' ').toLowerCase();
  
  if (allText.includes('glass') || allText.includes('jar')) {
    return RECYCLABLE_OBJECTS['glass'];
  }
  if (allText.includes('plastic bottle') || allText.includes('water bottle') || allText.includes('bottle')) {
    return RECYCLABLE_OBJECTS['bottle'];
  }
  if (allText.includes('plastic')) {
    return RECYCLABLE_OBJECTS['plastic'];
  }
  if (allText.includes('can') || allText.includes('aluminum') || allText.includes('tin') || allText.includes('metal')) {
    return RECYCLABLE_OBJECTS['can'];
  }
  if (allText.includes('cardboard') || allText.includes('box') || allText.includes('carton') || allText.includes('paper') || allText.includes('newspaper')) {
    return RECYCLABLE_OBJECTS['cardboard'];
  }
  if (allText.includes('cup') || allText.includes('drinkware') || allText.includes('barware')) {
    return RECYCLABLE_OBJECTS['cup'];
  }
  
  return null;
}

export default function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const cameraRef = useRef(null);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionWrap}>
          <Ionicons name="camera" size={64} color="#2D9B5A" />
          <Text style={styles.permissionTitle}>Camera necesară</Text>
          <Text style={styles.permissionSub}>Avem nevoie de acces la cameră pentru a scana obiectele reciclabile</Text>
          <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
            <Text style={styles.permissionBtnText}>Permite accesul</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  async function handleScan() {
    if (!cameraRef.current || scanning) return;
    try {
      setScanning(true);
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });

      // Call Google Cloud Vision API
     const response = await fetch(
  'https://vision.googleapis.com/v1/images:annotate?key=AIzaSyBrlUXQNlK_eF0LgWZ87_1KAeMJB9JuMNk',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requests: [{
              image: { content: photo.base64 },
              features: [
                { type: 'LABEL_DETECTION', maxResults: 10 },
                { type: 'OBJECT_LOCALIZATION', maxResults: 5 },
              ],
            }],
          }),
        }
      );

      const data = await response.json();
      const labels = [
        ...(data.responses[0].labelAnnotations || []).map(l => l.description),
        ...(data.responses[0].localizedObjectAnnotations || []).map(l => l.name),
      ];

      const detected = detectObject(labels);

      if (detected) {
        setResult({ ...detected, labels });
      } else {
        Alert.alert(
          'Obiect nerecunoscut',
          'Nu am putut identifica un obiect reciclabil. Încearcă din nou cu un unghi diferit.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert('Eroare', 'Nu s-a putut scana. Verifică conexiunea la internet.');
    } finally {
      setScanning(false);
    }
  }

 async function handleCollect() {
  try {
    const wasteTypeMap = {
      'Sticlă': 'glass',
      'Plastic': 'plastic',
      'Metal': 'metal',
      'Aluminiu': 'aluminum',
      'Carton': 'cardboard',
      'Hârtie': 'paper',
    };

    await api.createScan({
      wasteTypeId: wasteTypeMap[result.name] || 'plastic',
      weightKg: 0.5,
      pointId: 'point_1',
      source: 'camera-scan',
      points: result.points,
    });

    Alert.alert(
      '🎉 Felicitări!',
      `Ai reciclat ${result.name} și ai primit ${result.points} puncte!`,
      [{ text: 'Super!', onPress: () => { setResult(null); navigation.navigate('MainTabs'); } }]
    );
  } catch (error) {
    Alert.alert('Eroare', 'Nu s-au putut salva punctele: ' + error.message);
  }
}
  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#FFF" />
      </TouchableOpacity>

      <CameraView style={styles.camera} ref={cameraRef} facing="back">
        {/* Scanning frame */}
        <View style={styles.overlay}>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <Text style={styles.hint}>Îndreaptă camera spre obiectul reciclabil</Text>
        </View>
      </CameraView>

      {/* Result card */}
      {result && (
        <View style={styles.resultCard}>
          <View style={[styles.resultIcon, { backgroundColor: result.color + '20' }]}>
            <Ionicons name={result.icon} size={40} color={result.color} />
          </View>
          <View style={styles.resultInfo}>
            <Text style={styles.resultName}>{result.name} detectat!</Text>
            <Text style={styles.resultPoints}>+{result.points} puncte</Text>
          </View>
          <TouchableOpacity style={styles.collectBtn} onPress={handleCollect}>
            <Text style={styles.collectBtnText}>Colectează</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Scan button */}
      {!result && (
        <View style={styles.btnWrap}>
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={handleScan}
            disabled={scanning}
            activeOpacity={0.85}
          >
            {scanning
              ? <ActivityIndicator color="#FFF" size="large" />
              : <Ionicons name="camera" size={36} color="#FFF" />
            }
          </TouchableOpacity>
          <Text style={styles.scanHint}>{scanning ? 'Se analizează...' : 'Apasă pentru a scana'}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  back: { position: 'absolute', top: 50, left: 20, zIndex: 10, padding: 8 },
  camera: { flex: 1 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scanFrame: { width: 260, height: 260, position: 'relative', marginBottom: 20 },
  corner: { position: 'absolute', width: 30, height: 30, borderColor: '#2D9B5A', borderWidth: 3 },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  hint: { color: '#FFF', fontSize: 14, textAlign: 'center', paddingHorizontal: 40, opacity: 0.8 },
  resultCard: { position: 'absolute', bottom: 120, left: 20, right: 20, backgroundColor: '#FFF', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 },
  resultIcon: { width: 64, height: 64, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 16, fontWeight: '700', color: '#111' },
  resultPoints: { fontSize: 14, color: '#2D9B5A', fontWeight: '600', marginTop: 4 },
  collectBtn: { backgroundColor: '#2D9B5A', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  collectBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  btnWrap: { position: 'absolute', bottom: 40, left: 0, right: 0, alignItems: 'center' },
  scanBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#2D9B5A', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  scanHint: { color: '#FFF', fontSize: 13, marginTop: 12, opacity: 0.8 },
  permissionWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, backgroundColor: '#FFF' },
  permissionTitle: { fontSize: 22, fontWeight: '700', color: '#111', marginTop: 20, marginBottom: 10 },
  permissionSub: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 22, marginBottom: 30 },
  permissionBtn: { backgroundColor: '#2D9B5A', borderRadius: 14, padding: 16, width: '100%', alignItems: 'center' },
  permissionBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
});