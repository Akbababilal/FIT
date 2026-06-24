import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Image, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../constants/colors';
import { KARAAGAC_TYT_MOCK, PUBLISHERS } from '../constants/answerKeys';
import { readOpticForm, calculateResults } from '../services/groqService';
import { useExamStore } from '../store/examStore';
import { AnswerKey } from '../types/exam';

type ExamTypeOption = 'TYT' | 'AYT Sayısal' | 'AYT Sözel' | 'AYT Dil';

interface Props { navigation: any }

export default function CameraScreen({ navigation }: Props) {
  const [examType, setExamType] = useState<ExamTypeOption>('TYT');
  const [publisher, setPublisher] = useState('Karaağaç');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');

  const addExam = useExamStore((s) => s.addExam);

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('İzin Gerekli', 'Galeri izni gerekiyor.'); return; }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? null);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { Alert.alert('İzin Gerekli', 'Kamera izni gerekiyor.'); return; }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? null);
    }
  };

  const analyzeImage = async () => {
    if (!imageBase64) { Alert.alert('Hata', 'Önce bir fotoğraf seç.'); return; }

    const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY ?? '';
    if (!apiKey || apiKey.includes('buraya')) {
      Alert.alert('API Anahtarı Eksik', '.env dosyasına EXPO_PUBLIC_GROQ_API_KEY ekle.\nhttps://console.groq.com');
      return;
    }

    setIsLoading(true);
    setLoadingMsg('Optik form okunuyor... 🤖');

    try {
      const baseType = examType === 'TYT' ? 'TYT' : 'AYT';
      const totalQ = baseType === 'TYT' ? 120 : 160;

      const optikResult = await readOpticForm(imageBase64, baseType, totalQ);

      if (optikResult.confidence < 0.85) {
        Alert.alert(
          'Düşük Güven',
          `Bazı sorular net okunamadı (Güven: %${Math.round(optikResult.confidence * 100)}). Sonuçları kontrol et.`,
        );
      }

      setLoadingMsg('Net hesaplanıyor...');

      const answerKey: AnswerKey = KARAAGAC_TYT_MOCK;
      const result = calculateResults(optikResult.answers, answerKey, publisher);

      addExam(result);

      navigation.navigate('Confidence', { result });
    } catch (err: any) {
      Alert.alert(
        'Hata',
        err?.message ?? 'Analiz sırasında bir hata oluştu. Tekrar dene.',
        [{ text: 'Tamam' }],
      );
    } finally {
      setIsLoading(false);
      setLoadingMsg('');
    }
  };

  const EXAM_TYPES: ExamTypeOption[] = ['TYT', 'AYT Sayısal', 'AYT Sözel', 'AYT Dil'];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Optik Form Analizi</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Sınav Türü */}
        <Text style={styles.label}>Sınav Türü</Text>
        <View style={styles.pillRow}>
          {EXAM_TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.pill, examType === t && styles.pillActive]}
              onPress={() => setExamType(t)}
            >
              <Text style={[styles.pillText, examType === t && styles.pillTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Yayınevi */}
        <Text style={styles.label}>Yayınevi</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
          {PUBLISHERS.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.pill, publisher === p && styles.pillActive]}
              onPress={() => setPublisher(p)}
            >
              <Text style={[styles.pillText, publisher === p && styles.pillTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Fotoğraf Önizleme */}
        {imageUri ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="contain" />
            <TouchableOpacity style={styles.clearBtn} onPress={() => { setImageUri(null); setImageBase64(null); }}>
              <Ionicons name="close-circle" size={28} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="document-text-outline" size={48} color={Colors.inactive} />
            <Text style={styles.placeholderText}>Optik form fotoğrafı yükle</Text>
          </View>
        )}

        {/* Fotoğraf Butonları */}
        <View style={styles.photoRow}>
          <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
            <Ionicons name="camera-outline" size={22} color={Colors.primary} />
            <Text style={styles.photoBtnText}>Fotoğraf Çek</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.photoBtn} onPress={pickFromGallery}>
            <Ionicons name="images-outline" size={22} color={Colors.primary} />
            <Text style={styles.photoBtnText}>Galeriden Seç</Text>
          </TouchableOpacity>
        </View>

        {/* Analiz Butonu */}
        <TouchableOpacity
          style={[styles.analyzeBtn, (!imageUri || isLoading) && styles.analyzeBtnDisabled]}
          onPress={analyzeImage}
          disabled={!imageUri || isLoading}
        >
          {isLoading ? (
            <>
              <ActivityIndicator color={Colors.white} size="small" />
              <Text style={styles.analyzeBtnText}>{loadingMsg}</Text>
            </>
          ) : (
            <>
              <Ionicons name="sparkles-outline" size={20} color={Colors.white} />
              <Text style={styles.analyzeBtnText}>AI ile Analiz Et</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  title: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  content: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8, marginTop: 16 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  pill: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  pillTextActive: { color: Colors.white },
  previewContainer: { marginTop: 16, position: 'relative' },
  preview: { width: '100%', height: 280, borderRadius: 12, backgroundColor: Colors.surface },
  clearBtn: { position: 'absolute', top: 8, right: 8 },
  placeholder: {
    marginTop: 16, height: 200, borderRadius: 12,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed',
  },
  placeholderText: { fontSize: 14, color: Colors.inactive, marginTop: 8 },
  photoRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  photoBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 12,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  photoBtnText: { fontSize: 14, fontWeight: '500', color: Colors.primary },
  analyzeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16, borderRadius: 14,
    backgroundColor: Colors.primary, marginTop: 20,
  },
  analyzeBtnDisabled: { backgroundColor: Colors.inactive },
  analyzeBtnText: { fontSize: 16, fontWeight: '700', color: Colors.white },
});
