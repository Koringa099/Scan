import React, { useState } from 'react';
import { 
  Exam, 
  Course, 
  Subject, 
  ClassGroup, 
  Student, 
  Teacher, 
  Periodo, 
  ProvaOficial, 
  Alternative, 
  QuestionConfig,
  KnowledgeAreaRange,
  EVALUATION_TYPES 
} from '../types';
import { 
  BNCC_AREAS_CATEGORIES, 
  BNCC_DISCIPLINES, 
  getDisciplineColor, 
  getQuestionDiscipline 
} from '../utils/bncc';
import { PrintableAnswerSheet } from './PrintableAnswerSheet';
import { 
  Plus, 
  Printer, 
  Trash2, 
  Eye, 
  Calendar, 
  CheckCircle, 
  FileText,
  X,
  Sparkles,
  HelpCircle,
  Layers,
  BookOpen,
  SplitSquareVertical
} from 'lucide-react';

interface ManagementProofViewProps {
  exams: Exam[];
  courses: Course[];
  subjects: Subject[];
  classes: ClassGroup[];
  students: Student[];
  teacher: Teacher;
  onCreateExam: (newExam: Omit<Exam, 'id'>) => void;
  onDeleteExam: (examId: number) => void;
  onUpdateExam?: (updatedExam: Exam) => void;
}

