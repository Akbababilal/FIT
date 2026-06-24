# CLAUDE.md — YKS Pro Tam Proje Rehberi

Bu dosya projeyle ilgili her şeyi içerir. Yeni bir konuşmada veya unutulmuş bir noktada
buraya bak. Hem Claude hem Bilal için referans.

---

## Proje Nedir?

**YKS Pro** — Türk üniversite sınavına (YKS/TYT/AYT) hazırlanan öğrenciler için
React Native + Expo ile yazılmış kişisel mobil çalışma asistanı.

Platform: iOS + Android  
Dil: TypeScript  
UI: React Native (bare komponenter, gradient yok, gölge yok)

---

## Teknoloji Yığını

| Paket | Sürüm | Amaç |
|---|---|---|
| expo | ~51.x | Proje altyapısı |
| react-native | 0.74.x | UI |
| @react-navigation/native | ^6.x | Navigasyon |
| @react-navigation/bottom-tabs | ^6.x | Alt sekme navigasyonu |
| @react-navigation/stack | ^6.x | Stack navigasyonu |
| zustand | ^4.x | Global state |
| @react-native-async-storage/async-storage | ^1.x | Kalıcı depolama |
| groq-sdk | ^0.x | AI optik form okuma |
| expo-image-picker | ~15.x | Fotoğraf seçimi |
| expo-camera | ~15.x | Kamera erişimi |
| expo-notifications | ~0.28.x | Hatırlatıcılar (Faz 4) |
| react-native-svg | ^15.x | Grafik çizimi (Faz 5) |

> Yeni paket eklerken: `npx expo install <paket>` — `npm install` değil!

---

## Klasör Yapısı

```
yks-pro/
├── App.tsx                    ← giriş noktası; onboarding kontrolü
├── index.ts                   ← expo registerRootComponent
├── app.json                   ← expo config (light mode, portrait)
├── CLAUDE.md                  ← bu dosya
├── AGENTS.md                  ← aynı içerik (eski referans dosyası)
├── assets/                    ← ikon, splash vb.
├── src/
│   ├── screens/
│   │   ├── OnboardingScreen.tsx       ← ilk açılış akışı
│   │   ├── HomeScreen.tsx             ← ana sayfa
│   │   ├── SubjectsScreen.tsx         ← dersler listesi
│   │   ├── SubjectDetailScreen.tsx    ✅ tam yazıldı
│   │   ├── TopicDetailScreen.tsx      ✅ tam yazıldı
│   │   ├── ExamScreen.tsx             ← deneme girişi
│   │   ├── CameraScreen.tsx           ← optik okuma kamerası
│   │   ├── ExamResultScreen.tsx       ← net sonuçları
│   │   ├── WeakTopicsScreen.tsx       ← zayıf konular analizi
│   │   ├── ScheduleScreen.tsx         ← günlük program (Faz 4)
│   │   ├── StatsScreen.tsx            ← istatistikler (Faz 5)
│   │   └── ProfileScreen.tsx          ← profil + ayarlar (Faz 6)
│   ├── components/
│   │   ├── StatBox.tsx        ← tek istatistik kutusu (value + label + emoji)
│   │   ├── QuickCard.tsx      ← hızlı erişim kartı
│   │   ├── SimpleBarChart.tsx ← SVG bar grafik
│   │   ├── LessonItem.tsx     ← ders liste öğesi
│   │   ├── CountdownCard.tsx  ← sınava geri sayım
│   │   ├── ProgressBar.tsx    ← ilerleme çubuğu
│   │   ├── NetChart.tsx       ← net trend grafiği
│   │   └── TopicCheckbox.tsx  ← alt konu tik kutusu
│   ├── navigation/
│   │   └── AppNavigator.tsx   ← tüm ekranlar kayıtlı burada
│   ├── store/
│   │   ├── subjectsStore.ts   ✅ tam yazıldı
│   │   ├── examStore.ts       ← deneme geçmişi
│   │   ├── scheduleStore.ts   ← günlük program (Faz 4)
│   │   └── settingsStore.ts   ← onboarding, profil ayarları
│   ├── services/
│   │   └── groqService.ts     ← Groq Vision API + net hesaplama
│   ├── constants/
│   │   ├── subjects.ts        ✅ 10 ders, tüm konu/kitap/video verisi
│   │   ├── colors.ts          ✅ tam yazıldı
│   │   ├── answerKeys.ts      ← yayınevi cevap anahtarları
│   │   └── tytTopicMap.ts     ← soru no → konu eşleştirme
│   └── types/
│       ├── exam.ts            ← ExamResult, SectionResult, WeakTopic
│       ├── subject.ts         ← Subject, Topic, Book, Video
│       └── navigation.ts      ← RootStackParamList
```

