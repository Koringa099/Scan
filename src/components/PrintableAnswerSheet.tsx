import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Exam, Student, Teacher } from '../types';
import { Printer, ArrowLeft } from 'lucide-react';

interface PrintableAnswerSheetProps {
  exam: Exam;
  students: Student[];
  teacher: Teacher;
  onClose: () => void;
}

export const PrintableAnswerSheet: React.FC<PrintableAnswerSheetProps> = ({
  exam,
  students,
  teacher,
  onClose
}) => {
  const letters = ['A', 'B', 'C', 'D', 'E'].slice(0, exam.qtdAlternativas);
  const totalQuestions = exam.qtdQuestoes;

  // Filter students that belong to this class
  const classStudents = students.filter(s => s.turmaIds.includes(exam.turmaId));
  const studentList = classStudents.length > 0 ? classStudents : [
    { id: 999, name: 'NOME DO ALUNO (MODELO)', ra: '1680482000000', turmaIds: [exam.turmaId] }
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 overflow-y-auto flex flex-col items-center p-4">
      {/* Top Action Bar (hidden when printing) */}
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-4 mb-6 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Folhas de Resposta - Gabarito Oficial ({exam.provaOficial})</h2>
            <p className="text-xs text-slate-500">{exam.subjectName} • {exam.courseName} ({exam.periodo}) • {studentList.length} aluno(s)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm flex items-center gap-2 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Imprimir Todas as Folhas
          </button>
        </div>
      </div>

      {/* Answer Sheets Container */}
      <div className="w-full max-w-4xl space-y-12 pb-16">
        {studentList.map((student, idx) => {
          const qrPayload = JSON.stringify({
            ProvaID: exam.id,
            TurmaID: exam.turmaId,
            FormatoGabarito: {
              Qtd_questoes: exam.qtdQuestoes,
              Qtd_alternativas: exam.qtdAlternativas
            },
            Curso: exam.courseName,
            CursoID: exam.courseId,
            Disciplina: exam.subjectName,
            DisciplinaID: exam.subjectId,
            NomeAluno: student.name,
            AlunoID: student.id,
            DataProva: exam.dataProva,
            Descricao: `Prova do periodo da ${exam.periodo} do ano de ${exam.ano} no ${exam.semestre}° Semestre`
          });

          return (
            <div 
              key={student.id || idx}
              className="print-sheet-item bg-white text-black p-8 rounded-xl shadow-xl print:shadow-none print:p-0 print:m-0 print:border-none print:break-after-page border border-slate-300"
            >
              {/* Header Box */}
              <div className="border-2 border-black p-4 mb-4">
                <div className="flex items-center justify-between pb-3 border-b-2 border-black">
                  <div className="flex items-center gap-3">
                    <div className="font-extrabold text-2xl tracking-tighter text-indigo-900 border-2 border-indigo-900 px-2 py-0.5 rounded">
                      GABARIT.IO
                    </div>
                    <div>
                      <p className="font-bold text-xs uppercase tracking-wide">Colégio Catanduva</p>
                      <p className="text-[11px] text-slate-700 font-semibold">Fundação Padre Albino - 100 anos.</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center">
                    <QRCodeSVG value={qrPayload} size={84} level="M" />
                    <span className="text-[9px] font-mono mt-1 font-semibold">ID: PROVA-{exam.id}-ALU-{student.id}</span>
                  </div>
                </div>

                {/* Table Data */}
                <div className="grid grid-cols-12 text-xs divide-y-2 divide-black pt-1">
                  <div className="col-span-12 py-1.5 font-bold uppercase">
                    CURSO: <span className="font-normal">{exam.courseName}</span>
                  </div>
                  
                  <div className="col-span-12 py-1.5 font-bold uppercase">
                    DISCIPLINA: <span className="font-normal">{exam.subjectName}</span>
                  </div>

                  <div className="col-span-12 py-1.5 font-bold uppercase text-indigo-900">
                    AVALIAÇÃO: <span className="font-extrabold text-sm">{exam.provaOficial}</span> (Versão {exam.versaoProva})
                  </div>

                  <div className="col-span-4 py-1.5 font-bold uppercase border-r-2 border-black pr-2">
                    RA: <span className="font-mono font-normal">{student.ra}</span>
                  </div>
                  <div className="col-span-6 py-1.5 font-bold uppercase border-r-2 border-black px-2">
                    NOME: <span className="font-normal">{student.name}</span>
                  </div>
                  <div className="col-span-2 py-1.5 font-bold uppercase pl-2 text-center bg-slate-100 flex items-center justify-center">
                    NOTA: ________
                  </div>

                  <div className="col-span-3 py-1.5 font-bold uppercase border-r-2 border-black pr-2">
                    TURNO: <span className="font-normal">{exam.periodo}</span>
                  </div>
                  <div className="col-span-3 py-1.5 font-bold uppercase border-r-2 border-black px-2">
                    CICLO: <span className="font-normal">{exam.ano} | {exam.semestre === 'TODOS' ? 'TODOS' : `${exam.semestre}º Sem`}</span>
                  </div>
                  <div className="col-span-3 py-1.5 font-bold uppercase border-r-2 border-black px-2">
                    DATA: <span className="font-normal">{exam.dataProva}</span>
                  </div>
                  <div className="col-span-3 py-1.5 font-bold uppercase pl-2 text-center">
                    VISTA: ________
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div className="text-[11px] text-slate-700 bg-slate-50 border border-slate-300 p-2.5 rounded mb-6 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">Instruções de preenchimento:</p>
                  <p>1. Preencha completamente o círculo com caneta azul ou preta: <span className="inline-block w-3.5 h-3.5 rounded-full bg-black mx-1 align-middle"></span> (Não marque com X ou traço).</p>
                  <p>2. Não rasure a folha e não dobre a região do código QR.</p>
                </div>
                <div className="text-right text-[10px] text-slate-500 font-mono">
                  Folha Oficial • OMR V1.0
                </div>
              </div>

              {/* Answer Grid */}
              <div className={`border-4 border-black p-6 rounded-lg ${totalQuestions >= 64 ? 'max-w-3xl' : 'max-w-2xl'} mx-auto my-4`}>
                <div className="text-center font-bold text-sm tracking-wider uppercase mb-3 text-slate-800 border-b border-black pb-2">
                  Folha de Respostas Óptica ({totalQuestions} Questões • {exam.qtdAlternativas} Alternativas)
                </div>

                {/* BNCC Areas on Printable Sheet */}
                {exam.knowledgeAreas && exam.knowledgeAreas.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-4 pb-2 border-b border-dashed border-slate-400 text-xs font-semibold">
                    <span className="font-bold uppercase text-[10px] text-slate-700">Áreas do Conhecimento (BNCC):</span>
                    {exam.knowledgeAreas.map(ka => (
                      <span key={ka.id} className="border border-black px-2 py-0.5 rounded text-[10px] font-bold">
                        {ka.area}: Q{ka.startQuestion.toString().padStart(2, '0')} a Q{ka.endQuestion.toString().padStart(2, '0')}
                      </span>
                    ))}
                  </div>
                )}

                <div className={`grid ${totalQuestions >= 64 ? 'grid-cols-3 sm:grid-cols-4 gap-x-4 gap-y-1.5' : totalQuestions >= 24 ? 'grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2' : 'grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5'}`}>
                  {Array.from({ length: totalQuestions }, (_, i) => i + 1).map((qNum) => {
                    return (
                      <div key={qNum} className="flex items-center justify-between py-1 border-b border-slate-200">
                        <span className="w-7 font-bold text-xs text-slate-900 font-mono">
                          {qNum.toString().padStart(2, '0')}
                        </span>
                        
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          {letters.map((letter) => (
                            <div 
                              key={letter}
                              className="w-6 h-6 rounded-full border-2 border-black flex items-center justify-center font-bold text-[11px] hover:bg-slate-200 transition-colors"
                            >
                              {letter}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Signature Line */}
              <div className="mt-8 pt-6 border-t border-slate-300 flex justify-between items-end text-xs">
                <div className="w-64 border-t border-black text-center pt-1 font-medium">
                  Assinatura do Aluno
                </div>
                <div className="text-slate-500 text-[10px]">
                  Processamento Óptico Automático • Gabarit.IO
                </div>
                <div className="w-64 border-t border-black text-center pt-1 font-medium">
                  Assinatura do Docente
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
