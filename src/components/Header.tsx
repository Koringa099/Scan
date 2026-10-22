import React from 'react';
import { ActiveTab, Teacher } from '../types';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  ScanLine, 
  Award, 
  GraduationCap, 
  Users, 
  BookOpen, 
  Info, 
  Settings,
  School
} from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  teacher: Teacher;
  onOpenSettings: () => void;
  pendingCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  teacher,
  onOpenSettings,
  pendingCount = 0
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'exams', label: 'Provas & Gabaritos', icon: FileSpreadsheet },
    { id: 'scanner', label: 'Corretor OMR', icon: ScanLine, badge: pendingCount > 0 ? pendingCount : undefined },
    { id: 'results', label: 'Notas & Médias', icon: Award },
    { id: 'students', label: 'Alunos', icon: GraduationCap },
    { id: 'classes', label: 'Turmas', icon: Users },
    { id: 'subjects', label: 'Segmentos & Salas do Segmento', icon: BookOpen },
    { id: 'about', label: 'Guia do Sistema', icon: Info },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs no-print">
      {/* Top Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-800 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-100 tracking-tighter">
            G
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-slate-900">GABARIT<span className="text-indigo-600">.IO</span></span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full">v1.0 FATEC</span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">Sistema Inteligente de Correção e Gestão de Provas</p>
          </div>
        </div>

        {/* Right User & Institutional Context */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2.5 text-right">
            <div>
              <p className="text-sm font-semibold text-slate-800 leading-tight">{teacher.name}</p>
              <p className="text-xs text-slate-500 flex items-center justify-end gap-1">
                <School className="w-3 h-3 text-indigo-500" /> FATEC São Bernardo do Campo
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center font-bold text-sm">
              {teacher.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
          </div>

          <button
            onClick={onOpenSettings}
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Configurações do Professor"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-1 overflow-x-auto py-1 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-bold animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
