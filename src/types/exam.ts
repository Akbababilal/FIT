export type OptikReadResult = {
  answers: string[];
  confidence: number;
  unreadable: number[];
};

export type QuestionResult = {
  questionNumber: number;
  userAnswer: string;
  correctAnswer: string;
  status: 'correct' | 'wrong' | 'empty';
  topicName: string;
  topicId: string;
};

export type SectionResult = {
  subject: string;
  correct: number;
  wrong: number;
  empty: number;
  net: number;
  questionCount: number;
  questionResults: QuestionResult[];
};

export type WeakTopic = {
  topicId: string;
  topicName: string;
  subject: string;
  count: number;
  questionNumbers: number[];
};

export type ConfidencePrediction = {
  subject: string;
  predictedNet: number;
};

export type ExamResult = {
  id: string;
  examType: 'TYT' | 'AYT';
  publisher: string;
  date: string;
  totalNet: number;
  totalCorrect: number;
  totalWrong: number;
  totalEmpty: number;
  totalQuestions: number;
  sections: SectionResult[];
  weakTopics: WeakTopic[];
  strongTopics: string[];
  confidencePredictions?: ConfidencePrediction[];
};

export type TopicMap = {
  questionNumbers: number[];
  topicId: string;
  topicName: string;
};

export type AnswerSection = {
  subject: string;
  startQuestion: number;
  endQuestion: number;
  questionCount: number;
  answers: string[];
  topicMap: TopicMap[];
};

export type AnswerKey = {
  id: string;
  publisher: string;
  examType: 'TYT' | 'AYT';
  aytType?: 'Sayısal' | 'Sözel' | 'Dil';
  date?: string;
  sections: AnswerSection[];
};