---

## Faz Durumu

| Faz | Durum | Kapsam |
|-----|-------|--------|
| Faz 1 | ✅ Tamam | UI iskeleti, navigasyon, bottom tabs |
| Faz 2 | ✅ Tamam | Dersler, konular, alt konular, kitaplar, videolar, Zustand |
| Faz 3 | ✅ Tamam | Groq Vision optik okuma, net hesaplama, konu analizi |
| Faz 4 | ✅ Tamam | Günlük çalışma programı, SmartSchedule, scheduleStore |
| Faz 5 | ✅ Tamam | SVG istatistik grafikleri, net trend, konu haritası, aktivite heatmap |
| Faz 6 | ✅ Tamam | Profil, Onboarding, Kitap/Video CRUD, veri yönetimi, dışa aktarma |

---

## Veri Modelleri

```typescript
// src/constants/subjects.ts

type SubTopic = { id: string; name: string; completed: boolean };
type BookType = 'konu' | 'soru' | 'özet';

type Book = {
  id: string; title: string; publisher: string;
  pageCount: number; type: BookType;
  coverColor: string; relevantTopics: string[];
};

type Video = {
  id: string; title: string; instructor: string;
  durationSeconds: number; episode: number;
  youtubeUrl?: string; relevantTopics: string[];
};

type Topic = {
  id: string; name: string;
  subTopics: SubTopic[]; books: Book[]; videos: Video[];
};

type Subject = {
  id: string; name: string; shortName: string; emoji: string;
  examType: 'TYT' | 'AYT';
  aytType?: 'Sayısal' | 'Sözel' | 'Dil';
  color: string; topics: Topic[];
};
```

---

## Dersler (subjects.ts)

10 ders var, `SUBJECTS` dizisinde dışa aktarılır:

| ID | Ders | Sınav | Tür | Konu Sayısı |
|---|---|---|---|---|
| mat-tyt | Matematik | TYT | - | 20 konu |
| mat-ayt | Matematik | AYT | Sayısal | 15 konu |
| fizik | Fizik | AYT | Sayısal | 14 konu |
| kimya | Kimya | AYT | Sayısal | 12 konu |
| biyoloji | Biyoloji | AYT | Sayısal | 12 konu |
| turkce | Türkçe | TYT | - | 10 konu |
| tarih | Tarih | AYT | Sözel | 8 konu |
| cografya | Coğrafya | AYT | Sözel | 8 konu |
| felsefe | Felsefe | AYT | Sözel | 8 konu |
| ingilizce | İngilizce | AYT | Dil | 8 konu |

Her konuya kitaplar ve videolar embed edilmiştir.
ID formatı: `{subject}-book-{n}` ve `{subject}-vid-{n}`

---

## State Yönetimi (Zustand)

### subjectsStore (src/store/subjectsStore.ts)
```typescript
// Okuma
const subjects = useSubjectsStore(s => s.subjects);
const pct = useSubjectsStore(s => s.getCompletionPercent('mat-ayt'));

// Yazma
const toggle = useSubjectsStore(s => s.toggleSubTopic);
toggle('mat-ayt', 'turev', 'turev-tanimi');

// addBook / addVideo da var (Faz 6 CRUD)
```

### examStore (src/store/examStore.ts)
```typescript
const exams = useExamStore(s => s.exams);
const trend = useExamStore(s => s.getNetTrend());
const addExam = useExamStore(s => s.addExam);
addExam(calculatedResult);
```

### settingsStore (src/store/settingsStore.ts)
```typescript
const onboardingCompleted = useSettingsStore(s => s.onboardingCompleted);
```

