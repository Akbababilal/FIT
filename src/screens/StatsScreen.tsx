import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { SUBJECTS } from '../constants/subjects';
import { useExamStore } from '../store/examStore';
import { useScheduleStore } from '../store/scheduleStore';
import {
  getGeneralStats,
  getDailyStudyHours,
  getSubjectDistribution,
  getNetTrend,
  getNetComparison,
  getTopicSuccessMap,
  getActivityHeatmap,
  getPeakStudyHours,
  getWeeklyComparison,
  formatMinutes,
} from '../utils/statsCalculator';
import BarChart from '../components/charts/BarChart';
import LineChart from '../components/charts/LineChart';
import HeatmapGrid from '../components/charts/HeatmapGrid';
import SubjectDistributionBars from '../components/charts/SubjectDistributionBars';
import PeakHoursChart from '../components/charts/PeakHoursChart';
import HorizontalBar from '../components/charts/HorizontalBar';

// ── Tip tanımları ─────────────────────────────────────────────────────────────

type StatsTab = 'genel' | 'net' | 'konular' | 'calisma';
type Period = 'week' | 'month' | 'all';
type ExamTypeTab = 'TYT' | 'AYT';

const TABS: { key: StatsTab; label: string }[] = [
  { key: 'genel', label: 'Genel' },
  { key: 'net', label: 'Net' },
  { key: 'konular', label: 'Konular' },
  { key: 'calisma', label: 'Çalışma' },
];

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'Hafta' },
  { key: 'month', label: 'Ay' },
  { key: 'all', label: 'Tümü' },
];

const TARGET_NET = 100;

// ── Küçük yardımcı bileşenler ─────────────────────────────────────────────────

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function ChartCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.chartCard}>{children}</View>;
}

function EmptyState({ text }: { text: string }) {
  return <Text style={styles.emptyText}>{text}</Text>;
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </View>
  );
}

// ── Ana Bileşen ───────────────────────────────────────────────────────────────

