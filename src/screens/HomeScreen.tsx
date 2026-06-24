import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavbar } from '../context/NavbarContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import CountdownCard from '../components/CountdownCard';
import StatBox from '../components/StatBox';
import QuickCard from '../components/QuickCard';
import { useExamStore } from '../store/examStore';
import { useScheduleStore } from '../store/scheduleStore';
import { useSettingsStore } from '../store/settingsStore';
import { getGeneralStats, getTodayStr } from '../utils/statsCalculator';

export default function HomeScreen({ navigation }: any) {
  const { scrollHandler } = useNavbar();
  const { name } = useSettingsStore();
  const firstName = name.split(' ')[0];

  const exams = useExamStore((s) => s.exams);
  const currentTasks = useScheduleStore((s) => s.tasks);
  const taskHistory = useScheduleStore((s) => s.taskHistory);
  const allTasks = useMemo(() => [...taskHistory, ...currentTasks], [taskHistory, currentTasks]);

  const stats = useMemo(() => getGeneralStats(exams, allTasks, 'week'), [exams, allTasks]);

  // Net trend: son iki denemeden ok yönü
  const netTrendArrow = useMemo(() => {
    if (exams.length < 2) return null;
    const sorted = [...exams].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const diff = sorted[0].totalNet - sorted[1].totalNet;
    if (diff > 0) return { symbol: '▲', color: '#22c55e' };
    if (diff < 0) return { symbol: '▼', color: '#ef4444' };
    return null;
  }, [exams]);

  // Bugünkü tamamlanan çalışma süresi
  const todayMinutes = useMemo(() => {
    const today = getTodayStr();
    return allTasks
      .filter((t) => t.completed && (t.date ?? today) === today)
      .reduce((s, t) => {
        const m = t.duration.match(/(\d+)/);
        return s + (m ? parseInt(m[1]) : 0);
      }, 0);
  }, [allTasks]);

  const todayHours = (todayMinutes / 60).toFixed(1);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba, {firstName}</Text>
            <Text style={styles.subGreeting}>Bugün de harika gidecek!</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>B</Text>
          </View>
        </View>

        {/* Countdown */}
        <CountdownCard progressPercent={34} />

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatBox value={`${todayHours} sa`} label="Bugün" />
          <StatBox
            value={
              exams.length > 0
                ? exams
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
                    .totalNet.toFixed(1)
                : '—'
            }
            label={netTrendArrow ? `Net ${netTrendArrow.symbol}` : 'Son Net'}
          />
          <StatBox value={`${stats.currentStreak} gün`} label="Seri" emoji="🔥" />
        </View>

        {/* Section Title */}
        <Text style={styles.sectionTitle}>Hızlı Erişim</Text>

        {/* Quick Cards Grid */}
        <View style={styles.quickGrid}>
          <QuickCard
            title="Deneme Gir"
            subtitle="Sonuçları analiz et"
            icon="document-text-outline"
            iconColor="#4F46E5"
            iconBg="#4F46E518"
            onPress={() => navigation.navigate('Deneme')}
          />
          <QuickCard
            title="Dersler"
            subtitle="Konulara göz at"
            icon="book-outline"
            iconColor="#10B981"
            iconBg="#10B98118"
            onPress={() => navigation.navigate('Dersler')}
          />
          <QuickCard
            title="Günlük Plan"
            subtitle="Bugünkü program"
            icon="calendar-outline"
            iconColor="#F59E0B"
            iconBg="#F59E0B18"
            onPress={() => navigation.navigate('Program')}
          />
          <QuickCard
            title="İstatistik"
            subtitle="Gelişimini izle"
            icon="bar-chart-outline"
            iconColor="#EF4444"
            iconBg="#EF444418"
            onPress={() => navigation.navigate('Stats')}
          />
          <QuickCard
            title="Pomodoro"
            subtitle="Odaklanma zamanlayıcısı"
            icon="timer-outline"
            iconColor="#111111"
            iconBg="#11111110"
            onPress={() => navigation.navigate('Pomodoro')}
          />
        </View>

        {/* Akıllı Program butonu */}
        <TouchableOpacity
          style={styles.smartBtn}
          onPress={() => navigation.navigate('SmartSchedule')}
        >
          <Text style={styles.smartBtnIcon}>🪄</Text>
          <View style={styles.smartBtnText}>
            <Text style={styles.smartBtnTitle}>Program Oluştur</Text>
            <Text style={styles.smartBtnSub}>Yapay zeka ile günlük planını hazırla</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  subGreeting: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 12,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  smartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  smartBtnIcon: {
    fontSize: 24,
  },
  smartBtnText: {
    flex: 1,
  },
  smartBtnTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  smartBtnSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  bottomPad: {
    height: 24,
  },
});
