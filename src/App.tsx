import React, { useState, useEffect } from 'react';
import { 
  ActiveTab, 
  Teacher, 
  Course, 
  Subject, 
  ClassGroup, 
  Student, 
  StudentStatus,
  Exam, 
  StudentResult 
} from './types';
import { 
  initialTeacher, 
  initialCourses, 
  initialSubjects, 
  initialClasses, 
  initialStudents, 
  initialExams, 
  initialResults 
} from './mockData';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ManagementProofView } from './components/ManagementProofView';
import { ScannerOMRView } from './components/ScannerOMRView';
import { ManagementResultsView } from './components/ManagementResultsView';
import { ManagementStudentView } from './components/ManagementStudentView';
import { ManagementClassView } from './components/ManagementClassView';
import { ManagementSubjectView } from './components/ManagementSubjectView';
import { AboutView } from './components/AboutView';
import { SettingsModal } from './components/SettingsModal';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Persistent States
  const [teacher, setTeacher] = useState<Teacher>(() => {
    const saved = localStorage.getItem('gabaritio_teacher');
    return saved ? JSON.parse(saved) : initialTeacher;
  });

  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('gabaritio_courses');
    return saved ? JSON.parse(saved) : initialCourses;
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('gabaritio_subjects');
    return saved ? JSON.parse(saved) : initialSubjects;
  });

  const [classes, setClasses] = useState<ClassGroup[]>(() => {
    const saved = localStorage.getItem('gabaritio_classes');
    return saved ? JSON.parse(saved) : initialClasses;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('gabaritio_students');
    let loaded: Student[] = saved ? JSON.parse(saved) : initialStudents;
    // Migration: ensure Luísa Geovanna Soares Fonseca is present
    const luisa = initialStudents.find(s => s.ra === '20266707');
    if (luisa && !loaded.some(s => s.ra === '20266707' || s.name.toLowerCase().includes('luísa'))) {
      loaded = [...loaded, luisa];
    }
    return loaded;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const saved = localStorage.getItem('gabaritio_exams');
    let loaded: Exam[] = saved ? JSON.parse(saved) : initialExams;
    // Calibration & Migration: ensure Exam 2 is "PG1 - Ciências Humanas" (Versão 2, 16Q, 5 Alt)
    // and Exam 3 is "PG1 - Ciências Humanas" (24Q, 5 Alt)
    loaded = loaded.map(e => {
      if (e.id === 2) {
        const defaultExam2 = initialExams.find(ie => ie.id === 2);
        return {
          ...e,
          provaOficial: 'PG1 - Ciências Humanas',
          qtdQuestoes: 16,
          qtdAlternativas: 5,
          versaoProva: 2,
          courseName: 'Ensino Médio',
          subjectName: 'Primeiro Ano A',
          knowledgeAreas: defaultExam2?.knowledgeAreas || [
            { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: 4 },
            { id: 'area-2', area: 'História', startQuestion: 5, endQuestion: 8 },
            { id: 'area-3', area: 'Filosofia', startQuestion: 9, endQuestion: 12 },
            { id: 'area-4', area: 'Sociologia', startQuestion: 13, endQuestion: 16 }
          ],
          answersKey: defaultExam2?.answersKey || e.answersKey
        };
      }
      if (e.id === 3) {
        const defaultExam3 = initialExams.find(ie => ie.id === 3);
        return {
          ...e,
          provaOficial: 'PG1 - Ciências Humanas',
          qtdQuestoes: 24,
          qtdAlternativas: 5,
          knowledgeAreas: defaultExam3?.knowledgeAreas || [
            { id: 'area-1', area: 'Geografia', startQuestion: 1, endQuestion: 8 },
            { id: 'area-2', area: 'História', startQuestion: 9, endQuestion: 16 },
            { id: 'area-3', area: 'Filosofia', startQuestion: 17, endQuestion: 20 },
            { id: 'area-4', area: 'Sociologia', startQuestion: 21, endQuestion: 24 }
          ],
          answersKey: defaultExam3?.answersKey || e.answersKey
        };
      }
      return e;
    });
    return loaded;
  });

  const [results, setResults] = useState<StudentResult[]>(() => {
    const saved = localStorage.getItem('gabaritio_results');
    let loaded: StudentResult[] = saved ? JSON.parse(saved) : initialResults;
    // Ensure Exam 2 result for Luísa is present
    const defaultR18 = initialResults.find(ir => ir.id === 18);
    if (defaultR18 && !loaded.some(r => r.id === 18 || (r.provaId === 2 && r.alunoRA === '20266707'))) {
      loaded = [defaultR18, ...loaded];
    }
    // Ensure Exam 3 result has proper area scores and provaOficial
    loaded = loaded.map(r => {
      if (r.provaId === 3 || r.id === 17) {
        const defaultR17 = initialResults.find(ir => ir.id === 17);
        return {
          ...r,
          provaOficial: 'PG1 - Ciências Humanas',
          totalAcertos: defaultR17?.totalAcertos || 24,
          totalQuestoes: defaultR17?.totalQuestoes || 24,
          areaScores: defaultR17?.areaScores || r.areaScores
        };
      }
      return r;
    });
    return loaded;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('gabaritio_teacher', JSON.stringify(teacher));
  }, [teacher]);

  useEffect(() => {
    localStorage.setItem('gabaritio_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('gabaritio_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('gabaritio_classes', JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem('gabaritio_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('gabaritio_exams', JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem('gabaritio_results', JSON.stringify(results));
  }, [results]);

  // Exam handlers
  const handleCreateExam = (newExamData: Omit<Exam, 'id'>) => {
    const newId = exams.length > 0 ? Math.max(...exams.map(e => e.id)) + 1 : 1;
    const newExam: Exam = { id: newId, ...newExamData };
    setExams(prev => [newExam, ...prev]);
  };

  const handleDeleteExam = (examId: number) => {
    setExams(prev => prev.filter(e => e.id !== examId));
  };

  const handleUpdateExam = (updatedExam: Exam) => {
    setExams(prev => prev.map(e => e.id === updatedExam.id ? updatedExam : e));
  };

  // Scan result handler
  const handleSaveResult = (newResultData: Omit<StudentResult, 'id'>) => {
    setResults(prev => {
      // If student already has grade for this exam, update it
      const existingIdx = prev.findIndex(r => r.provaId === newResultData.provaId && r.alunoId === newResultData.alunoId);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = { ...updated[existingIdx], ...newResultData };
        return updated;
      } else {
        const newId = prev.length > 0 ? Math.max(...prev.map(r => r.id)) + 1 : 1;
        return [{ id: newId, ...newResultData }, ...prev];
      }
    });
  };

  // Student handlers
  const handleAddStudent = (newStudentData: Omit<Student, 'id'>) => {
    const newId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
    setStudents(prev => [...prev, { id: newId, status: newStudentData.status || 'Matriculado', ...newStudentData }]);
  };

  const handleAddStudentsBatch = (newStudentsData: Omit<Student, 'id'>[]) => {
    setStudents(prev => {
      let nextId = prev.length > 0 ? Math.max(...prev.map(s => s.id)) + 1 : 1;
      const updated = [...prev];

      for (const newSt of newStudentsData) {
        const existingIdx = updated.findIndex(
          s => s.ra.trim().toLowerCase() === newSt.ra.trim().toLowerCase()
        );

        if (existingIdx >= 0) {
          // Merge turmas and update details
          const existing = updated[existingIdx];
          const mergedTurmas = Array.from(new Set([...existing.turmaIds, ...newSt.turmaIds]));
          updated[existingIdx] = {
            ...existing,
            name: newSt.name || existing.name,
            email: newSt.email || existing.email,
            status: newSt.status || existing.status || 'Matriculado',
            turmaIds: mergedTurmas
          };
        } else {
          updated.push({
            id: nextId++,
            name: newSt.name,
            ra: newSt.ra,
            email: newSt.email || `${newSt.ra.toLowerCase()}@fatec.sp.gov.br`,
            status: newSt.status || 'Matriculado',
            turmaIds: newSt.turmaIds
          });
        }
      }
      return updated;
    });
  };

  const handleUpdateStudentStatus = (studentId: number, status: StudentStatus) => {
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, status } : s));
  };

  const handleDeleteStudent = (studentId: number) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
  };

  const handleToggleTurmaEnrollment = (studentId: number, turmaId: number) => {
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      const exists = s.turmaIds.includes(turmaId);
      return {
        ...s,
        turmaIds: exists ? s.turmaIds.filter(id => id !== turmaId) : [...s.turmaIds, turmaId]
      };
    }));
  };

  // Class handlers
  const handleCreateClass = (newClassData: Omit<ClassGroup, 'id'>) => {
    const newId = classes.length > 0 ? Math.max(...classes.map(c => c.id)) + 1 : 1;
    setClasses(prev => [...prev, { id: newId, ...newClassData }]);
  };

  const handleDeleteClass = (classId: number) => {
    setClasses(prev => prev.filter(c => c.id !== classId));
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const handleUpdateClass = (updatedClass: ClassGroup) => {
    setClasses(prev => prev.map(c => c.id === updatedClass.id ? updatedClass : c));
  };

  // Subject & Course handlers
  const handleAddCourse = (newCourseData: Omit<Course, 'id'>) => {
    const newId = courses.length > 0 ? Math.max(...courses.map(c => c.id)) + 1 : 1;
    setCourses(prev => [...prev, { id: newId, ...newCourseData }]);
  };

  const handleDeleteCourse = (courseId: number) => {
    setCourses(prev => prev.filter(c => c.id !== courseId));
  };

  const handleAddSubject = (newSubjectData: Omit<Subject, 'id'>) => {
    const newId = subjects.length > 0 ? Math.max(...subjects.map(s => s.id)) + 1 : 1;
    setSubjects(prev => [...prev, { id: newId, ...newSubjectData }]);
  };

  const handleDeleteSubject = (subjectId: number) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        teacher={teacher}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            courses={courses}
            subjects={subjects}
            classes={classes}
            students={students}
            exams={exams}
            results={results}
            onNavigateToScanner={() => setActiveTab('scanner')}
            onNavigateToExams={() => setActiveTab('exams')}
          />
        )}

        {activeTab === 'exams' && (
          <ManagementProofView
            exams={exams}
            courses={courses}
            subjects={subjects}
            classes={classes}
            students={students}
            teacher={teacher}
            onCreateExam={handleCreateExam}
            onDeleteExam={handleDeleteExam}
            onUpdateExam={handleUpdateExam}
          />
        )}

        {activeTab === 'scanner' && (
          <ScannerOMRView
            exams={exams}
            students={students}
            results={results}
            onSaveResult={handleSaveResult}
            onUpdateExam={handleUpdateExam}
          />
        )}

        {activeTab === 'results' && (
          <ManagementResultsView
            courses={courses}
            subjects={subjects}
            classes={classes}
            students={students}
            exams={exams}
            results={results}
          />
        )}

        {activeTab === 'students' && (
          <ManagementStudentView
            students={students}
            classes={classes}
            exams={exams}
            results={results}
            onAddStudent={handleAddStudent}
            onAddStudentsBatch={handleAddStudentsBatch}
            onDeleteStudent={handleDeleteStudent}
            onToggleTurmaEnrollment={handleToggleTurmaEnrollment}
            onUpdateStudentStatus={handleUpdateStudentStatus}
            onUpdateStudent={handleUpdateStudent}
          />
        )}

        {activeTab === 'classes' && (
          <ManagementClassView
            classes={classes}
            courses={courses}
            subjects={subjects}
            students={students}
            onCreateClass={handleCreateClass}
            onDeleteClass={handleDeleteClass}
            onUpdateClass={handleUpdateClass}
          />
        )}

        {activeTab === 'subjects' && (
          <ManagementSubjectView
            courses={courses}
            subjects={subjects}
            onAddCourse={handleAddCourse}
            onAddSubject={handleAddSubject}
            onDeleteCourse={handleDeleteCourse}
            onDeleteSubject={handleDeleteSubject}
          />
        )}

        {activeTab === 'about' && (
          <AboutView />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400 no-print">
        <p>Gabarit.IO • Sistema Integrado de Leitura Óptica & Gestão de Provas • FATEC São Bernardo do Campo</p>
      </footer>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          teacher={teacher}
          onUpdateTeacher={setTeacher}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
}
export default App;
