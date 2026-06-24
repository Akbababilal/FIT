import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavbar } from '../context/NavbarContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { useExamStore } from '../store/examStore';
import { ExamResult } from '../types/exam';
import SimpleBarChart from '../components/SimpleBarChart';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('tr-TR', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

interface Props { navigation: any }

export default function ExamScreen({ navigation }: Props) {
  const { scrollHandler } = useNavbar();
  const exams = useExamStore((s) => s.exams);

  const latest = exams[0];
  const prev = exams[1];
  const netChange = latest && prev ? latest.totalNet - prev.totalNet : null;
  const bestNet = exams.length > 0 ? Math.max(...exams.map((e) => e.totalNet)) : 0;

  const netTrend = exams.slice(0, 8).reverse().map((e) => e.totalNet);
  const chartData = netTrend.map((net, i) => ({ label: `D${i + 1}`, value: net }));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <View style={styles.headerBar}>
          <Text style={styles.pageTitle}>Deneme Analizi</Text>
        </View>

        {/* Header Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{exams.length}</Text>
            <Text style={styles.statLabel}>Deneme</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{bestNet}</Text>
            <Text style={styles.statLabel}>En Yüksek Net</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, netChange !== null && { color: netChange >= 0 ? '#16a34a' : '#dc2626' }]}>
              {netChange !== null ? `${netChange >= 0 ? '+' : ''}${netChange.toFixed(1)}` : '—'}
            </Text>
            <Text style={styles.statLabel}>Son Değişim</Text>
          </View>
        </View>

        {/* Net Trend */}
        {chartData.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Net Eğrisi</Text>
            <View style={styles.chartCard}>
              <SimpleBarChart data={chartData} height={120} />
            </View>
          </View>
        )}

        {/* Yeni Deneme Butonları */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.bigBtn}
            onPress={() => navigation.navigate('Camera')}
          >
            <Ionicons name="camera-outline" size={24} color={Colors.white} />
            <Text style={styles.bigBtnTitle}>Optik Gir</Text>
            <Text style={styles.bigBtnSub}>AI ile otomatik oku</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.bigBtn, styles.bigBtnAlt]}
            onPress={() => navigation.navigate('ManualEntry', { examType: 'TYT' })}
          >
            <Ionicons name="create-outline" size={24} color={Colors.primary} />
            <Text style={[styles.bigBtnTitle, { color: Colors.primary }]}>Manuel Gir</Text>
            <Text style={[styles.bigBtnSub, { color: Colors.textSecondary }]}>Cevapları tek tek gir</Text>
          </TouchableOpacity>
        </View>

        {/* Son Denemeler */}
        {exams.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Deneme Geçmişi</Text>
            {exams.map((exam, index) => {
              const prevExam = exams[index + 1];
              const change = prevExam ? exam.totalNet - prevExam.totalNet : null;
              return (
                <TouchableOpacity
                  key={exam.id}
                  style={styles.historyRow}
                  onPress={() => navigation.navigate('ExamResult', { result: exam })}
                  activeOpacity={0.7}
                >
                  <View style={styles.historyLeft}>
                    <View style={styles.examTypeBadge}>
                      <Text style={styles.examTypeText}>{exam.examType}</Text>
                    </View>
                    <View>
                      <Text style={styles.historyDate}>{formatDate(exam.date)}</Text>
                      <Text style={styles.historyPublisher}>{exam.publisher}</Text>
                    </View>
                  </View>
                  <View style={styles.historyRight}>
                    {change !== null && (
                      <Text style={[styles.changeText, { color: change >= 0 ? '#16a34a' : '#dc2626' }]}>
                        {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}
                      </Text>
                    )}
                    <Text style={styles.historyNet}>{exam.totalNet}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={Colors.inactive} />
            <Text style={styles.emptyTitle}>Henüz deneme yok</Text>
            <Text style={styles.emptySubtitle}>Yukarıdan yeni deneme ekle</Text>
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  headerBar: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  pageTitle: { fontSize: 26, fontWeight: '700', color: Colors.primary },
  statsRow: { flexDirection: 'row', marginHorizontal: 16, gap: 8, marginBottom: 16 },
  statBox: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: 12,
    padding: 14, alignItems: 'center',
  },
  statValue: { fontSize: 20, fontWeight: '700', color: Colors.primary },
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2, textAlign: 'center' },
  section: { marginHorizontal: 16, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginBottom: 12 },
  chartCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16 },
  buttonRow: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginBottom: 24 },
  bigBtn: {
    flex: 1, backgroundColor: Colors.primary, borderRadius: 16,
    padding: 18, alignItems: 'center', gap: 4,
  },
  bigBtnAlt: {
    backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
  },
  bigBtnTitle: { fontSize: 15, fontWeight: '700', color: Colors.white },
  bigBtnSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  historyRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  historyLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  examTypeBadge: {
    backgroundColor: Colors.primary, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  examTypeText: { fontSize: 11, fontWeight: '700', color: Colors.white },
  historyDate: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  historyPublisher: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  historyRight: { alignItems: 'flex-end' },
  changeText: { fontSize: 12, fontWeight: '600', marginBottom: 2 },
  historyNet: { fontSize: 22, fontWeight: '700', color: Colors.primary },
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.primary, marginTop: 12 },
  emptySubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
});
