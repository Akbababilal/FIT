export type UserBook = {
  id: string;
  title: string;
  publisher?: string;
  subjectId: string;
  topicIds: string[];
  type: 'konu' | 'soru' | 'özet' | 'deneme';
  totalPages: number;
  currentPage: number;
  coverColor: string;
  addedAt: string;
};

export type UserVideo = {
  id: string;
  title: string;
  instructor: string;
  subjectId: string;
  topicId?: string;
  episode: number;
  durationMinutes: number;
  youtubeUrl?: string;
  watched: boolean;
  watchedAt?: string;
  addedAt: string;
};
