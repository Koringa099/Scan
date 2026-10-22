import React, { useState } from 'react';
import { Student, ClassGroup, StudentResult, Exam, StudentStatus } from '../types';
import { ImportStudentsBatchModal } from './ImportStudentsBatchModal';
import { 
  Plus, 
  Search, 
  Trash2, 
  GraduationCap, 
  X, 
  Award, 
  Check,
  UserPlus,
  FileSpreadsheet,
  Users,
  Filter,
  UserCheck,
  UserX,
  Pencil
} from 'lucide-react';

interface ManagementStudentViewProps {
  students: Student[];
  classes: ClassGroup[];
  exams: Exam[];
  results: StudentResult[];
  onAddStudent: (newStudent: Omit<Student, 'id'>) => void;
  onAddStudentsBatch?: (newStudents: Omit<Student, 'id'>[]) => void;
  onDeleteStudent: (studentId: number) => void;
  onToggleTurmaEnrollment: (studentId: number, turmaId: number) => void;
  onUpdateStudentStatus?: (studentId: number, status: StudentStatus) => void;
  onUpdateStudent?: (updatedStudent: Student) => void;
}

export const ManagementStudentView: React.FC<ManagementStudentViewProps> = ({
  students,
  classes,
  exams,
  results,
  onAddStudent,
  onAddStudentsBatch,
  onDeleteStudent,
  onToggleTurmaEnrollment,
  onUpdateStudentStatus,
  onUpdateStudent
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Matriculado' | 'Transferido'>('Todos');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBatchImportModal, setShowBatchImportModal] = useState(false);
  const [selectedStudentForDetails, setSelectedStudentForDetails] = useState<Student | null>(null);

  // Edit student modal states
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const [editName, setEditName] = useState('');
  const [editRa, setEditRa] = useState('');
  const [editStatus, setEditStatus] = useState<StudentStatus>('Matriculado');
  const [editTurmas, setEditTurmas] = useState<number[]>([]);

  const handleOpenEdit = (student: Student) => {
    setStudentToEdit(student);
    setEditName(student.name);
    setEditRa(student.ra);
    setEditStatus(student.status || 'Matriculado');
    setEditTurmas([...student.turmaIds]);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentToEdit || !editName.trim() || !editRa.trim()) return;

    if (onUpdateStudent) {
      onUpdateStudent({
        ...studentToEdit,
        name: editName.trim(),
        ra: editRa.trim(),
        status: editStatus,
        turmaIds: editTurmas
      });
    }
    setStudentToEdit(null);
  };

  // Form states - Status has strictly two options: Matriculado or Transferido
  const [name, setName] = useState('');
  const [ra, setRa] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<StudentStatus>('Matriculado');
  const [selectedTurmas, setSelectedTurmas] = useState<number[]>([]);

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !ra) return;

    onAddStudent({
      name,
      ra,
      email: email || `${ra.toLowerCase()}@fatec.sp.gov.br`,
      turmaIds: selectedTurmas.length > 0 ? selectedTurmas : [classes[0]?.id || 1],
      status: status
    });

    setName('');
    setRa('');
    setEmail('');
    setStatus('Matriculado');
    setSelectedTurmas([]);
    setShowAddModal(false);
  };

  const handleBatchImport = (newStudents: Omit<Student, 'id'>[]) => {
    if (onAddStudentsBatch) {
      onAddStudentsBatch(newStudents);
    } else {
      newStudents.forEach(st => onAddStudent(st));
    }
  };

  const filteredStudents = students.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || s.name.toLowerCase().includes(term) || s.ra.toLowerCase().includes(term);
    const studentStatus = s.status || 'Matriculado';
    const matchesStatus = statusFilter === 'Todos' || studentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Gerenciamento de Alunos</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cadastre estudantes, consulte o histórico por RA, gerencie status (Matriculado ou Transferido) e matrículas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowBatchImportModal(true)}
            className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 hover:border-emerald-300 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Importar Alunos em Lote
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" /> Cadastrar Novo Aluno
          </button>
        </div>
      </div>

      {/* Search Bar & List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-xl">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Filtrar por nome ou RA..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            {/* Filter by Status: Only Matriculado or Transferido */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 shadow-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] font-semibold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option value="Todos">Todos</option>
                <option value="Matriculado">Matriculados</option>
                <option value="Transferido">Transferidos</option>
              </select>
            </div>
          </div>

          <span className="text-xs text-slate-500 font-medium">
            Total de {filteredStudents.length} aluno(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-700 text-xs uppercase font-semibold">
                <th className="py-3.5 px-4 font-mono">RA</th>
                <th className="py-3.5 px-4">Nome Completo</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Turmas Vinculadas</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((student) => {
                const enrolled = classes.filter(c => student.turmaIds.includes(c.id));
                const currentStatus: StudentStatus = student.status || 'Matriculado';
                return (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-xs text-indigo-700">
                      {student.ra}
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {student.name}
                    </td>

                    {/* Status with strictly two options: Matriculado or Transferido */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => {
                          const nextStatus: StudentStatus = currentStatus === 'Matriculado' ? 'Transferido' : 'Matriculado';
                          if (onUpdateStudentStatus) {
                            onUpdateStudentStatus(student.id, nextStatus);
                          }
                        }}
                        title="Clique para alternar entre Matriculado e Transferido"
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                          currentStatus === 'Matriculado'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          currentStatus === 'Matriculado' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`} />
                        {currentStatus}
                      </button>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {enrolled.length > 0 ? (
                          enrolled.map(c => (
                            <span 
                              key={c.id} 
                              className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-medium border border-slate-200"
                            >
                              {c.subjectName} ({c.periodo})
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">Nenhuma turma</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(student)}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="Editar Aluno"
                        >
                          <Pencil className="w-3.5 h-3.5 text-amber-600" />
                          Editar
                        </button>
                        <button
                          onClick={() => setSelectedStudentForDetails(student)}
                          className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Ver Histórico
                        </button>
                        <button
                          onClick={() => onDeleteStudent(student.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Excluir Aluno"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: CADASTRO DE NOVO ALUNO */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Cadastrar Novo Aluno</h3>
                <p className="text-xs text-slate-500">Insira as informações acadêmicas do estudante</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Lucas Ferreira de Souza"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Registro Acadêmico (RA)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 1680482111099"
                  value={ra}
                  onChange={(e) => setRa(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* Status field: strictly two options available: Matriculado or Transferido */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Status do Aluno</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as StudentStatus)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Matriculado">Matriculado</option>
                  <option value="Transferido">Transferido</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Opções disponíveis: <strong>Matriculado</strong> ou <strong>Transferido</strong>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Vincular às Turmas:</label>
                <div className="space-y-2 max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-slate-50">
                  {classes.map(cl => (
                    <label key={cl.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTurmas.includes(cl.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTurmas(prev => [...prev, cl.id]);
                          } else {
                            setSelectedTurmas(prev => prev.filter(id => id !== cl.id));
                          }
                        }}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{cl.subjectName} — {cl.periodo} ({cl.courseName})</span>
                    </label>
                  ))}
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
                  Salvar Aluno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: IMPORTAÇÃO EM LOTE */}
      <ImportStudentsBatchModal
        isOpen={showBatchImportModal}
        onClose={() => setShowBatchImportModal(false)}
        classes={classes}
        existingStudents={students}
        onImportStudents={handleBatchImport}
      />

      {/* MODAL: DETALHES & HISTÓRICO DO ALUNO */}
      {selectedStudentForDetails && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedStudentForDetails.name}</h3>
                <p className="text-xs text-slate-500 font-mono">RA: {selectedStudentForDetails.ra}</p>
              </div>
              <button onClick={() => setSelectedStudentForDetails(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status Selector in Details */}
            <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase block">Situação / Status:</span>
                <span className="text-[11px] text-slate-500">Defina se o estudante está matriculado ou transferido</span>
              </div>
              <select
                value={selectedStudentForDetails.status || 'Matriculado'}
                onChange={(e) => {
                  const newStat = e.target.value as StudentStatus;
                  if (onUpdateStudentStatus) {
                    onUpdateStudentStatus(selectedStudentForDetails.id, newStat);
                  }
                  setSelectedStudentForDetails(prev => prev ? { ...prev, status: newStat } : null);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs border outline-none cursor-pointer ${
                  (selectedStudentForDetails.status || 'Matriculado') === 'Matriculado'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-amber-50 text-amber-800 border-amber-300'
                }`}
              >
                <option value="Matriculado">Matriculado</option>
                <option value="Transferido">Transferido</option>
              </select>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-600" />
                Histórico de Avaliações Realizadas
              </h4>

              {results.filter(r => r.alunoId === selectedStudentForDetails.id).length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  Nenhuma avaliação registrada para este aluno até o momento.
                </div>
              ) : (
                <div className="space-y-2">
                  {results
                    .filter(r => r.alunoId === selectedStudentForDetails.id)
                    .map(r => (
                      <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-800 block">Prova Oficial {r.provaOficial}</span>
                          <span className="text-slate-500 text-[11px]">Enviado em: {r.submissionDate}</span>
                        </div>
                        <div className="text-right">
                          <span className={`text-base font-extrabold ${r.score >= 6 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {r.score.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-slate-400 block">Nota Final</span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="pt-5 mt-5 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedStudentForDetails(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR ALUNO */}
      {studentToEdit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Editar Aluno</h3>
                <p className="text-xs text-slate-500">Atualize os dados cadastrais e vínculos de turmas</p>
              </div>
              <button 
                onClick={() => setStudentToEdit(null)} 
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo do aluno"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Registro Acadêmico (RA)</label>
                <input
                  type="text"
                  required
                  placeholder="RA do estudante"
                  value={editRa}
                  onChange={(e) => setEditRa(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Status do Aluno</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as StudentStatus)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Matriculado">Matriculado</option>
                  <option value="Transferido">Transferido</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Opções permitidas: <strong>Matriculado</strong> ou <strong>Transferido</strong>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Vincular às Turmas:</label>
                <div className="space-y-2 max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-slate-50">
                  {classes.map(cl => (
                    <label key={cl.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editTurmas.includes(cl.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditTurmas(prev => [...prev, cl.id]);
                          } else {
                            setEditTurmas(prev => prev.filter(id => id !== cl.id));
                          }
                        }}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{cl.subjectName} — {cl.periodo} ({cl.courseName})</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStudentToEdit(null)}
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
    </div>
  );
};
