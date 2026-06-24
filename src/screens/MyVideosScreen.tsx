import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Colors } from '../constants/colors';
import { SUBJECTS } from '../constants/subjects';
import { useUserContentStore } from '../store/userContentStore';
import { UserVideo } from '../types/userContent';

export default function MyVideosScreen({ navigation }: any) {
  const { videos, deleteVideo, toggleWatched } = useUserContentStore();
  const [filterSubject, setFilterSubject] = useState<string | null>(null);
  const [watchedFilter, setWatchedFilter] = useState<'all' | 'watched' | 'unwatched'>('all');

  let filtered = filterSubject ? videos.filter((v) => v.subjectId === filterSubject) : videos;
  if (watchedFilter === 'watched') filtered = filtered.filter((v) => v.watched);
  if (watchedFilter === 'unwatched') filtered = filtered.filter((v) => !v.watched);

  async function handleVideoPress(video: UserVideo) {
    if (video.youtubeUrl) {
      await WebBrowser.openBrowserAsync(video.youtubeUrl);
    }
    if (!video.watched) toggleWatched(video.id);
  }

  function handleLongPress(video: UserVideo) {
    Alert.alert(video.title, undefined, [
      {
        text: 'Sil', style: 'destructive',
        onPress: () => Alert.alert('Emin misin?', 'Bu video silinecek.',
          [{ text: 'İptal', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => deleteVideo(video.id) }]
        ),
      },
      { text: 'İptal', style: 'cancel' },
    ]);
  }

  function renderVideo({ item }: { item: UserVideo }) {
    const subject = SUBJECTS.find((s) => s.id === item.subjectId);
    return (
      <TouchableOpacity
        style={styles.videoItem}
        onPress={() => handleVideoPress(item)}
        onLongPress={() => handleLongPress(item)}
      >
        <View style={[styles.thumbnail, { backgroundColor: subject?.color ?? Colors.border }]}>
          <Ionicons name="play" size={20} color="#fff" />
        </View>
        <View style={styles.videoInfo}>
          <Text style={styles.videoTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.videoMeta}>{item.instructor} · {item.durationMinutes} dk</Text>
          <Text style={styles.videoSubject}>{subject?.emoji} {subject?.name}</Text>
        </View>
        <TouchableOpacity style={styles.watchBtn} onPress={() => toggleWatched(item.id)}>
          <Ionicons
            name={item.watched ? 'checkmark-circle' : 'ellipse-outline'}
            size={24}
            color={item.watched ? '#22c55e' : Colors.inactive}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Videolarım</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddVideo')} style={styles.addBtn}>
          <Ionicons name="add" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* İzlendi filtresi */}
      <View style={styles.watchedFilterRow}>
        {(['all', 'unwatched', 'watched'] as const).map((f) => (
          <TouchableOpacity key={f}
            style={[styles.filterPill, watchedFilter === f && styles.filterPillActive]}
            onPress={() => setWatchedFilter(f)}>
            <Text style={[styles.filterPillText, watchedFilter === f && styles.filterPillTextActive]}>
              {f === 'all' ? 'Tümü' : f === 'watched' ? '✓ İzlendi' : '○ İzlenmedi'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Ders filtresi */}
      <FlatList
        data={[null, ...SUBJECTS]}
        keyExtractor={(item) => item?.id ?? 'all'}
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subjectFilterRow}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.subjectPill, filterSubject === (item?.id ?? null) && styles.filterPillActive]}
            onPress={() => setFilterSubject(item?.id ?? null)}>
            <Text style={[styles.filterPillText, filterSubject === (item?.id ?? null) && styles.filterPillTextActive]}>
              {item ? `${item.emoji} ${item.shortName}` : 'Tümü'}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderVideo}
        contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎬</Text>
            <Text style={styles.emptyText}>Henüz video eklemedin</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('AddVideo')}>
              <Text style={styles.emptyBtnText}>İlk videoyu ekle</Text>
            </TouchableOpacity>
          </View>
        }
      />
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
  addBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  watchedFilterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 10 },
  subjectFilterRow: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  filterPill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  filterPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterPillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  filterPillTextActive: { color: Colors.white },
  subjectPill: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  emptyContainer: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: Colors.textSecondary, marginBottom: 20 },
  emptyBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 99, backgroundColor: Colors.primary },
  emptyBtnText: { fontSize: 15, fontWeight: '700', color: Colors.white },
  videoItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background,
    borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 12,
  },
  thumbnail: { width: 52, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  videoInfo: { flex: 1 },
  videoTitle: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  videoMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  videoSubject: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  watchBtn: { padding: 4 },
});
