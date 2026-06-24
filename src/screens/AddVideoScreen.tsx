import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { SUBJECTS } from '../constants/subjects';
import { useUserContentStore } from '../store/userContentStore';

const isValidYouTube = (url: string) =>
  url.includes('youtube.com') || url.includes('youtu.be');

type Props = {
  route: { params?: { videoId?: string } };
  navigation: any;
};

export default function AddVideoScreen({ route, navigation }: Props) {
  const editId = route.params?.videoId;
  const store = useUserContentStore();
  const existing = editId ? store.videos.find((v) => v.id === editId) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(existing?.youtubeUrl ?? '');
  const [instructor, setInstructor] = useState(existing?.instructor ?? '');
  const [subjectId, setSubjectId] = useState(existing?.subjectId ?? SUBJECTS[0].id);
  const [episode, setEpisode] = useState(String(existing?.episode ?? '1'));
  const [duration, setDuration] = useState(String(existing?.durationMinutes ?? ''));

  const subject = SUBJECTS.find((s) => s.id === subjectId)!;

  function handleSave() {
    if (!title.trim()) { Alert.alert('Hata', 'Başlık gerekli.'); return; }
    if (youtubeUrl && !isValidYouTube(youtubeUrl)) {
      Alert.alert('Hata', 'Geçersiz YouTube URL\'si.');
      return;
    }
    const videoData = {
      title: title.trim(),
      instructor: instructor.trim() || 'Bilinmiyor',
      subjectId,
      episode: parseInt(episode) || 1,
      durationMinutes: parseInt(duration) || 0,
      youtubeUrl: youtubeUrl.trim() || undefined,
      watched: existing?.watched ?? false,
      watchedAt: existing?.watchedAt,
    };
    if (editId) {
      store.updateVideo(editId, videoData);
    } else {
      store.addVideo(videoData);
    }
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editId ? 'Videoyu Düzenle' : 'Video Ekle'}</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>Kaydet</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">

          <Text style={styles.label}>Video Başlığı *</Text>
          <TextInput style={styles.input} value={title} onChangeText={setTitle}
            placeholder="ör. Türev Kuralları" placeholderTextColor={Colors.inactive} />

          <Text style={styles.label}>YouTube URL (isteğe bağlı)</Text>
          <TextInput style={styles.input} value={youtubeUrl} onChangeText={setYoutubeUrl}
            placeholder="https://youtube.com/watch?v=..." placeholderTextColor={Colors.inactive}
            autoCapitalize="none" keyboardType="url" />
          {youtubeUrl.length > 0 && !isValidYouTube(youtubeUrl) && (
            <Text style={styles.urlError}>Geçersiz YouTube URL'si</Text>
          )}

          <Text style={styles.label}>Eğitmen / Kanal</Text>
          <TextInput style={styles.input} value={instructor} onChangeText={setInstructor}
            placeholder="ör. Hakan Hoca" placeholderTextColor={Colors.inactive} />

          <Text style={styles.label}>Ders</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
            {SUBJECTS.map((s) => (
              <TouchableOpacity key={s.id}
                style={[styles.pill, subjectId === s.id && { backgroundColor: s.color, borderColor: s.color }]}
                onPress={() => setSubjectId(s.id)}>
                <Text style={[styles.pillText, subjectId === s.id && styles.pillTextActive]}>
                  {s.emoji} {s.shortName}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Bölüm No</Text>
              <TextInput style={styles.input} value={episode} onChangeText={setEpisode}
                keyboardType="number-pad" placeholder="1" placeholderTextColor={Colors.inactive} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Süre (dakika)</Text>
              <TextInput style={styles.input} value={duration} onChangeText={setDuration}
                keyboardType="number-pad" placeholder="45" placeholderTextColor={Colors.inactive} />
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99, backgroundColor: Colors.primary },
  saveBtnText: { fontSize: 13, fontWeight: '700', color: Colors.white },
  scroll: { flex: 1, paddingHorizontal: 20 },
  label: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginTop: 20, marginBottom: 8 },
  input: {
    backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: Colors.primary,
  },
  urlError: { fontSize: 12, color: '#ef4444', marginTop: 4 },
  pillRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  pill: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  pillText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },
  twoCol: { flexDirection: 'row', gap: 12 },
});
