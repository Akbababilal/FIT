# AGENTS.md — YKS Pro Uygulama Rehberi

Bu dosya Claude Code ve diğer AI ajanları için yazılmıştır.
Projeye her dokunduğunda önce bu dosyayı oku.

---

## 🎯 Proje Özeti

**YKS Pro**, Türk üniversite sınavına (YKS) hazırlanan öğrenciler için geliştirilmiş
kişisel mobil çalışma asistanıdır. React Native + Expo ile yazılmıştır.

Temel özellikler:
- Ders/konu/alt konu takibi (Faz 2)
- Optik form fotoğrafından Groq Vision ile otomatik net hesaplama (Faz 3)
- Günlük çalışma programı ve hatırlatıcılar (Faz 4)
- İstatistik grafikleri ve performans analizi (Faz 5)
- Kullanıcının kendi kitap/video eklemesi + AsyncStorage kalıcı veri (Faz 6)

---

## 📁 Klasör Yapısı

```
yks-pro/
├── AGENTS.md                  ← şu an okuyorsun
├── src/
│   ├── screens/               ← her ekran ayrı dosya
│   │   ├── HomeScreen.tsx
│   │   ├── SubjectsScreen.tsx
│   │   ├── SubjectDetailScreen.tsx
│   │   ├── TopicDetailScreen.tsx
│   │   ├── ExamScreen.tsx
│   │   ├── CameraScreen.tsx
│   │   ├── ExamResultScreen.tsx
│   │   ├── WeakTopicsScreen.tsx
│   │   ├── ScheduleScreen.tsx
│   │   ├── StatsScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── components/            ← tekrar kullanılan UI parçaları
│   │   ├── CountdownCard.tsx
│   │   ├── StatBox.tsx
│   │   ├── LessonItem.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── NetChart.tsx
│   │   └── TopicCheckbox.tsx
│   ├── services/
│   │   └── groqService.ts     ← Groq Vision API + net hesaplama
│   ├── store/
│   │   ├── subjectsStore.ts   ← Zustand, konu ilerleme
│   │   └── examStore.ts       ← Zustand, deneme geçmişi
│   ├── constants/
│   │   ├── subjects.ts        ← tüm ders/konu/kitap/video verisi
│   │   ├── answerKeys.ts      ← yayınevi cevap anahtarları
│   │   ├── colors.ts          ← renk paleti
│   │   └── tytTopicMap.ts     ← soru no → konu eşleştirme
│   ├── types/
│   │   ├── exam.ts            ← ExamResult, SectionResult, WeakTopic...
│   │   ├── subject.ts         ← Subject, Topic, Book, Video...
│   │   └── navigation.ts      ← RootStackParamList
│   └── navigation/
│       └── AppNavigator.tsx
├── .env                       ← EXPO_PUBLIC_GROQ_API_KEY (commit etme!)
├── .gitignore
└── app.json
```

---

## 🧠 Sınav Sistemi — Türkiye YKS

> Bu bölümü her net hesaplamasından önce oku. Yanlış hesaplama tüm analizi bozar.

### TYT (Temel Yeterlilik Testi)
- Türkçe: 40 soru (1–40)
- Sosyal Bilimler: 20 soru (41–60)
  - Tarih: 41–47 (7 soru)
  - Coğrafya: 48–53 (6 soru)
  - Felsefe: 54–57 (4 soru)
  - Din Kültürü: 58–60 (3 soru)
- Temel Matematik: 40 soru (61–100)
- Fen Bilimleri: 20 soru (101–120)
  - Fizik: 101–107 (7 soru)
  - Kimya: 108–113 (6 soru)
  - Biyoloji: 114–120 (7 soru)
- **Toplam: 120 soru**

### AYT Sayısal
- Matematik: 40 soru (1–40)
- Fizik: 14 soru (41–54)
- Kimya: 13 soru (55–67)
- Biyoloji: 13 soru (68–80)
- **Toplam: 80 soru**

### AYT Sözel
- Türk Dili ve Edebiyatı: 24 soru (1–24)
- Tarih-1: 10 soru (25–34)
- Coğrafya-1: 6 soru (35–40)
- Tarih-2: 11 soru (41–51)
- Coğrafya-2: 4 soru (52–55)
- Felsefe: 12 soru (56–67)
- Din Kültürü: 8 soru (68–75) — bazı yayınevlerinde 5
- **Toplam: 80 soru (bazı denemeler 75 soru yapar)**

### Net Hesabı (her sınav türü için aynı)
```
net = doğru_sayısı - (yanlış_sayısı × 0.25)
```
- Boş sorular net hesabına dahil edilmez
- Net sonucu 2 ondalık basamakla göster: `Math.round(net * 100) / 100`
- Negatif net mümkündür, 0'ın altına düşebilir

---

## 🔑 Konu → Soru Numarası Eşleştirmesi

