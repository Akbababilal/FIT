import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Subject } from '../constants/subjects';

interface Props {
  subject: Subject;
  completionPercent: number;
  onPress: () => void;
}

export default function LessonItem({ subject, completionPercent, onPress }: Props) {
  const topicCount = subject.topics.length;
  const bookCount = subject.topics.reduce((acc, t) => acc + t.books.length, 0);
  const videoCount = subject.topics.reduce((acc, t) => acc + t.videos.length, 0);

  const badgeLabel =
    subject.examType === 'TYT'
      ? 'TYT'
      : subject.aytType
      ? `AYT ${subject.aytType}`
      : 'AYT';

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.iconWrap, { backgroundColor: subject.color + '18' }]}>
        <Text style={styles.emoji}>{subject.emoji}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{subject.name}</Text>
        <Text style={styles.meta}>
          {topicCount} konu · {bookCount} kitap · {videoCount} video
        </Text>
        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${completionPercent}%`, backgroundColor: subject.color },
            ]}
          />
        </View>
      </View>
      <View style={[styles.badge, { backgroundColor: subject.color + '18' }]}>
        <Text style={[styles.badgeText, { color: subject.color }]}>{badgeLabel}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={Colors.inactive} style={styles.chevron} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  emoji: {
    fontSize: 22,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 2,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  progressTrack: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  chevron: {
    marginLeft: 2,
  },
});