export default function StatsScreen() {
  const { width: screenW } = useWindowDimensions();
  const chartWidth = screenW - 64;

  const exams = useExamStore((s) => s.exams);
  const currentTasks = useScheduleStore((s) => s.tasks);
  const taskHistory = useScheduleStore((s) => s.taskHistory);
  const tasks = useMemo(() => [...taskHistory, ...currentTasks], [taskHistory, currentTasks]);

  // Tab durumu
  const [activeTab, setActiveTab] = useState<StatsTab>('genel');
  const [period, setPeriod] = useState<Period>('week');
  const [examType, setExamType] = useState<ExamTypeTab>('TYT');
  const [selectedSubjectId, setSelectedSubjectId] = useState(SUBJECTS[0].id);

  // ── Memoized hesaplamalar ─────────────────────────────────────────────────

  const general = useMemo(
    () => getGeneralStats(exams, tasks, period),
    [exams, tasks, period]
  );

  const dailyHours = useMemo(
    () => getDailyStudyHours(tasks, 7),
    [tasks]
  );

  const subjectDist = useMemo(
    () => getSubjectDistribution(tasks, period),
    [tasks, period]
  );

  const netTrend = useMemo(
    () => getNetTrend(exams, examType),
    [exams, examType]
  );

  const netComparison = useMemo(
    () => getNetComparison(exams, examType),
    [exams, examType]
  );

  const topicMap = useMemo(
    () => getTopicSuccessMap(exams, selectedSubjectId),
    [exams, selectedSubjectId]
  );

  const activityHeatmap = useMemo(() => getActivityHeatmap(tasks), [tasks]);

  const peakHours = useMemo(() => getPeakStudyHours(tasks), [tasks]);

  const weeklyComp = useMemo(() => getWeeklyComparison(tasks), [tasks]);

  // ── Genel Sekmesi ────────────────────────────────────────────────────────

  function renderGenel() {
    const barData = dailyHours.map((d) => ({
      label: d.label,
      value: d.hours,
      highlighted: d.isToday,
    }));

    return (
      <ScrollView showsVerticalScrollIndicator={false} style={styles.tabContent}>
        {/* Dönem seçici */}
        <View style={styles.pillRow}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p.key}
              style={[styles.pill, period === p.key && styles.pillActive]}
              onPress={() => setPeriod(p.key)}
            >
              <Text style={[styles.pillText, period === p.key && styles.pillTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 2×2 Özet kartlar */}
        <View style={styles.statGrid}>
          <StatCard
            label="Toplam Çalışma"
            value={formatMinutes(general.totalStudyMinutes)}
          />
          <StatCard
            label="Çözülen Soru"
            value="—"
            sub="Yakında"
          />
          <StatCard
            label="En Yüksek Net"
            value={general.highestNet > 0 ? general.highestNet.toFixed(2) : '—'}
          />
          <StatCard
            label="Gün Serisi"
            value={`${general.currentStreak} gün`}
            sub={`Rekor: ${general.recordStreak}`}
          />
        </View>

        {/* Günlük saat bar chart */}
        <SectionTitle>Günlük Çalışma (saat)</SectionTitle>
        <ChartCard>
          {dailyHours.every((d) => d.hours === 0) ? (
            <EmptyState text="Henüz çalışma verisi yok" />
          ) : (
            <BarChart data={barData} width={chartWidth} height={100} showValues />
          )}
        </ChartCard>

        {/* Ders dağılımı */}
        <SectionTitle>Ders Dağılımı</SectionTitle>
        <ChartCard>
          <SubjectDistributionBars data={subjectDist} />
        </ChartCard>

        <View style={styles.bottomPad} />
      </ScrollView>
    );
  }

  // ── Net Analizi Sekmesi ──────────────────────────────────────────────────

  function renderNet() {
    const currentNet =
      exams.filter((e) => e.examType === examType).length > 0
        ? exams
            .filter((e) => e.examType === examType)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
            .totalNet
        : 0;

    return (
      <ScrollView showsVerticalScrollIndicator={false} style={styles.tabContent}>
        {/* TYT / AYT seçici */}
        <View style={styles.pillRow}>
          {(['TYT', 'AYT'] as ExamTypeTab[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.pill, examType === t && styles.pillActive]}
              onPress={() => setExamType(t)}
            >
              <Text style={[styles.pillText, examType === t && styles.pillTextActive]}>
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Net trend çizgi grafiği */}
        <SectionTitle>Net Eğrisi</SectionTitle>
        <ChartCard>
          {netTrend.length < 1 ? (
            <EmptyState text="Henüz deneme girilmedi" />
          ) : (
            <LineChart data={netTrend} width={chartWidth} height={120} />
          )}
        </ChartCard>

        {/* Son 3 deneme karşılaştırması */}
        {netComparison.exams.length > 0 && (
          <>
            <SectionTitle>Son {netComparison.exams.length} Deneme</SectionTitle>
            <View style={styles.tableCard}>
              {/* Header */}
              <View style={styles.tableHeader}>
                <Text style={[styles.tableCell, styles.tableCellWide]}>Ders</Text>
                {netComparison.exams.map((e, i) => (
                  <Text key={i} style={[styles.tableCell, i === netComparison.exams.length - 1 && styles.tableCellBold]}>
                    {`D${i + 1}`}
                  </Text>
                ))}
              </View>
              {/* Satırlar */}
              {netComparison.rows.map((row, i) => (
                <View key={i} style={[styles.tableRow, i % 2 === 1 && styles.tableRowAlt]}>
                  <Text style={[styles.tableCell, styles.tableCellWide]} numberOfLines={1}>
                    {row.subject}
                  </Text>
                  {row.nets.map((net, j) => {
                    const prev = row.nets[j - 1];
                    const isLast = j === row.nets.length - 1;
                    const diff =
                      net !== null && prev !== null ? net - (prev ?? 0) : null;
                    const color =
                      diff === null ? '#888' : diff > 0 ? '#22c55e' : diff < 0 ? '#ef4444' : '#888';
                    return (
                      <Text
                        key={j}
                        style={[
                          styles.tableCell,
                          isLast && styles.tableCellBold,
                          { color: isLast && diff !== null ? color : '#111' },
                        ]}
                      >
                        {net !== null ? net.toFixed(1) : '—'}
                      </Text>
                    );
                  })}
                </View>
              ))}
            </View>
          </>
        )}

        {/* Hedef net */}
        <SectionTitle>Hedefe İlerleme (TYT Net)</SectionTitle>
        <ChartCard>
          <View style={styles.targetRow}>
            <Text style={styles.targetLabel}>Hedef: {TARGET_NET}</Text>
            <Text style={styles.targetCurrent}>
              Mevcut: {currentNet.toFixed(2)}
            </Text>
          </View>
          <HorizontalBar
            label=""
            percent={(currentNet / TARGET_NET) * 100}
            value={`%${Math.round((currentNet / TARGET_NET) * 100)}`}
            barColor={Colors.primary}
          />
        </ChartCard>

        <View style={styles.bottomPad} />
      </ScrollView>
    );
  }

  // ── Konular Sekmesi ──────────────────────────────────────────────────────

  function renderKonular() {
    const sortedTopics = [...topicMap].sort((a, b) => b.successRate - a.successRate);
    const weakTopics = sortedTopics.filter((t) => t.total > 0).slice(-3).reverse();
    const strongTopics = sortedTopics.filter((t) => t.total > 0).slice(0, 3);

    const recommendation =
      weakTopics.length >= 1
        ? `${weakTopics[0].topicName} (%${weakTopics[0].successRate})${
            weakTopics[1] ? ` ve ${weakTopics[1].topicName}` : ''
          } konularına odaklanırsan net puanın 3–5 puan artabilir.`
        : 'Deneme sonuçları girildiğinde konu bazlı öneri burada görünür.';

    return (
      <ScrollView showsVerticalScrollIndicator={false} style={styles.tabContent}>
        {/* Ders seçici */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subjectPills}
        >
          {SUBJECTS.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[
                styles.subjectPill,
                selectedSubjectId === s.id && {
                  backgroundColor: s.color,
                  borderColor: s.color,
                },
              ]}
              onPress={() => setSelectedSubjectId(s.id)}
            >
              <Text
                style={[
                  styles.subjectPillText,
                  selectedSubjectId === s.id && styles.subjectPillTextActive,
                ]}
              >
                {s.emoji} {s.shortName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Konu başarı yatay barları */}
        <SectionTitle>Konu Başarısı</SectionTitle>
        <ChartCard>
          {topicMap.length === 0 ? (
            <EmptyState text="Bu ders için deneme verisi yok" />
          ) : (
            sortedTopics.filter((t) => t.total > 0).map((t) => (
              <HorizontalBar
                key={t.topicId}
                label={t.topicName}
                percent={t.successRate}
                value={`%${t.successRate}`}
                barColor={
                  t.successRate >= 70
                    ? '#22c55e'
                    : t.successRate >= 40
                    ? '#f59e0b'
                    : '#ef4444'
                }
              />
            ))
          )}
        </ChartCard>

        {/* AI Öneri kartı */}
        <View style={styles.aiCard}>
          <Text style={styles.aiCardTitle}>💡 Öneri</Text>
          <Text style={styles.aiCardText}>{recommendation}</Text>
        </View>

        {/* Güçlü / Zayıf yan yana */}
        {(strongTopics.length > 0 || weakTopics.length > 0) && (
          <View style={styles.topicPairRow}>
            <View style={[styles.topicPairCard, { backgroundColor: '#f0fdf4' }]}>
              <Text style={[styles.topicPairTitle, { color: '#22c55e' }]}>Güçlü</Text>
              {strongTopics.map((t) => (
                <Text key={t.topicId} style={styles.topicPairItem} numberOfLines={2}>
                  • {t.topicName} %{t.successRate}
                </Text>
              ))}
            </View>
            <View style={[styles.topicPairCard, { backgroundColor: '#fef2f2' }]}>
              <Text style={[styles.topicPairTitle, { color: '#ef4444' }]}>Zayıf</Text>
              {weakTopics.map((t) => (
                <Text key={t.topicId} style={styles.topicPairItem} numberOfLines={2}>
                  • {t.topicName} %{t.successRate}
                </Text>
              ))}
            </View>
          </View>
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    );
  }

  // ── Çalışma Sekmesi ──────────────────────────────────────────────────────

  function renderCalisma() {
    const hasPeakData = peakHours.some((h) => h.minutes > 0);

    return (
      <ScrollView showsVerticalScrollIndicator={false} style={styles.tabContent}>
        {/* Aktivite ısı haritası */}
        <SectionTitle>7 Haftalık Aktivite</SectionTitle>
        <ChartCard>
          <HeatmapGrid data={activityHeatmap} cellSize={14} />
        </ChartCard>

        {/* En verimli saatler */}
        <SectionTitle>En Verimli Saatler</SectionTitle>
        <ChartCard>
          {!hasPeakData ? (
            <EmptyState text="Henüz çalışma verisi yok" />
          ) : (
            <PeakHoursChart data={peakHours} width={chartWidth} height={80} />
          )}
        </ChartCard>

        {/* Haftalık karşılaştırma */}
        <SectionTitle>Haftalık Karşılaştırma</SectionTitle>
        <View style={styles.weekCompRow}>
          <View style={styles.weekCompCard}>
            <Text style={styles.weekCompValue}>
              {formatMinutes(weeklyComp.thisWeekMinutes)}
            </Text>
            <Text style={styles.weekCompLabel}>Bu Hafta</Text>
            {weeklyComp.lastWeekMinutes > 0 && (
              <Text
                style={[
                  styles.weekCompDiff,
                  {
                    color:
                      weeklyComp.diffPercent >= 0 ? '#22c55e' : '#ef4444',
                  },
                ]}
              >
                {weeklyComp.diffPercent >= 0 ? '▲' : '▼'}{' '}
                {Math.abs(weeklyComp.diffPercent)}%
              </Text>
            )}
          </View>
          <View style={styles.weekCompCard}>
            <Text style={styles.weekCompValue}>
              {formatMinutes(weeklyComp.lastWeekMinutes)}
            </Text>
            <Text style={styles.weekCompLabel}>Geçen Hafta</Text>
          </View>
          <View style={styles.weekCompCard}>
            <Text style={styles.weekCompValue}>
              {formatMinutes(weeklyComp.monthlyAvgMinutes)}
            </Text>
            <Text style={styles.weekCompLabel}>Aylık Ort.</Text>
          </View>
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Başlık */}
      <View style={styles.header}>
        <Text style={styles.pageTitle}>İstatistikler</Text>
      </View>

      {/* Tab row */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabBtn, activeTab === tab.key && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === tab.key && styles.tabBtnTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* İçerik */}
      {activeTab === 'genel' && renderGenel()}
      {activeTab === 'net' && renderNet()}
      {activeTab === 'konular' && renderKonular()}
      {activeTab === 'calisma' && renderCalisma()}
    </SafeAreaView>
  );
}

// ── Stiller ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  pageTitle: { fontSize: 26, fontWeight: '800', color: Colors.primary },

  // Tab bar
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginHorizontal: 16,
    marginBottom: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: Colors.primary },
  tabBtnText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  tabBtnTextActive: { color: Colors.primary },

  // Tab içerik
  tabContent: { flex: 1, paddingHorizontal: 16 },

  // Period / pill seçici
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 12,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },

  // Stat 2×2 grid
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
  },
  statValue: { fontSize: 22, fontWeight: '800', color: Colors.primary },
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 3 },
  statSub: { fontSize: 10, color: Colors.inactive, marginTop: 2 },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
    marginTop: 4,
  },

  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },

  emptyText: {
    fontSize: 13,
    color: Colors.inactive,
    textAlign: 'center',
    paddingVertical: 16,
  },

  // Net tablosu
  tableCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
  },
  tableRowAlt: { backgroundColor: '#fbfbfb' },
  tableCell: {
    flex: 1,
    fontSize: 12,
    color: Colors.primary,
    textAlign: 'center',
  },
  tableCellWide: { flex: 2, textAlign: 'left' },
  tableCellBold: { fontWeight: '700' },

  // Hedef net
  targetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  targetLabel: { fontSize: 13, color: Colors.textSecondary },
  targetCurrent: { fontSize: 13, fontWeight: '700', color: Colors.primary },

  // Konu seçici
  subjectPills: { gap: 8, paddingVertical: 12 },
  subjectPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  subjectPillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  subjectPillTextActive: { color: Colors.white },

  // AI öneri kartı
  aiCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  aiCardTitle: { fontSize: 13, fontWeight: '700', color: '#92400E', marginBottom: 6 },
  aiCardText: { fontSize: 13, color: '#78350F', lineHeight: 18 },

  // Güçlü / Zayıf yan yana
  topicPairRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  topicPairCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
  },
  topicPairTitle: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  topicPairItem: { fontSize: 11, color: '#444', marginBottom: 4 },

  // Haftalık karşılaştırma
  weekCompRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  weekCompCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  weekCompValue: { fontSize: 15, fontWeight: '800', color: Colors.primary },
  weekCompLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 3 },
  weekCompDiff: { fontSize: 11, fontWeight: '700', marginTop: 4 },

  bottomPad: { height: 32 },
});
