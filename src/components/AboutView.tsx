import React from 'react';
import { Info, CheckCircle2, ShieldCheck, QrCode, FileText, BarChart2, Cpu } from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Hero Box */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center font-black text-2xl text-indigo-300">
            G
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">GABARIT.IO • SCAN</h1>
            <p className="text-xs text-indigo-300">Sistema de Avaliações e Correção Óptica OMR</p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          O Gabarit.IO foi concebido como uma solução de alta performance para instituições de ensino superior (com foco nas Faculdades de Tecnologia - FATECs), permitindo aos docentes criar provas padronizadas, gerar folhas de resposta ópticas com código QR seguro, realizar leitura automatizada e calcular médias finais com regras pedagógicas avançadas (como a substitutiva P3).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-700/60">
          <div className="bg-white/5 p-3.5 rounded-xl">
            <span className="text-indigo-400 font-bold text-xs uppercase block">Versão do Sistema</span>
            <span className="text-white font-mono font-bold text-sm">1.0.0 (Release AI Studio)</span>
          </div>
          <div className="bg-white/5 p-3.5 rounded-xl">
            <span className="text-indigo-400 font-bold text-xs uppercase block">Engine de Leitura</span>
            <span className="text-white font-semibold text-sm">Gabarit.IO OMR Vision</span>
          </div>
          <div className="bg-white/5 p-3.5 rounded-xl">
            <span className="text-indigo-400 font-bold text-xs uppercase block">Instituição Padrão</span>
            <span className="text-white font-semibold text-sm">FATEC SBC Adib Moisés Dib</span>
          </div>
        </div>
      </div>

      {/* Feature Guide */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <h3 className="font-bold text-lg text-slate-900">Guia de Uso & Funcionalidades</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">1. Gabaritos com QR Code</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Ao cadastrar uma prova, o sistema gera folhas individuais ou por turma contendo um QR Code com os metadados da avaliação e do aluno para identificação inequívoca.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">2. Leitor Óptico OMR</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                O módulo de correção processa o padrão de bolhas preenchidas pelo aluno (A até E), apurando acertos, erros e calculando a pontuação instantaneamente.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">3. Dashboard & Métricas</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Gráficos analíticos de evolução do estudante (P1 vs P2 vs P3), médias comparativas entre turmas (Matutino vs Noturno) e índice de acertos por questão.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">4. Boletim & Exportação Excel</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Planilha completa com cálculo automático da média com P3 substitutiva e exportação direta para arquivos no formato .XLSX com um único clique.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
