import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavbar } from '../context/NavbarContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Subject } from '../constants/subjects';
import { useSubjectsStore } from '../store/subjectsStore';
import LessonItem from '../components/LessonItem';

type TabFilter = 'Tümü' | 'TYT' | 'AYT Say' | 'AYT Söz' | 'AYT Dil';
const TABS: TabFilter[] = ['Tümü', 'TYT', 'AYT Say', 'AYT Söz', 'AYT Dil'];

export default function SubjectsScreen({ navigation }: any) {
  const { scrollHandler } = useNavbar();
  const subjects = useSubjectsStore((s) => s.subjects);
  const getCompletionPercent = useSubjectsStore((s) => s.getCompletionPercent);

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<TabFilter>('Tümü');

  const filtered = useMemo(() => {
    return subjects.filter((s: Subject) => {
      let tabMatch = true;
      if (activeTab === 'TYT') tabMatch = s.examType === 'TYT';
      else if (activeTab === 'AYT Say') tabMatch = s.examType === 'AYT' && s.aytType === 'Sayısal';
      else if (activeTab === 'AYT Söz') tabMatch = s.examType === 'AYT' && s.aytType === 'Sözel';
      else if (activeTab === 'AYT Dil') tabMatch = s.examType === 'AYT' && s.aytType === 'Dil';

      const searchMatch = s.name.toLowerCase().includes(search.toLowerCase());
      return tabMatch && searchMatch;
    });
  }, [subjects, search, activeTab]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBar}>
        <Text style={styles.pageTitle}>Dersler</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={Colors.inactive} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Ders ara..."
          placeholderTextColor={Colors.inactive}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabScroll}
        contentContainerStyle={styles.tabContent}
      >
        {TABS.map((tab) => (
          <View
            key={tab}
            style={[styles.pill, activeTab === tab && styles.pillActive]}
          >
            <Text
              style={[styles.pillText, activeTab === tab && styles.pillTextActive]}
              onPress={() => setActiveTab(tab)}
            >
              {tab}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 110 }}
        renderItem={({ item }) => (
          <LessonItem
            subject={item}
            completionPercent={getCompletionPercent(item.id)}
            onPress={() =>
              navigation.navigate('SubjectDetail', {
                subjectId: item.id,
                subjectName: item.name,
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Sonuç bulunamadı</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBar: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.primary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: Colors.primary,
  },
  tabScroll: {
    marginBottom: 8,
  },
  tabContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  pillActive: {
    backgroundColor: Colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: Colors.white,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
