import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions, Alert } from 'react-native';
import { api } from '../services/api';

const { width } = Dimensions.get('window');
const chartW = width - 64;



function BarChart({ data, labels }) {
  const max = Math.max(...data);
  const barW = Math.floor(chartW / data.length) - 4;
  return (
    <View style={barStyles.container}>
      <View style={barStyles.bars}>
        {data.map((val, i) => (
          <View key={i} style={barStyles.barWrap}>
            <View style={[barStyles.bar, { height: (val / max) * 100, width: barW }]} />
            <Text style={barStyles.label}>{labels[i]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function AreaChart({ data }) {
  const max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * chartW;
    const y = 80 - (v / max) * 70;
    return `${x},${y}`;
  });
  const linePath = 'M ' + pts.join(' L ');
  const fillPath = linePath + ` L ${chartW},80 L 0,80 Z`;

  return (
    <View style={{ height: 90 }}>
      <svg width={chartW} height={90} style={{ overflow: 'visible' }}>
        <path d={fillPath} fill="#2D9B5A" opacity={0.25} />
        <path d={linePath} fill="none" stroke="#2D9B5A" strokeWidth="2" />
      </svg>
    </View>
  );
}

function SimpleAreaChart({ data }) {
  const max = Math.max(...data);
  const h = 80;
  const w = chartW;
  const points = data.map((v, i) => ({
    x: (i / (data.length - 1)) * w,
    y: h - (v / max) * (h - 10),
  }));

  return (
    <View style={{ height: h + 10, backgroundColor: '#F5F5F5', borderRadius: 10 }}>
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: h }}>
        {points.slice(0, -1).map((pt, i) => {
          const next = points[i + 1];
          return (
            <View key={i} style={{
              position: 'absolute',
              bottom: pt.y - 2,
              left: pt.x,
              width: next.x - pt.x,
              height: 4,
              backgroundColor: '#2D9B5A',
              opacity: 0.6,
            }} />
          );
        })}
        {/* Area fill approximation using bars */}
        {points.map((pt, i) => (
          <View key={`fill-${i}`} style={{
            position: 'absolute',
            bottom: 0,
            left: pt.x - 1,
            width: Math.max(2, chartW / data.length),
            height: h - pt.y + 10,
            backgroundColor: '#2D9B5A',
            opacity: 0.15,
          }} />
        ))}
      </View>
    </View>
  );
}

function PieChart({ data, labels }) {

  const colors = ['#2D9B5A', '#1A5C35', '#A8D8C0'];
  const total = data.reduce((a, b) => a + b, 0);
  let cum = 0;

  const segments = data.map((val, i) => {
    const pct = val / total;
    const start = cum;
    cum += pct;
   return { pct, start, color: colors[i], label: labels[i] || `Item ${i + 1}` };

  });

  return (
    <View style={pieStyles.wrap}>
      <View style={pieStyles.circles}>
        {segments.map((seg, i) => (
          <View key={i} style={[pieStyles.segment, {
            width: 60 + i * 4,
            height: 60 + i * 4,
            borderRadius: 35 + i * 2,
            borderColor: seg.color,
            borderWidth: 14 - i * 3,
            opacity: 0.85 - i * 0.15,
          }]} />
        ))}
      </View>
      <View style={pieStyles.legend}>
        {segments.map((seg, i) => (
          <View key={i} style={pieStyles.legendItem}>
            <View style={[pieStyles.dot, { backgroundColor: seg.color }]} />
            <Text style={pieStyles.legendText}>{seg.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function ImpactScreen() {
  const [period, setPeriod] = useState('weeks');
    const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function loadImpact() {
      try {
        setLoading(true);
        const data = await api.getImpact(period);
        setImpact(data);
      } catch (error) {
        Alert.alert('Eroare', error.message);
      } finally {
        setLoading(false);
      }
    }

    loadImpact();
  }, [period]);

   const d = impact || {
    bars: [],
    labels: [],
    area: [],
    pie: [],
    pieLabels: [],
  };
 if (loading) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Se incarca statisticile...</Text>
      </View>
    </SafeAreaView>
  );
 }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Impact</Text>

        {/* Period tabs */}
        <View style={styles.tabs}>
          {['weeks', 'months', 'years'].map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, period === t && styles.tabActive]}
              onPress={() => setPeriod(t)}
            >
              <Text style={[styles.tabText, period === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Items Recycled */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items Recycled</Text>
          <View style={barStyles.container}>
            <View style={barStyles.bars}>
              {d.bars.map((val, i) => {
                const max = Math.max(...d.bars);
                const barW = Math.floor((chartW - 20) / d.bars.length) - 4;
                return (
                  <View key={i} style={barStyles.barWrap}>
                    <View style={[barStyles.bar, { height: (val / max) * 90, width: Math.max(barW, 6) }]} />
                    {d.bars.length <= 6 && <Text style={barStyles.label}>{d.labels[i]}</Text>}
                  </View>
                );
              })}
            </View>
            {d.bars.length > 6 && (
              <View style={barStyles.labelsRow}>
                {d.labels.filter((_, i) => i % 2 === 0).map((l, i) => (
                  <Text key={i} style={[barStyles.label, { width: (chartW - 20) / (d.bars.length / 2) }]}>{l}</Text>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* CO2 Saved */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>CO₂ Saved / Month</Text>
          <SimpleAreaChart data={d.area} />
          <PieChart data={d.pie} labels={d.pieLabels} />
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  title: { fontSize: 22, fontWeight: '700', color: '#111', paddingTop: 20, marginBottom: 16 },
  tabs: { flexDirection: 'row', backgroundColor: '#F0F0F0', borderRadius: 10, padding: 3, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  tabActive: { backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  tabText: { fontSize: 13, color: '#888', fontWeight: '500' },
  tabTextActive: { color: '#111', fontWeight: '700' },
  card: { backgroundColor: '#F5F5F5', borderRadius: 16, padding: 16, marginBottom: 16 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 14 },
});

const barStyles = StyleSheet.create({
  container: { paddingTop: 8 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 100, paddingHorizontal: 4, gap: 3 },
  barWrap: { flex: 1, alignItems: 'center' },
  bar: { backgroundColor: '#2D9B5A', borderRadius: 4, minHeight: 4 },
  label: { fontSize: 8, color: '#888', marginTop: 4, textAlign: 'center' },
  labelsRow: { flexDirection: 'row', marginTop: 4, paddingHorizontal: 4 },
});

const pieStyles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  circles: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  segment: { position: 'absolute', borderStyle: 'solid' },
  legend: { marginLeft: 20, gap: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: '#555' },
});
