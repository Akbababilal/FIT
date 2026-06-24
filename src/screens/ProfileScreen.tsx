import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavbar } from '../context/NavbarContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { useSettingsStore } from '../store/settingsStore';
import { useExamStore } from '../store/examStore';
import { useScheduleStore } from '../store/scheduleStore';
import { daysUntil } from '../utils/dateUtils';
import { getGeneralStats } from '../utils/statsCalculator';

type MenuRow = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route?: string;
  onPress?: () => void;
  right?: React.ReactNode;
};

export default function ProfileScreen({ navigation }: any) {
  const { scrollHandler } = useNavbar();
  const settings = useSettingsStore();
  const updateProfile = useSettingsStore((s) => s.updateProfile);
  const exams = useExamStore((s) => s.exams);
  const currentTasks = useScheduleStore((s) => s.tasks);
  const taskHistory = useScheduleStore((s) => s.taskHistory);

  const allTasks = useMemo(() => [...taskHistory, ...currentTasks], [taskHistory, currentTasks]);
  const stats = useMemo(() => getGeneralStats(exams, allTasks, 'all'), [exams, allTasks]);

  const daysLeft = daysUntil(settings.yksDate);

  const lastNet = useMemo(() => {
    if (exams.length === 0) return null;
    return [...exams]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].totalNet;
  }, [exams]);

  const initials = settings.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();

  function showAbout() {
    Alert.alert('YKS Pro', 'Versiyon 1.0.0\n\nTüm hakları saklıdır.', [{ text: 'Tamam' }]);
  }

  const accountMenu: MenuRow[] = [
    { label: 'Hedef & YKS Tarihi', icon: 'flag-outline', route: 'GoalScreen' },
    { label: 'Ego Haritam', icon: 'stats-chart-outline', route: 'EgoMap' },
    { label: 'Kitaplarım', icon: 'book-outline', route: 'MyBooks' },
    { label: 'Videolarım', icon: 'play-circle-outline', route: 'MyVideos' },
    { label: 'İstatistikler', icon: 'bar-chart-outline', route: 'Stats' },
  ];

  const appMenu: MenuRow[] = [
    {
      label: 'Görev Bildirimleri',
      icon: 'notifications-outline',
      right: (
        <Switch
          value={settings.taskReminder}
          onValueChange={(v) => updateProfile({ taskReminder: v })}
          trackColor={{ true: Colors.primary }}
        />
      ),
    },
    { label: 'Verilerimi Yönet', icon: 'server-outline', route: 'DataManagement' },
    { label: 'Uygulama Hakkında', icon: 'information-circle-outline', onPress: showAbout },
  ];

  function renderMenu(rows: MenuRow[]) {
    return (
      <View style={styles.menuCard}>
        {rows.map((row, i) => (
          <TouchableOpacity
            key={row.label}
            style={[styles.menuRow, i > 0 && styles.menuRowBorder]}
            onPress={row.onPress ?? (row.route ? () => navigation.navigate(row.route!) : undefined)}
          >
            <View style={styles.menuLeft}>
              <Ionicons name={row.icon} size={20} color={Colors.primary} style={styles.menuIcon} />
              <Text style={styles.menuLabel}>{row.label}</Text>
            </View>
            {row.right ?? (
              row.route && <Ionicons name="chevron-forward" size={16} color={Colors.inactive} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 110 }}
      >

        {/* Kullanıcı kartı */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || 'YK'}</Text>
          </View>
          <Text style={styles.userName}>{settings.name}</Text>
          <Text style={styles.userMeta}>
            YKS {new Date(settings.yksDate).getFullYear()} · {settings.examFocus}
          </Text>

          <View style={styles.miniStatsRow}>
            <View style={styles.miniStat}>
              <Text style={styles.miniStatValue}>{stats.currentStreak}</Text>
              <Text style={styles.miniStatLabel}>Seri 🔥</Text>
            </View>
            <View style={styles.miniStatDivider} />
            <View style={styles.miniStat}>
              <Text style={styles.miniStatValue}>{daysLeft}</Text>
              <Text style={styles.miniStatLabel}>Kalan Gün</Text>
            </View>
            <View style={styles.miniStatDivider} />
            <View style={styles.miniStat}>
              <Text style={styles.miniStatValue}>
                {lastNet !== null ? lastNet.toFixed(1) : '—'}
              </Text>
              <Text style={styles.miniStatLabel}>Son Net</Text>
            </View>
          </View>
        </View>

        <Text style={styles.menuSection}>HESAP</Text>
        {renderMenu(accountMenu)}

        <Text style={styles.menuSection}>UYGULAMA</Text>
        {renderMenu(appMenu)}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  userCard: {
    backgroundColor: Colors.background, alignItems: 'center',
    paddingTop: 24, paddingBottom: 20, paddingHorizontal: 24,
    borderBottomWidth: 1, borderBottomColor: Colors.border, marginBottom: 20,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: Colors.white },
  userName: { fontSize: 20, fontWeight: '800', color: Colors.primary, marginBottom: 4 },
  userMeta: { fontSize: 13, color: Colors.textSecondary, marginBottom: 20 },
  miniStatsRow: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    backgroundColor: Colors.surface, borderRadius: 16, paddingVertical: 14,
  },
  miniStat: { flex: 1, alignItems: 'center' },
  miniStatValue: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  miniStatLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  miniStatDivider: { width: 1, height: 32, backgroundColor: Colors.border },
  menuSection: {
    fontSize: 11, fontWeight: '700', color: Colors.textSecondary,
    paddingHorizontal: 20, marginBottom: 8, letterSpacing: 0.5,
  },
  menuCard: {
    backgroundColor: Colors.background, marginHorizontal: 16, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.border, marginBottom: 24, overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  menuRowBorder: { borderTopWidth: 1, borderTopColor: Colors.border },
  menuLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  menuIcon: { marginRight: 12 },
  menuLabel: { fontSize: 15, color: Colors.primary },
});
