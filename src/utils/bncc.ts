import { Alternative, Exam, QuestionConfig, AreaScore } from '../types';

export interface BnccDiscipline {
  id: string;
  name: string;
  area: string;
  etapa: 'Fundamental' | 'Médio' | 'Ambos';
  color: {
    bg: string;
    text: string;
    border: string;
    badge: string;
    progress: string;
  };
}

export interface BnccAreaCategory {
  areaName: string;
  disciplines: string[];
}

/**
 * Disciplinas da Base Nacional Comum Curricular (BNCC) do Brasil
 * Abrange Ensino Fundamental e Ensino Médio.
 */
export const BNCC_AREAS_CATEGORIES: BnccAreaCategory[] = [
  {
    areaName: 'Ciências Humanas e Sociais Aplicadas',
    disciplines: ['Geografia', 'História', 'Filosofia', 'Sociologia']
  },
  {
    areaName: 'Linguagens e suas Tecnologias',
    disciplines: ['Língua Portuguesa', 'Literatura', 'Redação', 'Língua Inglesa', 'Arte', 'Educação Física']
  },
  {
    areaName: 'Matemática e suas Tecnologias',
    disciplines: ['Matemática']
  },
  {
    areaName: 'Ciências da Natureza e suas Tecnologias',
    disciplines: ['Ciências', 'Biologia', 'Física', 'Química']
  },
  {
    areaName: 'Ensino Religioso e Formação Cidadã',
    disciplines: ['Ensino Religioso', 'Projeto de Vida', 'Eletiva']
  }
];

