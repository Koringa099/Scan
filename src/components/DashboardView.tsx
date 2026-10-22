import React, { useState, useMemo } from 'react';
import { 
  Course, 
  Subject, 
  ClassGroup, 
  Student, 
  Exam, 
  StudentResult, 
  Periodo, 
  ProvaOficial,
  EVALUATION_TYPES 
} from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  FileCheck2, 
  Award, 
  Search, 
  SlidersHorizontal,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  BookOpen
} from 'lucide-react';
import { getQuestionDiscipline, getDisciplineColor } from '../utils/bncc';

interface DashboardViewProps {
  courses: Course[];
  subjects: Subject[];
  classes: ClassGroup[];
  students: Student[];
  exams: Exam[];
  results: StudentResult[];
  onNavigateToScanner: () => void;
  onNavigateToExams: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  courses,
  subjects,
  classes,
  students,
  exams,
  results,
  onNavigateToScanner,
  onNavigateToExams
}) => {
  // --- Filter states ---
  // Chart 1: Student P1 x P2
  const [selectedStudentId, setSelectedStudentId] = useState<number>(students[0]?.id || 1);
  const [selectedSubjectIdForStudent, setSelectedSubjectIdForStudent] = useState<number>(subjects[0]?.id || 1);
  const [showFilterChart1, setShowFilterChart1] = useState(false);

  // Chart 2: Comparativo Turmas (Turma A vs Turma B)
  const [showFilterChart2, setShowFilterChart2] = useState(false);
  const [compSubjectId, setCompSubjectId] = useState<number>(subjects[0]?.id || 1);
  const [compCourseId, setCompCourseId] = useState<number>(courses[0]?.id || 1);
  const [turmaA_periodo, setTurmaA_periodo] = useState<Periodo>('Noturno');
  const [turmaA_prova, setTurmaA_prova] = useState<ProvaOficial>(exams[0]?.provaOficial || EVALUATION_TYPES[0]);
  const [turmaB_periodo, setTurmaB_periodo] = useState<Periodo>('Matutino');
  const [turmaB_prova, setTurmaB_prova] = useState<ProvaOficial>(exams[0]?.provaOficial || EVALUATION_TYPES[0]);

  // Chart 3: Média da Turma
  const [showFilterChart3, setShowFilterChart3] = useState(false);
  const [mediaClassId, setMediaClassId] = useState<number>(classes[0]?.id || 1);
  const [mediaProva, setMediaProva] = useState<ProvaOficial>(exams[0]?.provaOficial || EVALUATION_TYPES[0]);

  // Chart 4: Questões certas vs erradas
  const [showFilterChart4, setShowFilterChart4] = useState(false);
  const [questoesExamId, setQuestoesExamId] = useState<number>(exams[0]?.id || 1);

  // Available evaluation options
  const availableEvaluations = useMemo(() => {
    return Array.from(new Set([...EVALUATION_TYPES, ...exams.map(e => e.provaOficial)]));
  }, [exams]);

  // --- KPI Computations ---
  const totalSubmissions = results.length;
  const averageScoreAll = totalSubmissions > 0 
    ? (results.reduce((acc, curr) => acc + curr.score, 0) / totalSubmissions).toFixed(1)
    : '0.0';
  
  const approvalRate = totalSubmissions > 0
    ? ((results.filter(r => r.score >= 6.0).length / totalSubmissions) * 100).toFixed(0)
    : '0';

  // --- Chart 1 Data: Student evaluations ---
  const studentChartData = useMemo(() => {
    const student = students.find(s => s.id === Number(selectedStudentId));
    if (!student) return [];

    // Find student results in this subject
    const studentResultsInSubject = results.filter(r => {
      const exam = exams.find(e => e.id === r.provaId);
      return r.alunoId === student.id && exam?.subjectId === Number(selectedSubjectIdForStudent);
    });

    if (studentResultsInSubject.length === 0) {
      return [
        { name: 'Sem avaliações', nota: 0, fill: '#cbd5e1' }
      ];
    }

    const palette = ['#4f46e5', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#6366f1'];
    return studentResultsInSubject.map((r, index) => ({
      name: r.provaOficial,
      nota: r.score,
      fill: palette[index % palette.length]
    }));
  }, [selectedStudentId, selectedSubjectIdForStudent, students, results, exams]);

  // --- Chart 2 Data: Comparativo Turmas ---
  const comparativoTurmasData = useMemo(() => {
    const calcMedia = (periodo: Periodo, prova: ProvaOficial) => {
      const matchingExams = exams.filter(e => 
        e.subjectId === Number(compSubjectId) && 
        e.courseId === Number(compCourseId) && 
        e.periodo === periodo && 
        e.provaOficial === prova
      );
      const examIds = matchingExams.map(e => e.id);
      const matchingResults = results.filter(r => examIds.includes(r.provaId));
      if (matchingResults.length === 0) return 0;
      return matchingResults.reduce((acc, r) => acc + r.score, 0) / matchingResults.length;
    };

    const mediaA = calcMedia(turmaA_periodo, turmaA_prova);
    const mediaB = calcMedia(turmaB_periodo, turmaB_prova);

    return [
      { name: `Turma A (${turmaA_periodo} - ${turmaA_prova})`, media: Number(mediaA.toFixed(2)), fill: '#3b82f6' },
      { name: `Turma B (${turmaB_periodo} - ${turmaB_prova})`, media: Number(mediaB.toFixed(2)), fill: '#10b981' },
    ];
  }, [compSubjectId, compCourseId, turmaA_periodo, turmaA_prova, turmaB_periodo, turmaB_prova, exams, results]);

  // --- Chart 3 Data: Média da Turma (Gauge / Pie) ---
  const { classAvg, classAvgRemaining } = useMemo(() => {
    const matchingExams = exams.filter(e => e.turmaId === Number(mediaClassId) && e.provaOficial === mediaProva);
    const examIds = matchingExams.map(e => e.id);
    const matchingResults = results.filter(r => examIds.includes(r.provaId));
    
    const avg = matchingResults.length > 0 
      ? matchingResults.reduce((acc, r) => acc + r.score, 0) / matchingResults.length
      : 0;

    return {
      classAvg: Number(avg.toFixed(1)),
      classAvgRemaining: Number((10 - avg).toFixed(1))
    };
  }, [mediaClassId, mediaProva, exams, results]);

  const pieData = [
    { name: 'Média da Turma', value: classAvg, color: classAvg >= 6 ? '#10b981' : '#f59e0b' },
    { name: 'Restante', value: Math.max(0, classAvgRemaining), color: '#e2e8f0' }
  ];

  // --- Chart 4 Data: Questões certas vs erradas ---
  const questoesData = useMemo(() => {
    const targetExam = exams.find(e => e.id === Number(questoesExamId));
    if (!targetExam) return [];

    const examResults = results.filter(r => r.provaId === targetExam.id);
    const totalStudentsInExam = examResults.length;

    const data = [];
    for (let q = 1; q <= targetExam.qtdQuestoes; q++) {
      const correctAns = targetExam.answersKey[q]?.correctAnswer;
      const disciplina = getQuestionDiscipline(targetExam, q);
      let acertos = 0;
      let erros = 0;

      examResults.forEach(res => {
        if (res.answers[q] === correctAns) {
          acertos++;
        } else {
          erros++;
        }
      });

      // If no submissions, show baseline
      data.push({
        name: `Q${q}`,
        disciplina,
        acertos: totalStudentsInExam > 0 ? acertos : 0,
        erros: totalStudentsInExam > 0 ? erros : 0,
        pct: totalStudentsInExam > 0 ? Math.round((acertos / totalStudentsInExam) * 100) : 0
      });
    }

    return data;
  }, [questoesExamId, exams, results]);

  const selectedStudent = students.find(s => s.id === Number(selectedStudentId));
  const selectedExamForQuestions = exams.find(e => e.id === Number(questoesExamId));

  return (
    <div className="space-y-8">
      {/* Top Banner & KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total de Alunos</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{students.length}</h3>
            <p className="text-xs text-emerald-600 font-medium mt-1">Ativos em {classes.length} turmas</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Provas Criadas</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{exams.length}</h3>
            <p className="text-xs text-slate-500 font-medium mt-1">Gabaritos ópticos prontos</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FileCheck2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Gabaritos Corrigidos</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{totalSubmissions}</h3>
            <p className="text-xs text-emerald-600 font-medium mt-1">{approvalRate}% taxa de aprovação</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Média Geral</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{averageScoreAll} <span className="text-sm font-normal text-slate-400">/ 10</span></h3>
            <p className="text-xs text-indigo-600 font-medium mt-1">Todas as avaliações</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid of 4 Core Highcharts Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* CHART 1: Student P1 x P2 Performance */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Desempenho do Aluno (P1 × P2 × P3)</h3>
                <p className="text-xs text-slate-500">
                  {selectedStudent ? `${selectedStudent.name} (Matrícula: ${selectedStudent.ra})` : 'Selecione o aluno'}
                </p>
              </div>
              <button
                onClick={() => setShowFilterChart1(!showFilterChart1)}
                className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filtrar</span>
              </button>
            </div>

            {/* Expandable Filter Box */}
            {showFilterChart1 && (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Selecionar Aluno</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name} (Matrícula: {s.ra})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Disciplina</label>
                  <select
                    value={selectedSubjectIdForStudent}
                    onChange={(e) => setSelectedSubjectIdForStudent(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Bar Chart */}
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} />
                  <Tooltip 
                    formatter={(val: any) => [`${val} pontos`, 'Nota']}
                    contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="nota" radius={[6, 6, 0, 0]} maxBarSize={45}>
                    {studentChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Critério de aprovação: Média ≥ 6.0</span>
            <span className="font-semibold text-indigo-600">{studentChartData.length} avaliação(ões) registrada(s)</span>
          </div>
        </div>

        {/* CHART 2: Comparativo entre duas turmas */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Comparativo de Turmas</h3>
                <p className="text-xs text-slate-500">Análise de média de notas entre diferentes turmas</p>
              </div>
              <button
                onClick={() => setShowFilterChart2(!showFilterChart2)}
                className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Configurar</span>
              </button>
            </div>

            {/* Expandable Filter Box */}
            {showFilterChart2 && (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 space-y-3 animate-in fade-in duration-200 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-600">Sala do Segmento</label>
                    <select 
                      value={compSubjectId}
                      onChange={(e) => setCompSubjectId(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 mt-1"
                    >
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600">Segmento da Educação</label>
                    <select 
                      value={compCourseId}
                      onChange={(e) => setCompCourseId(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 mt-1"
                    >
                      {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <p className="font-bold text-blue-600 mb-1">Turma A</p>
                    <div className="flex gap-2">
                      <select 
                        value={turmaA_periodo}
                        onChange={(e) => setTurmaA_periodo(e.target.value as Periodo)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5"
                      >
                        <option value="Noturno">Noturno</option>
                        <option value="Matutino">Matutino</option>
                        <option value="Vespertino">Vespertino</option>
                      </select>
                      <select 
                        value={turmaA_prova}
                        onChange={(e) => setTurmaA_prova(e.target.value as ProvaOficial)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5"
                      >
                        {availableEvaluations.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-emerald-600 mb-1">Turma B</p>
                    <div className="flex gap-2">
                      <select 
                        value={turmaB_periodo}
                        onChange={(e) => setTurmaB_periodo(e.target.value as Periodo)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5"
                      >
                        <option value="Matutino">Matutino</option>
                        <option value="Noturno">Noturno</option>
                        <option value="Vespertino">Vespertino</option>
                      </select>
                      <select 
                        value={turmaB_prova}
                        onChange={(e) => setTurmaB_prova(e.target.value as ProvaOficial)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5"
                      >
                        {availableEvaluations.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Horizontal or Vertical Bar Comparison */}
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparativoTurmasData} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" domain={[0, 10]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} width={120} />
                  <Tooltip 
                    formatter={(val: any) => [`${val} / 10.0`, 'Média']}
                    contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="media" radius={[0, 6, 6, 0]} maxBarSize={30}>
                    {comparativoTurmasData.map((entry, index) => (
                      <Cell key={`comp-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Diferença: {Math.abs((comparativoTurmasData[0]?.media || 0) - (comparativoTurmasData[1]?.media || 0)).toFixed(2)} pontos</span>
            <span className="text-slate-600">Baseado em gabaritos escaneados</span>
          </div>
        </div>

        {/* CHART 3: Média da Turma (Gauge / Pie) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Média da Turma</h3>
                <p className="text-xs text-slate-500">Aproveitamento percentual e média ponderada</p>
              </div>
              <button
                onClick={() => setShowFilterChart3(!showFilterChart3)}
                className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Turma</span>
              </button>
            </div>

            {/* Filter */}
            {showFilterChart3 && (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 grid grid-cols-2 gap-3 animate-in fade-in duration-200 text-xs">
                <div>
                  <label className="font-semibold text-slate-600">Turma</label>
                  <select 
                    value={mediaClassId}
                    onChange={(e) => setMediaClassId(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 mt-1"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.subjectName} ({c.periodo})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600">Avaliação</label>
                  <select 
                    value={mediaProva}
                    onChange={(e) => setMediaProva(e.target.value as ProvaOficial)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 mt-1"
                  >
                    {availableEvaluations.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Donut chart */}
            <div className="h-64 w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => [`${val} pts`, 'Valor']} />
                </PieChart>
              </ResponsiveContainer>

              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-extrabold text-slate-900">{classAvg.toFixed(1)}</span>
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">de 10.0</span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                  classAvg >= 6.0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {classAvg >= 6.0 ? 'Acima da Média' : 'Abaixo da Média'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Média: {classAvg.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200"></span> Meta: 10.0
            </span>
          </div>
        </div>

        {/* CHART 4: Questões Certas por Questões Erradas */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Acertos & Erros por Questão</h3>
                <p className="text-xs text-slate-500">
                  {selectedExamForQuestions ? `${selectedExamForQuestions.subjectName} (${selectedExamForQuestions.provaOficial})` : 'Prova'}
                </p>
              </div>
              <button
                onClick={() => setShowFilterChart4(!showFilterChart4)}
                className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Escolher Prova</span>
              </button>
            </div>

            {/* Filter */}
            {showFilterChart4 && (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 animate-in fade-in duration-200 text-xs">
                <label className="font-semibold text-slate-600">Selecione a Prova Aplicada</label>
                <select 
                  value={questoesExamId}
                  onChange={(e) => setQuestoesExamId(Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 mt-1"
                >
                  {exams.map(ex => (
                    <option key={ex.id} value={ex.id}>
                      {ex.subjectName} - {ex.provaOficial} ({ex.periodo}) - Data: {ex.dataProva}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* BNCC Knowledge Areas Pills for the Exam */}
            {selectedExamForQuestions?.knowledgeAreas && selectedExamForQuestions.knowledgeAreas.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-3 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> Áreas da BNCC:
                </span>
                {selectedExamForQuestions.knowledgeAreas.map(ka => {
                  const c = getDisciplineColor(ka.area);
                  return (
                    <span key={ka.id} className={`text-[10px] font-mono px-2 py-0.5 rounded-md border font-semibold ${c.badge}`}>
                      {ka.area} (Q{ka.startQuestion.toString().padStart(2, '0')}-Q{ka.endQuestion.toString().padStart(2, '0')})
                    </span>
                  );
                })}
              </div>
            )}

            {/* Bar Chart */}
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={questoesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const dataPoint = payload[0].payload as { name: string; disciplina: string; acertos: number; erros: number; pct: number };
                        const c = getDisciplineColor(dataPoint.disciplina);
                        return (
                          <div className="bg-slate-900 text-white text-xs p-2.5 rounded-xl shadow-xl border border-slate-700 space-y-1">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1">
                              <span className="font-bold font-mono">{label}</span>
                              <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${c.badge}`}>
                                {dataPoint.disciplina}
                              </span>
                            </div>
                            <p className="text-emerald-400 font-medium">Acertos: <strong>{dataPoint.acertos}</strong> ({dataPoint.pct}%)</p>
                            <p className="text-rose-400 font-medium">Erros: <strong>{dataPoint.erros}</strong></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="acertos" name="Acertos" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="erros" name="Erros" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total de questões analisadas: {questoesData.length}</span>
            <span className="font-medium text-emerald-600">Diagnóstico pedagógico ativo</span>
          </div>
        </div>

      </div>

      {/* Quick Action Cards Banner */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-400/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> Fluxo de Correção Integrado
          </div>
          <h3 className="text-xl font-bold text-white">Pronto para gerar gabaritos ou escanear provas?</h3>
          <p className="text-sm text-slate-300 max-w-xl">
            Crie novos gabaritos com QR Code para impressão ou envie fotos de folhas de respostas preenchidas pelos alunos para correção instantânea por OMR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onNavigateToExams}
            className="px-4 py-2.5 bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-xl text-sm transition-all shadow-sm cursor-pointer"
          >
            Criar Prova / Imprimir
          </button>
          <button
            onClick={onNavigateToScanner}
            className="px-4 py-2.5 bg-indigo-600 text-white hover:bg-indigo-500 font-semibold rounded-xl text-sm transition-all shadow-sm cursor-pointer"
          >
            Abrir Corretor OMR
          </button>
        </div>
      </div>
    </div>
  );
};
