import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Book } from '../constants/subjects';
import { useSubjectsStore } from '../store/subjectsStore';

const formatDuration = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const BOOK_TYPE_CONFIG: Record<Book['type'], { label: string; color: string }> = {
  konu: { label: 'Konu', color: '#1D4ED8' },
  soru: { label: 'Soru', color: '#C2410C' },
  özet: { label: 'Özet', color: '#15803D' },
};

interface Props {
  route: { params: { subjectId: string; topicId: string; topicName: string } };
  navigation: any;
}

export default function TopicDetailScreen({ route, navigation }: Props) {
  const { subjectId, topicId, topicName } = route.params;

  // Reactive selectors — re-renders when subjects changes
  const topic = useSubjectsStore((s) => {
    const sub = s.subjects.find((sub) => sub.id === subjectId);
    return sub?.topics.find((t) => t.id === topicId);
  });

  const subjectColor = useSubjectsStore(
    (s) => s.subjects.find((sub) => sub.id === subjectId)?.color ?? Colors.primary
  );
  const subjectName = useSubjectsStore(
    (s) => s.subjects.find((sub) => sub.id === subjectId)?.name ?? ''
  );
  const examType = useSubjectsStore(
    (s) => s.subjects.find((sub) => sub.id === subjectId)?.examType ?? 'TYT'
  );

  const toggleSubTopic = useSubjectsStore((s) => s.toggleSubTopic);

  if (!topic) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={styles.errorText}>Konu bulunamadı</Text>
      </SafeAreaView>
    );
  }

  const doneCount = topic.subTopics.filter((s) => s.completed).length;
  const pct =
    topic.subTopics.length === 0
      ? 0
      : Math.round((doneCount / topic.subTopics.length) * 100);

  const uniqueBooks = useMemo(() => {
    const seen = new Set<string>();
    return topic.books.filter((b) => {
      if (seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    });
  }, [topic]);

  const uniqueVideos = useMemo(() => {
    const seen = new Set<string>();
    return topic.videos.filter((v) => {
      if (seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    });
  }, [topic]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.topicTitle} numberOfLines={1}>{topicName}</Text>
          <Text style={styles.topicSubtitle}>{subjectName} · {examType}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              {doneCount}/{topic.subTopics.length} alt konu tamamlandı
            </Text>
            <Text style={[styles.progressPct, { color: subjectColor }]}>%{pct}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${pct}%`, backgroundColor: subjectColor },
              ]}
            />
          </View>
        </View>

        {/* İlgili Kitaplar */}
        {uniqueBooks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>İlgili Kitaplar</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.bookScroll}
            >
              {uniqueBooks.slice(0, 4).map((book) => {
                const cfg = BOOK_TYPE_CONFIG[book.type];
                return (
                  <View key={book.id} style={styles.bookCard}>
                    <View style={[styles.bookCover, { backgroundColor: book.coverColor }]}>
                      <Ionicons name="book" size={16} color="rgba(255,255,255,0.9)" />
                    </View>
                    <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
                    <Text style={[styles.bookType, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* İlgili Videolar */}
        {uniqueVideos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>İlgili Videolar</Text>
            {uniqueVideos.slice(0, 4).map((video) => (
              <View key={video.id} style={styles.videoCard}>
                <View style={styles.videoThumb}>
                  <Ionicons name="play-circle" size={20} color={Colors.white} />
                </View>
                <View style={styles.videoInfo}>
                  <Text style={styles.videoTitle} numberOfLines={1}>{video.title}</Text>
                  <Text style={styles.videoMeta}>{video.instructor}</Text>
                </View>
                <Text style={styles.videoDuration}>{formatDuration(video.durationSeconds)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Alt Konular */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alt Konular</Text>
          {topic.subTopics.map((sub) => (
            <TouchableOpacity
              key={sub.id}
              style={styles.subTopicRow}
              onPress={() => toggleSubTopic(subjectId, topicId, sub.id)}
              activeOpacity={0.6}
            >
              <View
                style={[
                  styles.checkbox,
                  sub.completed && {
                    backgroundColor: Colors.primary,
                    borderColor: Colors.primary,
                  },
                ]}
              >
                {sub.completed && <Ionicons name="checkmark" size={14} color={Colors.white} />}
              </View>
              <Text style={[styles.subTopicName, sub.completed && styles.completedText]}>
                {sub.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bottomPad} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  errorText: { padding: 20, color: Colors.textSecondary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { marginRight: 8 },
  headerText: { flex: 1 },
  topicTitle: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  topicSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  progressCard: {
    margin: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: { fontSize: 13, color: Colors.textSecondary },
  progressPct: { fontSize: 13, fontWeight: '700' },
  progressTrack: { height: 6, backgroundColor: Colors.border, borderRadius: 3 },
  progressFill: { height: 6, borderRadius: 3 },
  section: { marginHorizontal: 16, marginBottom: 20 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 10,
  },
  bookScroll: { gap: 10, paddingRight: 4 },
  bookCard: { width: 120, alignItems: 'center' },
  bookCover: {
    width: 60,
    height: 80,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  bookTitle: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: 2,
  },
  bookType: { fontSize: 10, fontWeight: '600' },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  videoThumb: {
    width: 48,
    height: 36,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  videoInfo: { flex: 1 },
  videoTitle: { fontSize: 13, fontWeight: '500', color: Colors.primary, marginBottom: 2 },
  videoMeta: { fontSize: 11, color: Colors.textSecondary },
  videoDuration: { fontSize: 12, color: Colors.textSecondary, marginLeft: 8 },
  subTopicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  subTopicName: { fontSize: 15, color: Colors.primary, flex: 1 },
  completedText: { textDecorationLine: 'line-through', color: Colors.inactive },
  bottomPad: { height: 32 },
});
