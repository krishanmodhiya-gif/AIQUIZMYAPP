export interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Quiz {
  id: string;
  topic: string;
  language: string;
  difficulty: string;
  questions: Question[];
  createdAt: string;
}

export interface QuizHistoryItem {
  id: string;
  topic: string;
  language: string;
  difficulty: string;
  questionCount: number;
  createdAt: string;
}

export enum View {
  GENERATOR,
  QUIZ,
  HISTORY,
}