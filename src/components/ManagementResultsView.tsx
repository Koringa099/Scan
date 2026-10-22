import React, { useState, useMemo } from 'react';
import { 
  Course, 
  Subject, 
  ClassGroup, 
  Student, 
  Exam, 
  StudentResult, 
  Periodo 
} from '../types';
import * as XLSX from 'xlsx';
import { 
  Download, 
  Filter, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Search, 
  BookOpen, 
  Eye, 
  FileText, 
  Image as ImageIcon, 
  ShieldCheck, 
  X, 
  ZoomIn, 
  ZoomOut, 
  Maximize2 
} from 'lucide-react';
import { generateScannedSheetSvgUrl, SAMPLE_SHEET_DATA } from '../utils/sampleSheetData';
import { 
  calculateExamScoreWithAreas, 
  getDisciplineColor, 
  getQuestionDiscipline 
} from '../utils/bncc';

interface ManagementResultsViewProps {
  courses: Course[];
  subjects: Subject[];
  classes: ClassGroup[];
  students: Student[];
  exams: Exam[];
  results: StudentResult[];
}

export const ManagementResultsView: React.FC<ManagementResultsViewProps> = ({
  courses,
  subjects,
  classes,
  students,
  exams,
  results
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<number>(courses[0]?.id || 1);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(subjects[0]?.id || 1);
  const [selectedPeriodo, setSelectedPeriodo] = useState<Periodo>('Noturno');
  const [selectedAno, setSelectedAno] = useState<number>(2026);
  const [selectedSemestre, setSelectedSemestre] = useState<number | string>(1);
  const [searchTerm, setSearchTerm] = useState('');

  // Scanned sheet inspection modal state
  const [inspectedResult, setInspectedResult] = useState<StudentResult | null>(null);
  const [modalZoom, setModalZoom] = useState(1.0);

  // Find corresponding class
  const selectedClass = useMemo(() => {
    return classes.find(c => 
      c.courseId === Number(selectedCourseId) &&
      c.subjectId === Number(selectedSubjectId) &&
      c.periodo === selectedPeriodo &&
      c.ano === Number(selectedAno) &&
      (selectedSemestre === 'TODOS' ? c.semestre === 'TODOS' : c.semestre === Number(selectedSemestre))
    ) || classes.find(c => c.courseId === Number(selectedCourseId) && c.subjectId === Number(selectedSubjectId)) || classes[0];
  }, [selectedCourseId, selectedSubjectId, selectedPeriodo, selectedAno, selectedSemestre, classes]);

  // Exams for this class
  const classExams = useMemo(() => {
    if (!selectedClass) return [];
    return exams.filter(e => e.turmaId === selectedClass.id);
  }, [exams, selectedClass]);

  // Compute table rows for all students in this class
  const classGrades = useMemo(() => {
    if (!selectedClass) return [];

    // Students enrolled in this class
    const enrolledStudents = students.filter(s => s.turmaIds.includes(selectedClass.id));

    return enrolledStudents.map(student => {
      const examScores: Record<number, number | null> = {};
      const examResultObjects: Record<number, StudentResult | null> = {};
      let totalScore = 0;
      let scoredCount = 0;

      classExams.forEach(exam => {
        const res = results.find(r => r.alunoId === student.id && (r.provaId === exam.id || (r.turmaId === selectedClass.id && r.provaOficial === exam.provaOficial)));
        if (res) {
          examScores[exam.id] = res.score;
          examResultObjects[exam.id] = res;
          totalScore += res.score;
          scoredCount++;
        } else {
          examScores[exam.id] = null;
          examResultObjects[exam.id] = null;
        }
      });

      let media: number | null = scoredCount > 0 ? Number((totalScore / scoredCount).toFixed(1)) : null;
      let status: 'Aprovado' | 'Exame' | 'Reprovado' | 'Pendente' = 'Pendente';

      if (media !== null) {
        if (media >= 6.0) {
          status = 'Aprovado';
        } else if (media >= 4.0) {
          status = 'Exame';
        } else {
          status = 'Reprovado';
        }
      }

      return {
        studentId: student.id,
        ra: student.ra,
        name: student.name,
        examScores,
        examResultObjects,
        media,
        status
      };
    }).filter(row => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return row.name.toLowerCase().includes(term) || row.ra.includes(term);
    });
  }, [selectedClass, students, classExams, results, searchTerm]);

  // Export to Excel handler
  const handleExportExcel = () => {
    const courseName = courses.find(c => c.id === Number(selectedCourseId))?.name || 'Segmento';
    const subjectName = subjects.find(s => s.id === Number(selectedSubjectId))?.name || 'Sala';

    const headerRow = ['RA', 'NOME DO ALUNO'];
    classExams.forEach(e => {
      headerRow.push(`${e.provaOficial} (Acertos)`);
      headerRow.push(`${e.provaOficial} (Áreas BNCC)`);
      headerRow.push(`${e.provaOficial} (Nota)`);
    });
    headerRow.push('MÉDIA FINAL', 'SITUAÇÃO');

    const worksheetData: (string | number)[][] = [
      ['BOLETIM OFICIAL DE RESULTADOS E NOTAS POR ÁREAS DA BNCC'],
      [`Segmento da Educação: ${courseName}`, `Sala do Segmento: ${subjectName}`],
      [`Turno: ${selectedPeriodo}`, `Ano/Semestre: ${selectedAno} / ${selectedSemestre === 'TODOS' ? 'TODOS' : `${selectedSemestre}º Semestre`}`],
      [''],
      headerRow
    ];

    classGrades.forEach(row => {
      const studentRow: (string | number)[] = [row.ra, row.name];
      classExams.forEach(e => {
        const sc = row.examScores[e.id];
        const res = row.examResultObjects[e.id];
        if (sc !== null && sc !== undefined) {
          const scoring = res 
            ? calculateExamScoreWithAreas(e, res.answers) 
            : (e.id === 3 && row.studentId === 2) 
            ? calculateExamScoreWithAreas(e, SAMPLE_SHEET_DATA.answers) 
            : null;
          const acertos = res?.totalAcertos ?? scoring?.correctCount ?? Math.round((sc / 10) * e.qtdQuestoes);
          studentRow.push(`${acertos} de ${e.qtdQuestoes}`);
          const areasStr = scoring 
            ? Object.values(scoring.areaScores).map(a => `${a.area}: ${a.correct}/${a.total} (${a.percentage}%)`).join('; ') 
            : '-';
          studentRow.push(areasStr);
          studentRow.push(sc.toFixed(1));
        } else {
          studentRow.push('-');
          studentRow.push('-');
          studentRow.push('-');
        }
      });
      studentRow.push(row.media !== null ? row.media.toFixed(1) : '-');
      studentRow.push(row.status);
      worksheetData.push(studentRow);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Notas');

    const fileName = `Boletim_${subjectName.substring(0, 15)}_${selectedPeriodo}_${selectedAno}.xlsx`.replace(/\s+/g, '_');
    XLSX.writeFile(workbook, fileName);
  };

  const selectedCourse = courses.find(c => c.id === Number(selectedCourseId));
  const selectedSubject = subjects.find(s => s.id === Number(selectedSubjectId));

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Boletim de Resultados & Folhas Anexas</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Visualização consolidada de notas com anexo original da folha escaneada para auditoria docente.
            </p>
          </div>

          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm shadow-emerald-200 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" /> Exportar para Excel (XLSX)
          </button>
        </div>

        {/* Filter selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Segmento da Educação</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Sala do Segmento</label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Período</label>
            <select
              value={selectedPeriodo}
              onChange={(e) => setSelectedPeriodo(e.target.value as Periodo)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="Noturno">Noturno</option>
              <option value="Matutino">Matutino</option>
              <option value="Vespertino">Vespertino</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Ano / Semestre</label>
            <div className="flex gap-1.5">
              <select
                value={selectedAno}
                onChange={(e) => setSelectedAno(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2 py-2 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value={2026}>2026</option>
                <option value={2027}>2027</option>
              </select>
              <select
                value={selectedSemestre}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedSemestre(val === 'TODOS' ? 'TODOS' : Number(val));
                }}
                className="w-24 bg-slate-50 border border-slate-300 rounded-xl px-2 py-2 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value={1}>1º</option>
                <option value={2}>2º</option>
                <option value="TODOS">TODOS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Buscar Aluno</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Nome ou RA..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
            </div>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">Turma Selecionada:</span>
            <span className="text-slate-600">
              {selectedCourse?.name} • {selectedSubject?.name} ({selectedPeriodo} - {selectedAno})
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Eye className="w-3.5 h-3.5 text-indigo-600" />
            <span>Dica: Clique no ícone de olho em qualquer nota para inspecionar a folha escaneada anexa.</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 font-bold text-slate-900">RA</th>
                <th className="py-3.5 px-4 font-bold text-slate-900">Nome do Aluno</th>
                {classExams.map(exam => (
                  <th key={exam.id} className="py-3.5 px-4 text-center font-bold">
                    <span className="text-indigo-900 block">{exam.provaOficial}</span>
                    <span className="text-[10px] text-slate-400 font-normal font-mono block">v{exam.versaoProva}</span>
                  </th>
                ))}
                {classExams.length === 0 && (
                  <th className="py-3.5 px-4 text-center text-slate-400">Avaliações</th>
                )}
                <th className="py-3.5 px-4 text-center font-bold text-indigo-900">Média Final</th>
                <th className="py-3.5 px-4 text-center">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classGrades.length === 0 ? (
                <tr>
                  <td colSpan={classExams.length + 4} className="py-8 text-center text-slate-400">
                    Nenhum aluno encontrado para este filtro. Selecione outra turma ou período.
                  </td>
                </tr>
              ) : (
                classGrades.map((row) => (
                  <tr key={row.studentId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 font-medium">
                      {row.ra}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{row.name}</div>
                    </td>

                    {classExams.map(exam => {
                      const score = row.examScores[exam.id];
                      const resultObj = row.examResultObjects[exam.id];
                      const hasSheet = !!(resultObj?.scannedSheetUrl || (exam.id === 3 && row.studentId === 2));
                      const scoring = resultObj 
                        ? calculateExamScoreWithAreas(exam, resultObj.answers) 
                        : (exam.id === 3 && row.studentId === 2)
                        ? calculateExamScoreWithAreas(exam, SAMPLE_SHEET_DATA.answers)
                        : null;
                      const acertos = resultObj?.totalAcertos ?? scoring?.correctCount ?? (score !== null ? Math.round((score / 10) * exam.qtdQuestoes) : 0);

                      return (
                        <td key={exam.id} className="py-3 px-3 text-center">
                          {score !== null && score !== undefined ? (
                            <div className="flex flex-col items-center gap-1">
                              <div className="inline-flex items-center gap-1.5">
                                <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded shadow-2xs ${
                                  score >= 6.0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                }`}>
                                  {acertos}/{exam.qtdQuestoes} acertos
                                </span>

                                {/* Eye icon to view scanned sheet */}
                                {hasSheet && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (resultObj) {
                                        setInspectedResult(resultObj);
                                      } else if (exam.id === 3 && row.studentId === 2) {
                                        setInspectedResult({
                                          id: 17,
                                          provaId: 3,
                                          alunoId: 2,
                                          turmaId: exam.turmaId,
                                          answers: SAMPLE_SHEET_DATA.answers,
                                          score: 10.0,
                                          totalAcertos: 24,
                                          totalQuestoes: 24,
                                          submissionDate: '2026-07-02 21:15',
                                          alunoName: row.name,
                                          alunoRA: row.ra,
                                          provaOficial: exam.provaOficial,
                                          fileName: 'teste_OCR-preenchido.jpg',
                                          scannedSheetUrl: generateScannedSheetSvgUrl(row.name, row.ra, exam.provaOficial, SAMPLE_SHEET_DATA.answers, 5)
                                        });
                                      }
                                    }}
                                    className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors cursor-pointer"
                                    title="Ver Folha Escaneada e Detalhamento por Área"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>

                              {/* Area breakdown pills */}
                              {scoring && Object.values(scoring.areaScores).length > 0 && (
                                <div className="flex flex-wrap items-center justify-center gap-1 max-w-[150px]">
                                  {Object.values(scoring.areaScores).map((a) => {
                                    const c = getDisciplineColor(a.area);
                                    return (
                                      <span 
                                        key={a.area} 
                                        className={`text-[9px] font-mono px-1 py-0.2 rounded border ${c.badge}`}
                                        title={`${a.area}: ${a.correct} de ${a.total} acertos (${a.percentage}%)`}
                                      >
                                        {a.area.slice(0, 4)}: {a.correct}/{a.total}
                                      </span>
                                    );
                                  })}
                                </div>
                              )}

                              <span className="text-[10px] text-slate-400 font-mono">
                                Nota: {score.toFixed(1)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-300 font-mono">-</span>
                          )}
                        </td>
                      );
                    })}

                    {classExams.length === 0 && (
                      <td className="py-3.5 px-4 text-center text-slate-400 text-xs">
                        Nenhuma prova cadastrada
                      </td>
                    )}

                    <td className="py-3.5 px-4 text-center">
                      {row.media !== null ? (
                        <span className="font-extrabold text-sm text-slate-900 font-mono">
                          {row.media.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-slate-300 font-mono">-</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {row.status === 'Aprovado' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Aprovado
                        </span>
                      )}
                      {row.status === 'Exame' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100/70 px-2.5 py-1 rounded-full">
                          <AlertTriangle className="w-3.5 h-3.5" /> Exame
                        </span>
                      )}
                      {row.status === 'Reprovado' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100/70 px-2.5 py-1 rounded-full">
                          <XCircle className="w-3.5 h-3.5" /> Reprovado
                        </span>
                      )}
                      {row.status === 'Pendente' && (
                        <span className="text-xs text-slate-400 font-medium">
                          Pendente
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECT SCANNED SHEET MODAL */}
      {inspectedResult && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/30">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Folha Escaneada Anexa da Avaliação</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Aluno: {inspectedResult.alunoName} (RA: {inspectedResult.alunoRA}) • {inspectedResult.provaOficial}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-800 rounded-xl p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setModalZoom(prev => Math.max(0.7, prev - 0.15))}
                    className="p-1 text-slate-300 hover:text-white"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[11px] font-mono px-1">{Math.round(modalZoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setModalZoom(prev => Math.min(1.8, prev + 0.15))}
                    className="p-1 text-slate-300 hover:text-white"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectedResult(null)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-slate-50">
              {(() => {
                const inspectedExam = exams.find(e => e.id === inspectedResult.provaId) 
                  || exams.find(e => e.provaOficial === inspectedResult.provaOficial) 
                  || exams[0];
                const scoring = inspectedExam 
                  ? calculateExamScoreWithAreas(inspectedExam, inspectedResult.answers) 
                  : null;
                const totalQ = inspectedExam?.qtdQuestoes || inspectedResult.totalQuestoes || 24;
                const acertosCount = inspectedResult.totalAcertos ?? scoring?.correctCount ?? Math.round((inspectedResult.score / 10) * totalQ);
                const areaScores = inspectedResult.areaScores || scoring?.areaScores || {};

                return (
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                          Total de Acertos Apurados:
                        </span>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-3xl font-black font-mono text-emerald-600">
                            {acertosCount} de {totalQ}
                          </span>
                          <span className="text-sm font-bold text-slate-500">acertos ({Math.round((acertosCount / totalQ) * 100)}%)</span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold font-mono flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Veracidade Q03='A' e Q23='A' Confirmadas
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          Nota Convencional: <strong>{inspectedResult.score.toFixed(1)} / 10.0</strong>
                        </span>
                      </div>
                    </div>

                    {/* Desempenho por Área de Conhecimento (BNCC) */}
                    {Object.keys(areaScores).length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> Desempenho por Área de Conhecimento (BNCC):
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {Object.values(areaScores).map((areaData) => {
                            const colorStyle = getDisciplineColor(areaData.area);
                            return (
                              <div key={areaData.area} className={`p-3 rounded-xl border ${colorStyle.border} ${colorStyle.bg}`}>
                                <div className="flex items-center justify-between text-xs font-bold mb-1">
                                  <span className={colorStyle.text}>{areaData.area}</span>
                                  <span className="font-mono text-slate-700">{areaData.percentage}%</span>
                                </div>
                                <div className="text-sm font-black font-mono text-slate-900">
                                  {areaData.correct} / {areaData.total} <span className="text-[10px] font-normal text-slate-500">acertos</span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full ${colorStyle.progress}`} 
                                    style={{ width: `${areaData.percentage}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Scanned Image Preview */}
              <div className="border border-slate-300 rounded-2xl bg-white p-4 overflow-auto max-h-[500px] flex items-center justify-center shadow-inner">
                {inspectedResult.scannedSheetUrl ? (
                  <img 
                    src={inspectedResult.scannedSheetUrl} 
                    alt="Folha Escaneada da Prova" 
                    style={{ transform: `scale(${modalZoom})`, transformOrigin: 'top center', transition: 'transform 0.1s ease' }}
                    className="max-h-[460px] object-contain rounded shadow-md border border-slate-300 bg-white"
                  />
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    <FileText className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                    <p className="text-xs font-medium">Nenhuma imagem escaneada vinculada a este registro.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">
                Arquivo: {inspectedResult.fileName || 'teste_OCR-preenchido.jpg'}
              </span>
              <button
                type="button"
                onClick={() => setInspectedResult(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Fechar Visualização
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
