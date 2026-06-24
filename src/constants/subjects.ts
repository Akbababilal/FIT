import { Colors } from './colors';

// ── Tip Tanımları ─────────────────────────────────────────────────────────────

export type SubTopic = {
  id: string;
  name: string;
  completed: boolean;
};

export type BookType = 'konu' | 'soru' | 'özet';

export type Book = {
  id: string;
  title: string;
  publisher: string;
  pageCount: number;
  type: BookType;
  coverColor: string;
  relevantTopics: string[];
};

export type Video = {
  id: string;
  title: string;
  instructor: string;
  durationSeconds: number;
  episode: number;
  youtubeUrl?: string;
  relevantTopics: string[];
};

export type Topic = {
  id: string;
  name: string;
  subTopics: SubTopic[];
  books: Book[];
  videos: Video[];
};

export type Subject = {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  examType: 'TYT' | 'AYT';
  aytType?: 'Sayısal' | 'Sözel' | 'Dil';
  color: string;
  topics: Topic[];
};

// ── Yardımcı: ID Oluşturucu ───────────────────────────────────────────────────

const b = (subjectId: string, bookIndex: number): Book['id'] =>
  `${subjectId}-book-${bookIndex}`;
const v = (subjectId: string, ep: number): Video['id'] =>
  `${subjectId}-vid-${ep}`;

// ── MATEMATİK TYT ─────────────────────────────────────────────────────────────

const matTytBooks: Book[] = [
  {
    id: b('mat-tyt', 1),
    title: 'Karaağaç TYT Matematik',
    publisher: 'Karaağaç Yayınları',
    pageCount: 420,
    type: 'konu',
    coverColor: '#4F46E5',
    relevantTopics: [],
  },
  {
    id: b('mat-tyt', 2),
    title: 'Antrenmanlarla Matematik',
    publisher: 'Antrenman Yayınları',
    pageCount: 520,
    type: 'soru',
    coverColor: '#7C3AED',
    relevantTopics: [],
  },
  {
    id: b('mat-tyt', 3),
    title: 'Son Viraj TYT Matematik',
    publisher: 'Son Viraj Yayınları',
    pageCount: 180,
    type: 'özet',
    coverColor: '#2563EB',
    relevantTopics: [],
  },
];

const matTytVideos = (topicId: string): Video[] => [
  { id: v('mat-tyt', 1), title: 'TYT Matematik Giriş', instructor: 'Hakan Hoca', durationSeconds: 2820, episode: 1, relevantTopics: [topicId] },
  { id: v('mat-tyt', 2), title: 'Sayı Sistemleri', instructor: 'Hakan Hoca', durationSeconds: 3120, episode: 2, relevantTopics: [topicId] },
  { id: v('mat-tyt', 3), title: 'Bölünebilme Kuralları', instructor: 'Hakan Hoca', durationSeconds: 2640, episode: 3, relevantTopics: [topicId] },
  { id: v('mat-tyt', 4), title: 'Kesirler ve Ondalıklar', instructor: 'Hakan Hoca', durationSeconds: 3300, episode: 4, relevantTopics: [topicId] },
  { id: v('mat-tyt', 5), title: 'Denklem Çözme', instructor: 'Kemal Hoca', durationSeconds: 2700, episode: 5, relevantTopics: [topicId] },
  { id: v('mat-tyt', 6), title: 'Problemler', instructor: 'Kemal Hoca', durationSeconds: 3600, episode: 6, relevantTopics: [topicId] },
  { id: v('mat-tyt', 7), title: 'Kümeler ve Fonksiyonlar', instructor: 'Kemal Hoca', durationSeconds: 3000, episode: 7, relevantTopics: [topicId] },
  { id: v('mat-tyt', 8), title: 'Polinomlar', instructor: 'Hakan Hoca', durationSeconds: 2880, episode: 8, relevantTopics: [topicId] },
];

