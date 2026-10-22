import { Course, Subject, ClassGroup, Student, Exam, StudentResult, Teacher } from './types';
import { SAMPLE_SHEET_DATA, SAMPLE_SHEET_16Q_DATA, generateScannedSheetSvgUrl } from './utils/sampleSheetData';

export const initialTeacher: Teacher = {
  id: 1,
  name: 'Prof. Igor de Oliveira Guimarães',
  username: 'prof_iguimaraes',
  email: 'igor.guimaraes@fatecsbc.edu.br',
  institution: 'Faculdade de Tecnologia de São Bernardo do Campo Adib Moisés Dib'
};

export const initialCourses: Course[] = [
  { id: 1, name: 'Análise e Desenvolvimento de Sistemas', code: 'ADS' },
  { id: 2, name: 'Gestão Empresarial', code: 'GE' },
  { id: 3, name: 'Automação Industrial', code: 'AUT' },
  { id: 4, name: 'Informática para Negócios', code: 'IN' },
  { id: 5, name: 'Ensino Médio', code: 'EM' }
];

export const initialSubjects: Subject[] = [
  { id: 1, name: 'Algoritmos e Lógica de Programação', code: 'ALP' },
  { id: 2, name: 'Banco de Dados Relacional & SQL', code: 'BDR' },
  { id: 3, name: 'Engenharia de Software', code: 'ESW' },
  { id: 4, name: 'Estruturas de Dados Avançadas', code: 'EDA' },
  { id: 5, name: 'Redes de Computadores e Protocolos', code: 'RED' },
  { id: 6, name: 'Primeiro Ano A', code: '1A' }
];

export const initialClasses: ClassGroup[] = [
  { id: 1, courseId: 1, subjectId: 1, periodo: 'Noturno', ano: 2026, semestre: 1, courseName: 'Segmentos da Educação', subjectName: 'Sala 01' },
  { id: 2, courseId: 1, subjectId: 2, periodo: 'Noturno', ano: 2026, semestre: 2, courseName: 'Segmentos da Educação', subjectName: 'Sala 02' },
  { id: 3, courseId: 1, subjectId: 1, periodo: 'Matutino', ano: 2026, semestre: 'TODOS', courseName: 'Segmentos da Educação', subjectName: 'Sala 01' },
  { id: 4, courseId: 2, subjectId: 3, periodo: 'Noturno', ano: 2026, semestre: 1, courseName: 'Segmentos da Educação Integral', subjectName: 'Sala 03' },
  { id: 5, courseId: 3, subjectId: 5, periodo: 'Vespertino', ano: 2026, semestre: 'TODOS', courseName: 'Ensino Médio e Técnico', subjectName: 'Sala Alfa' },
  { id: 6, courseId: 5, subjectId: 6, periodo: 'Noturno', ano: 2026, semestre: 1, courseName: 'Ensino Médio', subjectName: 'Primeiro Ano A' }
];

export const initialStudents: Student[] = [
  { id: 1, name: 'Ana Clara Souza Silveira', ra: '1680482111001', turmaIds: [1, 2], status: 'Matriculado' },
  { id: 2, name: 'Bruno Henrique de Almeida', ra: '1680482111002', turmaIds: [1, 2], status: 'Matriculado' },
  { id: 3, name: 'Camila Fernandes Costa', ra: '1680482111003', turmaIds: [1, 2], status: 'Matriculado' },
  { id: 4, name: 'Diego Ferreira dos Santos', ra: '1680482111004', turmaIds: [1, 2], status: 'Matriculado' },
  { id: 5, name: 'Eduarda Ribeiro Martins', ra: '1680482111005', turmaIds: [1, 2], status: 'Matriculado' },
  { id: 6, name: 'Felipe Augusto Rocha', ra: '1680482111006', turmaIds: [1, 2], status: 'Matriculado' },
  { id: 7, name: 'Gabriela Lima Medeiros', ra: '1680482111007', turmaIds: [3], status: 'Matriculado' },
  { id: 8, name: 'Henrique Alves Barbosa', ra: '1680482111008', turmaIds: [3], status: 'Matriculado' },
  { id: 9, name: 'Isabela Duarte Correia', ra: '1680482111009', turmaIds: [3], status: 'Matriculado' },
  { id: 10, name: 'João Pedro Guimarães Filho', ra: '1680482111010', turmaIds: [3], status: 'Matriculado' },
  { id: 11, name: 'Larissa Nogueira Silva', ra: '1680482111011', turmaIds: [4], status: 'Matriculado' },
  { id: 12, name: 'Matheus Pereira Castro', ra: '1680482111012', turmaIds: [4], status: 'Matriculado' },
  { id: 13, name: 'Natália Ramos Pinheiro', ra: '1680482111013', turmaIds: [5], status: 'Transferido' },
  { id: 14, name: 'Otávio Borges Mendes', ra: '1680482111014', turmaIds: [5], status: 'Transferido' },
  { id: 15, name: 'Luísa Geovanna Soares Fonseca', ra: '20266707', turmaIds: [1, 6], status: 'Matriculado' }
];