export const BNCC_DISCIPLINES: BnccDiscipline[] = [
  // Ciências Humanas
  {
    id: 'geo',
    name: 'Geografia',
    area: 'Ciências Humanas e Sociais Aplicadas',
    etapa: 'Ambos',
    color: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-300',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      progress: 'bg-emerald-500'
    }
  },
  {
    id: 'hist',
    name: 'História',
    area: 'Ciências Humanas e Sociais Aplicadas',
    etapa: 'Ambos',
    color: {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-300',
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      progress: 'bg-amber-500'
    }
  },
  {
    id: 'filo',
    name: 'Filosofia',
    area: 'Ciências Humanas e Sociais Aplicadas',
    etapa: 'Médio',
    color: {
      bg: 'bg-indigo-50',
      text: 'text-indigo-800',
      border: 'border-indigo-300',
      badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      progress: 'bg-indigo-500'
    }
  },
  {
    id: 'soc',
    name: 'Sociologia',
    area: 'Ciências Humanas e Sociais Aplicadas',
    etapa: 'Médio',
    color: {
      bg: 'bg-purple-50',
      text: 'text-purple-800',
      border: 'border-purple-300',
      badge: 'bg-purple-100 text-purple-800 border-purple-200',
      progress: 'bg-purple-500'
    }
  },
  // Linguagens
  {
    id: 'port',
    name: 'Língua Portuguesa',
    area: 'Linguagens e suas Tecnologias',
    etapa: 'Ambos',
    color: {
      bg: 'bg-blue-50',
      text: 'text-blue-800',
      border: 'border-blue-300',
      badge: 'bg-blue-100 text-blue-800 border-blue-200',
      progress: 'bg-blue-500'
    }
  },
  {
    id: 'lit',
    name: 'Literatura',
    area: 'Linguagens e suas Tecnologias',
    etapa: 'Médio',
    color: {
      bg: 'bg-cyan-50',
      text: 'text-cyan-800',
      border: 'border-cyan-300',
      badge: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      progress: 'bg-cyan-500'
    }
  },
  {
    id: 'red',
    name: 'Redação',
    area: 'Linguagens e suas Tecnologias',
    etapa: 'Ambos',
    color: {
      bg: 'bg-sky-50',
      text: 'text-sky-800',
      border: 'border-sky-300',
      badge: 'bg-sky-100 text-sky-800 border-sky-200',
      progress: 'bg-sky-500'
    }
  },
  {
    id: 'ing',
    name: 'Língua Inglesa',
    area: 'Linguagens e suas Tecnologias',
    etapa: 'Ambos',
    color: {
      bg: 'bg-teal-50',
      text: 'text-teal-800',
      border: 'border-teal-300',
      badge: 'bg-teal-100 text-teal-800 border-teal-200',
      progress: 'bg-teal-500'
    }
  },
  {
    id: 'arte',
    name: 'Arte',
    area: 'Linguagens e suas Tecnologias',
    etapa: 'Ambos',
    color: {
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-300',
      badge: 'bg-rose-100 text-rose-800 border-rose-200',
      progress: 'bg-rose-500'
    }
  },
  {
    id: 'edfis',
    name: 'Educação Física',
    area: 'Linguagens e suas Tecnologias',
    etapa: 'Ambos',
    color: {
      bg: 'bg-orange-50',
      text: 'text-orange-800',
      border: 'border-orange-300',
      badge: 'bg-orange-100 text-orange-800 border-orange-200',
      progress: 'bg-orange-500'
    }
  },
  // Matemática
  {
    id: 'mat',
    name: 'Matemática',
    area: 'Matemática e suas Tecnologias',
    etapa: 'Ambos',
    color: {
      bg: 'bg-red-50',
      text: 'text-red-800',
      border: 'border-red-300',
      badge: 'bg-red-100 text-red-800 border-red-200',
      progress: 'bg-red-500'
    }
  },
  // Ciências da Natureza
  {
    id: 'cie',
    name: 'Ciências',
    area: 'Ciências da Natureza e suas Tecnologias',
    etapa: 'Fundamental',
    color: {
      bg: 'bg-lime-50',
      text: 'text-lime-800',
      border: 'border-lime-300',
      badge: 'bg-lime-100 text-lime-800 border-lime-200',
      progress: 'bg-lime-500'
    }
  },
  {
    id: 'bio',
    name: 'Biologia',
    area: 'Ciências da Natureza e suas Tecnologias',
    etapa: 'Médio',
    color: {
      bg: 'bg-green-50',
      text: 'text-green-800',
      border: 'border-green-300',
      badge: 'bg-green-100 text-green-800 border-green-200',
      progress: 'bg-green-500'
    }
  },
  {
    id: 'fis',
    name: 'Física',
    area: 'Ciências da Natureza e suas Tecnologias',
    etapa: 'Médio',
    color: {
      bg: 'bg-violet-50',
      text: 'text-violet-800',
      border: 'border-violet-300',
      badge: 'bg-violet-100 text-violet-800 border-violet-200',
      progress: 'bg-violet-500'
    }
  },
  {
    id: 'qui',
    name: 'Química',
    area: 'Ciências da Natureza e suas Tecnologias',
    etapa: 'Médio',
    color: {
      bg: 'bg-fuchsia-50',
      text: 'text-fuchsia-800',
      border: 'border-fuchsia-300',
      badge: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
      progress: 'bg-fuchsia-500'
    }
  },
  // Ensino Religioso / Diversificada
  {
    id: 'rel',
    name: 'Ensino Religioso',
    area: 'Ensino Religioso e Formação Cidadã',
    etapa: 'Fundamental',
    color: {
      bg: 'bg-slate-50',
      text: 'text-slate-800',
      border: 'border-slate-300',
      badge: 'bg-slate-100 text-slate-800 border-slate-200',
      progress: 'bg-slate-500'
    }
  },
  {
    id: 'proj',
    name: 'Projeto de Vida',
    area: 'Itinerários Formativos',
    etapa: 'Médio',
    color: {
      bg: 'bg-yellow-50',
      text: 'text-yellow-800',
      border: 'border-yellow-300',
      badge: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      progress: 'bg-yellow-500'
    }
  },
  {
    id: 'elet',
    name: 'Eletiva',
    area: 'Itinerários Formativos',
    etapa: 'Médio',
    color: {
      bg: 'bg-stone-50',
      text: 'text-stone-800',
      border: 'border-stone-300',
      badge: 'bg-stone-100 text-stone-800 border-stone-200',
      progress: 'bg-stone-500'
    }
  }
];

