import React, { useState } from 'react';
import { Course, Subject } from '../types';
import { Plus, BookOpen, Layers, Trash2, X, AlertTriangle } from 'lucide-react';

interface ManagementSubjectViewProps {
  courses: Course[];
  subjects: Subject[];
  onAddCourse: (newCourse: Omit<Course, 'id'>) => void;
  onAddSubject: (newSubject: Omit<Subject, 'id'>) => void;
  onDeleteCourse: (courseId: number) => void;
  onDeleteSubject: (subjectId: number) => void;
}

export const ManagementSubjectView: React.FC<ManagementSubjectViewProps> = ({
  courses,
  subjects,
  onAddCourse,
  onAddSubject,
  onDeleteCourse,
  onDeleteSubject
}) => {
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);

  // Confirmation dialogs
  const [itemToDelete, setItemToDelete] = useState<{
    type: 'course' | 'subject';
    id: number;
    name: string;
    code: string;
  } | null>(null);

  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName) return;
    onAddCourse({
      name: courseName,
      code: courseCode || courseName.substring(0, 3).toUpperCase()
    });
    setCourseName('');
    setCourseCode('');
    setShowCourseModal(false);
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName) return;
    onAddSubject({
      name: subjectName,
      code: subjectCode || subjectName.substring(0, 3).toUpperCase()
    });
    setSubjectName('');
    setSubjectCode('');
    setShowSubjectModal(false);
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    if (itemToDelete.type === 'course') {
      onDeleteCourse(itemToDelete.id);
    } else {
      onDeleteSubject(itemToDelete.id);
    }
    setItemToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Segmentos da Educação & Sala do Segmento</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cadastre e estruture os segmentos da educação e as salas do segmento.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCourseModal(true)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Novo Segmento
          </button>
          <button
            onClick={() => setShowSubjectModal(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Nova Sala do Segmento
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Segmentos da Educação Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-base">Segmentos da Educação ({courses.length})</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">Segmento</span>
          </div>

          <div className="divide-y divide-slate-100">
            {courses.map(c => (
              <div key={c.id} className="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg transition-colors">
                <div>
                  <p className="font-semibold text-xs text-slate-800">{c.name}</p>
                  <p className="text-[11px] text-slate-400 font-mono">Código / Sigla: {c.code}</p>
                </div>
                <button
                  onClick={() => setItemToDelete({ type: 'course', id: c.id, name: c.name, code: c.code })}
                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  title="Excluir Segmento da Educação"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Sala do Segmento Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-base">Sala do Segmento ({subjects.length})</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">Segmento</span>
          </div>

          <div className="divide-y divide-slate-100">
            {subjects.map(s => (
              <div key={s.id} className="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg transition-colors">
                <div>
                  <p className="font-semibold text-xs text-slate-800">{s.name}</p>
                  <p className="text-[11px] text-slate-400 font-mono">Sigla: {s.code}</p>
                </div>
                <button
                  onClick={() => setItemToDelete({ type: 'subject', id: s.id, name: s.name, code: s.code })}
                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  title="Excluir Sala do Segmento"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Add Course (Segmento da Educação) */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-slate-900">Novo Segmento da Educação</h3>
              <button onClick={() => setShowCourseModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome do Segmento da Educação</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Ensino Médio, Graduação, Pós-Graduação, Técnico"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sigla / Código</label>
                <input
                  type="text"
                  placeholder="Ex: MED, GRAD, POS, TEC"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-1.5 text-slate-600 text-xs font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                >
                  Cadastrar Segmento da Educação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add Subject (Sala do Segmento) */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-slate-900">Nova Sala do Segmento</h3>
              <button onClick={() => setShowSubjectModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome da Sala do Segmento</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Sala 01, Sala 3º Ano A, Sala Alfa"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sigla / Código</label>
                <input
                  type="text"
                  placeholder="Ex: SALA-01, S3A, ALFA"
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubjectModal(false)}
                  className="px-4 py-1.5 text-slate-600 text-xs font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                >
                  Cadastrar Sala do Segmento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal / Aba de Confirmação de Exclusão (Curso / Segmento ou Sala do Segmento) */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {itemToDelete.type === 'course' 
                    ? 'Confirmar Exclusão de Segmento da Educação' 
                    : 'Confirmar Exclusão de Sala do Segmento'}
                </h3>
                <p className="text-xs text-slate-500">Esta ação não poderá ser desfeita</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-5 text-xs text-slate-700 space-y-1.5">
              <div>
                <span className="font-semibold text-slate-900">
                  {itemToDelete.type === 'course' ? 'Segmento:' : 'Sala do Segmento:'}
                </span>{' '}
                {itemToDelete.name} ({itemToDelete.code})
              </div>
              <div className="pt-2 text-rose-600 font-medium">
                {itemToDelete.type === 'course'
                  ? 'Tem certeza de que deseja excluir este segmento da educação? Turmas e históricos associados poderão ser afetados.'
                  : 'Tem certeza de que deseja excluir esta sala do segmento? Turmas e gabaritos associados poderão ser afetados.'}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 text-xs font-semibold rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" /> Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