export const initialExams: Exam[] = [
  {
    id: 1,
    turmaId: 1,
    courseId: 1,
    subjectId: 1,
    dataProva: '2026-04-15',
    versaoProva: 1,
    provaOficial: 'PG1 - Ciências Humanas',
    qtdQuestoes: 16,
    qtdAlternativas: 4,
    answersKey: {
      1: { correctAnswer: 'A', weight: 1.0 },
      2: { correctAnswer: 'C', weight: 1.0 },
      3: { correctAnswer: 'B', weight: 1.0 },
      4: { correctAnswer: 'D', weight: 1.0 },
      5: { correctAnswer: 'A', weight: 1.0 },
      6: { correctAnswer: 'B', weight: 1.0 },
      7: { correctAnswer: 'A', weight: 1.0 },
      8: { correctAnswer: 'C', weight: 1.0 },
      9: { correctAnswer: 'D', weight: 1.0 },
      10: { correctAnswer: 'B', weight: 1.0 },
      11: { correctAnswer: 'C', weight: 1.0 },
      12: { correctAnswer: 'A', weight: 1.0 },
      13: { correctAnswer: 'D', weight: 1.0 },
      14: { correctAnswer: 'B', weight: 1.0 },
      15: { correctAnswer: 'C', weight: 1.0 },
      16: { correctAnswer: 'A', weight: 1.0 }
    },
    courseName: 'Segmentos da Educação',
    subjectName: 'Sala 01',
    periodo: 'Noturno',
    ano: 2026,
    semestre: 1
  },
  {
    id: 2,
    turmaId: 1,
    courseId: 5,
    subjectId: 6,
    dataProva: '2026-09-26',
    versaoProva: 2,
    provaOficial: 'PG1 - Ciências Humanas',
    qtdQuestoes: 16,
    qtdAlternativas: 5,
    knowledgeAreas: [
      { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: 4 },
      { id: 'area-2', area: 'História', startQuestion: 5, endQuestion: 8 },
      { id: 'area-3', area: 'Filosofia', startQuestion: 9, endQuestion: 12 },
      { id: 'area-4', area: 'Sociologia', startQuestion: 13, endQuestion: 16 }
    ],
    answersKey: {
      1: { correctAnswer: 'D', weight: 1.0, area: 'Geografia' },
      2: { correctAnswer: 'D', weight: 1.0, area: 'Geografia' },
      3: { correctAnswer: 'A', weight: 1.0, area: 'Geografia' },
      4: { correctAnswer: 'C', weight: 1.0, area: 'Geografia' }, // Aluna marcou B (Incorreta)
      5: { correctAnswer: 'E', weight: 1.0, area: 'História' },
      6: { correctAnswer: 'B', weight: 1.0, area: 'História' },
      7: { correctAnswer: 'A', weight: 1.0, area: 'História' },
      8: { correctAnswer: 'D', weight: 1.0, area: 'História' }, // Aluna marcou B (Incorreta)
      9: { correctAnswer: 'D', weight: 1.0, area: 'Filosofia' },
      10: { correctAnswer: 'B', weight: 1.0, area: 'Filosofia' },
      11: { correctAnswer: 'E', weight: 1.0, area: 'Filosofia' },
      12: { correctAnswer: 'C', weight: 1.0, area: 'Filosofia' }, // Aluna marcou B (Incorreta)
      13: { correctAnswer: 'C', weight: 1.0, area: 'Sociologia' },
      14: { correctAnswer: 'A', weight: 1.0, area: 'Sociologia' },
      15: { correctAnswer: 'D', weight: 1.0, area: 'Sociologia' },
      16: { correctAnswer: 'B', weight: 1.0, area: 'Sociologia' }  // Aluna marcou A (Incorreta)
    },
    courseName: 'Ensino Médio',
    subjectName: 'Primeiro Ano A',
    periodo: 'Noturno',
    ano: 2026,
    semestre: 1
  },
  {
    id: 3,
    turmaId: 1,
    courseId: 1,
    subjectId: 1,
    dataProva: '2026-07-02',
    versaoProva: 1,
    provaOficial: 'PG1 - Ciências Humanas',
    qtdQuestoes: 24,
    qtdAlternativas: 5,
    knowledgeAreas: [
      { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: 8 },
      { id: 'area-2', area: 'História', startQuestion: 9, endQuestion: 16 },
      { id: 'area-3', area: 'Filosofia', startQuestion: 17, endQuestion: 20 },
      { id: 'area-4', area: 'Sociologia', startQuestion: 21, endQuestion: 24 }
    ],
    answersKey: {
      1: { correctAnswer: 'B', weight: 1.0, area: 'Geografia' },
      2: { correctAnswer: 'D', weight: 1.0, area: 'Geografia' },
      3: { correctAnswer: 'A', weight: 1.0, area: 'Geografia' },
      4: { correctAnswer: 'C', weight: 1.0, area: 'Geografia' },
      5: { correctAnswer: 'E', weight: 1.0, area: 'Geografia' },
      6: { correctAnswer: 'B', weight: 1.0, area: 'Geografia' },
      7: { correctAnswer: 'D', weight: 1.0, area: 'Geografia' },
      8: { correctAnswer: 'A', weight: 1.0, area: 'Geografia' },
      9: { correctAnswer: 'C', weight: 1.0, area: 'História' },
      10: { correctAnswer: 'E', weight: 1.0, area: 'História' },
      11: { correctAnswer: 'B', weight: 1.0, area: 'História' },
      12: { correctAnswer: 'A', weight: 1.0, area: 'História' },
      13: { correctAnswer: 'D', weight: 1.0, area: 'História' },
      14: { correctAnswer: 'C', weight: 1.0, area: 'História' },
      15: { correctAnswer: 'E', weight: 1.0, area: 'História' },
      16: { correctAnswer: 'B', weight: 1.0, area: 'História' },
      17: { correctAnswer: 'A', weight: 1.0, area: 'Filosofia' },
      18: { correctAnswer: 'D', weight: 1.0, area: 'Filosofia' },
      19: { correctAnswer: 'C', weight: 1.0, area: 'Filosofia' },
      20: { correctAnswer: 'E', weight: 1.0, area: 'Filosofia' },
      21: { correctAnswer: 'B', weight: 1.0, area: 'Sociologia' },
      22: { correctAnswer: 'D', weight: 1.0, area: 'Sociologia' },
      23: { correctAnswer: 'A', weight: 1.0, area: 'Sociologia' },
      24: { correctAnswer: 'C', weight: 1.0, area: 'Sociologia' }
    },
    courseName: 'Segmentos da Educação',
    subjectName: 'Sala 01',
    periodo: 'Noturno',
    ano: 2026,
    semestre: 1
  },
  {
    id: 4,
    turmaId: 3,
    courseId: 1,
    subjectId: 1,
    dataProva: '2026-04-16',
    versaoProva: 1,
    provaOficial: 'Simulado',
    qtdQuestoes: 20,
    qtdAlternativas: 5,
    answersKey: {
      1: { correctAnswer: 'A', weight: 1.0 },
      2: { correctAnswer: 'C', weight: 1.0 },
      3: { correctAnswer: 'B', weight: 1.0 },
      4: { correctAnswer: 'D', weight: 1.0 },
      5: { correctAnswer: 'E', weight: 1.0 },
      6: { correctAnswer: 'B', weight: 1.0 },
      7: { correctAnswer: 'A', weight: 1.0 },
      8: { correctAnswer: 'C', weight: 1.0 },
      9: { correctAnswer: 'D', weight: 1.0 },
      10: { correctAnswer: 'E', weight: 1.0 },
      11: { correctAnswer: 'A', weight: 1.0 },
      12: { correctAnswer: 'B', weight: 1.0 },
      13: { correctAnswer: 'C', weight: 1.0 },
      14: { correctAnswer: 'D', weight: 1.0 },
      15: { correctAnswer: 'E', weight: 1.0 },
      16: { correctAnswer: 'A', weight: 1.0 },
      17: { correctAnswer: 'B', weight: 1.0 },
      18: { correctAnswer: 'C', weight: 1.0 },
      19: { correctAnswer: 'D', weight: 1.0 },
      20: { correctAnswer: 'E', weight: 1.0 }
    },
    courseName: 'Segmentos da Educação',
    subjectName: 'Sala 01',
    periodo: 'Matutino',
    ano: 2026,
    semestre: 'TODOS'
  }
];

