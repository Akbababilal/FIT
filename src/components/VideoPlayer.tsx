import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

// YouTube URL'sini embed formatına dönüştür
function getEmbedUrl(url: string): string {
  const videoId = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )?.[1];
  return videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
    : url;
}

type Props = {
  title: string;
  youtubeUrl: string;
  isWatched: boolean;
  onClose: () => void;
  onWatched: () => void;
};

export default function VideoPlayer({ title, youtubeUrl, isWatched, onClose, onWatched }: Props) {
  const embedUrl = getEmbedUrl(youtubeUrl);

  function handleWatched() {
    onWatched();
    Alert.alert('', '✓ İzlendi olarak işaretlendi', [{ text: 'Tamam' }]);
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.headerSafe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconBtn} onPress={onClose}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>

          <TouchableOpacity
            style={[styles.watchedBtn, isWatched && styles.watchedBtnDone]}
            onPress={handleWatched}
          >
            <Text style={[styles.watchedBtnText, isWatched && styles.watchedBtnTextDone]}>
              {isWatched ? '✓ İzlendi' : 'İzledim'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <WebView
        source={{ uri: embedUrl }}
        style={styles.webview}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  headerSafe: { backgroundColor: 'rgba(0,0,0,0.85)' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  watchedBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: '#fff',
  },
  watchedBtnDone: { backgroundColor: '#22c55e' },
  watchedBtnText: { fontSize: 12, fontWeight: '700', color: '#111' },
  watchedBtnTextDone: { color: '#fff' },

  webview: { flex: 1, backgroundColor: '#000' },
});