**Kural:** Tüm store'lar AsyncStorage ile persist edilmiştir.
Store dışında hiçbir yerde `AsyncStorage.setItem` çağrısı yapma.

---

## Navigasyon

```typescript
// src/types/navigation.ts
type RootStackParamList = {
  MainTabs: undefined;
  SubjectDetail:  { subjectId: string; subjectName: string };
  TopicDetail:    { subjectId: string; topicId: string; topicName: string };
  Camera:         undefined;
  ExamResult:     { result: ExamResult };
  WeakTopics:     { result: ExamResult };
  ManualEntry:    { examType: 'TYT' | 'AYT' };
};
```

Modal açılım kuralları:
- `ExamResult` → `presentation: 'modal'`
- `Camera` → `presentation: 'fullScreenModal'`
- `WeakTopics` → `presentation: 'card'`

---

## Tasarım Sistemi

### Renk Paleti (src/constants/colors.ts)
```typescript
export const Colors = {
  background:    '#FFFFFF',
  surface:       '#F7F7F7',
  primary:       '#111111',
  inactive:      '#BBBBBB',
  border:        '#E8E8E8',
  white:         '#FFFFFF',
  textSecondary: '#666666',
  textTertiary:  '#999999',

  // Ders renkleri
  math:          '#4F46E5',
  physics:       '#0EA5E9',
  chemistry:     '#10B981',
  biology:       '#F59E0B',
  turkish:       '#EF4444',
  history:       '#8B5CF6',
  geography:     '#06B6D4',
  philosophy:    '#F97316',
  english:       '#EC4899',
};
```

### Tipografi
| Kullanım | fontSize | fontWeight |
|---|---|---|
| Başlık | 17 | '800' |
| Alt başlık | 13 | '700' |
| Gövde | 13 | '400' |
| İkincil metin | 11 | color: textSecondary |
| Etiket/badge | 10 | '700' |

### Köşe Yarıçapı
| Öğe | borderRadius |
|---|---|
| Büyük kart | 16 |
| Küçük kart | 12 |
| Pill/badge | 99 |
| Buton | 14 |

### Kesinlikle Yapılmaz
- Gradient kullanma
- `shadowColor` dahil herhangi bir iOS gölgesi
- Siyah (`primary`) dışında birincil renk (ders renkleri hariç)
- Stil objelerini component içinde oluşturma — her zaman `StyleSheet.create`
- `COLORS` yerine hardcode renk

---

## TYT/AYT Sınav Sistemi

### TYT Soru Dağılımı
```
Türkçe:           40 soru (1–40)
Sosyal Bilimler:  20 soru (41–60)
  Tarih:    41–47  (7 soru)
  Coğrafya: 48–53  (6 soru)
  Felsefe:  54–57  (4 soru)
  Din:      58–60  (3 soru)
Matematik:        40 soru (61–100)
Fen Bilimleri:    20 soru (101–120)
  Fizik:    101–107 (7 soru)
  Kimya:    108–113 (6 soru)
  Biyoloji: 114–120 (7 soru)
TOPLAM: 120 soru
```

### AYT Sayısal
```
Matematik: 40 soru (1–40)
Fizik:     14 soru (41–54)
Kimya:     13 soru (55–67)
Biyoloji:  13 soru (68–80)
TOPLAM: 80 soru
```

### AYT Sözel
```
Türk Dili ve Edebiyatı: 24 soru (1–24)
Tarih-1:   10 soru (25–34)
Coğrafya-1: 6 soru (35–40)
Tarih-2:   11 soru (41–51)
Coğrafya-2: 4 soru (52–55)
Felsefe:   12 soru (56–67)
Din:        8 soru (68–75)  ← bazı yayınevlerinde 5
TOPLAM: 80 soru (bazı denemeler 75 yapar)
```

### Net Hesabı
```typescript
net = doğru - yanlış * 0.25
// Boş dahil edilmez
// Negatif net mümkündür
// Gösterim: Math.round(net * 100) / 100
```

---

## Groq Vision — Optik Okuma

Model: `meta-llama/llama-4-scout-17b-16e-instruct`

