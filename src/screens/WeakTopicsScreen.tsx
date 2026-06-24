import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { ExamResult, WeakTopic } from '../types/exam';
import { useExamStore } from '../store/examStore';
import SimpleBarChart from '../components/SimpleBarChart';
import { generateComment } from '../services/groqService';

interface Props {
  route: { params: { result: ExamResult } };
  navigation: any;
}

function errorColor(count: number) {
  if (count >= 3) return '#ef4444';
  if (count === 2) return '#f97316';
  return '#eab308';
}

export default function WeakTopicsScreen({ route, navigation }: Props) {
  const { result } = route.params;
  const exams = useExamStore((s) => s.exams);
  const netTrend = exams.slice(0, 8).reverse().map((e) => e.totalNet);

  const chartData = netTrend.map((net, i) => ({
    label: `D${i + 1}`,
    value: net,
  }));

  const comment = generateComment(result.weakTopics);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Konu Analizi</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* AI Yorum Kartı */}
        <View style={styles.commentCard}>
          <View style={styles.commentHeader}>
            <Text style={styles.commentEmoji}>🤖</Text>
            <Text style={styles.commentTitle}>AI Analizi</Text>
          </View>
          <Text style={styles.commentText}>{comment}</Text>
        </View>

        {/* Zayıf Konular */}
        {result.weakTopics.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Yanlış & Boş Konular</Text>
            {result.weakTopics.map((wt) => (
              <View key={wt.topicId} style={styles.topicCard}>
                <View style={[styles.topicBar, { backgroundColor: errorColor(wt.count) }]} />
                <View style={styles.topicContent}>
                  <View style={styles.topicHeader}>
                    <Text style={styles.topicName}>{wt.topicName}</Text>
                    <Text style={styles.topicSubject}>{wt.subject}</Text>
                  </View>
                  <View style={styles.qNumRow}>
                    {wt.questionNumbers.map((n) => (
                      <View key={n} style={styles.qBadge}>
                        <Text style={styles.qBadgeText}>{n}. soru</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.topicMeta}>Bu konudan {wt.count} hata</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Net Trend */}
        {chartData.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Net Eğrisi</Text>
            <View style={styles.chartCard}>
              <SimpleBarChart data={chartData} height={130} />
            </View>
          </View>
        )}

        {/* Güçlü Konular */}
        {result.strongTopics.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Güçlü Konular</Text>
            <View style={styles.strongCard}>
              <View style={styles.strongPills}>
                {result.strongTopics.map((t) => (
                  <View key={t} style={styles.strongPill}>
                    <Text style={styles.strongPillText}>✓ {t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  content: { padding: 16 },
  commentCard: {
    backgroundColor: '#fefce8', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#fde047', marginBottom: 20,
  },
  commentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  commentEmoji: { fontSize: 20 },
  commentTitle: { fontSize: 14, fontWeight: '700', color: '#854d0e' },
  commentText: { fontSize: 14, color: '#713f12', lineHeight: 20 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginBottom: 12 },
  topicCard: {
    flexDirection: 'row', backgroundColor: Colors.white,
    borderRadius: 12, marginBottom: 10,
    overflow: 'hidden', borderWidth: 1, borderColor: Colors.border,
  },
  topicBar: { width: 4 },
  topicContent: { flex: 1, padding: 12 },
  topicHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  topicName: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  topicSubject: { fontSize: 12, color: Colors.textSecondary },
  qNumRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  qBadge: {
    backgroundColor: '#fee2e2', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 8,
  },
  qBadgeText: { fontSize: 11, color: '#b91c1c', fontWeight: '600' },
  topicMeta: { fontSize: 12, color: Colors.textSecondary },
  chartCard: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
  },
  strongCard: {
    backgroundColor: '#f0fdf4', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#86efac',
  },
  strongPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  strongPill: {
    backgroundColor: '#dcfce7', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20,
  },
  strongPillText: { fontSize: 13, color: '#15803d', fontWeight: '600' },
});