`src/constants/tytTopicMap.ts` dosyası her sorunun hangi konudan geldiğini tutar.
Bu sayede yanlış yapılan soru → konu bağlantısı kurulur.

Örnek yapı:
```typescript
export const TYT_TOPIC_MAP: Record<number, { topicId: string; topicName: string; subject: string }> = {
  1:  { topicId: 'turkce-sozlukte-anlam', topicName: 'Sözcükte Anlam', subject: 'Türkçe' },
  2:  { topicId: 'turkce-sozlukte-anlam', topicName: 'Sözcükte Anlam', subject: 'Türkçe' },
  // ...
  61: { topicId: 'mat-sayilar', topicName: 'Sayılar', subject: 'Matematik' },
  // ...
};
```

Bu harita kullanıcı kendi deneme kitabına göre güncellenebilir.
Yayınevleri aynı konu sırasını takip etmez, bu yüzden yayınevi seçimi önemlidir.

---

## 🤖 Groq Vision Kullanım Kuralları

Model: `meta-llama/llama-4-scout-17b-16e-instruct`

### Optik Okuma Prompt Kuralı
Her zaman şu formatı kullan:
```
- Sadece JSON döndür
- Boş: "BOŞ"
- Okunamayan: "?"
- Cevaplar: A / B / C / D / E / BOŞ / ?
- answers dizisi tam soru sayısı kadar eleman içermeli
```

### Güven Skoru Eşiği
- confidence >= 0.90 → direkt kabul et
- confidence 0.75–0.89 → kullanıcıya "kontrol et" uyarısı göster
- confidence < 0.75 → kullanıcıdan manuel düzeltme iste

### Hata Durumları
```typescript
// Önce dene, hata varsa kullanıcıya bildir
try {
  const result = await readOpticForm(base64, examType, totalQuestions);
  if (result.confidence < 0.75) showCorrectionScreen(result);
  else proceedWithResult(result);
} catch (e) {
  showError('Optik okunamadı. Fotoğrafı daha iyi ışıkta tekrar çek.');
}
```

---

## 🎨 Tasarım Sistemi

**Renk Paleti** (`src/constants/colors.ts`):
```typescript
export const COLORS = {
  black:       '#111111',  // birincil vurgu, butonlar, aktif öğeler
  white:       '#FFFFFF',  // arka plan
  surface:     '#F7F7F7',  // kart arka planı
  border:      '#E8E8E8',  // ayırıcı çizgiler
  muted:       '#888888',  // ikincil metin
  hint:        '#BBBBBB',  // placeholder, pasif ikonlar
  correct:     '#22C55E',  // doğru cevap (yeşil)
  wrong:       '#EF4444',  // yanlış cevap (kırmızı)
  warning:     '#F97316',  // orta düzey uyarı (turuncu)
  empty:       '#9CA3AF',  // boş bırakılan soru (gri)
  weakBg:      '#FEF2F2',  // zayıf konu kartı arka planı
  strongBg:    '#F0FDF4',  // güçlü konu kartı arka planı
  aiBg:        '#FFFBEB',  // AI yorum kartı arka planı
};
```

**Tipografi Kuralları:**
- Başlık: `fontSize: 17, fontWeight: '800'`
- Alt başlık: `fontSize: 13, fontWeight: '700'`
- Gövde: `fontSize: 13, fontWeight: '400'`
- İkincil: `fontSize: 11, color: COLORS.muted`
- Etiket: `fontSize: 10, fontWeight: '700'`

**Köşe Yarıçapı:**
- Kart: `borderRadius: 16`
- Küçük eleman: `borderRadius: 12`
- Pill/badge: `borderRadius: 99`
- Buton: `borderRadius: 14`

**Hiçbir zaman:**
- Gradient kullanma
- Gölge (shadow) kullanma — iOS'ta `shadowColor` bile ekleme
- Siyah dışında birincil renk kullanma (zayıf/güçlü konu gösterimleri hariç)

---

## 🗃️ State Yönetimi

**Zustand** kullanılıyor. İki ayrı store var:

### subjectsStore
```typescript
// Okuma
const subjects = useSubjectsStore(s => s.subjects);
const pct = useSubjectsStore(s => s.getCompletionPercent('mat-ayt'));

// Yazma
const toggle = useSubjectsStore(s => s.toggleSubTopic);
toggle('mat-ayt', 'turev', 'turev-tanimi');
```

### examStore
```typescript
// Okuma
const exams = useExamStore(s => s.exams);
const trend = useExamStore(s => s.getNetTrend());

// Yazma
const addExam = useExamStore(s => s.addExam);
addExam(calculatedResult);
```

Her iki store da AsyncStorage ile persist edilmiştir.
Store dışında hiçbir yerde `AsyncStorage.setItem` çağrısı yapma.

---