export const initialResults: StudentResult[] = [
  // Class 1 - Exam 1 (PG1 - Ciências Humanas)
  {
    id: 1,
    provaId: 1,
    alunoId: 1,
    turmaId: 1,
    answers: { 1: 'A', 2: 'C', 3: 'B', 4: 'D', 5: 'A', 6: 'B', 7: 'A', 8: 'C', 9: 'D', 10: 'B', 11: 'C', 12: 'A', 13: 'D', 14: 'B', 15: 'C', 16: 'A' },
    score: 10.0,
    submissionDate: '2025-04-15 20:30',
    alunoName: 'Ana Clara Souza Silveira',
    alunoRA: '1680482111001',
    provaOficial: 'PG1 - Ciências Humanas'
  },
  {
    id: 2,
    provaId: 1,
    alunoId: 2,
    turmaId: 1,
    answers: { 1: 'A', 2: 'C', 3: 'B', 4: 'B', 5: 'A', 6: 'B', 7: 'A', 8: 'D', 9: 'D', 10: 'B', 11: 'C', 12: 'A', 13: 'D', 14: 'B', 15: 'C', 16: 'A' },
    score: 8.5,
    submissionDate: '2025-04-15 20:32',
    alunoName: 'Bruno Henrique de Almeida',
    alunoRA: '1680482111002',
    provaOficial: 'PG1 - Ciências Humanas'
  },
  {
    id: 3,
    provaId: 1,
    alunoId: 3,
    turmaId: 1,
    answers: { 1: 'A', 2: 'C', 3: 'B', 4: 'D', 5: 'A', 6: 'B', 7: 'A', 8: 'C', 9: 'C', 10: 'B', 11: 'C', 12: 'A', 13: 'D', 14: 'B', 15: 'A', 16: 'A' },
    score: 8.5,
    submissionDate: '2025-04-15 20:35',
    alunoName: 'Camila Fernandes Costa',
    alunoRA: '1680482111003',
    provaOficial: 'PG1 - Ciências Humanas'
  },
  {
    id: 4,
    provaId: 1,
    alunoId: 4,
    turmaId: 1,
    answers: { 1: 'A', 2: 'B', 3: 'B', 4: 'A', 5: 'A', 6: 'B', 7: 'C', 8: 'C', 9: 'D', 10: 'A', 11: 'C', 12: 'A', 13: 'D', 14: 'B', 15: 'C', 16: 'A' },
    score: 6.5,
    submissionDate: '2025-04-15 20:36',
    alunoName: 'Diego Ferreira dos Santos',
    alunoRA: '1680482111004',
    provaOficial: 'PG1 - Ciências Humanas'
  },
  {
    id: 5,
    provaId: 1,
    alunoId: 5,
    turmaId: 1,
    answers: { 1: 'A', 2: 'C', 3: 'B', 4: 'D', 5: 'A', 6: 'B', 7: 'A', 8: 'C', 9: 'A', 10: 'B', 11: 'C', 12: 'A', 13: 'D', 14: 'B', 15: 'C', 16: 'A' },
    score: 9.4,
    submissionDate: '2025-04-15 20:40',
    alunoName: 'Eduarda Ribeiro Martins',
    alunoRA: '1680482111005',
    provaOficial: 'PG1 - Ciências Humanas'
  },
  {
    id: 6,
    provaId: 1,
    alunoId: 6,
    turmaId: 1,
    answers: { 1: 'C', 2: 'C', 3: 'B', 4: 'D', 5: 'C', 6: 'B', 7: 'A', 8: 'B', 9: 'D', 10: 'B', 11: 'C', 12: 'A', 13: 'D', 14: 'B', 15: 'C', 16: 'A' },
    score: 7.5,
    submissionDate: '2025-04-15 20:42',
    alunoName: 'Felipe Augusto Rocha',
    alunoRA: '1680482111006',
    provaOficial: 'PG1 - Ciências Humanas'
  },

  // Class 1 - Exam 2 (PG1 – CIÊNCIAS HUMANAS VERSÃO 2) - Authentic Scanned Sheet Result
  {
    id: 18,
    provaId: 2,
    alunoId: 15,
    turmaId: 1,
    answers: { ...SAMPLE_SHEET_16Q_DATA.answers },
    score: 7.5,
    totalAcertos: 12,
    totalQuestoes: 16,
    areaScores: {
      'Geografia': { area: 'Geografia', correct: 3, total: 4, percentage: 75, questions: [1, 2, 3, 4] },
      'História': { area: 'História', correct: 3, total: 4, percentage: 75, questions: [5, 6, 7, 8] },
      'Filosofia': { area: 'Filosofia', correct: 3, total: 4, percentage: 75, questions: [9, 10, 11, 12] },
      'Sociologia': { area: 'Sociologia', correct: 3, total: 4, percentage: 75, questions: [13, 14, 15, 16] }
    },
    submissionDate: '2026-09-26 21:00',
    alunoName: 'LUÍSA GEOVANNA SOARES FONSECA',
    alunoRA: '20266707',
    provaOficial: 'PG1 - Ciências Humanas',
    fileName: 'testefolha_corrigido_133f1b19.jpg',
    scannedSheetUrl: '/assets/aistudio/testefolha_corrigido_133f1b19.jpg'
  },
  {
    id: 7,
    provaId: 2,
    alunoId: 1,
    turmaId: 1,
    answers: { 1: 'D', 2: 'D', 3: 'A', 4: 'C', 5: 'E', 6: 'B', 7: 'A', 8: 'D', 9: 'D', 10: 'B', 11: 'E', 12: 'C', 13: 'C', 14: 'A', 15: 'D', 16: 'B' },
    score: 10.0,
    submissionDate: '2026-09-26 20:20',
    alunoName: 'Ana Clara Souza Silveira',
    alunoRA: '1680482111001',
    provaOficial: 'PG1 - Ciências Humanas'
  },
  {
    id: 8,
    provaId: 2,
    alunoId: 2,
    turmaId: 1,
    answers: { 1: 'C', 2: 'B', 3: 'A', 4: 'D', 5: 'C', 6: 'A', 7: 'A', 8: 'A', 9: 'D', 10: 'C', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'A', 16: 'C', 17: 'B', 18: 'D', 19: 'A', 20: 'B' },
    score: 9.5,
    submissionDate: '2025-06-18 20:22',
    alunoName: 'Bruno Henrique de Almeida',
    alunoRA: '1680482111002',
    provaOficial: 'PG1 Ciências da Natureza'
  },
  {
    id: 9,
    provaId: 2,
    alunoId: 3,
    turmaId: 1,
    answers: { 1: 'C', 2: 'B', 3: 'A', 4: 'B', 5: 'C', 6: 'A', 7: 'A', 8: 'B', 9: 'D', 10: 'C', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'A', 16: 'C', 17: 'B', 18: 'D', 19: 'A', 20: 'B' },
    score: 9.5,
    submissionDate: '2025-06-18 20:25',
    alunoName: 'Camila Fernandes Costa',
    alunoRA: '1680482111003',
    provaOficial: 'PG1 Ciências da Natureza'
  },
  {
    id: 10,
    provaId: 2,
    alunoId: 4,
    turmaId: 1,
    answers: { 1: 'C', 2: 'A', 3: 'A', 4: 'D', 5: 'C', 6: 'B', 7: 'A', 8: 'B', 9: 'A', 10: 'C', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'A', 16: 'C', 17: 'B', 18: 'D', 19: 'A', 20: 'B' },
    score: 7.5,
    submissionDate: '2025-06-18 20:28',
    alunoName: 'Diego Ferreira dos Santos',
    alunoRA: '1680482111004',
    provaOficial: 'PG1 Ciências da Natureza'
  },
  {
    id: 11,
    provaId: 2,
    alunoId: 5,
    turmaId: 1,
    answers: { 1: 'C', 2: 'B', 3: 'A', 4: 'D', 5: 'C', 6: 'A', 7: 'A', 8: 'B', 9: 'D', 10: 'C', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'A', 16: 'C', 17: 'B', 18: 'D', 19: 'A', 20: 'B' },
    score: 10.0,
    submissionDate: '2025-06-18 20:30',
    alunoName: 'Eduarda Ribeiro Martins',
    alunoRA: '1680482111005',
    provaOficial: 'PG1 Ciências da Natureza'
  },
  {
    id: 12,
    provaId: 2,
    alunoId: 6,
    turmaId: 1,
    answers: { 1: 'A', 2: 'B', 3: 'A', 4: 'D', 5: 'C', 6: 'A', 7: 'B', 8: 'B', 9: 'D', 10: 'C', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'A', 16: 'C', 17: 'B', 18: 'D', 19: 'A', 20: 'B' },
    score: 8.5,
    submissionDate: '2025-06-18 20:33',
    alunoName: 'Felipe Augusto Rocha',
    alunoRA: '1680482111006',
    provaOficial: 'PG1 Ciências da Natureza'
  },

  // Class 1 - Exam 3 (PG1 - Ciências Humanas) - Authentic Scanned Sheet Result
  {
    id: 17,
    provaId: 3,
    alunoId: 2,
    turmaId: 1,
    answers: { ...SAMPLE_SHEET_DATA.answers },
    score: 10.0,
    totalAcertos: 24,
    totalQuestoes: 24,
    areaScores: {
      'Geografia': { area: 'Geografia', correct: 8, total: 8, percentage: 100, questions: [1,2,3,4,5,6,7,8] },
      'História': { area: 'História', correct: 8, total: 8, percentage: 100, questions: [9,10,11,12,13,14,15,16] },
      'Filosofia': { area: 'Filosofia', correct: 4, total: 4, percentage: 100, questions: [17,18,19,20] },
      'Sociologia': { area: 'Sociologia', correct: 4, total: 4, percentage: 100, questions: [21,22,23,24] }
    },
    submissionDate: '2026-07-02 21:15',
    alunoName: 'Bruno Henrique de Almeida',
    alunoRA: '1680482111002',
    provaOficial: 'PG1 - Ciências Humanas',
    fileName: 'teste_OCR-preenchido.jpg',
    scannedSheetUrl: generateScannedSheetSvgUrl('Bruno Henrique de Almeida', '1680482111002', 'PG1 - Ciências Humanas', SAMPLE_SHEET_DATA.answers, 5)
  },

  // Class 3 - Exam 4 (Simulado)
  {
    id: 13,
    provaId: 4,
    alunoId: 7,
    turmaId: 3,
    answers: { 1: 'A', 2: 'C', 3: 'B', 4: 'D', 5: 'E', 6: 'B', 7: 'A', 8: 'C', 9: 'D', 10: 'E', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'E', 16: 'A', 17: 'B', 18: 'C', 19: 'D', 20: 'E' },
    score: 10.0,
    submissionDate: '2025-04-16 09:30',
    alunoName: 'Gabriela Lima Medeiros',
    alunoRA: '1680482111007',
    provaOficial: 'Simulado'
  },
  {
    id: 14,
    provaId: 4,
    alunoId: 8,
    turmaId: 3,
    answers: { 1: 'A', 2: 'C', 3: 'B', 4: 'A', 5: 'E', 6: 'B', 7: 'A', 8: 'C', 9: 'B', 10: 'E', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'E', 16: 'A', 17: 'B', 18: 'C', 19: 'D', 20: 'E' },
    score: 8.5,
    submissionDate: '2025-04-16 09:32',
    alunoName: 'Henrique Alves Barbosa',
    alunoRA: '1680482111008',
    provaOficial: 'Simulado'
  },
  {
    id: 15,
    provaId: 4,
    alunoId: 9,
    turmaId: 3,
    answers: { 1: 'A', 2: 'A', 3: 'B', 4: 'D', 5: 'E', 6: 'B', 7: 'A', 8: 'C', 9: 'D', 10: 'A', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'E', 16: 'A', 17: 'B', 18: 'C', 19: 'D', 20: 'E' },
    score: 8.5,
    submissionDate: '2025-04-16 09:35',
    alunoName: 'Isabela Duarte Correia',
    alunoRA: '1680482111009',
    provaOficial: 'Simulado'
  },
  {
    id: 16,
    provaId: 4,
    alunoId: 10,
    turmaId: 3,
    answers: { 1: 'A', 2: 'C', 3: 'C', 4: 'D', 5: 'E', 6: 'A', 7: 'A', 8: 'C', 9: 'D', 10: 'E', 11: 'A', 12: 'B', 13: 'C', 14: 'D', 15: 'E', 16: 'A', 17: 'B', 18: 'C', 19: 'D', 20: 'E' },
    score: 8.5,
    submissionDate: '2025-04-16 09:40',
    alunoName: 'João Pedro Guimarães Filho',
    alunoRA: '1680482111010',
    provaOficial: 'Simulado'
  }
];
