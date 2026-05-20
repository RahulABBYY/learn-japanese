export type QuestionType = "mcq" | "fill" | "reorder";
export type QuestionSection = "grammar" | "vocab" | "kana" | "mixed";

export interface Question {
  id: string;
  type: QuestionType;
  section: QuestionSection;
  prompt: string;
  correctAnswer: string;
  options?: string[];
  tokens?: string[];
  explanation?: string;
  sourceId?: string;
  tags?: string[];
}

export interface AnsweredQuestion {
  question: Question;
  userAnswer: string;
  correct: boolean;
  msTaken: number;
}
