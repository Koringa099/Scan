import React, { useState } from 'react';
import { ClassGroup, Course, Subject, Student, Periodo } from '../types';
import { Plus, Trash2, Users, Calendar, Clock, X, AlertTriangle, Pencil } from 'lucide-react';

interface ManagementClassViewProps {
  classes: ClassGroup[];
  courses: Course[];
  subjects: Subject[];
  students: Student[];
  onCreateClass: (newClass: Omit<ClassGroup, 'id'>) => void;
  onDeleteClass: (classId: number) => void;
  onUpdateClass?: (updatedClass: ClassGroup) => void;
}

export const ManagementClassView: React.FC<ManagementClassViewProps> = ({
  classes,
  courses,
  subjects,
  students,
  onCreateClass,
  onDeleteClass,
  onUpdateClass
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [classToDelete, setClassToDelete] = useState<ClassGroup | null>(null);

  const [courseId, setCourseId] = useState<number>(courses[0]?.id || 1);
  const [subjectId, setSubjectId] = useState<number>(subjects[0]?.id || 1);
  const [periodo, setPeriodo] = useState<Periodo>('Noturno');
  const [ano, setAno] = useState<number>(2026);
  const [semestre, setSemestre] = useState<number | string>(1);

  // Edit class state
  const [classToEdit, setClassToEdit] = useState<ClassGroup | null>(null);
  const [editCourseId, setEditCourseId] = useState<number>(courses[0]?.id || 1);
  const [editSubjectId, setEditSubjectId] = useState<number>(subjects[0]?.id || 1);
  const [editPeriodo, setEditPeriodo] = useState<Periodo>('Noturno');
  const [editAno, setEditAno] = useState<number>(2026);
  const [editSemestre, setEditSemestre] = useState<number | string>(1);

  const handleOpenEdit = (cls: ClassGroup) => {
    setClassToEdit(cls);
    setEditCourseId(cls.courseId);
    setEditSubjectId(cls.subjectId);
    setEditPeriodo(cls.periodo);
    setEditAno(cls.ano);
    setEditSemestre(cls.semestre);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classToEdit) return;
    const course = courses.find(c => c.id === Number(editCourseId));
    const subject = subjects.find(s => s.id === Number(editSubjectId));

    if (onUpdateClass) {
      onUpdateClass({
        ...classToEdit,
        courseId: Number(editCourseId),
        subjectId: Number(editSubjectId),
        periodo: editPeriodo,
        ano: Number(editAno),
        semestre: editSemestre === 'TODOS' ? 'TODOS' : Number(editSemestre),
        courseName: course?.name || classToEdit.courseName,
        subjectName: subject?.name || classToEdit.subjectName,
      });
    }
    setClassToEdit(null);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const course = courses.find(c => c.id === Number(courseId));
    const subject = subjects.find(s => s.id === Number(subjectId));

    onCreateClass({
      courseId: Number(courseId),
      subjectId: Number(subjectId),
      periodo,
      ano: Number(ano),
      semestre: semestre === 'TODOS' ? 'TODOS' : Number(semestre),
      courseName: course?.name || 'Segmento',
      subjectName: subject?.name || 'Sala'
    });

    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Gerenciamento de Turmas</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure turmas por ciclo letivo, período (Matutino/Vespertino/Noturno), segmentos da educação e salas.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Nova Turma
        </button>
      </div>

      {/* Grid of Classes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {classes.map((cls) => {
          const studentCount = students.filter(s => s.turmaIds.includes(cls.id)).length;
          return (
            <div 
              key={cls.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:border-indigo-200 transition-all"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-xs ${
                    cls.periodo === 'Noturno' ? 'bg-indigo-50 text-indigo-700' :
                    cls.periodo === 'Matutino' ? 'bg-amber-50 text-amber-700' :
                    'bg-emerald-50 text-emerald-700'
                  }`}>
                    {cls.periodo}
                  </span>

                  <span className="text-xs font-mono text-slate-400">
                    {cls.ano} • {cls.semestre === 'TODOS' ? 'TODOS' : `${cls.semestre}º Semestre`}
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs font-bold text-indigo-600 uppercase">SALA:</span>
                  <h3 className="font-bold text-slate-900 text-base leading-snug">{cls.subjectName}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">{cls.courseName}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-1.5 font-semibold text-indigo-700">
                    <Users className="w-4 h-4" />
                    <span>{studentCount} aluno(s) matriculado(s)</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end gap-1.5">
                <button
                  onClick={() => handleOpenEdit(cls)}
                  className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                  title="Editar Turma"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setClassToDelete(cls)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  title="Excluir Turma"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add Class */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Criar Nova Turma</h3>
                <p className="text-xs text-slate-500">Defina o segmento da educação, sala, ciclo e período</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Segmento da Educação</label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">SALA</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Período</label>
                  <select
                    value={periodo}
                    onChange={(e) => setPeriodo(e.target.value as Periodo)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="Matutino">Matutino</option>
                    <option value="Vespertino">Vespertino</option>
                    <option value="Noturno">Noturno</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ano</label>
                  <select
                    value={ano}
                    onChange={(e) => setAno(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Semestre</label>
                  <select
                    value={semestre}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSemestre(val === 'TODOS' ? 'TODOS' : Number(val));
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value={1}>1º Semestre</option>
                    <option value={2}>2º Semestre</option>
                    <option value="TODOS">TODOS</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-600 text-xs font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
                >
                  Criar Turma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Turma */}
      {classToEdit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Editar Turma</h3>
                <p className="text-xs text-slate-500">Atualize o segmento da educação, sala, ciclo e período</p>
              </div>
              <button 
                onClick={() => setClassToEdit(null)} 
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Segmento da Educação</label>
                <select
                  value={editCourseId}
                  onChange={(e) => setEditCourseId(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">SALA</label>
                <select
                  value={editSubjectId}
                  onChange={(e) => setEditSubjectId(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Período</label>
                  <select
                    value={editPeriodo}
                    onChange={(e) => setEditPeriodo(e.target.value as Periodo)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="Matutino">Matutino</option>
                    <option value="Vespertino">Vespertino</option>
                    <option value="Noturno">Noturno</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ano</label>
                  <select
                    value={editAno}
                    onChange={(e) => setEditAno(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Semestre</label>
                  <select
                    value={editSemestre}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditSemestre(val === 'TODOS' ? 'TODOS' : Number(val));
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value={1}>1º Semestre</option>
                    <option value={2}>2º Semestre</option>
                    <option value="TODOS">TODOS</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setClassToEdit(null)}
                  className="px-4 py-2 text-slate-600 text-xs font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal / Aba de Confirmação para Excluir Turma */}
      {classToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Confirmar Exclusão de Turma</h3>
                <p className="text-xs text-slate-500">Esta ação não poderá ser desfeita</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-5 text-xs text-slate-700 space-y-1.5">
              <div><span className="font-semibold text-slate-900">SALA:</span> {classToDelete.subjectName}</div>
              <div><span className="font-semibold text-slate-900">Segmento da Educação:</span> {classToDelete.courseName}</div>
              <div><span className="font-semibold text-slate-900">Ciclo / Turno:</span> {classToDelete.periodo} ({classToDelete.ano} / {classToDelete.semestre === 'TODOS' ? 'TODOS' : `${classToDelete.semestre}º Semestre`})</div>
              <div className="pt-2 text-rose-600 font-medium">
                Tem certeza de que deseja excluir esta turma? As matrículas vinculadas a ela serão removidas.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setClassToDelete(null)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 text-xs font-semibold rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteClass(classToDelete.id);
                  setClassToDelete(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" /> Sim, Excluir Turma
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
