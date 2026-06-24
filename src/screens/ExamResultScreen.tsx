import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { ExamResult } from '../types/exam';

interface Props {
  route: { params: { result: ExamResult } };
  navigation: any;
}

const SUBJECT_COLORS: Record<string, string> = {
  'Türkçe': Colors.turkish,
  'Matematik': Colors.math,
  'Sosyal Bilimler': Colors.history,
  'Fen Bilimleri': Colors.chemistry,
  'Fizik': Colors.physics,
  'Kimya': Colors.chemistry,
  'Biyoloji': Colors.biology,
  'İngilizce': Colors.english,
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ExamResultScreen({ route, navigation }: Props) {
  const { result } = route.params;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{result.examType} Sonuçları</Text>
        <TouchableOpacity onPress={() => navigation.navigate('WeakTopics', { result })}>
          <Text style={styles.analysisBtn}>Analiz</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Büyük Net Kartı */}
        <View style={styles.netCard}>
          <View style={styles.netMain}>
            <Text style={styles.netNumber}>{result.totalNet}</Text>
            <Text style={styles.netLabel}>Net</Text>
          </View>
          <View style={styles.netStats}>
            <View style={styles.netStatItem}>
              <Text style={styles.netStatValue}>{result.totalCorrect}</Text>
              <Text style={[styles.netStatLabel, { color: '#4ade80' }]}>Doğru</Text>
            </View>
            <View style={styles.netStatItem}>
              <Text style={styles.netStatValue}>{result.totalWrong}</Text>
              <Text style={[styles.netStatLabel, { color: '#f87171' }]}>Yanlış</Text>
            </View>
            <View style={styles.netStatItem}>
              <Text style={styles.netStatValue}>{result.totalEmpty}</Text>
              <Text style={[styles.netStatLabel, { color: Colors.inactive }]}>Boş</Text>
            </View>
            <View style={styles.netStatItem}>
              <Text style={styles.netStatValue}>{result.totalQuestions}</Text>
              <Text style={[styles.netStatLabel, { color: Colors.inactive }]}>Toplam</Text>
            </View>
          </View>
          <Text style={styles.netDate}>{result.publisher} · {formatDate(result.date)}</Text>
        </View>

        {/* Ders Bazlı Netler */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ders Bazlı Sonuçlar</Text>
          {result.sections.map((sec) => {
            const maxNet = sec.questionCount;
            const pct = maxNet > 0 ? Math.max(0, sec.net / maxNet) * 100 : 0;
            const color = SUBJECT_COLORS[sec.subject] ?? Colors.primary;
            return (
              <View key={sec.subject} style={styles.sectionRow}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionSubject}>{sec.subject}</Text>
                  <Text style={styles.sectionNet}>{sec.net} net</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
                </View>
                <View style={styles.sectionStats}>
                  <Text style={styles.correct}>✓ {sec.correct}</Text>
                  <Text style={styles.wrong}>✗ {sec.wrong}</Text>
                  <Text style={styles.empty}>○ {sec.empty}</Text>
                  <Text style={styles.total}>{sec.questionCount} soru</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Ego Kartı */}
        {result.confidencePredictions && result.confidencePredictions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🪞 Ego Haritası</Text>
            <Text style={styles.egoIntro}>Tahmin ettiğin vs gerçek net</Text>
            {result.sections.map((sec) => {
              const pred = result.confidencePredictions!.find((p) => p.subject === sec.subject);
              if (!pred) return null;
              const diff = Math.round((sec.net - pred.predictedNet) * 10) / 10;
              const isOver = diff < -1.5;
              const isUnder = diff > 1.5;
              const diffColor = isOver ? '#ef4444' : isUnder ? '#3b82f6' : '#22c55e';
              const diffLabel = isOver
                ? `${Math.abs(diff)} az yaptın`
                : isUnder
                ? `${diff} fazla yaptın`
                : 'İyi kalibre';
              return (
                <View key={sec.subject} style={styles.egoRow}>
                  <Text style={styles.egoSubject}>{sec.subject}</Text>
                  <View style={styles.egoNets}>
                    <Text style={styles.egoPredict}>Tahmin: {pred.predictedNet}</Text>
                    <Text style={styles.egoActual}>Gerçek: {sec.net}</Text>
                  </View>
                  <View style={[styles.egoBadge, { backgroundColor: diffColor + '20' }]}>
                    <Text style={[styles.egoBadgeText, { color: diffColor }]}>{diffLabel}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Konu Analizi Butonu */}
        <TouchableOpacity
          style={styles.analysisCard}
          onPress={() => navigation.navigate('WeakTopics', { result })}
        >
          <Ionicons name="search-outline" size={22} color={Colors.primary} />
          <View style={styles.analysisText}>
            <Text style={styles.analysisTitle}>Konu Bazlı Analizi Gör</Text>
            <Text style={styles.analysisSubtitle}>
              {result.weakTopics.length} zayıf konu · {result.strongTopics.length} güçlü konu
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.inactive} />
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primary },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.white },
  analysisBtn: { fontSize: 14, fontWeight: '600', color: Colors.white },
  netCard: {
    paddingHorizontal: 24, paddingBottom: 28, paddingTop: 8,
    alignItems: 'center',
  },
  netMain: { alignItems: 'center', marginBottom: 20 },
  netNumber: { fontSize: 72, fontWeight: '700', color: Colors.white, lineHeight: 80 },
  netLabel: { fontSize: 16, color: 'rgba(255,255,255,0.6)' },
  netStats: { flexDirection: 'row', width: '100%', justifyContent: 'space-around', marginBottom: 12 },
  netStatItem: { alignItems: 'center' },
  netStatValue: { fontSize: 22, fontWeight: '700', color: Colors.white },
  netStatLabel: { fontSize: 12, marginTop: 2 },
  netDate: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  section: {
    backgroundColor: Colors.background, borderRadius: 20, margin: 12,
    padding: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginBottom: 16 },
  sectionRow: { marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  sectionSubject: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  sectionNet: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  progressTrack: { height: 6, backgroundColor: Colors.border, borderRadius: 3, marginBottom: 6 },
  progressFill: { height: 6, borderRadius: 3 },
  sectionStats: { flexDirection: 'row', gap: 12 },
  correct: { fontSize: 12, color: '#16a34a', fontWeight: '500' },
  wrong: { fontSize: 12, color: '#dc2626', fontWeight: '500' },
  empty: { fontSize: 12, color: Colors.textSecondary },
  total: { fontSize: 12, color: Colors.textSecondary, marginLeft: 'auto' as any },
  egoIntro: { fontSize: 12, color: Colors.textSecondary, marginBottom: 14 },
  egoRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  egoSubject: { fontSize: 14, fontWeight: '600', color: Colors.primary, marginBottom: 4 },
  egoNets: { flexDirection: 'row', gap: 16, marginBottom: 6 },
  egoPredict: { fontSize: 12, color: Colors.textSecondary },
  egoActual: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  egoBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  egoBadgeText: { fontSize: 11, fontWeight: '700' },
  analysisCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.white, borderRadius: 16,
    marginHorizontal: 12, padding: 16,
    borderWidth: 1, borderColor: Colors.border,
  },
  analysisText: { flex: 1 },
  analysisTitle: { fontSize: 15, fontWeight: '600', color: Colors.primary },
  analysisSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
