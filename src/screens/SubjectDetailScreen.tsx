import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Book, Topic } from '../constants/subjects';
import { useSubjectsStore } from '../store/subjectsStore';

type Tab = 'topics' | 'books' | 'videos';

const BOOK_TYPE_CONFIG: Record<Book['type'], { label: string; bg: string; color: string }> = {
  konu: { label: 'Konu', bg: '#EFF6FF', color: '#1D4ED8' },
  soru: { label: 'Soru', bg: '#FFF7ED', color: '#C2410C' },
  özet: { label: 'Özet', bg: '#F0FDF4', color: '#15803D' },
};

const formatDuration = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function topicPercent(topic: Topic) {
  if (topic.subTopics.length === 0) return 0;
  const done = topic.subTopics.filter((st) => st.completed).length;
  return Math.round((done / topic.subTopics.length) * 100);
}

interface Props {
  route: { params: { subjectId: string; subjectName: string } };
  navigation: any;
}

export default function SubjectDetailScreen({ route, navigation }: Props) {
  const { subjectId, subjectName } = route.params;
  const [activeTab, setActiveTab] = useState<Tab>('topics');

  // Reactive: re-renders when subjects array changes (e.g. on toggleSubTopic)
  const subject = useSubjectsStore((s) => s.subjects.find((sub) => sub.id === subjectId));

  if (!subject) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Text style={styles.errorText}>Ders bulunamadı</Text>
      </SafeAreaView>
    );
  }

  const allSubTopics = subject.topics.flatMap((t) => t.subTopics);
  const completionPercent =
    allSubTopics.length === 0
      ? 0
      : Math.round((allSubTopics.filter((s) => s.completed).length / allSubTopics.length) * 100);

  const allBooks = useMemo(() => {
    const seen = new Set<string>();
    return subject.topics.flatMap((t) =>
      t.books.filter((b) => {
        if (seen.has(b.id)) return false;
        seen.add(b.id);
        return true;
      })
    );
  }, [subject]);

  const allVideos = useMemo(() => {
    const seen = new Set<string>();
    return subject.topics.flatMap((t) =>
      t.videos.filter((v) => {
        if (seen.has(v.id)) return false;
        seen.add(v.id);
        return true;
      })
    );
  }, [subject]);

  const topicCount = subject.topics.length;
  const bookCount = allBooks.length;
  const videoCount = allVideos.length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.emoji}>{subject.emoji}</Text>
          <Text style={styles.subjectName}>{subjectName}</Text>
        </View>
        <View style={styles.backBtn} />
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{topicCount}</Text>
          <Text style={styles.statLabel}>Konu</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{bookCount}</Text>
          <Text style={styles.statLabel}>Kitap</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{videoCount}</Text>
          <Text style={styles.statLabel}>Video</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: subject.color }]}>%{completionPercent}</Text>
          <Text style={styles.statLabel}>İlerleme</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${completionPercent}%`, backgroundColor: subject.color },
          ]}
        />
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {(['topics', 'books', 'videos'] as Tab[]).map((tab) => {
          const labels: Record<Tab, string> = { topics: 'Konular', books: 'Kitaplar', videos: 'Videolar' };
          const active = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tabItem, active && styles.tabItemActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {labels[tab]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Tab Content */}
      {activeTab === 'topics' && (
        <FlatList
          data={subject.topics}
          keyExtractor={(item) => item.id}
          renderItem={({ item: topic }) => {
            const pct = topicPercent(topic);
            const done = topic.subTopics.filter((s) => s.completed).length;
            return (
              <TouchableOpacity
                style={styles.topicRow}
                onPress={() =>
                  navigation.navigate('TopicDetail', {
                    subjectId,
                    topicId: topic.id,
                    topicName: topic.name,
                  })
                }
                activeOpacity={0.7}
              >
                <View style={styles.topicInfo}>
                  <Text style={styles.topicName}>{topic.name}</Text>
                  <Text style={styles.topicMeta}>{done}/{topic.subTopics.length} alt konu</Text>
                  <View style={styles.miniTrack}>
                    <View style={[styles.miniFill, { width: `${pct}%`, backgroundColor: subject.color }]} />
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Colors.inactive} />
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={styles.listPad}
        />
      )}

      {activeTab === 'books' && (
        <FlatList
          data={allBooks}
          keyExtractor={(item) => item.id}
          renderItem={({ item: book }) => {
            const cfg = BOOK_TYPE_CONFIG[book.type];
            return (
              <View style={styles.bookRow}>
                <View style={[styles.bookCover, { backgroundColor: book.coverColor }]}>
                  <Ionicons name="book" size={18} color="rgba(255,255,255,0.9)" />
                </View>
                <View style={styles.bookInfo}>
                  <Text style={styles.bookTitle}>{book.title}</Text>
                  <Text style={styles.bookPublisher}>{book.publisher} · {book.pageCount} sayfa</Text>
                </View>
                <View style={[styles.typeBadge, { backgroundColor: cfg.bg }]}>
                  <Text style={[styles.typeBadgeText, { color: cfg.color }]}>{cfg.label}</Text>
                </View>
              </View>
            );
          }}
          contentContainerStyle={styles.listPad}
        />
      )}

      {activeTab === 'videos' && (
        <FlatList
          data={allVideos}
          keyExtractor={(item) => item.id}
          renderItem={({ item: video }) => (
            <View style={styles.videoRow}>
              <View style={styles.thumbnail}>
                <Ionicons name="play-circle" size={24} color={Colors.white} />
              </View>
              <View style={styles.videoInfo}>
                <Text style={styles.videoTitle} numberOfLines={2}>{video.title}</Text>
                <Text style={styles.videoMeta}>{video.instructor} · Bölüm {video.episode}</Text>
              </View>
              <Text style={styles.videoDuration}>{formatDuration(video.durationSeconds)}</Text>
            </View>
          )}
          contentContainerStyle={styles.listPad}
        />
      )}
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
  },
  backBtn: { width: 36, alignItems: 'center' },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22, marginRight: 6 },
  subjectName: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: Colors.border },
  statValue: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  progressTrack: {
    height: 4,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
    borderRadius: 2,
    marginBottom: 12,
  },
  progressFill: { height: 4, borderRadius: 2 },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: { borderBottomColor: Colors.primary },
  tabLabel: { fontSize: 14, fontWeight: '500', color: Colors.inactive },
  tabLabelActive: { color: Colors.primary, fontWeight: '700' },
  listPad: { paddingBottom: 24 },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  topicInfo: { flex: 1, marginRight: 8 },
  topicName: { fontSize: 15, fontWeight: '600', color: Colors.primary, marginBottom: 3 },
  topicMeta: { fontSize: 12, color: Colors.textSecondary, marginBottom: 6 },
  miniTrack: { height: 4, backgroundColor: Colors.border, borderRadius: 2 },
  miniFill: { height: 4, borderRadius: 2 },
  bookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  bookCover: {
    width: 40,
    height: 56,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bookInfo: { flex: 1, marginRight: 8 },
  bookTitle: { fontSize: 14, fontWeight: '600', color: Colors.primary, marginBottom: 3 },
  bookPublisher: { fontSize: 12, color: Colors.textSecondary },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  typeBadgeText: { fontSize: 11, fontWeight: '600' },
  videoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  thumbnail: {
    width: 60,
    height: 44,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  videoInfo: { flex: 1, marginRight: 8 },
  videoTitle: { fontSize: 13, fontWeight: '600', color: Colors.primary, marginBottom: 3 },
  videoMeta: { fontSize: 12, color: Colors.textSecondary },
  videoDuration: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
});
