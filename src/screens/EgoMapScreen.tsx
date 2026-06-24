import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { useExamStore } from '../store/examStore';

interface SubjectEgo {
  subject: string;
  avgPredicted: number;
  avgActual: number;
  avgDiff: number;
  count: number;
}

function egoLabel(diff: number) {
  if (diff > 3) return { text: 'Haksız Korku', color: '#3b82f6' };
  if (diff < -3) return { text: 'Aşırı Güven', color: '#ef4444' };
  return { text: 'İyi Kalibre', color: '#22c55e' };
}

export default function EgoMapScreen({ navigation }: any) {
  const exams = useExamStore((s) => s.exams);

  const subjectStats = useMemo<SubjectEgo[]>(() => {
    const map: Record<string, { predSum: number; actSum: number; count: number }> = {};

    for (const exam of exams) {
      if (!exam.confidencePredictions?.length) continue;
      for (const pred of exam.confidencePredictions) {
        const sec = exam.sections.find((s) => s.subject === pred.subject);
        if (!sec) continue;
        if (!map[pred.subject]) map[pred.subject] = { predSum: 0, actSum: 0, count: 0 };
        map[pred.subject].predSum += pred.predictedNet;
        map[pred.subject].actSum += sec.net;
        map[pred.subject].count += 1;
      }
    }

    return Object.entries(map).map(([subject, v]) => ({
      subject,
      avgPredicted: Math.round((v.predSum / v.count) * 10) / 10,
      avgActual: Math.round((v.actSum / v.count) * 10) / 10,
      avgDiff: Math.round(((v.actSum - v.predSum) / v.count) * 10) / 10,
      count: v.count,
    })).sort((a, b) => a.avgDiff - b.avgDiff);
  }, [exams]);

  const examsWithPredictions = exams.filter((e) => e.confidencePredictions?.length);

  const worstOverconfident = subjectStats.find((s) => s.avgDiff < -3);
  const worstUnderconfident = [...subjectStats].reverse().find((s) => s.avgDiff > 3);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ego Haritası</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {examsWithPredictions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🪞</Text>
            <Text style={styles.emptyTitle}>Henüz veri yok</Text>
            <Text style={styles.emptyDesc}>
              Deneme girerken tahmin ekranından tahminini gir.{'\n'}
              Birkaç denemeden sonra burası dolmaya başlayacak.
            </Text>
          </View>
        ) : (
          <>
            {/* Özet kartları */}
            <View style={styles.summaryRow}>
              <View style={[styles.summaryCard, { borderColor: '#ef444430' }]}>
                <Text style={styles.summaryIcon}>🎭</Text>
                <Text style={styles.summaryLabel}>En çok kandığın</Text>
                <Text style={[styles.summaryValue, { color: '#ef4444' }]}>
                  {worstOverconfident?.subject ?? '—'}
                </Text>
                {worstOverconfident && (
                  <Text style={styles.summaryDiff}>
                    Ortalama {Math.abs(worstOverconfident.avgDiff)} net fazla tahmin
                  </Text>
                )}
              </View>
              <View style={[styles.summaryCard, { borderColor: '#3b82f630' }]}>
                <Text style={styles.summaryIcon}>💪</Text>
                <Text style={styles.summaryLabel}>Haksız korktuğun</Text>
                <Text style={[styles.summaryValue, { color: '#3b82f6' }]}>
                  {worstUnderconfident?.subject ?? '—'}
                </Text>
                {worstUnderconfident && (
                  <Text style={styles.summaryDiff}>
                    Aslında {worstUnderconfident.avgDiff} net daha iyi
                  </Text>
                )}
              </View>
            </View>

            {/* Ders bazlı analiz */}
            <Text style={styles.sectionTitle}>Ders Bazlı Ego Sapması</Text>
            <View style={styles.card}>
              {subjectStats.map((s) => {
                const { text, color } = egoLabel(s.avgDiff);
                const barWidth = Math.min(Math.abs(s.avgDiff) * 8, 100);
                return (
                  <View key={s.subject} style={styles.subjectRow}>
                    <View style={styles.subjectInfo}>
                      <Text style={styles.subjectName}>{s.subject}</Text>
                      <Text style={styles.subjectMeta}>
                        {s.count} deneme · Tahmin ort: {s.avgPredicted} · Gerçek ort: {s.avgActual}
                      </Text>
                    </View>
                    <View style={styles.barArea}>
                      <View
                        style={[
                          styles.bar,
                          {
                            width: `${barWidth}%`,
                            backgroundColor: color + '30',
                            alignSelf: s.avgDiff >= 0 ? 'flex-start' : 'flex-end',
                          },
                        ]}
                      />
                      <View style={styles.barLabel}>
                        <View style={[styles.badge, { backgroundColor: color + '20' }]}>
                          <Text style={[styles.badgeText, { color }]}>
                            {s.avgDiff > 0 ? '+' : ''}{s.avgDiff}  {text}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>

            <Text style={styles.legend}>
              🔴 Aşırı Güven: Gerçek net, tahmininin altında{'\n'}
              🔵 Haksız Korku: Gerçek net, tahmininin üstünde{'\n'}
              🟢 İyi Kalibre: Kendini doğru değerlendiriyorsun
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.primary },
  content: { padding: 16, paddingBottom: 40 },
  emptyState: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.primary, marginBottom: 8 },
  emptyDesc: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
  },
  summaryIcon: { fontSize: 22, marginBottom: 6 },
  summaryLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500', marginBottom: 4 },
  summaryValue: { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  summaryDiff: { fontSize: 11, color: Colors.textSecondary },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  subjectRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  subjectInfo: { marginBottom: 8 },
  subjectName: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 2 },
  subjectMeta: { fontSize: 11, color: Colors.textSecondary },
  barArea: { gap: 6 },
  bar: { height: 4, borderRadius: 2, minWidth: 4 },
  barLabel: { flexDirection: 'row' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  legend: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
  },
});