export const ManagementProofView: React.FC<ManagementProofViewProps> = ({
  exams,
  courses,
  subjects,
  classes,
  students,
  teacher,
  onCreateExam,
  onDeleteExam,
  onUpdateExam
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedExamForPrint, setSelectedExamForPrint] = useState<Exam | null>(null);
  const [previewExam, setPreviewExam] = useState<Exam | null>(null);
  const [isEditingKey, setIsEditingKey] = useState(false);
  const [editingAnswersKey, setEditingAnswersKey] = useState<Record<number, QuestionConfig>>({});

  // Form states for creating new proof
  const [selectedCourseId, setSelectedCourseId] = useState<number>(courses[0]?.id || 1);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(subjects[0]?.id || 1);
  const [selectedPeriodo, setSelectedPeriodo] = useState<Periodo>('Noturno');
  const [selectedAno, setSelectedAno] = useState<number>(2026);
  const [selectedSemestre, setSelectedSemestre] = useState<number | string>(1);
  const [selectedProvaOficial, setSelectedProvaOficial] = useState<ProvaOficial>('PG1 - Ciências Humanas');
  const [examDate, setExamDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [qtdQuestoes, setQtdQuestoes] = useState<number>(24);
  const [qtdAlternativas, setQtdAlternativas] = useState<number>(5);

  // Pagination for questions (limited to 24 per page)
  const QUESTIONS_PER_PAGE = 24;
  const [modalPage, setModalPage] = useState<number>(1);
  const [previewPage, setPreviewPage] = useState<number>(1);

  // BNCC Knowledge Area Ranges State (Separação das questões por disciplina/área da BNCC)
  const [knowledgeAreaRanges, setKnowledgeAreaRanges] = useState<KnowledgeAreaRange[]>([
    { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: 8 },
    { id: 'area-2', area: 'História', startQuestion: 9, endQuestion: 16 },
    { id: 'area-3', area: 'Filosofia', startQuestion: 17, endQuestion: 20 },
    { id: 'area-4', area: 'Sociologia', startQuestion: 21, endQuestion: 24 }
  ]);

  const getAreaForQuestion = (qNum: number, ranges: KnowledgeAreaRange[]) => {
    const matched = ranges.find(r => qNum >= r.startQuestion && qNum <= r.endQuestion);
    return matched ? matched.area : 'Geografia';
  };

  // Dynamic answers key state
  const [answersKey, setAnswersKey] = useState<Record<number, QuestionConfig>>(() => {
    const initial: Record<number, QuestionConfig> = {};
    const defaultRanges: KnowledgeAreaRange[] = [
      { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: 8 },
      { id: 'area-2', area: 'História', startQuestion: 9, endQuestion: 16 },
      { id: 'area-3', area: 'Filosofia', startQuestion: 17, endQuestion: 20 },
      { id: 'area-4', area: 'Sociologia', startQuestion: 21, endQuestion: 24 }
    ];
    for (let i = 1; i <= 24; i++) {
      initial[i] = { 
        correctAnswer: 'A', 
        weight: 1.0, 
        area: getAreaForQuestion(i, defaultRanges) 
      };
    }
    return initial;
  });

  const handleQtdQuestoesChange = (newCount: number) => {
    setQtdQuestoes(newCount);
    setModalPage(1);

    // Adjust the last range's endQuestion or create a range to cover new question count
    setKnowledgeAreaRanges(prev => {
      if (prev.length === 0) {
        return [{ id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: newCount }];
      }
      const updated = [...prev];
      const last = { ...updated[updated.length - 1] };
      if (newCount < last.startQuestion) {
        // Filter out ranges that start beyond new count
        const valid = updated.filter(r => r.startQuestion <= newCount);
        if (valid.length > 0) {
          valid[valid.length - 1].endQuestion = newCount;
          return valid;
        }
        return [{ id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: newCount }];
      } else {
        last.endQuestion = newCount;
        updated[updated.length - 1] = last;
        return updated;
      }
    });

    setAnswersKey(prev => {
      const updated: Record<number, QuestionConfig> = {};
      const letters: Alternative[] = ['A', 'B', 'C', 'D', 'E'];
      for (let i = 1; i <= newCount; i++) {
        updated[i] = prev[i] || { 
          correctAnswer: letters[(i - 1) % qtdAlternativas], 
          weight: 1.0,
          area: getAreaForQuestion(i, knowledgeAreaRanges)
        };
      }
      return updated;
    });
  };

  const handleQtdAlternativasChange = (newCount: number) => {
    setQtdAlternativas(newCount);
    const validLetters: Alternative[] = (['A', 'B', 'C', 'D', 'E'] as Alternative[]).slice(0, newCount);
    setAnswersKey(prev => {
      const updated: Record<number, QuestionConfig> = {};
      for (let i = 1; i <= qtdQuestoes; i++) {
        const cur = prev[i];
        if (cur && validLetters.includes(cur.correctAnswer)) {
          updated[i] = cur;
        } else {
          updated[i] = {
            correctAnswer: 'A',
            weight: cur?.weight || 1.0,
            area: cur?.area || getAreaForQuestion(i, knowledgeAreaRanges)
          };
        }
      }
      return updated;
    });
  };

  const handleAnswerChange = (qNum: number, letter: Alternative) => {
    setAnswersKey(prev => ({
      ...prev,
      [qNum]: { ...prev[qNum], correctAnswer: letter }
    }));
  };

  const handleWeightChange = (qNum: number, weight: number) => {
    setAnswersKey(prev => ({
      ...prev,
      [qNum]: { ...prev[qNum], weight }
    }));
  };

  const handleQuestionAreaChange = (qNum: number, area: string) => {
    setAnswersKey(prev => ({
      ...prev,
      [qNum]: { ...prev[qNum], area }
    }));
  };

  const handleAddRange = () => {
    const last = knowledgeAreaRanges[knowledgeAreaRanges.length - 1];
    const newStart = last ? Math.min(last.endQuestion + 1, qtdQuestoes) : 1;
    const newEnd = Math.min(newStart + 3, qtdQuestoes);
    const newId = `area-${Date.now()}`;
    const newRange: KnowledgeAreaRange = {
      id: newId,
      area: 'História',
      startQuestion: newStart,
      endQuestion: newEnd
    };
    const nextRanges = [...knowledgeAreaRanges, newRange];
    setKnowledgeAreaRanges(nextRanges);

    setAnswersKey(prev => {
      const nextKey = { ...prev };
      for (let q = newStart; q <= newEnd; q++) {
        if (nextKey[q]) {
          nextKey[q] = { ...nextKey[q], area: newRange.area };
        }
      }
      return nextKey;
    });
  };

  const handleUpdateRange = (id: string, updates: Partial<KnowledgeAreaRange>) => {
    setKnowledgeAreaRanges(prev => {
      const nextRanges = prev.map(r => r.id === id ? { ...r, ...updates } : r);
      // Synchronize questions with these ranges
      setAnswersKey(prevKey => {
        const nextKey: Record<number, QuestionConfig> = {};
        for (let q = 1; q <= qtdQuestoes; q++) {
          const matched = nextRanges.find(r => q >= r.startQuestion && q <= r.endQuestion);
          nextKey[q] = {
            ...prevKey[q],
            area: matched?.area || prevKey[q]?.area || 'Geral'
          };
        }
        return nextKey;
      });
      return nextRanges;
    });
  };

  const handleRemoveRange = (id: string) => {
    setKnowledgeAreaRanges(prev => prev.filter(r => r.id !== id));
  };

  const handleApplyPreset = (preset: 'humanas' | 'natureza' | 'linguagens' | 'unica') => {
    let nextRanges: KnowledgeAreaRange[] = [];
    if (preset === 'humanas') {
      setQtdQuestoes(24);
      nextRanges = [
        { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: 8 },
        { id: 'area-2', area: 'História', startQuestion: 9, endQuestion: 16 },
        { id: 'area-3', area: 'Filosofia', startQuestion: 17, endQuestion: 20 },
        { id: 'area-4', area: 'Sociologia', startQuestion: 21, endQuestion: 24 }
      ];
    } else if (preset === 'natureza') {
      setQtdQuestoes(24);
      nextRanges = [
        { id: 'area-1', area: 'Biologia', startQuestion: 1, endQuestion: 8 },
        { id: 'area-2', area: 'Física', startQuestion: 9, endQuestion: 16 },
        { id: 'area-3', area: 'Química', startQuestion: 17, endQuestion: 24 }
      ];
    } else if (preset === 'linguagens') {
      setQtdQuestoes(24);
      nextRanges = [
        { id: 'area-1', area: 'Língua Portuguesa', startQuestion: 1, endQuestion: 10 },
        { id: 'area-2', area: 'Literatura', startQuestion: 11, endQuestion: 16 },
        { id: 'area-3', area: 'Língua Inglesa', startQuestion: 17, endQuestion: 20 },
        { id: 'area-4', area: 'Arte', startQuestion: 21, endQuestion: 24 }
      ];
    } else {
      nextRanges = [
        { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: qtdQuestoes }
      ];
    }

    setKnowledgeAreaRanges(nextRanges);
    setAnswersKey(prev => {
      const updated: Record<number, QuestionConfig> = {};
      const totalQ = preset === 'unica' ? qtdQuestoes : 24;
      for (let q = 1; q <= totalQ; q++) {
        const matched = nextRanges.find(r => q >= r.startQuestion && q <= r.endQuestion);
        updated[q] = {
          correctAnswer: prev[q]?.correctAnswer || 'A',
          weight: prev[q]?.weight || 1.0,
          area: matched?.area || 'Geografia'
        };
      }
      return updated;
    });
  };

  const handleRandomizeAnswers = () => {
    const letters: Alternative[] = (['A', 'B', 'C', 'D', 'E'] as Alternative[]).slice(0, qtdAlternativas);
    setAnswersKey(prev => {
      const updated: Record<number, QuestionConfig> = {};
      for (let i = 1; i <= qtdQuestoes; i++) {
        const randomLetter = letters[Math.floor(Math.random() * letters.length)];
        updated[i] = { 
          correctAnswer: randomLetter, 
          weight: prev[i]?.weight || 1.0,
          area: prev[i]?.area || getAreaForQuestion(i, knowledgeAreaRanges)
        };
      }
      return updated;
    });
  };

  const handleSubmitNewExam = (e: React.FormEvent) => {
    e.preventDefault();

    // Find or locate class
    const matchedClass = classes.find(c => 
      c.courseId === Number(selectedCourseId) &&
      c.subjectId === Number(selectedSubjectId) &&
      c.periodo === selectedPeriodo
    );

    const turmaId = matchedClass ? matchedClass.id : classes[0]?.id || 1;
    const course = courses.find(c => c.id === Number(selectedCourseId));
    const subject = subjects.find(s => s.id === Number(selectedSubjectId));

    // Calculate version
    const existingSameClassAndOfficial = exams.filter(ex => 
      ex.turmaId === turmaId && ex.provaOficial === selectedProvaOficial
    );
    const versaoProva = existingSameClassAndOfficial.length + 1;

    onCreateExam({
      turmaId,
      courseId: Number(selectedCourseId),
      subjectId: Number(selectedSubjectId),
      dataProva: examDate,
      versaoProva,
      provaOficial: selectedProvaOficial,
      qtdQuestoes,
      qtdAlternativas,
      knowledgeAreas: knowledgeAreaRanges,
      answersKey,
      courseName: course?.name || 'Curso Fatec',
      subjectName: subject?.name || 'Disciplina',
      periodo: selectedPeriodo,
      ano: selectedAno,
      semestre: selectedSemestre
    });

    setShowCreateModal(false);
  };

  const lettersList: Alternative[] = (['A', 'B', 'C', 'D', 'E'] as Alternative[]).slice(0, qtdAlternativas);

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Gerenciamento de Provas & Gabaritos</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Cadastre avaliações, configure o gabarito oficial com pesos e imprima folhas ópticas para os alunos.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Nova Prova / Gabarito
        </button>
      </div>

      {/* Table of Created Exams */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Provas Cadastradas ({exams.length})
          </span>
          <span className="text-xs text-slate-500">Gabaritos prontos para impressão com QR Code</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-700 text-xs uppercase font-semibold">
                <th className="py-3.5 px-4">Avaliação</th>
                <th className="py-3.5 px-4">Disciplina / Curso</th>
                <th className="py-3.5 px-4">Período / Ciclo</th>
                <th className="py-3.5 px-4">Data Prova</th>
                <th className="py-3.5 px-4">Questões</th>
                <th className="py-3.5 px-4 text-center">Gabarito</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {exams.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Nenhuma prova cadastrada ainda. Clique em "Nova Prova / Gabarito" para começar.
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-md font-bold text-xs ${
                          exam.provaOficial.startsWith('PG1')
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : exam.provaOficial.startsWith('PG2')
                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                            : exam.provaOficial === 'Simulado'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-purple-100 text-purple-800 border border-purple-200'
                        }`}>
                          {exam.provaOficial}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">v{exam.versaoProva}</span>
                      </div>
                      {exam.knowledgeAreas && exam.knowledgeAreas.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 mt-1.5 max-w-xs">
                          {exam.knowledgeAreas.map((ka) => {
                            const c = getDisciplineColor(ka.area);
                            return (
                              <span 
                                key={ka.id} 
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${c.badge}`}
                                title={`${ka.area}: Questões ${ka.startQuestion} a ${ka.endQuestion}`}
                              >
                                {ka.area} ({ka.endQuestion - ka.startQuestion + 1})
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{exam.subjectName}</div>
                      <div className="text-xs text-slate-500">{exam.courseName}</div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="font-medium">{exam.periodo}</span>
                      <span className="text-xs text-slate-400 block">{exam.ano} • {exam.semestre === 'TODOS' ? 'TODOS' : `${exam.semestre}º Semestre`}</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {exam.dataProva}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800">{exam.qtdQuestoes} questões</span>
                      <span className="text-xs text-slate-500 block">({exam.qtdAlternativas} alternativas)</span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setPreviewExam(exam)}
                        className="px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer"
                      >
                        Ver Chave
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedExamForPrint(exam)}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="Imprimir Folhas de Resposta com QR Code"
                        >
                          <Printer className="w-3.5 h-3.5" /> Folhas
                        </button>
                        <button
                          onClick={() => onDeleteExam(exam.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Excluir Prova"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE NEW EXAM MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-bold text-lg text-slate-900">Cadastrar Nova Prova & Gabarito Oficial</h3>
                <p className="text-xs text-slate-500">Defina o segmento, sala, período e selecione as alternativas oficiais</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSubmitNewExam} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Segmento da Educação</label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sala do Segmento</label>
                  <select
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Turno / Período</label>
                  <select
                    value={selectedPeriodo}
                    onChange={(e) => setSelectedPeriodo(e.target.value as Periodo)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="Noturno">Noturno</option>
                    <option value="Matutino">Matutino</option>
                    <option value="Vespertino">Vespertino</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Avaliação</label>
                  <select
                    value={selectedProvaOficial}
                    onChange={(e) => setSelectedProvaOficial(e.target.value as ProvaOficial)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="PG1 - Ciências Humanas">PG1 - Ciências Humanas</option>
                    <option value="PG1 Ciências da Natureza">PG1 Ciências da Natureza</option>
                    <option value="PG1 Linguagens">PG1 Linguagens</option>
                    <option value="Simulado">Simulado</option>
                    <option value="PG2 - Ciências Humanas">PG2 - Ciências Humanas</option>
                    <option value="PG2 Ciências da Natureza">PG2 Ciências da Natureza</option>
                    <option value="PG2 Linguagens">PG2 Linguagens</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Data de Aplicação</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Qtd Questões</label>
                    <select
                      value={qtdQuestoes}
                      onChange={(e) => handleQtdQuestoesChange(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value={16}>16 Questões</option>
                      <option value={20}>20 Questões</option>
                      <option value={24}>24 Questões (Padrão BNCC)</option>
                      <option value={64}>64 Questões</option>
                      <option value={84}>84 Questões</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Alternativas</label>
                    <select
                      value={qtdAlternativas}
                      onChange={(e) => handleQtdAlternativasChange(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value={3}>3 (A - C)</option>
                      <option value={4}>4 (A - D)</option>
                      <option value={5}>5 (A - E)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SEPARAÇÃO DAS QUESTÕES POR ÁREA DO CONHECIMENTO (BNCC) */}
              <div className="border border-indigo-200 bg-indigo-50/40 rounded-2xl p-4.5 space-y-3.5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-700" />
                      <h4 className="font-bold text-slate-900 text-sm">
                        Separação das Questões por Área do Conhecimento (BNCC)
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Indique a divisão das questões e selecione no dropdown ao lado a disciplina da BNCC (Ensino Fundamental e Médio).
                    </p>
                  </div>

                  {/* Model Presets */}
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 mr-0.5">Modelos:</span>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('humanas')}
                      className="px-2.5 py-1 bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                      title="1-8 Geografia, 9-16 História, 17-20 Filosofia, 21-24 Sociologia"
                    >
                      Ciências Humanas (Geo, Hist, Filo, Soc)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('natureza')}
                      className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                      title="Biologia, Física, Química"
                    >
                      Ciências da Natureza
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('linguagens')}
                      className="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                      title="Português, Literatura, Inglês, Arte"
                    >
                      Linguagens
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset('unica')}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                    >
                      Área Única
                    </button>
                  </div>
                </div>

                {/* Knowledge Area Ranges List */}
                <div className="space-y-2.5 pt-1">
                  {knowledgeAreaRanges.map((range, idx) => {
                    const qCount = Math.max(0, range.endQuestion - range.startQuestion + 1);
                    const colorStyle = getDisciplineColor(range.area);

                    return (
                      <div 
                        key={range.id} 
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs hover:border-indigo-300 transition-all"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold flex items-center justify-center font-mono">
                            {idx + 1}
                          </span>

                          <span className="text-xs font-semibold text-slate-600">Questões:</span>
                          <div className="flex items-center gap-1.5 font-mono text-xs">
                            <input
                              type="number"
                              min={1}
                              max={qtdQuestoes}
                              value={range.startQuestion}
                              onChange={(e) => handleUpdateRange(range.id, { startQuestion: Number(e.target.value) })}
                              className="w-14 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 font-bold text-center text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                            />
                            <span className="text-slate-400 font-sans text-xs">até</span>
                            <input
                              type="number"
                              min={range.startQuestion}
                              max={qtdQuestoes}
                              value={range.endQuestion}
                              onChange={(e) => handleUpdateRange(range.id, { endQuestion: Number(e.target.value) })}
                              className="w-14 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 font-bold text-center text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                            />
                          </div>

                          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            ({qCount} {qCount === 1 ? 'questão' : 'questões'})
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-1 sm:max-w-md">
                          <label className="text-xs font-semibold text-slate-600 shrink-0">Disciplina BNCC:</label>
                          <select
                            value={range.area}
                            onChange={(e) => handleUpdateRange(range.id, { area: e.target.value })}
                            className={`flex-1 border rounded-lg px-3 py-1.5 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer ${colorStyle.border} ${colorStyle.bg} ${colorStyle.text}`}
                          >
                            {BNCC_AREAS_CATEGORIES.map(category => (
                              <optgroup key={category.areaName} label={`📌 ${category.areaName}`}>
                                {category.disciplines.map(discipline => (
                                  <option key={discipline} value={discipline}>
                                    {discipline}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>

                          {knowledgeAreaRanges.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveRange(range.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Remover faixa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Range Controls & Add Button */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleAddRange}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Faixa / Área
                  </button>

                  <div className="text-[11px] text-slate-500 font-medium">
                    Cobertura: <span className="font-bold text-slate-800 font-mono">{knowledgeAreaRanges.reduce((acc, r) => acc + Math.max(0, r.endQuestion - r.startQuestion + 1), 0)}</span> de <span className="font-bold text-indigo-700 font-mono">{qtdQuestoes}</span> questões
                  </div>
                </div>
              </div>

              {/* Answers Key Builder */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Gabarito Oficial de Respostas</h4>
                    <p className="text-xs text-slate-500">Selecione a alternativa correta para cada questão ({qtdQuestoes} questões, {qtdAlternativas} alternativas - máx. 24 por página)</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRandomizeAnswers}
                    className="px-3 py-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Preencher Exemplo
                  </button>
                </div>

                {/* Questions Grid with 24 per page */}
                {(() => {
                  const totalModalPages = Math.ceil(qtdQuestoes / QUESTIONS_PER_PAGE);
                  const startQNum = (modalPage - 1) * QUESTIONS_PER_PAGE + 1;
                  const endQNum = Math.min(modalPage * QUESTIONS_PER_PAGE, qtdQuestoes);
                  const currentQuestions = Array.from(
                    { length: endQNum - startQNum + 1 },
                    (_, i) => startQNum + i
                  );

                  return (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {currentQuestions.map((qNum) => {
                          const currentAnswer = answersKey[qNum]?.correctAnswer || 'A';
                          const currentArea = answersKey[qNum]?.area || getAreaForQuestion(qNum, knowledgeAreaRanges);
                          const areaColor = getDisciplineColor(currentArea);

                          return (
                            <div 
                              key={qNum} 
                              className="flex items-center justify-between bg-white px-3 py-2.5 rounded-xl border border-slate-200 shadow-2xs hover:border-indigo-300 transition-all gap-2"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-bold text-xs text-slate-800 font-mono w-7 flex-shrink-0">
                                  {qNum.toString().padStart(2, '0')}.
                                </span>
                                <span 
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border truncate max-w-[85px] ${areaColor.badge}`}
                                  title={`Disciplina BNCC: ${currentArea}`}
                                >
                                  {currentArea}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                {lettersList.map((letter) => (
                                  <button
                                    key={letter}
                                    type="button"
                                    onClick={() => handleAnswerChange(qNum, letter)}
                                    className={`w-7 h-7 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center flex-shrink-0 ${
                                      currentAnswer === letter
                                        ? 'bg-indigo-600 text-white shadow-xs scale-105 ring-2 ring-indigo-300'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                                  >
                                    {letter}
                                  </button>
                                ))}
                              </div>

                              <div className="flex items-center gap-1 text-[11px] text-slate-500 flex-shrink-0 ml-1">
                                <span>Peso:</span>
                                <input
                                  type="number"
                                  step="0.5"
                                  min="0.5"
                                  max="10"
                                  value={answersKey[qNum]?.weight || 1.0}
                                  onChange={(e) => handleWeightChange(qNum, parseFloat(e.target.value) || 1.0)}
                                  className="w-11 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono text-xs font-semibold text-slate-700 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Pagination buttons (Limite as páginas a 24 questões por página) */}
                      {totalModalPages > 1 && (
                        <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                          <div className="text-xs text-slate-600 font-medium">
                            Página <span className="font-bold text-indigo-700">{modalPage}</span> de <span className="font-bold text-slate-800">{totalModalPages}</span> • Questões <span className="font-mono font-bold text-indigo-700">{startQNum}</span> a <span className="font-mono font-bold text-indigo-700">{endQNum}</span> ({qtdQuestoes} no total)
                          </div>

                          <div className="flex items-center flex-wrap gap-1.5">
                            <button
                              type="button"
                              disabled={modalPage === 1}
                              onClick={() => setModalPage(p => Math.max(1, p - 1))}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              Anterior
                            </button>

                            {Array.from({ length: totalModalPages }, (_, i) => i + 1).map((pg) => {
                              const pStart = (pg - 1) * QUESTIONS_PER_PAGE + 1;
                              const pEnd = Math.min(pg * QUESTIONS_PER_PAGE, qtdQuestoes);
                              return (
                                <button
                                  key={pg}
                                  type="button"
                                  onClick={() => setModalPage(pg)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    modalPage === pg
                                      ? 'bg-indigo-600 text-white shadow-xs scale-105'
                                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                                  }`}
                                >
                                  Página {pg} <span className="text-[10px] opacity-80">({pStart}-{pEnd})</span>
                                </button>
                              );
                            })}

                            <button
                              type="button"
                              disabled={modalPage === totalModalPages}
                              onClick={() => setModalPage(p => Math.min(totalModalPages, p + 1))}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              Próxima
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 text-sm font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-colors cursor-pointer"
                >
                  Salvar Prova
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW / EDIT ANSWER KEY MODAL */}
      {previewExam && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Gabarito Oficial: {previewExam.provaOficial}</h3>
                <p className="text-xs text-slate-500">
                  {previewExam.subjectName} • Versão {previewExam.versaoProva} • {Object.keys(previewExam.answersKey).length} questões • {previewExam.qtdAlternativas} alternativas (A–{(['A', 'B', 'C', 'D', 'E'] as Alternative[])[previewExam.qtdAlternativas - 1] || 'E'})
                </p>
              </div>
              <button 
                onClick={() => {
                  setPreviewExam(null);
                  setIsEditingKey(false);
                }} 
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* BNCC Knowledge Areas Pills */}
            {previewExam.knowledgeAreas && previewExam.knowledgeAreas.length > 0 && (
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3 mb-3.5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-indigo-900 uppercase flex items-center gap-1.5 mr-1">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-700" /> Disciplinas BNCC:
                </span>
                {previewExam.knowledgeAreas.map((ka) => {
                  const kaColor = getDisciplineColor(ka.area);
                  return (
                    <span 
                      key={ka.id} 
                      className={`text-xs font-bold px-2 py-0.5 rounded-lg border ${kaColor.badge}`}
                    >
                      {ka.area} <span className="font-mono text-[10px] opacity-80">(Q{ka.startQuestion.toString().padStart(2, '0')}–Q{ka.endQuestion.toString().padStart(2, '0')})</span>
                    </span>
                  );
                })}
              </div>
            )}

            {/* Editing Controls & Notice */}
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-semibold text-slate-700">
                {isEditingKey 
                  ? 'Modo de Edição: clique na letra correta para cada questão' 
                  : 'Chave oficial configurada para esta prova'}
              </span>

              <div className="flex items-center gap-2">
                {!isEditingKey ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAnswersKey({ ...previewExam.answersKey });
                      setIsEditingKey(true);
                    }}
                    className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    Editar Gabarito
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (onUpdateExam) {
                        const updated: Exam = {
                          ...previewExam,
                          qtdAlternativas: Math.max(previewExam.qtdAlternativas, 5),
                          answersKey: editingAnswersKey
                        };
                        onUpdateExam(updated);
                        setPreviewExam(updated);
                      }
                      setIsEditingKey(false);
                    }}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    Salvar Alterações
                  </button>
                )}
              </div>
            </div>

            {(() => {
              const currentKey = isEditingKey ? editingAnswersKey : previewExam.answersKey;
              const entries = Object.entries(currentKey);
              const totalPreviewPages = Math.ceil(entries.length / QUESTIONS_PER_PAGE);
              const startIdx = (previewPage - 1) * QUESTIONS_PER_PAGE;
              const currentEntries = entries.slice(startIdx, startIdx + QUESTIONS_PER_PAGE);
              const lettersPool: Alternative[] = (['A', 'B', 'C', 'D', 'E'] as Alternative[]).slice(0, Math.max(previewExam.qtdAlternativas, 5));

              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-96 overflow-y-auto pr-1">
                    {currentEntries.map(([qNumStr, conf]) => {
                      const qNum = Number(qNumStr);
                      const isSpecial = qNum === 3 || qNum === 23;
                      const qArea = conf.area || getQuestionDiscipline(previewExam, qNum);
                      const areaColor = getDisciplineColor(qArea);

                      return (
                        <div 
                          key={qNum} 
                          className={`p-2 rounded-xl border transition-all ${
                            isSpecial 
                              ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200' 
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1 gap-1">
                            <span className="font-bold text-xs text-slate-700">Q{qNumStr.padStart(2, '0')}</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border truncate max-w-[70px] ${areaColor.badge}`} title={`Disciplina: ${qArea}`}>
                              {qArea}
                            </span>
                          </div>

                          {!isEditingKey ? (
                            <div className="flex items-center justify-end">
                              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                                {conf.correctAnswer}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-1 mt-1">
                              {lettersPool.map((letter) => {
                                const isSelected = conf.correctAnswer === letter;
                                return (
                                  <button
                                    key={letter}
                                    type="button"
                                    onClick={() => {
                                      setEditingAnswersKey(prev => ({
                                        ...prev,
                                        [qNum]: { ...prev[qNum], correctAnswer: letter }
                                      }));
                                    }}
                                    className={`w-5 h-5 rounded-full text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center ${
                                      isSelected
                                        ? 'bg-indigo-600 text-white shadow-xs scale-110'
                                        : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                                    }`}
                                  >
                                    {letter}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {totalPreviewPages > 1 && (
                    <div className="flex items-center justify-between pt-3 border-t border-slate-200 text-xs text-slate-600">
                      <span>Página <span className="font-bold text-indigo-700">{previewPage}</span> de {totalPreviewPages}</span>
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: totalPreviewPages }, (_, i) => i + 1).map((pg) => (
                          <button
                            key={pg}
                            type="button"
                            onClick={() => setPreviewPage(pg)}
                            className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer transition-colors ${
                              previewPage === pg ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            Pág. {pg}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="mt-5 pt-3 border-t border-slate-200 flex justify-end gap-2">
              <button
                onClick={() => {
                  setPreviewExam(null);
                  setIsEditingKey(false);
                }}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE ANSWER SHEET MODAL */}
      {selectedExamForPrint && (
        <PrintableAnswerSheet
          exam={selectedExamForPrint}
          students={students}
          teacher={teacher}
          onClose={() => setSelectedExamForPrint(null)}
        />
      )}
    </div>
  );
};
