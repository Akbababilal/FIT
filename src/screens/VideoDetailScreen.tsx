import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Colors } from '../constants/colors';
import VideoPlayer from '../components/VideoPlayer';
import { useUserContentStore } from '../store/userContentStore';

// Navigation param tipi — hem built-in hem kullanıcı videoları için
export type VideoDetailParams = {
  id: string;
  title: string;
  instructor: string;
  youtubeUrl?: string;
  durationLabel: string;   // "45 dk" veya "48:20"
  episode: number;
  isUserVideo: boolean;
  initialWatched?: boolean;
};

export default function VideoDetailScreen({ route, navigation }: any) {
  const params = route.params as VideoDetailParams;
  const toggleWatched = useUserContentStore((s) => s.toggleWatched);

  const [watched, setWatched] = useState(params.initialWatched ?? false);

  function handleWatched() {
    if (!watched) {
      if (params.isUserVideo) toggleWatched(params.id);
      setWatched(true);
    }
  }

  function handleClose() {
    navigation.goBack();
  }

  // YouTube URL varsa tam WebView göster
  if (params.youtubeUrl) {
    return (
      <VideoPlayer
        title={params.title}
        youtubeUrl={params.youtubeUrl}
        isWatched={watched}
        onClose={handleClose}
        onWatched={handleWatched}
      />
    );
  }

  // URL yoksa bilgi kartı + manuel işaretleme
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Video Detayı</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView style={styles.scroll}>
        {/* Video bilgi kartı */}
        <View style={styles.infoCard}>
          <View style={styles.thumbnailPlaceholder}>
            <Ionicons name="play-circle" size={48} color="#fff" />
          </View>

          <View style={styles.infoBody}>
            <Text style={styles.videoTitle}>{params.title}</Text>

            <View style={styles.metaRow}>
              <Ionicons name="person-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{params.instructor}</Text>
            </View>

            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.metaText}>{params.durationLabel}</Text>
            </View>

            <View style={styles.metaRow}>
              <Ionicons name="list-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.metaText}>Bölüm {params.episode}</Text>
            </View>
          </View>
        </View>

        {/* İzlendi durumu */}
        {watched && (
          <View style={styles.watchedBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#22c55e" />
            <Text style={styles.watchedBannerText}>Bu videoyu izledin</Text>
          </View>
        )}

        {/* Aksiyon butonları */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={async () => {
              Alert.alert(
                'YouTube URL Yok',
                'Bu video için YouTube linki tanımlanmamış. Videoyu manuel olarak izledikten sonra aşağıdaki butonu kullanabilirsin.',
                [{ text: 'Tamam' }]
              );
            }}
          >
            <Ionicons name="logo-youtube" size={18} color="#fff" />
            <Text style={styles.primaryBtnText}>YouTube'da Aç</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryBtn, watched && styles.secondaryBtnDone]}
            onPress={() => {
              handleWatched();
              if (!watched) {
                Alert.alert('', '✓ İzlendi olarak işaretlendi', [{ text: 'Tamam' }]);
              }
            }}
          >
            <Ionicons
              name={watched ? 'checkmark-circle' : 'checkmark-circle-outline'}
              size={18}
              color={watched ? '#22c55e' : Colors.primary}
            />
            <Text style={[styles.secondaryBtnText, watched && { color: '#22c55e' }]}>
              {watched ? 'İzlendi ✓' : 'Manuel olarak izledim'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.primary, flex: 1, textAlign: 'center' },

  scroll: { flex: 1 },

  infoCard: {
    margin: 16,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  thumbnailPlaceholder: {
    height: 160,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBody: { padding: 16 },
  videoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 12,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  metaText: { fontSize: 13, color: Colors.textSecondary },

  watchedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#f0fdf4',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  watchedBannerText: { fontSize: 14, fontWeight: '600', color: '#15803d' },

  actions: { paddingHorizontal: 16, gap: 12 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ef4444',
    borderRadius: 14,
    paddingVertical: 14,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  secondaryBtnDone: { borderColor: '#22c55e', backgroundColor: '#f0fdf4' },
  secondaryBtnText: { fontSize: 15, fontWeight: '600', color: Colors.primary },
});
