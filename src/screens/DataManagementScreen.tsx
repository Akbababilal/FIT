import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Colors } from '../constants/colors';
import { useExamStore } from '../store/examStore';
import { useScheduleStore } from '../store/scheduleStore';
import { useUserContentStore } from '../store/userContentStore';
import { useSubjectsStore } from '../store/subjectsStore';
import { useSettingsStore } from '../store/settingsStore';

function estimateSize(data: unknown): string {
  return (JSON.stringify(data).length / 1024).toFixed(1) + ' KB';
}

export default function DataManagementScreen({ navigation }: any) {
  const examStore = useExamStore();
  const scheduleStore = useScheduleStore();
  const userContentStore = useUserContentStore();
  const subjectsStore = useSubjectsStore();
  const settingsStore = useSettingsStore();

  async function handleExport() {
    try {
      const allData = {
        exportedAt: new Date().toISOString(),
        version: '1.0',
        profile: {
          name: settingsStore.name,
          yksDate: settingsStore.yksDate,
          examFocus: settingsStore.examFocus,
          targetUniversity: settingsStore.targetUniversity,
          targetDepartment: settingsStore.targetDepartment,
          targetTYTNet: settingsStore.targetTYTNet,
          targetAYTNet: settingsStore.targetAYTNet,
        },
        exams: examStore.exams,
        tasks: scheduleStore.tasks,
        taskHistory: scheduleStore.taskHistory,
        books: userContentStore.books,
        videos: userContentStore.videos,
        subjectProgress: subjectsStore.subjects.map((s) => ({
          id: s.id,
          topics: s.topics.map((t) => ({
            id: t.id,
            subTopics: t.subTopics.map((st) => ({ id: st.id, completed: st.completed })),
          })),
        })),
      };

      const json = JSON.stringify(allData, null, 2);
      const fileUri = (FileSystem.documentDirectory ?? '') + 'yks-pro-backup.json';
      await FileSystem.writeAsStringAsync(fileUri, json);
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'YKS Pro Yedek Dosyası',
        });
      } else {
        Alert.alert('Başarılı', 'Dosya kaydedildi: ' + fileUri);
      }
    } catch (e) {
      Alert.alert('Hata', 'Dışa aktarma başarısız oldu.');
    }
  }

  function confirmClear(title: string, msg: string, action: () => void) {
    Alert.alert(
      title,
      msg + '\n\nBu işlem geri alınamaz.',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: action },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verilerimi Yönet</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView style={styles.scroll}>

        {/* Depolama kullanımı */}
        <Text style={styles.sectionTitle}>Depolama Kullanımı</Text>
        <View style={styles.card}>
          {[
            { label: 'Deneme kayıtları', count: `${examStore.exams.length} deneme`, data: examStore.exams },
            { label: 'Program görevleri', count: `${scheduleStore.tasks.length + scheduleStore.taskHistory.length} görev`, data: [...scheduleStore.tasks, ...scheduleStore.taskHistory] },
            { label: 'Kitap & Video', count: `${userContentStore.books.length + userContentStore.videos.length} kayıt`, data: [...userContentStore.books, ...userContentStore.videos] },
          ].map((item, i) => (
            <View key={i} style={[styles.storageRow, i > 0 && styles.storageRowBorder]}>
              <Text style={styles.storageLabel}>{item.label}</Text>
              <Text style={styles.storageCount}>{item.count}</Text>
              <Text style={styles.storageSize}>{estimateSize(item.data)}</Text>
            </View>
          ))}
        </View>

        {/* Dışa aktarma */}
        <Text style={styles.sectionTitle}>Yedekleme</Text>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
          <Ionicons name="share-outline" size={20} color={Colors.primary} />
          <Text style={styles.exportBtnText}>JSON olarak dışa aktar</Text>
        </TouchableOpacity>

        {/* Sıfırlama */}
        <Text style={styles.sectionTitle}>Sıfırlama</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.dangerRow}
            onPress={() => confirmClear('Denemeleri Sil', 'Tüm deneme kayıtları silinecek.', () => {
              examStore.exams.forEach((e) => examStore.removeExam(e.id));
            })}
          >
            <Text style={styles.dangerText}>Deneme kayıtlarını sil</Text>
            <Ionicons name="chevron-forward" size={16} color="#ef4444" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.dangerRow}
            onPress={() => confirmClear('Program Geçmişini Sil', 'Tüm program verisi silinecek.', () => {
              scheduleStore.replaceTasks([]);
            })}
          >
            <Text style={styles.dangerText}>Program geçmişini sil</Text>
            <Ionicons name="chevron-forward" size={16} color="#ef4444" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.dangerRow}
            onPress={() => confirmClear(
              'Tüm Verileri Sıfırla',
              'Tüm deneme, program, kitap ve video verileri silinecek. Profil sıfırlanacak.',
              () => {
                examStore.exams.forEach((e) => examStore.removeExam(e.id));
                scheduleStore.replaceTasks([]);
                userContentStore.books.forEach((b) => userContentStore.deleteBook(b.id));
                userContentStore.videos.forEach((v) => userContentStore.deleteVideo(v.id));
                settingsStore.resetOnboarding();
              }
            )}
          >
            <Text style={[styles.dangerText, { fontWeight: '700' }]}>Tüm verileri sıfırla</Text>
            <Ionicons name="chevron-forward" size={16} color="#ef4444" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  scroll: { flex: 1, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, marginTop: 24, marginBottom: 10 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.border,
  },
  storageRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14,
  },
  storageRowBorder: { borderTopWidth: 1, borderTopColor: Colors.border },
  storageLabel: { flex: 1, fontSize: 14, color: Colors.primary },
  storageCount: { fontSize: 13, color: Colors.textSecondary, marginRight: 12 },
  storageSize: { fontSize: 12, color: Colors.inactive, width: 50, textAlign: 'right' },
  exportBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface, borderRadius: 16, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 16, paddingVertical: 16, marginBottom: 4,
  },
  exportBtnText: { fontSize: 15, fontWeight: '600', color: Colors.primary },
  dangerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  dangerText: { fontSize: 14, color: '#ef4444' },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16 },
});
