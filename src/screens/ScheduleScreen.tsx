import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavbar } from '../context/NavbarContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Task } from '../constants/mockData';
import { useScheduleStore } from '../store/scheduleStore';

function formatDate() {
  const now = new Date();
  const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const months = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
  ];
  return `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

interface TaskRowProps {
  task: Task;
  onToggle: (id: string) => void;
}

function TaskRow({ task, onToggle }: TaskRowProps) {
  return (
    <View style={styles.taskRow}>
      <View style={[styles.colorBar, { backgroundColor: task.color }]} />
      <View style={styles.taskContent}>
        <View style={styles.taskTop}>
          <Text style={styles.taskTime}>{task.time}</Text>
          <Text style={styles.taskDuration}>{task.duration}</Text>
        </View>
        <Text style={[styles.taskSubject, task.completed && styles.completedText]}>
          {task.subject}
        </Text>
        <Text style={styles.taskSource}>{task.source}</Text>
      </View>
      <TouchableOpacity style={styles.checkbox} onPress={() => onToggle(task.id)}>
        <View style={[styles.checkboxInner, task.completed && styles.checkboxChecked]}>
          {task.completed && <Ionicons name="checkmark" size={14} color={Colors.white} />}
        </View>
      </TouchableOpacity>
    </View>
  );
}

export default function ScheduleScreen({ navigation }: any) {
  const { scrollHandler } = useNavbar();
  const tasks = useScheduleStore((s) => s.tasks);
  const toggleTask = useScheduleStore((s) => s.toggleTask);

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.pageTitle}>Günlük Program</Text>
          <Text style={styles.dateText}>{formatDate()}</Text>
        </View>
        <TouchableOpacity
          style={styles.smartBtn}
          onPress={() => navigation.navigate('SmartSchedule')}
        >
          <Text style={styles.smartBtnText}>🪄 Oluştur</Text>
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            {completedCount}/{tasks.length} görev tamamlandı
          </Text>
          <Text style={styles.progressPercent}>
            %{Math.round((completedCount / tasks.length) * 100)}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${(completedCount / tasks.length) * 100}%` },
            ]}
          />
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskRow task={item} onToggle={toggleTask} />}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={tasks.length === 0 ? styles.emptyContainer : [styles.listContent, { paddingBottom: 110 }]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyTitle}>Bugün görev yok</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => navigation.navigate('SmartSchedule')}
            >
              <Text style={styles.emptyBtnText}>🪄 Program Oluştur</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  smartBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: Colors.primary,
  },
  smartBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.white,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.primary,
  },
  dateText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  progressCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
  },
  progressFill: {
    height: 6,
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  emptyContainer: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 16, color: Colors.textSecondary, marginBottom: 24 },
  emptyBtn: {
    paddingHorizontal: 24, paddingVertical: 13, borderRadius: 99, backgroundColor: Colors.primary,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '700', color: Colors.white },
  taskRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  colorBar: {
    width: 4,
  },
  taskContent: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  taskTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  taskTime: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  taskDuration: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  taskSubject: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 2,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: Colors.inactive,
  },
  taskSource: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  checkbox: {
    padding: 14,
    justifyContent: 'center',
  },
  checkboxInner: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
});
