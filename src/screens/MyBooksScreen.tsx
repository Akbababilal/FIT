import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { SUBJECTS } from '../constants/subjects';
import { useUserContentStore } from '../store/userContentStore';
import { UserBook } from '../types/userContent';

const BOOK_TYPE_COLORS: Record<UserBook['type'], string> = {
  konu: '#1D4ED8', soru: '#C2410C', özet: '#15803D', deneme: '#7C3AED',
};

export default function MyBooksScreen({ navigation }: any) {
  const { books, deleteBook, updateCurrentPage, getBookProgress } = useUserContentStore();
  const [filterSubject, setFilterSubject] = useState<string | null>(null);
  const [pageModal, setPageModal] = useState<{ id: string; current: number; total: number } | null>(null);
  const [pageInput, setPageInput] = useState('');

  const filtered = filterSubject ? books.filter((b) => b.subjectId === filterSubject) : books;

  function handleLongPress(book: UserBook) {
    Alert.alert(book.title, undefined, [
      { text: 'Düzenle', onPress: () => navigation.navigate('AddBook', { bookId: book.id }) },
      {
        text: 'Sil', style: 'destructive',
        onPress: () => Alert.alert('Emin misin?', 'Bu kitap silinecek.',
          [{ text: 'İptal', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => deleteBook(book.id) }]
        ),
      },
      { text: 'İptal', style: 'cancel' },
    ]);
  }

  function openPageModal(book: UserBook) {
    setPageModal({ id: book.id, current: book.currentPage, total: book.totalPages });
    setPageInput(String(book.currentPage));
  }

  function savePageUpdate() {
    if (!pageModal) return;
    const newPage = Math.min(parseInt(pageInput) || 0, pageModal.total);
    updateCurrentPage(pageModal.id, newPage);
    setPageModal(null);
  }

  function renderBook({ item }: { item: UserBook }) {
    const progress = getBookProgress(item.id);
    const subject = SUBJECTS.find((s) => s.id === item.subjectId);
    return (
      <TouchableOpacity
        style={styles.bookItem}
        onPress={() => openPageModal(item)}
        onLongPress={() => handleLongPress(item)}
      >
        <View style={[styles.coverIcon, { backgroundColor: item.coverColor }]}>
          <Ionicons name="book" size={18} color="#fff" />
        </View>
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.bookMeta}>{subject?.name ?? item.subjectId}</Text>
          {item.totalPages > 0 && (
            <View style={styles.progressRow}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: item.coverColor }]} />
              </View>
              <Text style={styles.progressText}>{progress}%</Text>
            </View>
          )}
        </View>
        <View style={[styles.typeBadge, { backgroundColor: BOOK_TYPE_COLORS[item.type] + '18' }]}>
          <Text style={[styles.typeBadgeText, { color: BOOK_TYPE_COLORS[item.type] }]}>
            {item.type}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kitaplarım</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AddBook')} style={styles.addBtn}>
          <Ionicons name="add" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Ders filtresi */}
      <FlatList
        data={[null, ...SUBJECTS]}
        keyExtractor={(item) => item?.id ?? 'all'}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filterPill, filterSubject === (item?.id ?? null) && styles.filterPillActive]}
            onPress={() => setFilterSubject(item?.id ?? null)}
          >
            <Text style={[styles.filterPillText, filterSubject === (item?.id ?? null) && styles.filterPillTextActive]}>
              {item ? `${item.emoji} ${item.shortName}` : 'Tümü'}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderBook}
        contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>Henüz kitap eklemedin</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('AddBook')}>
              <Text style={styles.emptyBtnText}>İlk kitabı ekle</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Sayfa güncelleme modal */}
      <Modal visible={!!pageModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Sayfa Güncelle</Text>
            <Text style={styles.modalSub}>Toplam: {pageModal?.total} sayfa</Text>
            <TextInput
              style={styles.modalInput}
              value={pageInput}
              onChangeText={setPageInput}
              keyboardType="number-pad"
              autoFocus
              placeholder="Mevcut sayfa"
              placeholderTextColor={Colors.inactive}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setPageModal(null)}>
                <Text style={styles.modalCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={savePageUpdate}>
                <Text style={styles.modalSaveText}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  filterRow: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterPill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  filterPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterPillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  filterPillTextActive: { color: Colors.white },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  emptyContainer: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: Colors.textSecondary, marginBottom: 20 },
  emptyBtn: {
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 99, backgroundColor: Colors.primary,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '700', color: Colors.white },
  bookItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background,
    borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: Colors.border, gap: 12,
  },
  coverIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  bookInfo: { flex: 1 },
  bookTitle: { fontSize: 15, fontWeight: '600', color: Colors.primary },
  bookMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  progressTrack: { flex: 1, height: 4, backgroundColor: Colors.border, borderRadius: 2 },
  progressFill: { height: 4, borderRadius: 2 },
  progressText: { fontSize: 11, color: Colors.textSecondary, width: 28 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  typeBadgeText: { fontSize: 11, fontWeight: '700' },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center',
  },
  modalBox: {
    width: '80%', backgroundColor: Colors.background, borderRadius: 16, padding: 20,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: Colors.primary, marginBottom: 4 },
  modalSub: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },
  modalInput: {
    backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 20, fontWeight: '700',
    color: Colors.primary, textAlign: 'center', marginBottom: 16,
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalCancel: {
    flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.border, alignItems: 'center',
  },
  modalCancelText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  modalSave: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center' },
  modalSaveText: { fontSize: 15, fontWeight: '700', color: Colors.white },
});
