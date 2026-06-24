import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { SUBJECTS } from '../constants/subjects';
import { useUserContentStore } from '../store/userContentStore';
import { UserBook } from '../types/userContent';

const BOOK_TYPES: UserBook['type'][] = ['konu', 'soru', 'özet', 'deneme'];
const COVER_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

type Props = {
  route: { params?: { bookId?: string } };
  navigation: any;
};

export default function AddBookScreen({ route, navigation }: Props) {
  const editId = route.params?.bookId;
  const store = useUserContentStore();
  const existingBook = editId ? store.books.find((b) => b.id === editId) : undefined;

  const [title, setTitle] = useState(existingBook?.title ?? '');
  const [publisher, setPublisher] = useState(existingBook?.publisher ?? '');
  const [subjectId, setSubjectId] = useState(existingBook?.subjectId ?? SUBJECTS[0].id);
  const [bookType, setBookType] = useState<UserBook['type']>(existingBook?.type ?? 'konu');
  const [totalPages, setTotalPages] = useState(String(existingBook?.totalPages ?? ''));
  const [currentPage, setCurrentPage] = useState(String(existingBook?.currentPage ?? '0'));
  const [coverColor, setCoverColor] = useState(existingBook?.coverColor ?? COVER_COLORS[0]);
  const [topicIds, setTopicIds] = useState<string[]>(existingBook?.topicIds ?? []);
  const [topicPickerVisible, setTopicPickerVisible] = useState(false);

  const selectedSubject = SUBJECTS.find((s) => s.id === subjectId)!;

  function toggleTopic(tid: string) {
    setTopicIds((prev) =>
      prev.includes(tid) ? prev.filter((t) => t !== tid) : [...prev, tid]
    );
  }

  function handleSave() {
    if (!title.trim()) {
      Alert.alert('Hata', 'Kitap adı gerekli.');
      return;
    }
    const pages = parseInt(totalPages) || 0;
    const curPage = parseInt(currentPage) || 0;
    const bookData = {
      title: title.trim(),
      publisher: publisher.trim() || undefined,
      subjectId,
      topicIds,
      type: bookType,
      totalPages: pages,
      currentPage: Math.min(curPage, pages),
      coverColor,
    };
    if (editId) {
      store.updateBook(editId, bookData);
    } else {
      store.addBook(bookData);
    }
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editId ? 'Kitabı Düzenle' : 'Kitap Ekle'}</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>Kaydet</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Başlık */}
          <Text style={styles.label}>Kitap Adı *</Text>
          <TextInput style={styles.input} value={title} onChangeText={setTitle}
            placeholder="ör. Karaağaç TYT Matematik" placeholderTextColor={Colors.inactive} />

          {/* Ders */}
          <Text style={styles.label}>Ders</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
            {SUBJECTS.map((s) => (
              <TouchableOpacity key={s.id}
                style={[styles.pill, subjectId === s.id && { backgroundColor: s.color, borderColor: s.color }]}
                onPress={() => { setSubjectId(s.id); setTopicIds([]); }}>
                <Text style={[styles.pillText, subjectId === s.id && styles.pillTextActive]}>
                  {s.emoji} {s.shortName}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Konu eşleştirme */}
          <Text style={styles.label}>Konular (isteğe bağlı)</Text>
          <TouchableOpacity style={styles.topicBtn} onPress={() => setTopicPickerVisible(true)}>
            <Text style={styles.topicBtnText}>
              {topicIds.length === 0 ? 'Konu seç' : `${topicIds.length} konu seçildi`}
            </Text>
            <Ionicons name="chevron-down" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>

          {/* Kitap türü */}
          <Text style={styles.label}>Kitap Türü</Text>
          <View style={styles.pillRow}>
            {BOOK_TYPES.map((t) => (
              <TouchableOpacity key={t}
                style={[styles.pill, bookType === t && styles.pillActive]}
                onPress={() => setBookType(t)}>
                <Text style={[styles.pillText, bookType === t && styles.pillTextActive]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sayfa bilgisi */}
          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Toplam Sayfa</Text>
              <TextInput style={styles.input} value={totalPages} onChangeText={setTotalPages}
                keyboardType="number-pad" placeholder="320" placeholderTextColor={Colors.inactive} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Mevcut Sayfa</Text>
              <TextInput style={styles.input} value={currentPage} onChangeText={setCurrentPage}
                keyboardType="number-pad" placeholder="0" placeholderTextColor={Colors.inactive} />
            </View>
          </View>

          {/* Yayınevi */}
          <Text style={styles.label}>Yayınevi (isteğe bağlı)</Text>
          <TextInput style={styles.input} value={publisher} onChangeText={setPublisher}
            placeholder="ör. Karaağaç Yayınları" placeholderTextColor={Colors.inactive} />

          {/* Kapak rengi */}
          <Text style={styles.label}>Kapak Rengi</Text>
          <View style={styles.colorRow}>
            {COVER_COLORS.map((c) => (
              <TouchableOpacity key={c} style={[styles.colorCircle, { backgroundColor: c }]}
                onPress={() => setCoverColor(c)}>
                {coverColor === c && <Ionicons name="checkmark" size={16} color="#fff" />}
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Konu seçici modal */}
      <Modal visible={topicPickerVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={styles.headerTitle}>Konu Seç</Text>
            <TouchableOpacity onPress={() => setTopicPickerVisible(false)} style={styles.closeBtn}>
              <Ionicons name="checkmark" size={24} color={Colors.primary} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {selectedSubject.topics.map((t) => {
              const isSelected = topicIds.includes(t.id);
              return (
                <TouchableOpacity key={t.id} style={styles.topicItem} onPress={() => toggleTopic(t.id)}>
                  <View style={[styles.topicCheck, isSelected && styles.topicCheckActive]}>
                    {isSelected && <Ionicons name="checkmark" size={12} color="#fff" />}
                  </View>
                  <Text style={styles.topicName}>{t.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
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
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },
  twoCol: { flexDirection: 'row', gap: 12 },
  colorRow: { flexDirection: 'row', gap: 12 },
  colorCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  topicBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  topicBtnText: { fontSize: 15, color: Colors.textSecondary },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  topicItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  topicCheck: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 1.5,
    borderColor: Colors.border, alignItems: 'center', justifyContent: 'center',
  },
  topicCheckActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  topicName: { fontSize: 15, color: Colors.primary },
});
