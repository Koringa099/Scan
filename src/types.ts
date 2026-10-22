export type Periodo = 'Matutino' | 'Vespertino' | 'Noturno';

export const EVALUATION_TYPES = [
  'PG1 - Ciências Humanas',
  'PG1 Ciências da Natureza',
  'PG1 Linguagens',
  'Simulado',
  'PG2 - Ciências Humanas',
  'PG2 Ciências da Natureza',
  'PG2 Linguagens'
] as const;

export type ProvaOficial =
  | 'PG1 - Ciências Humanas'
  | 'PG1 Ciências da Natureza'
  | 'PG1 Linguagens'
  | 'Simulado'
  | 'PG2 - Ciências Humanas'
  | 'PG2 Ciências da Natureza'
  | 'PG2 Linguagens'
  | 'P1'
  | 'P2'
  | 'P3'
  | string;

export type Alternative = 'A' | 'B' | 'C' | 'D' | 'E';

export interface Teacher {
  id: number;
  name: string;
  username: string;
  email: string;
  institution: string;
}

export interface Course {
  id: number;
  name: string;
  code: string;
}

export interface Subject {
  id: number;
  name: string;
  code: string;
}

export interface ClassGroup {
  id: number;
  subjectId: number;
  courseId: number;
  periodo: Periodo;
  ano: number;
  semestre: number | string;
  subjectName?: string;
  courseName?: string;
}

export type StudentStatus = 'Matriculado' | 'Transferido';

export interface Student {
  id: number;
  name: string;
  ra: string;
  email?: string;
  turmaIds: number[];
  status?: StudentStatus;
}

export interface KnowledgeAreaRange {
  id: string;
  area: string; // Disciplina da BNCC, ex: Geografia, História, Filosofia, Sociologia
  startQuestion: number;
  endQuestion: number;
}

export interface QuestionConfig {
  correctAnswer: Alternative;
  weight: number;
  area?: string; // Disciplina da BNCC
}

export interface Exam {
  id: number;
  turmaId: number;
  courseId: number;
  subjectId: number;
  dataProva: string;
  versaoProva: number;
  provaOficial: ProvaOficial;
  qtdQuestoes: number;
  qtdAlternativas: number; // 3, 4 or 5 (A-C, A-D or A-E)
  knowledgeAreas?: KnowledgeAreaRange[];
  answersKey: Record<number, QuestionConfig>;
  courseName?: string;
  subjectName?: string;
  periodo?: Periodo;
  ano?: number;
  semestre?: number | string;
}

export interface AreaScore {
  area: string;
  correct: number;
  total: number;
  percentage: number;
  questions: number[];
}

export interface StudentResult {
  id: number;
  provaId: number;
  alunoId: number;
  turmaId: number;
  answers: Record<number, Alternative>;
  score: number;
  totalAcertos?: number;
  totalQuestoes?: number;
  areaScores?: Record<string, AreaScore>;
  submissionDate: string;
  alunoName?: string;
  alunoRA?: string;
  provaOficial?: ProvaOficial;
  scannedSheetUrl?: string;
  fileName?: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'exams'
  | 'scanner'
  | 'results'
  | 'students'
  | 'classes'
  | 'subjects'
  | 'about';