const MAT_TYT_TOPICS: Topic[] = [
  {
    id: 'mat-tyt-t1', name: 'Temel Kavramlar',
    subTopics: [
      { id: 'mat-tyt-t1-s1', name: 'Doğal Sayılar', completed: false },
      { id: 'mat-tyt-t1-s2', name: 'Tam Sayılar', completed: false },
      { id: 'mat-tyt-t1-s3', name: 'Asal Sayılar', completed: false },
      { id: 'mat-tyt-t1-s4', name: 'Çift-Tek Sayılar', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t1'),
  },
  {
    id: 'mat-tyt-t2', name: 'Sayı Basamakları',
    subTopics: [
      { id: 'mat-tyt-t2-s1', name: 'Basamak Değeri', completed: false },
      { id: 'mat-tyt-t2-s2', name: 'Rakam Toplamı', completed: false },
      { id: 'mat-tyt-t2-s3', name: 'Basamak Problemleri', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t2'),
  },
  {
    id: 'mat-tyt-t3', name: 'Bölünebilme Kuralları',
    subTopics: [
      { id: 'mat-tyt-t3-s1', name: '2, 4, 8 ile Bölünme', completed: false },
      { id: 'mat-tyt-t3-s2', name: '3 ve 9 ile Bölünme', completed: false },
      { id: 'mat-tyt-t3-s3', name: '5 ve 25 ile Bölünme', completed: false },
      { id: 'mat-tyt-t3-s4', name: '7 ve 11 ile Bölünme', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t3'),
  },
  {
    id: 'mat-tyt-t4', name: 'EBOB - EKOK',
    subTopics: [
      { id: 'mat-tyt-t4-s1', name: 'En Büyük Ortak Bölen', completed: false },
      { id: 'mat-tyt-t4-s2', name: 'En Küçük Ortak Kat', completed: false },
      { id: 'mat-tyt-t4-s3', name: 'EBOB-EKOK Problemleri', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t4'),
  },
  {
    id: 'mat-tyt-t5', name: 'Ondalık ve Kesirli Sayılar',
    subTopics: [
      { id: 'mat-tyt-t5-s1', name: 'Kesir Türleri', completed: false },
      { id: 'mat-tyt-t5-s2', name: 'Kesirlerle İşlemler', completed: false },
      { id: 'mat-tyt-t5-s3', name: 'Ondalık Kesirler', completed: false },
      { id: 'mat-tyt-t5-s4', name: 'Karışık İşlemler', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t5'),
  },
  {
    id: 'mat-tyt-t6', name: 'Rasyonel Sayılar',
    subTopics: [
      { id: 'mat-tyt-t6-s1', name: 'Rasyonel Sayı Tanımı', completed: false },
      { id: 'mat-tyt-t6-s2', name: 'Sayı Doğrusunda Rasyoneller', completed: false },
      { id: 'mat-tyt-t6-s3', name: 'Rasyonellerle İşlemler', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t6'),
  },
  {
    id: 'mat-tyt-t7', name: 'Basit Eşitsizlikler',
    subTopics: [
      { id: 'mat-tyt-t7-s1', name: 'Eşitsizlik Özellikleri', completed: false },
      { id: 'mat-tyt-t7-s2', name: 'Birinci Dereceden Eşitsizlik', completed: false },
      { id: 'mat-tyt-t7-s3', name: 'Eşitsizlik Sistemleri', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t7'),
  },
  {
    id: 'mat-tyt-t8', name: 'Mutlak Değer',
    subTopics: [
      { id: 'mat-tyt-t8-s1', name: 'Mutlak Değer Tanımı', completed: false },
      { id: 'mat-tyt-t8-s2', name: 'Mutlak Değer Denklemleri', completed: false },
      { id: 'mat-tyt-t8-s3', name: 'Mutlak Değer Eşitsizlikleri', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t8'),
  },
  {
    id: 'mat-tyt-t9', name: 'Üslü Sayılar',
    subTopics: [
      { id: 'mat-tyt-t9-s1', name: 'Üs Kuralları', completed: false },
      { id: 'mat-tyt-t9-s2', name: 'Negatif Üsler', completed: false },
      { id: 'mat-tyt-t9-s3', name: 'Ondalık Üsler', completed: false },
      { id: 'mat-tyt-t9-s4', name: 'Büyük Sayı Hesapları', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t9'),
  },
  {
    id: 'mat-tyt-t10', name: 'Köklü Sayılar',
    subTopics: [
      { id: 'mat-tyt-t10-s1', name: 'Karekök Tanımı', completed: false },
      { id: 'mat-tyt-t10-s2', name: 'Köklü İfadelerin Sadeleştirilmesi', completed: false },
      { id: 'mat-tyt-t10-s3', name: 'Köklü İfadelerle İşlemler', completed: false },
      { id: 'mat-tyt-t10-s4', name: 'Rasyonelleştirme', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t10'),
  },
  {
    id: 'mat-tyt-t11', name: 'Çarpanlara Ayırma',
    subTopics: [
      { id: 'mat-tyt-t11-s1', name: 'Ortak Çarpan', completed: false },
      { id: 'mat-tyt-t11-s2', name: 'Gruplandırma', completed: false },
      { id: 'mat-tyt-t11-s3', name: 'Özdeşliklerle Çarpanlara Ayırma', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t11'),
  },
  {
    id: 'mat-tyt-t12', name: 'Oran ve Orantı',
    subTopics: [
      { id: 'mat-tyt-t12-s1', name: 'Oran Kavramı', completed: false },
      { id: 'mat-tyt-t12-s2', name: 'Doğru Orantı', completed: false },
      { id: 'mat-tyt-t12-s3', name: 'Ters Orantı', completed: false },
      { id: 'mat-tyt-t12-s4', name: 'Karışım Problemleri', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t12'),
  },
  {
    id: 'mat-tyt-t13', name: 'Denklemler',
    subTopics: [
      { id: 'mat-tyt-t13-s1', name: 'Birinci Dereceden Denklemler', completed: false },
      { id: 'mat-tyt-t13-s2', name: 'İki Bilinmeyenli Sistemler', completed: false },
      { id: 'mat-tyt-t13-s3', name: 'Kesirli Denklemler', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t13'),
  },
  {
    id: 'mat-tyt-t14', name: 'Problemler',
    subTopics: [
      { id: 'mat-tyt-t14-s1', name: 'Yaş Problemleri', completed: false },
      { id: 'mat-tyt-t14-s2', name: 'İş Problemleri', completed: false },
      { id: 'mat-tyt-t14-s3', name: 'Hareket Problemleri', completed: false },
      { id: 'mat-tyt-t14-s4', name: 'Yüzde-Faiz Problemleri', completed: false },
      { id: 'mat-tyt-t14-s5', name: 'Sayı Problemleri', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t14'),
  },
  {
    id: 'mat-tyt-t15', name: 'Kümeler',
    subTopics: [
      { id: 'mat-tyt-t15-s1', name: 'Küme Tanımı ve Gösterimi', completed: false },
      { id: 'mat-tyt-t15-s2', name: 'Küme İşlemleri', completed: false },
      { id: 'mat-tyt-t15-s3', name: 'Venn Şeması', completed: false },
      { id: 'mat-tyt-t15-s4', name: 'Denklik ve Eşit Kümeler', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t15'),
  },
  {
    id: 'mat-tyt-t16', name: 'Fonksiyonlar',
    subTopics: [
      { id: 'mat-tyt-t16-s1', name: 'Fonksiyon Tanımı', completed: false },
      { id: 'mat-tyt-t16-s2', name: 'Bire-Bir ve Örten Fonksiyonlar', completed: false },
      { id: 'mat-tyt-t16-s3', name: 'Bileşke Fonksiyon', completed: false },
      { id: 'mat-tyt-t16-s4', name: 'Ters Fonksiyon', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t16'),
  },
  {
    id: 'mat-tyt-t17', name: 'Polinomlar',
    subTopics: [
      { id: 'mat-tyt-t17-s1', name: 'Polinom Tanımı', completed: false },
      { id: 'mat-tyt-t17-s2', name: 'Polinom İşlemleri', completed: false },
      { id: 'mat-tyt-t17-s3', name: 'Kalan Teoremi', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t17'),
  },
  {
    id: 'mat-tyt-t18', name: '2. Dereceden Denklemler',
    subTopics: [
      { id: 'mat-tyt-t18-s1', name: 'Diskriminant', completed: false },
      { id: 'mat-tyt-t18-s2', name: 'Köklerin Özellikleri', completed: false },
      { id: 'mat-tyt-t18-s3', name: 'Parabol Grafiği', completed: false },
      { id: 'mat-tyt-t18-s4', name: '2. Dereceden Eşitsizlik', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t18'),
  },
  {
    id: 'mat-tyt-t19', name: 'Modüler Aritmetik',
    subTopics: [
      { id: 'mat-tyt-t19-s1', name: 'Mod Tanımı', completed: false },
      { id: 'mat-tyt-t19-s2', name: 'Saatlik Aritmetik', completed: false },
      { id: 'mat-tyt-t19-s3', name: 'Mod Uygulamaları', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t19'),
  },
  {
    id: 'mat-tyt-t20', name: 'Permütasyon',
    subTopics: [
      { id: 'mat-tyt-t20-s1', name: 'Temel Sayma', completed: false },
      { id: 'mat-tyt-t20-s2', name: 'Permütasyon Formülü', completed: false },
      { id: 'mat-tyt-t20-s3', name: 'Kombinasyon', completed: false },
      { id: 'mat-tyt-t20-s4', name: 'Binom Açılımı', completed: false },
    ],
    books: matTytBooks,
    videos: matTytVideos('mat-tyt-t20'),
  },
];

// ── MATEMATİK AYT ─────────────────────────────────────────────────────────────

const matAytBooks: Book[] = [
  {
    id: b('mat-ayt', 1),
    title: 'Karaağaç AYT Matematik',
    publisher: 'Karaağaç Yayınları',
    pageCount: 560,
    type: 'konu',
    coverColor: '#4338CA',
    relevantTopics: [],
  },
  {
    id: b('mat-ayt', 2),
    title: 'Hız ve Renk AYT Matematik',
    publisher: 'Hız ve Renk Yayınları',
    pageCount: 480,
    type: 'soru',
    coverColor: '#6D28D9',
    relevantTopics: [],
  },
  {
    id: b('mat-ayt', 3),
    title: 'Supara Matematik',
    publisher: 'Supara Yayınları',
    pageCount: 220,
    type: 'özet',
    coverColor: '#1D4ED8',
    relevantTopics: [],
  },
];

const matAytVideos = (topicId: string): Video[] => [
  { id: v('mat-ayt', 1), title: 'Fonksiyonlar ve Grafik', instructor: 'Hakan Hoca', durationSeconds: 3600, episode: 1, relevantTopics: [topicId] },
  { id: v('mat-ayt', 2), title: 'Logaritma Temelleri', instructor: 'Hakan Hoca', durationSeconds: 3240, episode: 2, relevantTopics: [topicId] },
  { id: v('mat-ayt', 3), title: 'Türev Kuralları', instructor: 'Hakan Hoca', durationSeconds: 4200, episode: 3, relevantTopics: [topicId] },
  { id: v('mat-ayt', 4), title: 'İntegral Teknikleri', instructor: 'Hakan Hoca', durationSeconds: 4500, episode: 4, relevantTopics: [topicId] },
  { id: v('mat-ayt', 5), title: 'Diziler', instructor: 'Matematik TV', durationSeconds: 3300, episode: 5, relevantTopics: [topicId] },
  { id: v('mat-ayt', 6), title: 'Limit ve Süreklilik', instructor: 'Matematik TV', durationSeconds: 3000, episode: 6, relevantTopics: [topicId] },
  { id: v('mat-ayt', 7), title: 'Analitik Geometri', instructor: 'Matematik TV', durationSeconds: 3900, episode: 7, relevantTopics: [topicId] },
  { id: v('mat-ayt', 8), title: 'Trigonometri', instructor: 'Matematik TV', durationSeconds: 4200, episode: 8, relevantTopics: [topicId] },
  { id: v('mat-ayt', 9), title: 'Matrisler', instructor: 'Hakan Hoca', durationSeconds: 2700, episode: 9, relevantTopics: [topicId] },
  { id: v('mat-ayt', 10), title: 'Kompleks Sayılar', instructor: 'Hakan Hoca', durationSeconds: 2400, episode: 10, relevantTopics: [topicId] },
];

const MAT_AYT_TOPICS: Topic[] = [
  { id: 'mat-ayt-t1', name: 'Fonksiyonlar', subTopics: [{ id: 'mat-ayt-t1-s1', name: 'Reel Fonksiyonlar', completed: false }, { id: 'mat-ayt-t1-s2', name: 'Bileşke Fonksiyon', completed: false }, { id: 'mat-ayt-t1-s3', name: 'Ters Fonksiyon', completed: false }, { id: 'mat-ayt-t1-s4', name: 'Fonksiyon Grafikleri', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t1') },
  { id: 'mat-ayt-t2', name: 'Logaritma', subTopics: [{ id: 'mat-ayt-t2-s1', name: 'Log Tanımı ve Özellikleri', completed: false }, { id: 'mat-ayt-t2-s2', name: 'Log Denklemleri', completed: false }, { id: 'mat-ayt-t2-s3', name: 'Log Eşitsizlikleri', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t2') },
  { id: 'mat-ayt-t3', name: 'Türev', subTopics: [{ id: 'mat-ayt-t3-s1', name: 'Türev Tanımı', completed: false }, { id: 'mat-ayt-t3-s2', name: 'Türev Alma Kuralları', completed: false }, { id: 'mat-ayt-t3-s3', name: 'Zincir Kuralı', completed: false }, { id: 'mat-ayt-t3-s4', name: 'Uygulamalar (Teğet, Ekstremum)', completed: false }, { id: 'mat-ayt-t3-s5', name: 'L\'Hôpital Kuralı', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t3') },
  { id: 'mat-ayt-t4', name: 'İntegral', subTopics: [{ id: 'mat-ayt-t4-s1', name: 'Belirsiz İntegral', completed: false }, { id: 'mat-ayt-t4-s2', name: 'Belirli İntegral', completed: false }, { id: 'mat-ayt-t4-s3', name: 'Alan Hesabı', completed: false }, { id: 'mat-ayt-t4-s4', name: 'Parçalı İntegral', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t4') },
  { id: 'mat-ayt-t5', name: 'Diziler', subTopics: [{ id: 'mat-ayt-t5-s1', name: 'Aritmetik Dizi', completed: false }, { id: 'mat-ayt-t5-s2', name: 'Geometrik Dizi', completed: false }, { id: 'mat-ayt-t5-s3', name: 'Dizi Problemleri', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t5') },
  { id: 'mat-ayt-t6', name: 'Limit', subTopics: [{ id: 'mat-ayt-t6-s1', name: 'Limit Kavramı', completed: false }, { id: 'mat-ayt-t6-s2', name: 'Limit Özellikleri', completed: false }, { id: 'mat-ayt-t6-s3', name: 'Süreklilik', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t6') },
  { id: 'mat-ayt-t7', name: 'Kombinasyon ve Olasılık', subTopics: [{ id: 'mat-ayt-t7-s1', name: 'Sayma Prensipleri', completed: false }, { id: 'mat-ayt-t7-s2', name: 'Permütasyon', completed: false }, { id: 'mat-ayt-t7-s3', name: 'Kombinasyon', completed: false }, { id: 'mat-ayt-t7-s4', name: 'Olasılık Hesabı', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t7') },
  { id: 'mat-ayt-t8', name: 'Kompleks Sayılar', subTopics: [{ id: 'mat-ayt-t8-s1', name: 'Kompleks Sayı Tanımı', completed: false }, { id: 'mat-ayt-t8-s2', name: 'Kompleks Sayılarla İşlemler', completed: false }, { id: 'mat-ayt-t8-s3', name: 'Eşlenik ve Modül', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t8') },
  { id: 'mat-ayt-t9', name: 'Matrisler ve Determinantlar', subTopics: [{ id: 'mat-ayt-t9-s1', name: 'Matris Tanımı', completed: false }, { id: 'mat-ayt-t9-s2', name: 'Matris İşlemleri', completed: false }, { id: 'mat-ayt-t9-s3', name: 'Determinant', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t9') },
  { id: 'mat-ayt-t10', name: 'Vektörler', subTopics: [{ id: 'mat-ayt-t10-s1', name: 'Vektör Tanımı', completed: false }, { id: 'mat-ayt-t10-s2', name: 'Vektör İşlemleri', completed: false }, { id: 'mat-ayt-t10-s3', name: 'Nokta Çarpım', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t10') },
  { id: 'mat-ayt-t11', name: 'Analitik Geometri', subTopics: [{ id: 'mat-ayt-t11-s1', name: 'Koordinat Sistemi', completed: false }, { id: 'mat-ayt-t11-s2', name: 'Doğru Denklemi', completed: false }, { id: 'mat-ayt-t11-s3', name: 'İki Doğrunun Durumu', completed: false }, { id: 'mat-ayt-t11-s4', name: 'Dönüşümler', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t11') },
  { id: 'mat-ayt-t12', name: 'Çemberler', subTopics: [{ id: 'mat-ayt-t12-s1', name: 'Çember Denklemi', completed: false }, { id: 'mat-ayt-t12-s2', name: 'Teğet Doğrusu', completed: false }, { id: 'mat-ayt-t12-s3', name: 'İki Çemberin Durumu', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t12') },
  { id: 'mat-ayt-t13', name: 'Trigonometri', subTopics: [{ id: 'mat-ayt-t13-s1', name: 'Trigonometrik Fonksiyonlar', completed: false }, { id: 'mat-ayt-t13-s2', name: 'Trigonometrik Denklemler', completed: false }, { id: 'mat-ayt-t13-s3', name: 'Sinüs-Kosinüs Teoremi', completed: false }, { id: 'mat-ayt-t13-s4', name: 'Toplam-Fark Formülleri', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t13') },
  { id: 'mat-ayt-t14', name: 'Konikler (Elips, Hiperbol, Parabol)', subTopics: [{ id: 'mat-ayt-t14-s1', name: 'Parabol', completed: false }, { id: 'mat-ayt-t14-s2', name: 'Elips', completed: false }, { id: 'mat-ayt-t14-s3', name: 'Hiperbol', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t14') },
  { id: 'mat-ayt-t15', name: 'İspat Yöntemleri', subTopics: [{ id: 'mat-ayt-t15-s1', name: 'Doğrudan İspat', completed: false }, { id: 'mat-ayt-t15-s2', name: 'Tümevarım', completed: false }, { id: 'mat-ayt-t15-s3', name: 'Çelişkiyle İspat', completed: false }], books: matAytBooks, videos: matAytVideos('mat-ayt-t15') },
];

// ── FİZİK AYT ─────────────────────────────────────────────────────────────────

const fizikBooks: Book[] = [
  { id: b('fizik', 1), title: 'Palme AYT Fizik', publisher: 'Palme Yayınları', pageCount: 480, type: 'konu', coverColor: '#0284C7', relevantTopics: [] },
  { id: b('fizik', 2), title: 'Çap Fizik AYT', publisher: 'Çap Yayınları', pageCount: 440, type: 'soru', coverColor: '#0369A1', relevantTopics: [] },
  { id: b('fizik', 3), title: 'Sınav Kitabevi AYT Fizik', publisher: 'Sınav Kitabevi', pageCount: 200, type: 'özet', coverColor: '#075985', relevantTopics: [] },
];

const fizikVideos = (topicId: string): Video[] => [
  { id: v('fizik', 1), title: 'Fizik Bilimine Giriş', instructor: 'Kemal Hoca', durationSeconds: 2700, episode: 1, relevantTopics: [topicId] },
  { id: v('fizik', 2), title: 'Hareket ve Kinematik', instructor: 'Kemal Hoca', durationSeconds: 3600, episode: 2, relevantTopics: [topicId] },
  { id: v('fizik', 3), title: 'Newton Yasaları', instructor: 'Kemal Hoca', durationSeconds: 4200, episode: 3, relevantTopics: [topicId] },
  { id: v('fizik', 4), title: 'Enerji ve Güç', instructor: 'Fizik TV', durationSeconds: 3300, episode: 4, relevantTopics: [topicId] },
  { id: v('fizik', 5), title: 'Elektrostatik', instructor: 'Fizik TV', durationSeconds: 3900, episode: 5, relevantTopics: [topicId] },
  { id: v('fizik', 6), title: 'Elektrik Devreleri', instructor: 'Fizik TV', durationSeconds: 4500, episode: 6, relevantTopics: [topicId] },
  { id: v('fizik', 7), title: 'Dalgalar ve Optik', instructor: 'Kemal Hoca', durationSeconds: 3600, episode: 7, relevantTopics: [topicId] },
];

const FIZIK_TOPICS: Topic[] = [
  { id: 'fizik-t1', name: 'Fizik Bilimine Giriş', subTopics: [{ id: 'fizik-t1-s1', name: 'Ölçme ve Birimler', completed: false }, { id: 'fizik-t1-s2', name: 'Vektörler', completed: false }, { id: 'fizik-t1-s3', name: 'Boyut Analizi', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t1') },
  { id: 'fizik-t2', name: 'Madde ve Özellikleri', subTopics: [{ id: 'fizik-t2-s1', name: 'Katı Cisimlerin Özellikleri', completed: false }, { id: 'fizik-t2-s2', name: 'Sıvı Basıncı', completed: false }, { id: 'fizik-t2-s3', name: 'Yoğunluk ve Kaldırma Kuvveti', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t2') },
  { id: 'fizik-t3', name: 'Hareket (Kinematik)', subTopics: [{ id: 'fizik-t3-s1', name: 'Konum, Hız, İvme', completed: false }, { id: 'fizik-t3-s2', name: 'Düzgün Hareket', completed: false }, { id: 'fizik-t3-s3', name: 'Düzgün İvmeli Hareket', completed: false }, { id: 'fizik-t3-s4', name: 'Serbest Düşme', completed: false }, { id: 'fizik-t3-s5', name: 'Eğik Atış', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t3') },
  { id: 'fizik-t4', name: 'Newton Yasaları', subTopics: [{ id: 'fizik-t4-s1', name: '1. Yasa (Eylemsizlik)', completed: false }, { id: 'fizik-t4-s2', name: '2. Yasa (F=ma)', completed: false }, { id: 'fizik-t4-s3', name: '3. Yasa (Etki-Tepki)', completed: false }, { id: 'fizik-t4-s4', name: 'Sürtünme Kuvveti', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t4') },
  { id: 'fizik-t5', name: 'İş, Güç, Enerji', subTopics: [{ id: 'fizik-t5-s1', name: 'İş Kavramı', completed: false }, { id: 'fizik-t5-s2', name: 'Kinetik ve Potansiyel Enerji', completed: false }, { id: 'fizik-t5-s3', name: 'Enerjinin Korunumu', completed: false }, { id: 'fizik-t5-s4', name: 'Güç', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t5') },
  { id: 'fizik-t6', name: 'Momentum ve Çarpışma', subTopics: [{ id: 'fizik-t6-s1', name: 'Momentum Kavramı', completed: false }, { id: 'fizik-t6-s2', name: 'Momentumun Korunumu', completed: false }, { id: 'fizik-t6-s3', name: 'Esnek ve Esnek Olmayan Çarpışma', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t6') },
  { id: 'fizik-t7', name: 'Isı ve Sıcaklık', subTopics: [{ id: 'fizik-t7-s1', name: 'Sıcaklık Ölçeği', completed: false }, { id: 'fizik-t7-s2', name: 'Isı Alışverişi', completed: false }, { id: 'fizik-t7-s3', name: 'Hal Değişimleri', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t7') },
  { id: 'fizik-t8', name: 'Elektrostatik', subTopics: [{ id: 'fizik-t8-s1', name: 'Elektrik Yükü', completed: false }, { id: 'fizik-t8-s2', name: 'Coulomb Yasası', completed: false }, { id: 'fizik-t8-s3', name: 'Elektrik Alan', completed: false }, { id: 'fizik-t8-s4', name: 'Elektrik Potansiyel', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t8') },
  { id: 'fizik-t9', name: 'Elektrik Akımı', subTopics: [{ id: 'fizik-t9-s1', name: 'Ohm Yasası', completed: false }, { id: 'fizik-t9-s2', name: 'Seri ve Paralel Bağlantı', completed: false }, { id: 'fizik-t9-s3', name: 'Kirchhoff Yasaları', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t9') },
  { id: 'fizik-t10', name: 'Manyetizma', subTopics: [{ id: 'fizik-t10-s1', name: 'Manyetik Alan', completed: false }, { id: 'fizik-t10-s2', name: 'Ampere Yasası', completed: false }, { id: 'fizik-t10-s3', name: 'Elektromanyetik İndüksiyon', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t10') },
  { id: 'fizik-t11', name: 'Dalgalar', subTopics: [{ id: 'fizik-t11-s1', name: 'Dalga Özellikleri', completed: false }, { id: 'fizik-t11-s2', name: 'Ses Dalgaları', completed: false }, { id: 'fizik-t11-s3', name: 'Girişim ve Kırınım', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t11') },
  { id: 'fizik-t12', name: 'Optik', subTopics: [{ id: 'fizik-t12-s1', name: 'Işığın Yansıması', completed: false }, { id: 'fizik-t12-s2', name: 'Işığın Kırılması', completed: false }, { id: 'fizik-t12-s3', name: 'Mercekler ve Aynalar', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t12') },
  { id: 'fizik-t13', name: 'Modern Fizik', subTopics: [{ id: 'fizik-t13-s1', name: 'Özel Görelilik', completed: false }, { id: 'fizik-t13-s2', name: 'Fotoelektrik Etki', completed: false }, { id: 'fizik-t13-s3', name: 'Dalga-Parçacık İkilemi', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t13') },
  { id: 'fizik-t14', name: 'Atom ve Nükleer Fizik', subTopics: [{ id: 'fizik-t14-s1', name: 'Atom Modelleri', completed: false }, { id: 'fizik-t14-s2', name: 'Radyoaktivite', completed: false }, { id: 'fizik-t14-s3', name: 'Nükleer Tepkimeler', completed: false }], books: fizikBooks, videos: fizikVideos('fizik-t14') },
];

// ── KİMYA AYT ─────────────────────────────────────────────────────────────────

const kimyaBooks: Book[] = [
  { id: b('kimya', 1), title: 'Palme AYT Kimya', publisher: 'Palme Yayınları', pageCount: 460, type: 'konu', coverColor: '#059669', relevantTopics: [] },
  { id: b('kimya', 2), title: 'Martı Kimya AYT', publisher: 'Martı Yayınları', pageCount: 400, type: 'soru', coverColor: '#047857', relevantTopics: [] },
  { id: b('kimya', 3), title: 'Birey AYT Kimya', publisher: 'Birey Yayınları', pageCount: 190, type: 'özet', coverColor: '#065F46', relevantTopics: [] },
];

const kimyaVideos = (topicId: string): Video[] => [
  { id: v('kimya', 1), title: 'Madde ve Sınıflandırma', instructor: 'Kimya Hoca', durationSeconds: 2880, episode: 1, relevantTopics: [topicId] },
  { id: v('kimya', 2), title: 'Atom Yapısı', instructor: 'Kimya Hoca', durationSeconds: 3300, episode: 2, relevantTopics: [topicId] },
  { id: v('kimya', 3), title: 'Kimyasal Bağlar', instructor: 'Kimya Hoca', durationSeconds: 3600, episode: 3, relevantTopics: [topicId] },
  { id: v('kimya', 4), title: 'Mol Hesapları', instructor: 'Kimya Hoca', durationSeconds: 3000, episode: 4, relevantTopics: [topicId] },
  { id: v('kimya', 5), title: 'Asit-Baz Dengeleri', instructor: 'Kimya Hoca', durationSeconds: 3900, episode: 5, relevantTopics: [topicId] },
  { id: v('kimya', 6), title: 'Organik Kimya Giriş', instructor: 'Kimya Hoca', durationSeconds: 4500, episode: 6, relevantTopics: [topicId] },
];

const KIMYA_TOPICS: Topic[] = [
  { id: 'kimya-t1', name: 'Maddenin Sınıflandırılması', subTopics: [{ id: 'kimya-t1-s1', name: 'Saf Madde ve Karışım', completed: false }, { id: 'kimya-t1-s2', name: 'Element ve Bileşik', completed: false }, { id: 'kimya-t1-s3', name: 'Fiziksel ve Kimyasal Değişim', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t1') },
  { id: 'kimya-t2', name: 'Atom ve Periyodik Sistem', subTopics: [{ id: 'kimya-t2-s1', name: 'Atom Yapısı', completed: false }, { id: 'kimya-t2-s2', name: 'Elektron Dizilimi', completed: false }, { id: 'kimya-t2-s3', name: 'Periyodik Özellikler', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t2') },
  { id: 'kimya-t3', name: 'Kimyasal Bağlar', subTopics: [{ id: 'kimya-t3-s1', name: 'İyonik Bağ', completed: false }, { id: 'kimya-t3-s2', name: 'Kovalent Bağ', completed: false }, { id: 'kimya-t3-s3', name: 'Metalik Bağ', completed: false }, { id: 'kimya-t3-s4', name: 'Moleküller Arası Kuvvetler', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t3') },
  { id: 'kimya-t4', name: 'Mol Kavramı', subTopics: [{ id: 'kimya-t4-s1', name: 'Mol Kütlesi', completed: false }, { id: 'kimya-t4-s2', name: 'Molar Hacim', completed: false }, { id: 'kimya-t4-s3', name: 'Kimyasal Hesaplamalar', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t4') },
  { id: 'kimya-t5', name: 'Asit-Baz', subTopics: [{ id: 'kimya-t5-s1', name: 'Arrhenius Asit-Baz', completed: false }, { id: 'kimya-t5-s2', name: 'Brønsted-Lowry', completed: false }, { id: 'kimya-t5-s3', name: 'pH Hesapları', completed: false }, { id: 'kimya-t5-s4', name: 'Tampon Çözeltiler', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t5') },
  { id: 'kimya-t6', name: 'Kimyasal Tepkimeler', subTopics: [{ id: 'kimya-t6-s1', name: 'Denklem Denkleştirme', completed: false }, { id: 'kimya-t6-s2', name: 'Stokiyometri', completed: false }, { id: 'kimya-t6-s3', name: 'Sınır Reaktif', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t6') },
  { id: 'kimya-t7', name: 'Çözeltiler', subTopics: [{ id: 'kimya-t7-s1', name: 'Çözünürlük', completed: false }, { id: 'kimya-t7-s2', name: 'Derişim Hesapları', completed: false }, { id: 'kimya-t7-s3', name: 'Koligatif Özellikler', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t7') },
  { id: 'kimya-t8', name: 'Kimyasal Denge', subTopics: [{ id: 'kimya-t8-s1', name: 'Denge Sabiti', completed: false }, { id: 'kimya-t8-s2', name: 'Le Chatelier İlkesi', completed: false }, { id: 'kimya-t8-s3', name: 'Çözünürlük Dengesi', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t8') },
  { id: 'kimya-t9', name: 'Elektrokimya', subTopics: [{ id: 'kimya-t9-s1', name: 'Yükseltgenme-İndirgenme', completed: false }, { id: 'kimya-t9-s2', name: 'Galvanik Pil', completed: false }, { id: 'kimya-t9-s3', name: 'Elektroliz', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t9') },
  { id: 'kimya-t10', name: 'Organik Kimya', subTopics: [{ id: 'kimya-t10-s1', name: 'Hidrokarbonlar', completed: false }, { id: 'kimya-t10-s2', name: 'Fonksiyonel Gruplar', completed: false }, { id: 'kimya-t10-s3', name: 'İzomeri', completed: false }, { id: 'kimya-t10-s4', name: 'Organik Tepkimeler', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t10') },
  { id: 'kimya-t11', name: 'Termokimya', subTopics: [{ id: 'kimya-t11-s1', name: 'Entalpi', completed: false }, { id: 'kimya-t11-s2', name: 'Hess Yasası', completed: false }, { id: 'kimya-t11-s3', name: 'Entropi ve Serbest Enerji', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t11') },
  { id: 'kimya-t12', name: 'Polimer ve Malzeme', subTopics: [{ id: 'kimya-t12-s1', name: 'Polimer Türleri', completed: false }, { id: 'kimya-t12-s2', name: 'Plastikler', completed: false }, { id: 'kimya-t12-s3', name: 'Biyomoleküller', completed: false }], books: kimyaBooks, videos: kimyaVideos('kimya-t12') },
];

// ── BİYOLOJİ AYT ─────────────────────────────────────────────────────────────

const biyoBooks: Book[] = [
  { id: b('biyo', 1), title: 'Çap AYT Biyoloji', publisher: 'Çap Yayınları', pageCount: 440, type: 'konu', coverColor: '#D97706', relevantTopics: [] },
  { id: b('biyo', 2), title: 'Orijin Biyoloji AYT', publisher: 'Orijin Yayınları', pageCount: 380, type: 'soru', coverColor: '#B45309', relevantTopics: [] },
  { id: b('biyo', 3), title: 'FDD Biyoloji Özet', publisher: 'FDD Yayınları', pageCount: 170, type: 'özet', coverColor: '#92400E', relevantTopics: [] },
];

const biyoVideos = (topicId: string): Video[] => [
  { id: v('biyo', 1), title: 'Hücre Yapısı ve Organeller', instructor: 'Biyoloji Hoca', durationSeconds: 3900, episode: 1, relevantTopics: [topicId] },
  { id: v('biyo', 2), title: 'Hücre Bölünmeleri', instructor: 'Biyoloji Hoca', durationSeconds: 4200, episode: 2, relevantTopics: [topicId] },
  { id: v('biyo', 3), title: 'Kalıtım Problemleri', instructor: 'Biyoloji Hoca', durationSeconds: 4500, episode: 3, relevantTopics: [topicId] },
  { id: v('biyo', 4), title: 'DNA ve Genetik Kod', instructor: 'Biyoloji Hoca', durationSeconds: 3600, episode: 4, relevantTopics: [topicId] },
  { id: v('biyo', 5), title: 'Ekosistem ve Madde Döngüleri', instructor: 'Biyoloji Hoca', durationSeconds: 3300, episode: 5, relevantTopics: [topicId] },
  { id: v('biyo', 6), title: 'İnsan Fizyolojisi', instructor: 'Biyoloji Hoca', durationSeconds: 4800, episode: 6, relevantTopics: [topicId] },
];

const BIYO_TOPICS: Topic[] = [
  { id: 'biyo-t1', name: 'Hücre', subTopics: [{ id: 'biyo-t1-s1', name: 'Prokaryot ve Ökaryot Hücre', completed: false }, { id: 'biyo-t1-s2', name: 'Hücre Organelleri', completed: false }, { id: 'biyo-t1-s3', name: 'Hücre Zarı ve Taşıma', completed: false }, { id: 'biyo-t1-s4', name: 'Hücre İskeleti', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t1') },
  { id: 'biyo-t2', name: 'Hücre Bölünmeleri', subTopics: [{ id: 'biyo-t2-s1', name: 'Mitoz', completed: false }, { id: 'biyo-t2-s2', name: 'Mayoz', completed: false }, { id: 'biyo-t2-s3', name: 'Kanser ve Kontrolsüz Bölünme', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t2') },
  { id: 'biyo-t3', name: 'Kalıtım', subTopics: [{ id: 'biyo-t3-s1', name: 'Mendel Kanunları', completed: false }, { id: 'biyo-t3-s2', name: 'Kan Grupları Kalıtımı', completed: false }, { id: 'biyo-t3-s3', name: 'Eşeye Bağlı Kalıtım', completed: false }, { id: 'biyo-t3-s4', name: 'Sayısal Genetik', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t3') },
  { id: 'biyo-t4', name: 'DNA-RNA ve Protein Sentezi', subTopics: [{ id: 'biyo-t4-s1', name: 'DNA Yapısı ve Replikasyon', completed: false }, { id: 'biyo-t4-s2', name: 'Transkripsiyon', completed: false }, { id: 'biyo-t4-s3', name: 'Translasyon', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t4') },
  { id: 'biyo-t5', name: 'Evrim', subTopics: [{ id: 'biyo-t5-s1', name: 'Darwin Kuramı', completed: false }, { id: 'biyo-t5-s2', name: 'Doğal Seçilim', completed: false }, { id: 'biyo-t5-s3', name: 'Türleşme', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t5') },
  { id: 'biyo-t6', name: 'Ekosistem ve Ekoloji', subTopics: [{ id: 'biyo-t6-s1', name: 'Besin Zincirleri', completed: false }, { id: 'biyo-t6-s2', name: 'Madde Döngüleri', completed: false }, { id: 'biyo-t6-s3', name: 'Popülasyon Ekolojisi', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t6') },
  { id: 'biyo-t7', name: 'Bitki Biyolojisi', subTopics: [{ id: 'biyo-t7-s1', name: 'Fotosentez', completed: false }, { id: 'biyo-t7-s2', name: 'Solunum', completed: false }, { id: 'biyo-t7-s3', name: 'Büyüme ve Gelişme', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t7') },
  { id: 'biyo-t8', name: 'İnsan Fizyolojisi', subTopics: [{ id: 'biyo-t8-s1', name: 'Sindirim Sistemi', completed: false }, { id: 'biyo-t8-s2', name: 'Dolaşım Sistemi', completed: false }, { id: 'biyo-t8-s3', name: 'Solunum Sistemi', completed: false }, { id: 'biyo-t8-s4', name: 'Boşaltım Sistemi', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t8') },
  { id: 'biyo-t9', name: 'Sinir Sistemi', subTopics: [{ id: 'biyo-t9-s1', name: 'Nöron Yapısı', completed: false }, { id: 'biyo-t9-s2', name: 'Sinaptik İletim', completed: false }, { id: 'biyo-t9-s3', name: 'Merkezi Sinir Sistemi', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t9') },
  { id: 'biyo-t10', name: 'Endokrin Sistem', subTopics: [{ id: 'biyo-t10-s1', name: 'Hormonlar', completed: false }, { id: 'biyo-t10-s2', name: 'Hormon-Hedef Organ', completed: false }, { id: 'biyo-t10-s3', name: 'Geri Bildirim Mekanizmaları', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t10') },
  { id: 'biyo-t11', name: 'Bağışıklık Sistemi', subTopics: [{ id: 'biyo-t11-s1', name: 'Özgün Olmayan Savunma', completed: false }, { id: 'biyo-t11-s2', name: 'Antijen-Antikor', completed: false }, { id: 'biyo-t11-s3', name: 'Aşı ve Serum', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t11') },
  { id: 'biyo-t12', name: 'Üreme ve Gelişim', subTopics: [{ id: 'biyo-t12-s1', name: 'Üreme Sistemi', completed: false }, { id: 'biyo-t12-s2', name: 'Döllenme ve Embriyonik Gelişim', completed: false }, { id: 'biyo-t12-s3', name: 'İnsanda Üreme Sağlığı', completed: false }], books: biyoBooks, videos: biyoVideos('biyo-t12') },
];

// ── TÜRKÇE TYT ────────────────────────────────────────────────────────────────

const turkceBooksData: Book[] = [
  { id: b('turkce', 1), title: 'Karaağaç TYT Türkçe', publisher: 'Karaağaç Yayınları', pageCount: 380, type: 'konu', coverColor: '#DC2626', relevantTopics: [] },
  { id: b('turkce', 2), title: 'İsem TYT Türkçe', publisher: 'İsem Yayınları', pageCount: 340, type: 'soru', coverColor: '#B91C1C', relevantTopics: [] },
  { id: b('turkce', 3), title: 'AKM Türkçe Özet', publisher: 'AKM Kitap', pageCount: 160, type: 'özet', coverColor: '#991B1B', relevantTopics: [] },
];

const turkcVideos = (topicId: string): Video[] => [
  { id: v('turkce', 1), title: 'Sözcükte Anlam', instructor: 'Türkçe Hoca', durationSeconds: 3000, episode: 1, relevantTopics: [topicId] },
  { id: v('turkce', 2), title: 'Paragraf Çözme Stratejileri', instructor: 'Türkçe Hoca', durationSeconds: 3600, episode: 2, relevantTopics: [topicId] },
  { id: v('turkce', 3), title: 'Dil Bilgisi', instructor: 'Türkçe Hoca', durationSeconds: 2700, episode: 3, relevantTopics: [topicId] },
  { id: v('turkce', 4), title: 'Yazım ve Noktalama', instructor: 'Türkçe Hoca', durationSeconds: 2400, episode: 4, relevantTopics: [topicId] },
  { id: v('turkce', 5), title: 'Anlatım Bozuklukları', instructor: 'Türkçe Hoca', durationSeconds: 2880, episode: 5, relevantTopics: [topicId] },
];

const TURKCE_TOPICS: Topic[] = [
  { id: 'turkce-t1', name: 'Sözcükte Anlam', subTopics: [{ id: 'turkce-t1-s1', name: 'Gerçek ve Mecaz Anlam', completed: false }, { id: 'turkce-t1-s2', name: 'Deyim ve Atasözleri', completed: false }, { id: 'turkce-t1-s3', name: 'Eş-Zıt Anlamlı Sözcükler', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t1') },
  { id: 'turkce-t2', name: 'Cümlede Anlam', subTopics: [{ id: 'turkce-t2-s1', name: 'Cümle Türleri', completed: false }, { id: 'turkce-t2-s2', name: 'Anlam İlişkileri', completed: false }, { id: 'turkce-t2-s3', name: 'Koşul-Neden-Sonuç İlişkisi', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t2') },
  { id: 'turkce-t3', name: 'Paragraf', subTopics: [{ id: 'turkce-t3-s1', name: 'Ana Fikir', completed: false }, { id: 'turkce-t3-s2', name: 'Paragraf Yapısı', completed: false }, { id: 'turkce-t3-s3', name: 'Paragrafta Geçiş', completed: false }, { id: 'turkce-t3-s4', name: 'Boş Bırakılan Cümle', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t3') },
  { id: 'turkce-t4', name: 'Dil Bilgisi', subTopics: [{ id: 'turkce-t4-s1', name: 'Sözcük Türleri', completed: false }, { id: 'turkce-t4-s2', name: 'Yapım Ekleri', completed: false }, { id: 'turkce-t4-s3', name: 'Fiil Çekimi', completed: false }, { id: 'turkce-t4-s4', name: 'Cümle Öğeleri', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t4') },
  { id: 'turkce-t5', name: 'Ses Bilgisi', subTopics: [{ id: 'turkce-t5-s1', name: 'Ses Olayları', completed: false }, { id: 'turkce-t5-s2', name: 'Hece ve Vurgu', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t5') },
  { id: 'turkce-t6', name: 'Yazım Kuralları', subTopics: [{ id: 'turkce-t6-s1', name: 'Büyük Harf Kullanımı', completed: false }, { id: 'turkce-t6-s2', name: 'Birleşik Yazım', completed: false }, { id: 'turkce-t6-s3', name: 'Kısaltma ve Sayılar', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t6') },
  { id: 'turkce-t7', name: 'Noktalama İşaretleri', subTopics: [{ id: 'turkce-t7-s1', name: 'Virgül ve Noktalı Virgül', completed: false }, { id: 'turkce-t7-s2', name: 'Tırnak ve Parantez', completed: false }, { id: 'turkce-t7-s3', name: 'Diğer İşaretler', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t7') },
  { id: 'turkce-t8', name: 'Anlatım Bozuklukları', subTopics: [{ id: 'turkce-t8-s1', name: 'Anlamla İlgili Bozukluklar', completed: false }, { id: 'turkce-t8-s2', name: 'Dil Bilgisiyle İlgili Bozukluklar', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t8') },
  { id: 'turkce-t9', name: 'Edebi Türler', subTopics: [{ id: 'turkce-t9-s1', name: 'Roman-Hikâye', completed: false }, { id: 'turkce-t9-s2', name: 'Deneme-Makale', completed: false }, { id: 'turkce-t9-s3', name: 'Şiir Türleri', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t9') },
  { id: 'turkce-t10', name: 'Şiir Bilgisi', subTopics: [{ id: 'turkce-t10-s1', name: 'Ölçü ve Uyak', completed: false }, { id: 'turkce-t10-s2', name: 'Şiir Türleri', completed: false }, { id: 'turkce-t10-s3', name: 'Edebi Sanatlar', completed: false }], books: turkceBooksData, videos: turkcVideos('turkce-t10') },
];

// ── TARİH (TYT + AYT) ────────────────────────────────────────────────────────

const tarihBooks: Book[] = [
  { id: b('tarih', 1), title: 'Tarih Soru Bankası TYT-AYT', publisher: 'Karaağaç Yayınları', pageCount: 360, type: 'soru', coverColor: '#7C3AED', relevantTopics: [] },
  { id: b('tarih', 2), title: 'AYT Tarih Konu Anlatımı', publisher: 'Palme Yayınları', pageCount: 420, type: 'konu', coverColor: '#6D28D9', relevantTopics: [] },
  { id: b('tarih', 3), title: 'Tarih Özet Kitabı', publisher: 'Son Viraj', pageCount: 150, type: 'özet', coverColor: '#5B21B6', relevantTopics: [] },
];

const tarihVideos = (topicId: string): Video[] => [
  { id: v('tarih', 1), title: 'Türklerin İslamiyet\'i Kabulü', instructor: 'Tarih Hoca', durationSeconds: 3300, episode: 1, relevantTopics: [topicId] },
  { id: v('tarih', 2), title: 'Osmanlı Kuruluş Dönemi', instructor: 'Tarih Hoca', durationSeconds: 3600, episode: 2, relevantTopics: [topicId] },
  { id: v('tarih', 3), title: 'Osmanlı Yükseliş Dönemi', instructor: 'Tarih Hoca', durationSeconds: 4200, episode: 3, relevantTopics: [topicId] },
  { id: v('tarih', 4), title: 'Osmanlı\'nın Çöküşü', instructor: 'Tarih Hoca', durationSeconds: 3900, episode: 4, relevantTopics: [topicId] },
  { id: v('tarih', 5), title: 'Kurtuluş Savaşı', instructor: 'Tarih Hoca', durationSeconds: 4500, episode: 5, relevantTopics: [topicId] },
  { id: v('tarih', 6), title: 'Türkiye Cumhuriyeti Tarihi', instructor: 'Tarih Hoca', durationSeconds: 3600, episode: 6, relevantTopics: [topicId] },
];

const TARIH_TOPICS: Topic[] = [
  { id: 'tarih-t1', name: 'Tarih Bilimi', subTopics: [{ id: 'tarih-t1-s1', name: 'Tarih Metodolojisi', completed: false }, { id: 'tarih-t1-s2', name: 'Kronoloji', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t1') },
  { id: 'tarih-t2', name: 'Orta Asya\'dan İslam\'a', subTopics: [{ id: 'tarih-t2-s1', name: 'İslam Öncesi Türk Devletleri', completed: false }, { id: 'tarih-t2-s2', name: 'İslamiyet\'in Kabulü', completed: false }, { id: 'tarih-t2-s3', name: 'Türk-İslam Sentezi', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t2') },
  { id: 'tarih-t3', name: 'Osmanlı Kuruluş ve Yükseliş', subTopics: [{ id: 'tarih-t3-s1', name: 'Kuruluş Dönemi', completed: false }, { id: 'tarih-t3-s2', name: 'Fatih Sultan Mehmed', completed: false }, { id: 'tarih-t3-s3', name: 'Kanuni Dönemi', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t3') },
  { id: 'tarih-t4', name: 'Osmanlı Gerileme ve Dağılma', subTopics: [{ id: 'tarih-t4-s1', name: 'Islahat Dönemleri', completed: false }, { id: 'tarih-t4-s2', name: 'Tanzimat', completed: false }, { id: 'tarih-t4-s3', name: 'Meşrutiyet', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t4') },
  { id: 'tarih-t5', name: 'I. Dünya Savaşı', subTopics: [{ id: 'tarih-t5-s1', name: 'Savaşın Nedenleri', completed: false }, { id: 'tarih-t5-s2', name: 'Osmanlı\'nın Savaşa Girişi', completed: false }, { id: 'tarih-t5-s3', name: 'Savaş Sonrası Antlaşmalar', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t5') },
  { id: 'tarih-t6', name: 'Kurtuluş Savaşı', subTopics: [{ id: 'tarih-t6-s1', name: 'Mondros\'tan Samsun\'a', completed: false }, { id: 'tarih-t6-s2', name: 'Milli Mücadele', completed: false }, { id: 'tarih-t6-s3', name: 'Lozan Antlaşması', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t6') },
  { id: 'tarih-t7', name: 'Türkiye Cumhuriyeti', subTopics: [{ id: 'tarih-t7-s1', name: 'Atatürk İlkeleri', completed: false }, { id: 'tarih-t7-s2', name: 'Devrim Kanunları', completed: false }, { id: 'tarih-t7-s3', name: 'İnkılap Tarihi', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t7') },
  { id: 'tarih-t8', name: 'Yakın Çağ Dünya Tarihi', subTopics: [{ id: 'tarih-t8-s1', name: 'II. Dünya Savaşı', completed: false }, { id: 'tarih-t8-s2', name: 'Soğuk Savaş', completed: false }, { id: 'tarih-t8-s3', name: 'Küreselleşme', completed: false }], books: tarihBooks, videos: tarihVideos('tarih-t8') },
];

// ── COĞRAFYA (TYT + AYT) ──────────────────────────────────────────────────────

const cografyaBooks: Book[] = [
  { id: b('cografya', 1), title: 'AYT Coğrafya Konu', publisher: 'Palme Yayınları', pageCount: 340, type: 'konu', coverColor: '#0891B2', relevantTopics: [] },
  { id: b('cografya', 2), title: 'Coğrafya Soru Bankası', publisher: 'Çap Yayınları', pageCount: 280, type: 'soru', coverColor: '#0E7490', relevantTopics: [] },
  { id: b('cografya', 3), title: 'Coğrafya Özet', publisher: 'FDD', pageCount: 130, type: 'özet', coverColor: '#155E75', relevantTopics: [] },
];

const cografyaVideos = (topicId: string): Video[] => [
  { id: v('cografya', 1), title: 'Harita Bilgisi', instructor: 'Coğrafya Hoca', durationSeconds: 2700, episode: 1, relevantTopics: [topicId] },
  { id: v('cografya', 2), title: 'İklim Sistemleri', instructor: 'Coğrafya Hoca', durationSeconds: 3600, episode: 2, relevantTopics: [topicId] },
  { id: v('cografya', 3), title: 'Türkiye\'nin Nüfusu', instructor: 'Coğrafya Hoca', durationSeconds: 3000, episode: 3, relevantTopics: [topicId] },
  { id: v('cografya', 4), title: 'Ekonomik Coğrafya', instructor: 'Coğrafya Hoca', durationSeconds: 3300, episode: 4, relevantTopics: [topicId] },
  { id: v('cografya', 5), title: 'Çevre Sorunları', instructor: 'Coğrafya Hoca', durationSeconds: 2400, episode: 5, relevantTopics: [topicId] },
];

const COGRAFYA_TOPICS: Topic[] = [
  { id: 'cografya-t1', name: 'Harita Bilgisi', subTopics: [{ id: 'cografya-t1-s1', name: 'Ölçek', completed: false }, { id: 'cografya-t1-s2', name: 'Projeksiyon', completed: false }, { id: 'cografya-t1-s3', name: 'Koordinat Sistemi', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t1') },
  { id: 'cografya-t2', name: 'Atmosfer ve İklim', subTopics: [{ id: 'cografya-t2-s1', name: 'İklim Elemanları', completed: false }, { id: 'cografya-t2-s2', name: 'İklim Tipleri', completed: false }, { id: 'cografya-t2-s3', name: 'Türkiye İklimi', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t2') },
  { id: 'cografya-t3', name: 'Türkiye\'nin Nüfusu', subTopics: [{ id: 'cografya-t3-s1', name: 'Nüfus Artışı', completed: false }, { id: 'cografya-t3-s2', name: 'Nüfus Dağılımı', completed: false }, { id: 'cografya-t3-s3', name: 'Göç Olgusu', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t3') },
  { id: 'cografya-t4', name: 'Ekonomik Faaliyetler', subTopics: [{ id: 'cografya-t4-s1', name: 'Tarım', completed: false }, { id: 'cografya-t4-s2', name: 'Sanayi', completed: false }, { id: 'cografya-t4-s3', name: 'Hizmet Sektörü', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t4') },
  { id: 'cografya-t5', name: 'Bölgeler', subTopics: [{ id: 'cografya-t5-s1', name: 'Türkiye\'nin Coğrafi Bölgeleri', completed: false }, { id: 'cografya-t5-s2', name: 'Bölgesel Özellikler', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t5') },
  { id: 'cografya-t6', name: 'Doğal Afetler', subTopics: [{ id: 'cografya-t6-s1', name: 'Deprem Kuşakları', completed: false }, { id: 'cografya-t6-s2', name: 'Heyelan ve Sel', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t6') },
  { id: 'cografya-t7', name: 'Küresel Çevre Sorunları', subTopics: [{ id: 'cografya-t7-s1', name: 'İklim Değişikliği', completed: false }, { id: 'cografya-t7-s2', name: 'Çevre Kirliliği', completed: false }, { id: 'cografya-t7-s3', name: 'Sürdürülebilir Kalkınma', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t7') },
  { id: 'cografya-t8', name: 'Dünya Nüfusu ve Kentleşme', subTopics: [{ id: 'cografya-t8-s1', name: 'Nüfus Patlaması', completed: false }, { id: 'cografya-t8-s2', name: 'Kentleşme Sorunları', completed: false }], books: cografyaBooks, videos: cografyaVideos('cografya-t8') },
];

// ── FELSEFE (TYT + AYT) ───────────────────────────────────────────────────────

const felsefeBooks: Book[] = [
  { id: b('felsefe', 1), title: 'Palme Felsefe-Psikoloji-Mantık', publisher: 'Palme Yayınları', pageCount: 320, type: 'konu', coverColor: '#EA580C', relevantTopics: [] },
  { id: b('felsefe', 2), title: 'Felsefe Soru Bankası', publisher: 'Birey Yayınları', pageCount: 260, type: 'soru', coverColor: '#C2410C', relevantTopics: [] },
  { id: b('felsefe', 3), title: 'Felsefe Hızlı Özet', publisher: 'FDD', pageCount: 100, type: 'özet', coverColor: '#9A3412', relevantTopics: [] },
];

const felsefeVideos = (topicId: string): Video[] => [
  { id: v('felsefe', 1), title: 'Felsefenin Temel Kavramları', instructor: 'Felsefe Hoca', durationSeconds: 2400, episode: 1, relevantTopics: [topicId] },
  { id: v('felsefe', 2), title: 'Bilgi Felsefesi', instructor: 'Felsefe Hoca', durationSeconds: 2700, episode: 2, relevantTopics: [topicId] },
  { id: v('felsefe', 3), title: 'Ahlak Felsefesi', instructor: 'Felsefe Hoca', durationSeconds: 3000, episode: 3, relevantTopics: [topicId] },
  { id: v('felsefe', 4), title: 'Mantık', instructor: 'Felsefe Hoca', durationSeconds: 2880, episode: 4, relevantTopics: [topicId] },
  { id: v('felsefe', 5), title: 'Psikoloji', instructor: 'Felsefe Hoca', durationSeconds: 2400, episode: 5, relevantTopics: [topicId] },
];

const FELSEFE_TOPICS: Topic[] = [
  { id: 'felsefe-t1', name: 'Felsefenin Alanı', subTopics: [{ id: 'felsefe-t1-s1', name: 'Felsefe Nedir?', completed: false }, { id: 'felsefe-t1-s2', name: 'Felsefe Tarihine Giriş', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t1') },
  { id: 'felsefe-t2', name: 'Bilgi Felsefesi', subTopics: [{ id: 'felsefe-t2-s1', name: 'Doğruluk ve Geçerlilik', completed: false }, { id: 'felsefe-t2-s2', name: 'Bilgi Kaynakları (Akılcılık-Deneycilik)', completed: false }, { id: 'felsefe-t2-s3', name: 'Şüphecilik', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t2') },
  { id: 'felsefe-t3', name: 'Varlık Felsefesi', subTopics: [{ id: 'felsefe-t3-s1', name: 'Varlık Nedir?', completed: false }, { id: 'felsefe-t3-s2', name: 'Madde ve İdea', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t3') },
  { id: 'felsefe-t4', name: 'Ahlak Felsefesi', subTopics: [{ id: 'felsefe-t4-s1', name: 'Etik Teoriler', completed: false }, { id: 'felsefe-t4-s2', name: 'Değerler Felsefesi', completed: false }, { id: 'felsefe-t4-s3', name: 'Sorumluluk', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t4') },
  { id: 'felsefe-t5', name: 'Siyaset Felsefesi', subTopics: [{ id: 'felsefe-t5-s1', name: 'Devlet ve Egemenlik', completed: false }, { id: 'felsefe-t5-s2', name: 'Siyaset Teorileri', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t5') },
  { id: 'felsefe-t6', name: 'Mantık', subTopics: [{ id: 'felsefe-t6-s1', name: 'Önermeler', completed: false }, { id: 'felsefe-t6-s2', name: 'Çıkarım Türleri', completed: false }, { id: 'felsefe-t6-s3', name: 'Sembolik Mantık', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t6') },
  { id: 'felsefe-t7', name: 'Psikoloji', subTopics: [{ id: 'felsefe-t7-s1', name: 'Psikolojinin Konusu', completed: false }, { id: 'felsefe-t7-s2', name: 'Psikoloji Akımları', completed: false }, { id: 'felsefe-t7-s3', name: 'Algı ve Öğrenme', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t7') },
  { id: 'felsefe-t8', name: 'Sosyoloji', subTopics: [{ id: 'felsefe-t8-s1', name: 'Toplum ve Kültür', completed: false }, { id: 'felsefe-t8-s2', name: 'Sosyalleşme', completed: false }, { id: 'felsefe-t8-s3', name: 'Toplumsal Kurumlar', completed: false }], books: felsefeBooks, videos: felsefeVideos('felsefe-t8') },
];

// ── İNGİLİZCE (TYT + AYT) ────────────────────────────────────────────────────

const ingBooks: Book[] = [
  { id: b('ing', 1), title: 'Karaağaç İngilizce Dil Bilgisi', publisher: 'Karaağaç Yayınları', pageCount: 300, type: 'konu', coverColor: '#BE185D', relevantTopics: [] },
  { id: b('ing', 2), title: 'YDS-YÖKDİL Soru Bankası', publisher: 'Dilko Yayınları', pageCount: 420, type: 'soru', coverColor: '#9D174D', relevantTopics: [] },
  { id: b('ing', 3), title: 'İngilizce Hızlı Özet', publisher: 'Son Viraj', pageCount: 120, type: 'özet', coverColor: '#831843', relevantTopics: [] },
];

const ingVideos = (topicId: string): Video[] => [
  { id: v('ing', 1), title: 'Grammar Basics', instructor: 'İngilizce Hoca', durationSeconds: 2700, episode: 1, relevantTopics: [topicId] },
  { id: v('ing', 2), title: 'Tenses (Zamanlar)', instructor: 'İngilizce Hoca', durationSeconds: 3600, episode: 2, relevantTopics: [topicId] },
  { id: v('ing', 3), title: 'Reading Comprehension', instructor: 'İngilizce Hoca', durationSeconds: 3300, episode: 3, relevantTopics: [topicId] },
  { id: v('ing', 4), title: 'Vocabulary Building', instructor: 'İngilizce Hoca', durationSeconds: 2400, episode: 4, relevantTopics: [topicId] },
  { id: v('ing', 5), title: 'Sentence Completion', instructor: 'İngilizce Hoca', durationSeconds: 2880, episode: 5, relevantTopics: [topicId] },
  { id: v('ing', 6), title: 'Paragraph Questions', instructor: 'İngilizce Hoca', durationSeconds: 3000, episode: 6, relevantTopics: [topicId] },
];

const ING_TOPICS: Topic[] = [
  { id: 'ing-t1', name: 'Grammar (Dil Bilgisi)', subTopics: [{ id: 'ing-t1-s1', name: 'Tenses (Zamanlar)', completed: false }, { id: 'ing-t1-s2', name: 'Modals', completed: false }, { id: 'ing-t1-s3', name: 'Passive Voice', completed: false }, { id: 'ing-t1-s4', name: 'Conditionals', completed: false }], books: ingBooks, videos: ingVideos('ing-t1') },
  { id: 'ing-t2', name: 'Vocabulary (Kelime)', subTopics: [{ id: 'ing-t2-s1', name: 'Academic Vocabulary', completed: false }, { id: 'ing-t2-s2', name: 'Phrasal Verbs', completed: false }, { id: 'ing-t2-s3', name: 'Collocations', completed: false }], books: ingBooks, videos: ingVideos('ing-t2') },
  { id: 'ing-t3', name: 'Reading Comprehension', subTopics: [{ id: 'ing-t3-s1', name: 'Main Idea', completed: false }, { id: 'ing-t3-s2', name: 'Inference Questions', completed: false }, { id: 'ing-t3-s3', name: 'Detail Questions', completed: false }], books: ingBooks, videos: ingVideos('ing-t3') },
  { id: 'ing-t4', name: 'Sentence Completion', subTopics: [{ id: 'ing-t4-s1', name: 'Conjunctions', completed: false }, { id: 'ing-t4-s2', name: 'Cohesion', completed: false }, { id: 'ing-t4-s3', name: 'Discourse Markers', completed: false }], books: ingBooks, videos: ingVideos('ing-t4') },
  { id: 'ing-t5', name: 'Paragraph Questions', subTopics: [{ id: 'ing-t5-s1', name: 'Paragraph Organization', completed: false }, { id: 'ing-t5-s2', name: 'Topic Sentence', completed: false }], books: ingBooks, videos: ingVideos('ing-t5') },
  { id: 'ing-t6', name: 'Translation', subTopics: [{ id: 'ing-t6-s1', name: 'İngilizce → Türkçe Çeviri', completed: false }, { id: 'ing-t6-s2', name: 'Türkçe → İngilizce Çeviri', completed: false }], books: ingBooks, videos: ingVideos('ing-t6') },
  { id: 'ing-t7', name: 'Diyalog Tamamlama', subTopics: [{ id: 'ing-t7-s1', name: 'Conversation Patterns', completed: false }, { id: 'ing-t7-s2', name: 'Register', completed: false }], books: ingBooks, videos: ingVideos('ing-t7') },
  { id: 'ing-t8', name: 'Deneme Stratejisi', subTopics: [{ id: 'ing-t8-s1', name: 'Zaman Yönetimi', completed: false }, { id: 'ing-t8-s2', name: 'Eleme Tekniği', completed: false }], books: ingBooks, videos: ingVideos('ing-t8') },
];

// ── ANA SUBJECTS DİZİSİ ───────────────────────────────────────────────────────

export const SUBJECTS: Subject[] = [
  {
    id: 'mat-tyt',
    name: 'Matematik',
    shortName: 'Mat',
    emoji: '📐',
    examType: 'TYT',
    color: Colors.math,
    topics: MAT_TYT_TOPICS,
  },
  {
    id: 'mat-ayt',
    name: 'Matematik',
    shortName: 'Mat AYT',
    emoji: '∫',
    examType: 'AYT',
    aytType: 'Sayısal',
    color: Colors.math,
    topics: MAT_AYT_TOPICS,
  },
  {
    id: 'fizik',
    name: 'Fizik',
    shortName: 'Fiz',
    emoji: '⚡',
    examType: 'AYT',
    aytType: 'Sayısal',
    color: Colors.physics,
    topics: FIZIK_TOPICS,
  },
  {
    id: 'kimya',
    name: 'Kimya',
    shortName: 'Kim',
    emoji: '🧪',
    examType: 'AYT',
    aytType: 'Sayısal',
    color: Colors.chemistry,
    topics: KIMYA_TOPICS,
  },
  {
    id: 'biyoloji',
    name: 'Biyoloji',
    shortName: 'Bio',
    emoji: '🧬',
    examType: 'AYT',
    aytType: 'Sayısal',
    color: Colors.biology,
    topics: BIYO_TOPICS,
  },
  {
    id: 'turkce',
    name: 'Türkçe',
    shortName: 'Tür',
    emoji: '📖',
    examType: 'TYT',
    color: Colors.turkish,
    topics: TURKCE_TOPICS,
  },
  {
    id: 'tarih',
    name: 'Tarih',
    shortName: 'Tar',
    emoji: '🏛️',
    examType: 'AYT',
    aytType: 'Sözel',
    color: Colors.history,
    topics: TARIH_TOPICS,
  },
  {
    id: 'cografya',
    name: 'Coğrafya',
    shortName: 'Coğ',
    emoji: '🗺️',
    examType: 'AYT',
    aytType: 'Sözel',
    color: Colors.geography,
    topics: COGRAFYA_TOPICS,
  },
  {
    id: 'felsefe',
    name: 'Felsefe',
    shortName: 'Fel',
    emoji: '💭',
    examType: 'AYT',
    aytType: 'Sözel',
    color: Colors.philosophy,
    topics: FELSEFE_TOPICS,
  },
  {
    id: 'ingilizce',
    name: 'İngilizce',
    shortName: 'İng',
    emoji: '🌍',
    examType: 'AYT',
    aytType: 'Dil',
    color: Colors.english,
    topics: ING_TOPICS,
  },
];