### Güven Eşiği
| confidence | Aksiyon |
|---|---|
| ≥ 0.90 | Direkt kabul et |
| 0.75 – 0.89 | Kullanıcıya "kontrol et" uyarısı |
| < 0.75 | Manuel düzeltme ekranı göster |

### Her Groq Çağrısında
```typescript
try {
  const result = await readOpticForm(base64, examType, totalQuestions);
  if (result.confidence < 0.75) showCorrectionScreen(result);
  else proceedWithResult(result);
} catch (e) {
  showError('Optik okunamadı. Fotoğrafı daha iyi ışıkta tekrar çek.');
}
```

### Prompt Formatı
- Sadece JSON döndür
- Boş: `"BOŞ"`
- Okunamayan: `"?"`
- Cevaplar: A / B / C / D / E / BOŞ / ?
- `answers` dizisi tam soru sayısı kadar eleman içermeli

---

## Konu → Soru Eşleştirmesi

`src/constants/tytTopicMap.ts` dosyası:
```typescript
export const TYT_TOPIC_MAP: Record<number, {
  topicId: string; topicName: string; subject: string
}> = {
  1: { topicId: 'turkce-sozlukte-anlam', topicName: 'Sözcükte Anlam', subject: 'Türkçe' },
  61: { topicId: 'mat-sayilar', topicName: 'Sayılar', subject: 'Matematik' },
  // ...
};
```

Bu harita kullanıcı kendi deneme kitabına göre `answerKeys.ts` üzerinden değişebilir.

---

## Yeni Özellik Eklerken Kontrol Listesi

1. **Veri nerede?**
   - Kalıcı kullanıcı verisi → Zustand + AsyncStorage (var olan store)
   - Sabit referans → `src/constants/` altına

2. **Net hesabı etkileniyor mu?**
   - `groqService.ts` içindeki `calculateResults` güncelle
   - Formül değişmez: `net = doğru - yanlış × 0.25`

3. **Yeni ekran?**
   - `types/navigation.ts`'e parametre tipi ekle
   - `AppNavigator.tsx`'e ekranı kaydet
   - Modal mı, stack mi? (yukarıdaki kurala bak)

4. **Tasarım?**
   - `Colors`'tan renk al, hardcode yazma
   - `borderRadius` tablosunu kullan
   - Yeni renk gerekiyorsa önce `colors.ts`'e ekle

5. **Groq çağrısı?**
   - try/catch zorunlu
   - Confidence kontrolü yap
   - Loading state göster

---

## Bilinen Sorunlar ve Çözümleri

| Sorun | Çözüm |
|---|---|
| Groq cevap dizisini eksik döndürür | `answers.length < totalQuestions` kontrolü, eksikleri `"?"` ile doldur |
| iOS ImagePicker izin hatası | `app.json`'da `NSCameraUsageDescription` ve `NSPhotoLibraryUsageDescription` ekle |
| AsyncStorage ilk açılışta boş | Store'da `isHydrated` state'i kontrol et, 300ms bekle (`App.tsx`'te mevcut) |
| AYT Sözel soru sayısı değişken | `AnswerKey.sections` içindeki `questionCount` kullan, hardcode yazma |

---

## Kesinlikle Yapılmaz

- `AsyncStorage` doğrudan ekranlarda — Zustand store üzerinden git
- `console.log` production'da — `__DEV__` kontrolü ekle
- Cevap anahtarını hardcode — `answerKeys.ts`'ten oku
- Net hesabını farklı formülle — `calculateResults` kullan
- Groq API key'ini koda göm — `.env` → `process.env.EXPO_PUBLIC_GROQ_API_KEY`
- Stil objesini component içinde oluştur — `StyleSheet.create` kullan
- `npm install` yerine `npx expo install` kullan

---

## App.tsx Akışı

```
App başlatılır
  └─ settingsStore rehydrate edilir (300ms beklenir)
      ├─ onboardingCompleted = false → OnboardingScreen
      └─ onboardingCompleted = true  → AppNavigator (bottom tabs + stack)
```

---

## Ortam Değişkenleri

```
.env  (commit etme!)
EXPO_PUBLIC_GROQ_API_KEY=gsk_...
```

---

_Son güncelleme: Faz 6 tamamlandıktan sonra. Tüm altı faz bitti._