## 🧭 Navigasyon

`RootStackParamList` tanımı:
```typescript
type RootStackParamList = {
  MainTabs: undefined;
  SubjectDetail:  { subjectId: string };
  TopicDetail:    { subjectId: string; topicId: string };
  Camera:         undefined;
  ExamResult:     { result: ExamResult };
  WeakTopics:     { result: ExamResult };
  ManualEntry:    { examType: 'TYT' | 'AYT' };
};
```

Modal ekranlar (alttan yukarı açılır):
- `ExamResult` → `presentation: 'modal'`
- `WeakTopics` → `presentation: 'card'`
- `Camera` → `presentation: 'fullScreenModal'`

---

## ✅ Yeni Özellik Eklerken Kontrol Listesi

Bir özellik eklemeden önce şunları sor:

1. **Veri nerede tutulacak?**
   - Kullanıcıya özel, kalıcı → Zustand + AsyncStorage (mevcut store kullan)
   - Sabit referans verisi → `src/constants/` altına ekle

2. **Net hesabı değişiyor mu?**
   - Değişiyorsa `groqService.ts` içindeki `calculateResults` fonksiyonunu güncelle
   - Mutlaka `net = doğru - yanlış × 0.25` formülünü koru

3. **Yeni ekran mı açılıyor?**
   - `types/navigation.ts` dosyasına parametre tipini ekle
   - `AppNavigator.tsx` dosyasına ekranı kaydet
   - Modal mu, stack mi? Yukarıdaki kurala bak

4. **Tasarım uyumlu mu?**
   - `COLORS` sabitinden renk al, hardcode yazma
   - `borderRadius` değerlerini yukarıdaki tablodan seç
   - Yeni bir renk ihtiyacı varsa önce `colors.ts`'e ekle

5. **Groq çağrısı var mı?**
   - Mutlaka try/catch içine al
   - Confidence kontrolü yap
   - Loading state göster, kullanıcıyı bekletme

---

## 🐛 Bilinen Sorunlar ve Çözümleri

| Sorun | Çözüm |
|---|---|
| Groq bazen cevap dizisini eksik döndürür | `answers.length < totalQuestions` kontrolü ekle, eksikleri "?" ile doldur |
| iOS'ta ImagePicker izin hatası | `app.json`'da `NSCameraUsageDescription` ve `NSPhotoLibraryUsageDescription` ekle |
| AsyncStorage ilk açılışta boş gelir | Store'da `isHydrated` state'i kontrol et, hidrasyonu bekle |
| AYT Sözel soru sayısı yayınevine göre değişir | `AnswerKey.sections` içindeki `questionCount` değerini kullan, hardcode yazma |

---

## 📦 Kurulu Paketler

```
expo                          ~51.x
react-native                  0.74.x
@react-navigation/native      ^6.x
@react-navigation/bottom-tabs ^6.x
@react-navigation/stack       ^6.x
zustand                       ^4.x
@react-native-async-storage/async-storage ^1.x
groq-sdk                      ^0.x
expo-image-picker             ~15.x
expo-camera                   ~15.x
expo-notifications            ~0.28.x   (Faz 4)
react-native-svg              ^15.x     (grafikler için)
```

Yeni paket eklemeden önce bu listede var mı kontrol et.
Yoksa `npx expo install <paket>` ile ekle, `npm install` değil.

---

## 🚫 Yapılmaması Gerekenler

- `AsyncStorage` doğrudan ekranlarda kullanma → Zustand store üzerinden git
- `console.log` production koduna bırakma → geliştirme bitti mi `__DEV__` kontrolü ekle
- Cevap anahtarını hardcode yazma → `answerKeys.ts` dosyasından oku
- Net hesabını farklı bir formülle yapma → `calculateResults` fonksiyonunu kullan
- Groq API key'ini koda gömmek → `.env` dosyasından `process.env.EXPO_PUBLIC_GROQ_API_KEY`
- Stil objelerini component içinde oluşturma → `StyleSheet.create` kullan

---

## 🗺️ Faz Durumu

| Faz | Durum | İçerik |
|-----|-------|--------|
| Faz 1 | ✅ Tamam | Arayüz, navigasyon iskeleti |
| Faz 2 | ✅ Tamam | Dersler, konular, kitaplar, videolar, Zustand |
| Faz 3 | ✅ Tamam | Groq Vision optik okuma, net hesap, konu analizi |
| Faz 4 | ✅ Tamam | Günlük program, SmartSchedule, scheduleStore |
| Faz 5 | ✅ Tamam | İstatistik grafikleri (SVG), net trend, konu haritası, aktivite heatmap |
| Faz 6 | ✅ Tamam | Profil, Onboarding, Kitap/Video CRUD, Veri yönetimi, dışa aktarma |

---

_Son güncelleme: Faz 3 tamamlandıktan sonra_