export const BNCC_DISCIPLINE_NAMES = BNCC_DISCIPLINES.map(d => d.name);

/**
 * Returns color classes for a discipline name
 */
export function getDisciplineColor(name?: string) {
  const found = BNCC_DISCIPLINES.find(d => d.name.toLowerCase() === (name || '').toLowerCase());
  if (found) return found.color;
  return {
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-200',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    progress: 'bg-slate-500'
  };
}

/**
 * Resolves the area/discipline for a given question in an exam
 */
export function getQuestionDiscipline(exam: Exam | null | undefined, questionNumber: number): string {
  if (!exam) return 'Geral';

  // 1. Direct assignment in question config
  const qConfig = exam.answersKey[questionNumber];
  if (qConfig?.area) {
    return qConfig.area;
  }

  // 2. Check knowledgeArea ranges
  if (exam.knowledgeAreas && exam.knowledgeAreas.length > 0) {
    const range = exam.knowledgeAreas.find(
      r => questionNumber >= r.startQuestion && questionNumber <= r.endQuestion
    );
    if (range) return range.area;
  }

  // 3. Fallback based on known presets
  if (exam.provaOficial.includes('Ciências Humanas')) {
    if (exam.qtdQuestoes === 16) {
      if (questionNumber <= 4) return 'Geografia';
      if (questionNumber <= 8) return 'História';
      if (questionNumber <= 12) return 'Filosofia';
      return 'Sociologia';
    }
    if (questionNumber <= 8) return 'Geografia';
    if (questionNumber <= 16) return 'História';
    if (questionNumber <= 20) return 'Filosofia';
    return 'Sociologia';
  }

  return exam.subjectName || 'Geral';
}

/**
 * Detailed calculation of total correct answers and performance by knowledge area
 */
export function calculateExamScoreWithAreas(
  exam: Exam,
  studentAnswers: Record<number, Alternative>
) {
  const totalQuestions = exam.qtdQuestoes;
  let correctCount = 0;
  let totalScore = 0;
  let maxScore = 0;

  const areaMap: Record<string, { correct: number; total: number; questions: number[] }> = {};
  const details = [];

  for (let q = 1; q <= totalQuestions; q++) {
    const config = exam.answersKey[q] || { correctAnswer: 'A', weight: 1.0 };
    const weight = config.weight || 1.0;
    maxScore += weight;

    const area = config.area || getQuestionDiscipline(exam, q);

    if (!areaMap[area]) {
      areaMap[area] = { correct: 0, total: 0, questions: [] };
    }
    areaMap[area].total += 1;
    areaMap[area].questions.push(q);

    const studentAns = studentAnswers[q];
    const isCorrect = studentAns === config.correctAnswer;

    if (isCorrect) {
      correctCount += 1;
      totalScore += weight;
      areaMap[area].correct += 1;
    }

    details.push({
      questionNumber: q,
      correctAnswer: config.correctAnswer,
      studentAnswer: studentAns,
      isCorrect,
      weight,
      area
    });
  }

  const areaScores: Record<string, AreaScore> = {};
  Object.entries(areaMap).forEach(([areaName, data]) => {
    areaScores[areaName] = {
      area: areaName,
      correct: data.correct,
      total: data.total,
      percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
      questions: data.questions
    };
  });

  const normalizedScore = maxScore > 0 ? Number(((totalScore / maxScore) * 10).toFixed(1)) : 0;

  return {
    correctCount,
    totalQuestions,
    totalScore: normalizedScore,
    rawScore: totalScore,
    maxScore,
    percentage: totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0,
    areaScores,
    details
  };
}
