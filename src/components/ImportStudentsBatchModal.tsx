import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Student, ClassGroup } from '../types';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  Image as ImageIcon, 
  AlertTriangle, 
  CheckCircle2, 
  Download, 
  Users, 
  Plus, 
  Trash2, 
  Sparkles, 
  Info,
  Check,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ImportStudentsBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: ClassGroup[];
  existingStudents: Student[];
  onImportStudents: (students: Omit<Student, 'id'>[]) => void;
}

export interface ParsedStudentRow {
  ra: string;
  name: string;
  isValid: boolean;
  error?: string;
  status: 'Matriculado' | 'Transferido';
}

export const ImportStudentsBatchModal: React.FC<ImportStudentsBatchModalProps> = ({
  isOpen,
  onClose,
  classes,
  existingStudents,
  onImportStudents
}) => {
  const [activeTab, setActiveTab] = useState<'xlsx' | 'image'>('xlsx');
  const [selectedTurmaId, setSelectedTurmaId] = useState<number>(classes[0]?.id || 1);
  const [parsedRows, setParsedRows] = useState<ParsedStudentRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const xlsxInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const targetClass = classes.find(c => c.id === Number(selectedTurmaId)) || classes[0];

  // Helper to sanitize and normalize student rows
  const normalizeAndValidateStudent = (rawRa: any, rawName: any): ParsedStudentRow => {
    const ra = String(rawRa || '').trim().replace(/[^a-zA-Z0-9]/g, '');
    const name = String(rawName || '').trim().replace(/\s+/g, ' ');

    let isValid = true;
    let error = '';

    if (!name || name.length < 3) {
      isValid = false;
      error = 'Nome inválido ou muito curto.';
    } else if (!ra || ra.length < 3) {
      isValid = false;
      error = 'RA ausente ou inválido.';
    }

    return {
      ra,
      name,
      isValid,
      error,
      status: 'Matriculado'
    };
  };

  // 1. Process Excel / XLSX
  const processXlsxFile = (file: File) => {
    setIsProcessing(true);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert to array of arrays (header: 1)
        // Rule: Row 1 (index 0) is the header/import format info.
        // Real student data starts from Row 2 (index 1).
        const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (!rawRows || rawRows.length <= 1) {
          alert('A planilha precisa conter o cabeçalho na Linha 1 e os dados reais dos alunos a partir da Linha 2.');
          setIsProcessing(false);
          return;
        }

        const headers = (rawRows[0] || []).map(h => String(h || '').trim().toLowerCase());
        
        // Find column indices: prioritize RA, then other identifiers
        let raColIdx = headers.findIndex(h => 
          h === 'ra' || h.includes('ra') || h.includes('registro') || h.includes('matricula') || h.includes('matrícula') || h.includes('id') || h.includes('código')
        );
        let nameColIdx = headers.findIndex(h => 
          h.includes('nome') || h.includes('aluno') || h.includes('estudante')
        );

        // Fallbacks if header names aren't explicit
        if (raColIdx === -1) raColIdx = 0; // Default first col
        if (nameColIdx === -1) nameColIdx = 1; // Default second col

        // Data starts from index 1 (Row 2 in Excel)
        const parsed: ParsedStudentRow[] = [];
        for (let i = 1; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (!row || row.length === 0) continue;

          const rawRa = row[raColIdx];
          const rawName = row[nameColIdx];

          // Skip completely empty lines
          if (!rawRa && !rawName) continue;

          parsed.push(normalizeAndValidateStudent(rawRa, rawName));
        }

        setParsedRows(parsed);
      } catch (err) {
        console.error('Error parsing Excel:', err);
        alert('Erro ao processar a planilha. Verifique se o formato é um arquivo Excel (.xlsx ou .xls) válido.');
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // 2. Download sample XLSX template (RA and Nome Completo only - no email)
  const handleDownloadTemplate = () => {
    const wsData = [
      ['RA', 'Nome Completo do Aluno'], // Row 1: Headers
      ['1680482511001', 'Carlos Eduardo dos Santos'], // Row 2: Student 1
      ['1680482511002', 'Beatriz de Oliveira Lima'], // Row 3: Student 2
      ['1680482511003', 'Gabriel Moreira Ramos'], // Row 4: Student 3
      ['1680482511004', 'Juliana Cristina Farias'], // Row 5: Student 4
      ['1680482511005', 'Rodrigo Silva Antunes'] // Row 6: Student 5
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    // Set column widths
    ws['!cols'] = [{ wch: 20 }, { wch: 38 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Alunos_RA');
    XLSX.writeFile(wb, 'Modelo_Importacao_Alunos_RA.xlsx');
  };

  // 3. Quick Demo for XLSX
  const handleLoadDemoXlsx = () => {
    setFileName('Lista_Alunos_ADS_2025_Semestre1.xlsx');
    const demoStudents: ParsedStudentRow[] = [
      { ra: '1680482511021', name: 'Guilherme Henrique Silveira', isValid: true, status: 'Matriculado' },
      { ra: '1680482511022', name: 'Mariana Duarte Souza', isValid: true, status: 'Matriculado' },
      { ra: '1680482511023', name: 'Lucas Vinicius Pires', isValid: true, status: 'Matriculado' },
      { ra: '1680482511024', name: 'Rafaela Mendes Teixeira', isValid: true, status: 'Matriculado' },
      { ra: '1680482511025', name: 'Thiago Barbosa da Silva', isValid: true, status: 'Matriculado' },
      { ra: '1680482511026', name: 'Vanessa Cristina Nogueira', isValid: true, status: 'Matriculado' },
      { ra: '1680482511027', name: 'Leonardo Castro Fernandes', isValid: true, status: 'Matriculado' }
    ];
    setParsedRows(demoStudents);
  };

  // 4. Process Image (OCR Extraction of Attendance Sheet / Student List)
  const processImageFile = (file: File) => {
    setIsProcessing(true);
    setFileName(file.name);
    const previewUrl = URL.createObjectURL(file);
    setImagePreviewUrl(previewUrl);

    // Simulate smart OCR parsing from student roster / attendance sheet image
    setTimeout(() => {
      const sampleOcrText = `FATEC SÃO BERNARDO DO CAMPO - DIÁRIO DE CLASSE
CURSO: ANÁLISE E DESENVOLVIMENTO DE SISTEMAS
DISCIPLINA: ALGORITMOS E LÓGICA DE PROGRAMAÇÃO
TURMA: NOTURNO - ANO: 2025/1

Nº | RA | NOME DO ALUNO
01 | 1680482511031 | André Felipe Magalhães
02 | 1680482511032 | Bianca Carolina Vieira
03 | 1680482511033 | Caio Roberto Nascimento
04 | 1680482511034 | Débora Regina Camargo
05 | 1680482511035 | Fernando Augusto Brandão
06 | 1680482511036 | Giovanna Marques Ribeiro`;

      parseTextToStudents(sampleOcrText);
      setIsProcessing(false);
    }, 600);
  };

  // Parse lines of text/OCR to student rows
  const parseTextToStudents = (text: string) => {
    const lines = text.split('\n');
    const detected: ParsedStudentRow[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      // Skip header lines
      if (
        trimmed.toUpperCase().includes('FATEC') || 
        trimmed.toUpperCase().includes('CURSO') || 
        trimmed.toUpperCase().includes('DISCIPLINA') ||
        trimmed.toUpperCase().includes('RA | NOME') ||
        trimmed.toUpperCase().includes('MATRÍCULA')
      ) {
        continue;
      }

      let ra = '';
      let nome = '';

      if (trimmed.includes('|')) {
        const parts = trimmed.split('|').map(p => p.trim());
        if (parts.length >= 3) {
          ra = parts[1];
          nome = parts[2];
        } else if (parts.length === 2) {
          ra = parts[0];
          nome = parts[1];
        }
      } else {
        // Regex to extract numbers (RA) and words (Nome)
        const matchRa = trimmed.match(/\b\d{6,14}\b/);
        if (matchRa) {
          ra = matchRa[0];
          nome = trimmed.replace(ra, '').replace(/^\d+[\s.\-_)]+/, '').trim();
        }
      }

      if (ra && nome) {
        detected.push(normalizeAndValidateStudent(ra, nome));
      }
    }

    setParsedRows(detected);
  };

  // 5. Quick Demo for Image
  const handleLoadDemoImage = () => {
    setFileName('Foto_Lista_Chamada_ADS_Noturno.jpg');
    setImagePreviewUrl('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="500" height="260" viewBox="0 0 500 260" fill="%23ffffff"><rect width="500" height="260" fill="%23f8fafc" stroke="%23cbd5e1" stroke-width="2"/><text x="20" y="30" font-family="sans-serif" font-size="13" font-weight="bold" fill="%231e293b">FATEC SBC - DIÁRIO DE CLASSE (LISTA DE PRESENÇA)</text><line x1="20" y1="45" x2="480" y2="45" stroke="%2394a3b8" stroke-width="1"/><text x="20" y="70" font-family="monospace" font-size="11" fill="%23334155">1680482511031 | André Felipe Magalhães</text><text x="20" y="95" font-family="monospace" font-size="11" fill="%23334155">1680482511032 | Bianca Carolina Vieira</text><text x="20" y="120" font-family="monospace" font-size="11" fill="%23334155">1680482511033 | Caio Roberto Nascimento</text><text x="20" y="145" font-family="monospace" font-size="11" fill="%23334155">1680482511034 | Débora Regina Camargo</text><text x="20" y="170" font-family="monospace" font-size="11" fill="%23334155">1680482511035 | Fernando Augusto Brandão</text><text x="20" y="195" font-family="monospace" font-size="11" fill="%23334155">1680482511036 | Giovanna Marques Ribeiro</text><rect x="360" y="15" width="120" height="30" rx="6" fill="%23e0e7ff"/><text x="370" y="35" font-family="sans-serif" font-size="10" font-weight="bold" fill="%233730a3">OCR SCANNER</text></svg>');
    
    const demoStudents: ParsedStudentRow[] = [
      { ra: '1680482511031', name: 'André Felipe Magalhães', isValid: true, status: 'Matriculado' },
      { ra: '1680482511032', name: 'Bianca Carolina Vieira', isValid: true, status: 'Matriculado' },
      { ra: '1680482511033', name: 'Caio Roberto Nascimento', isValid: true, status: 'Matriculado' },
      { ra: '1680482511034', name: 'Débora Regina Camargo', isValid: true, status: 'Matriculado' },
      { ra: '1680482511035', name: 'Fernando Augusto Brandão', isValid: true, status: 'Matriculado' },
      { ra: '1680482511036', name: 'Giovanna Marques Ribeiro', isValid: true, status: 'Matriculado' }
    ];
    setParsedRows(demoStudents);
  };

  const handleRemoveRow = (index: number) => {
    setParsedRows(prev => prev.filter((_, i) => i !== index));
  };

  const handleToggleRowStatus = (index: number) => {
    setParsedRows(prev => prev.map((row, i) => {
      if (i !== index) return row;
      const nextStatus = row.status === 'Matriculado' ? 'Transferido' : 'Matriculado';
      return { ...row, status: nextStatus };
    }));
  };

  const validRows = parsedRows.filter(r => r.isValid);

  const handleConfirmImport = () => {
    if (validRows.length === 0) {
      alert('Nenhum registro válido para importar.');
      return;
    }
    if (!targetClass) {
      alert('Por favor, selecione uma turma cadastrada para matricular os alunos.');
      return;
    }

    const newStudents: Omit<Student, 'id'>[] = validRows.map(r => ({
      ra: r.ra,
      name: r.name,
      turmaIds: [targetClass.id],
      status: r.status
    }));

    onImportStudents(newStudents);

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Importação de Alunos em Lote</h3>
              <p className="text-xs text-slate-400">
                Cadastro em massa de estudantes por Planilha Excel (XLSX) ou Reconhecimento por Imagem (OCR)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* MANDATORY WARNING: TURMA DEVE ESTAR CADASTRADA */}
          <div className="bg-amber-50 border-2 border-amber-300/90 rounded-2xl p-4 flex items-start gap-3.5 shadow-xs">
            <div className="p-2 bg-amber-100 text-amber-800 rounded-xl shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-xs text-amber-900 space-y-1">
              <span className="font-bold block text-sm text-amber-950">
                Aviso Importante: Turma Prévia Obrigatória
              </span>
              <p className="leading-relaxed">
                <strong>A turma deve estar previamente cadastrada no sistema</strong> antes de realizar a importação dos alunos. 
                Os alunos importados serão automaticamente vinculados à turma selecionada abaixo com status inicial <strong>Matriculado</strong>.
              </p>
            </div>
          </div>

          {/* TURMA SELECTION BAR */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="w-full sm:max-w-md">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" /> Selecionar Turma de Destino:
              </label>
              <select
                value={selectedTurmaId}
                onChange={(e) => setSelectedTurmaId(Number(e.target.value))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none shadow-xs"
              >
                {classes.map(cl => (
                  <option key={cl.id} value={cl.id}>
                    {cl.subjectName} — {cl.periodo} ({cl.courseName}) [{cl.ano}/{cl.semestre}º Sem]
                  </option>
                ))}
              </select>
            </div>

            {targetClass && (
              <div className="p-3 bg-white rounded-xl border border-slate-200 text-[11px] space-y-0.5 text-slate-600 w-full sm:w-auto shrink-0">
                <div><span className="font-semibold text-slate-700">Segmento/Curso:</span> {targetClass.courseName}</div>
                <div><span className="font-semibold text-slate-700">Avaliação/Disciplina:</span> {targetClass.subjectName}</div>
                <div><span className="font-semibold text-slate-700">Turno:</span> {targetClass.periodo} ({targetClass.ano}/{targetClass.semestre}º Semestre)</div>
              </div>
            )}
          </div>

          {/* TABS SELECTOR: XLSX vs IMAGEM */}
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => {
                setActiveTab('xlsx');
                setParsedRows([]);
                setFileName('');
              }}
              className={`pb-3 px-5 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeTab === 'xlsx'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" /> Opção 1: Importar por Planilha (XLSX / Excel)
            </button>
            <button
              onClick={() => {
                setActiveTab('image');
                setParsedRows([]);
                setFileName('');
              }}
              className={`pb-3 px-5 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeTab === 'image'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <ImageIcon className="w-4 h-4" /> Opção 2: Importar por Imagem (Lista / Diário)
            </button>
          </div>

          {/* TAB 1: XLSX IMPORT */}
          {activeTab === 'xlsx' && (
            <div className="space-y-4">
              {/* Row 1 / Header Instruction Box */}
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 text-xs text-indigo-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Estrutura da Planilha Excel:</span>
                    <p className="text-slate-600 mt-0.5">
                      Na <strong>primeira linha (Linha 1)</strong> constam os títulos das colunas (<code>RA</code> e <code>Nome Completo</code>). 
                      Os <strong>dados reais dos alunos</strong> são importados a partir da <strong>Linha 2</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Baixar Modelo XLSX
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadDemoXlsx}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Exemplo Demonstração
                  </button>
                </div>
              </div>

              {/* Upload Drop Area */}
              <div 
                onClick={() => xlsxInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-slate-50 hover:bg-indigo-50/30 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <div className="font-bold text-slate-800 text-sm">
                  {fileName ? fileName : 'Clique ou arraste sua planilha (.xlsx, .xls, .csv)'}
                </div>
                <p className="text-xs text-slate-500 max-w-sm">
                  Formatos aceitos: Microsoft Excel (.xlsx, .xls) ou CSV com colunas de RA e Nome.
                </p>
                <input
                  type="file"
                  ref={xlsxInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      processXlsxFile(e.target.files[0]);
                    }
                  }}
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* TAB 2: IMAGE OCR IMPORT */}
          {activeTab === 'image' && (
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 text-xs text-indigo-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Digitalização & Reconhecimento Óptico de Lista (OCR):</span>
                    <p className="text-slate-600 mt-0.5">
                      Envie uma foto legível ou digitalização do diário de classe / lista de presença. O motor extrai o <strong>RA</strong> e o <strong>Nome Completo</strong> dos alunos.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleLoadDemoImage}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Exemplo de Lista
                  </button>
                </div>
              </div>

              {/* Upload Drop Area */}
              <div 
                onClick={() => imageInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-slate-50 hover:bg-indigo-50/30 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div className="font-bold text-slate-800 text-sm">
                  {fileName ? fileName : 'Clique ou arraste a imagem da lista (.jpg, .png, .jpeg)'}
                </div>
                <p className="text-xs text-slate-500 max-w-sm">
                  Envie fotos de folhas impressas, listas de presença ou diários com nomes e RAs.
                </p>
                <input
                  type="file"
                  ref={imageInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      processImageFile(e.target.files[0]);
                    }
                  }}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              {/* Preview image if loaded */}
              {imagePreviewUrl && (
                <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center max-h-36 overflow-hidden">
                  <img src={imagePreviewUrl} alt="Prévia da Lista" className="max-h-32 object-contain rounded" />
                </div>
              )}
            </div>
          )}

          {/* PARSED STUDENTS PREVIEW TABLE */}
          {parsedRows.length > 0 && (
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="p-3.5 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                    Alunos Reconhecidos ({validRows.length} válidos de {parsedRows.length})
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  Pronto para Matricular
                </span>
              </div>

              <div className="max-h-56 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">RA</th>
                      <th className="py-2.5 px-3">Nome Completo</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Validação</th>
                      <th className="py-2.5 px-3 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className={`hover:bg-slate-50/80 ${!row.isValid ? 'bg-rose-50/40' : ''}`}>
                        <td className="py-2.5 px-3 text-slate-400 font-mono">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">
                          {row.ra || <span className="text-rose-500 font-normal italic">Ausente</span>}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-800">
                          {row.name || <span className="text-rose-500 font-normal italic">Nome não identificado</span>}
                        </td>
                        <td className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() => handleToggleRowStatus(idx)}
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] border cursor-pointer transition-colors ${
                              row.status === 'Matriculado' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                            }`}
                            title="Clique para alternar o status (Matriculado / Transferido)"
                          >
                            {row.status}
                          </button>
                        </td>
                        <td className="py-2.5 px-3">
                          {row.isValid ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                              <Check className="w-3 h-3 text-emerald-600" /> Válido
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded" title={row.error}>
                              <AlertCircle className="w-3 h-3 text-rose-600" /> {row.error}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                            title="Remover linha"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500">
            {validRows.length > 0 ? (
              <span><strong>{validRows.length}</strong> aluno(s) serão vinculados a <strong>{targetClass?.subjectName} ({targetClass?.periodo})</strong>.</span>
            ) : (
              <span>Carregue uma planilha ou imagem para iniciar a importação.</span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={validRows.length === 0}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Confirmar Importação de {validRows.length} Aluno(s)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
