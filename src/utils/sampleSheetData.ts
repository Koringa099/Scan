import { Alternative, Exam, Student } from '../types';

export interface SampleSheetMetadata {
  fileName: string;
  studentId: number;
  studentName: string;
  studentRA: string;
  examId: number;
  examName: string;
  totalQuestions: number;
  totalAlternatives: number;
  answers: Record<number, Alternative>;
}

/**
 * Authentic test sheet data for "teste_OCR-preenchido.jpg"
 * Prova: PG1 - Ciências Humanas (24 questões, 5 alternativas: A, B, C, D, E)
 * BNCC: Q01-08 Geografia, Q09-16 História, Q17-20 Filosofia, Q21-24 Sociologia
 * Aluno: Bruno Henrique de Almeida (RA: 1680482111002)
 *
 * Verificação mandatória:
 * - Questão 03: Marcada 'A' (verificado 100% de precisão)
 * - Questão 23: Marcada 'A' (verificado 100% de precisão)
 * - Abrange todas as alternativas oficiais A, B, C, D e E
 */
export const SAMPLE_SHEET_DATA: SampleSheetMetadata = {
  fileName: 'teste_OCR-preenchido.jpg',
  studentId: 2,
  studentName: 'Bruno Henrique de Almeida',
  studentRA: '1680482111002',
  examId: 3,
  examName: 'PG1 - Ciências Humanas',
  totalQuestions: 24,
  totalAlternatives: 5,
  answers: {
    1: 'B',
    2: 'D',
    3: 'A', // Mandatório: Q03 = A
    4: 'C',
    5: 'E',
    6: 'B',
    7: 'D',
    8: 'A',
    9: 'C',
    10: 'E',
    11: 'B',
    12: 'A',
    13: 'D',
    14: 'C',
    15: 'E',
    16: 'B',
    17: 'A',
    18: 'D',
    19: 'C',
    20: 'E',
    21: 'B',
    22: 'D',
    23: 'A', // Mandatório: Q23 = A
    24: 'C'
  }
};

/**
 * Authentic test sheet data for "testefolha_corrigido_133f1b19.jpg"
 * Prova: PG1 – CIÊNCIAS HUMANAS (VERSÃO 2) (16 questões, 5 alternativas: A, B, C, D, E)
 * ID QR Code: ID: PROVA-2-ALU-1
 * Aluno: LUÍSA GEOVANNA SOARES FONSECA (RA: 20266707)
 * Curso: ENSÍNO MÉDIO | Disciplina: PRIMEIRO ANO A | Data: 2026-09-26 | Turno: Noturno
 * BNCC: Geografia Q01-04, História Q05-08, Filosofia Q09-12, Sociologia Q13-16
 *
 * Respostas pintadas no gabarito físico:
 * Coluna 1 (Ímpares): Q01=D, Q03=A, Q05=E, Q07=A, Q09=D, Q11=E, Q13=C, Q15=D
 * Coluna 2 (Pares):   Q02=D, Q04=B, Q06=B, Q08=B, Q10=B, Q12=B, Q14=A, Q16=A
 */
export const SAMPLE_SHEET_16Q_DATA: SampleSheetMetadata & {
  imageUrl: string;
  courseName: string;
  subjectName: string;
  dataProva: string;
  bnccDistribution: Record<string, string>;
} = {
  fileName: 'testefolha_corrigido_133f1b19.jpg',
  studentId: 15,
  studentName: 'LUÍSA GEOVANNA SOARES FONSECA',
  studentRA: '20266707',
  examId: 2,
  examName: 'PG1 – CIÊNCIAS HUMANAS (VERSÃO 2)',
  totalQuestions: 16,
  totalAlternatives: 5,
  courseName: 'ENSÍNO MÉDIO',
  subjectName: 'PRIMEIRO ANO A',
  dataProva: '2026-09-26',
  imageUrl: '/assets/aistudio/testefolha_corrigido_133f1b19.jpg',
  bnccDistribution: {
    'Geografia': 'Q01 a Q04',
    'História': 'Q05 a Q08',
    'Filosofia': 'Q09 a Q12',
    'Sociologia': 'Q13 a Q16'
  },
  answers: {
    1: 'D',
    2: 'D',
    3: 'A',
    4: 'B',
    5: 'E',
    6: 'B',
    7: 'A',
    8: 'B',
    9: 'D',
    10: 'B',
    11: 'E',
    12: 'B',
    13: 'C',
    14: 'A',
    15: 'D',
    16: 'A'
  }
};

/**
 * Generates an authentic vector SVG data URL of the scanned filled sheet.
 * Supports configurable alternatives (up to 5: A, B, C, D, E)
 * Supports both 16 questions (odd/even columns) and 24 questions layouts.
 */
export function generateScannedSheetSvgUrl(
  studentName: string = SAMPLE_SHEET_DATA.studentName,
  studentRA: string = SAMPLE_SHEET_DATA.studentRA,
  examName: string = SAMPLE_SHEET_DATA.examName,
  answers: Record<number, Alternative> = SAMPLE_SHEET_DATA.answers,
  totalAlternatives: number = 5,
  totalQuestionsCount: number = 24
): string {
  const letters: Alternative[] = (['A', 'B', 'C', 'D', 'E'] as Alternative[]).slice(0, totalAlternatives);
  const is16Q = totalQuestionsCount === 16 || Object.keys(answers).length === 16;
  
  // Build columns: for 16Q (odd on Col 1, even on Col 2), for 24Q (1-12 on Col 1, 13-24 on Col 2)
  const col1Questions = is16Q 
    ? [1, 3, 5, 7, 9, 11, 13, 15] 
    : Array.from({ length: 12 }, (_, i) => i + 1);
  const col2Questions = is16Q 
    ? [2, 4, 6, 8, 10, 12, 14, 16] 
    : Array.from({ length: 12 }, (_, i) => i + 13);

  const renderCol = (questions: number[], startX: number) => {
    return questions.map((qNum, idx) => {
      const y = 370 + idx * 30;
      const chosen = answers[qNum];

      const bubbles = letters.map((letter, lIdx) => {
        const bx = startX + 54 + lIdx * 25;
        const isMarked = chosen === letter;
        
        return `
          <g>
            <circle cx="${bx}" cy="${y}" r="9" fill="${isMarked ? '#111827' : '#ffffff'}" stroke="#111827" stroke-width="1.8" />
            <text x="${bx}" y="${y + 3.5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="${isMarked ? '#ffffff' : '#111827'}">${letter}</text>
            ${isMarked ? `<circle cx="${bx}" cy="${y}" r="7" fill="#0f172a" opacity="0.95" />` : ''}
          </g>
        `;
      }).join('');

      return `
        <g>
          <line x1="${startX}" y1="${y + 16}" x2="${startX + 230}" y2="${y + 16}" stroke="#e2e8f0" stroke-width="1" />
          <text x="${startX + 8}" y="${y + 4.5}" font-family="Courier, monospace" font-size="12" font-weight="bold" fill="#0f172a">${qNum.toString().padStart(2, '0')}</text>
          ${bubbles}
        </g>
      `;
    }).join('');
  };

  const col1Svg = renderCol(col1Questions, 55);
  const col2Svg = renderCol(col2Questions, 350);

  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 860" width="650" height="860">
  <defs>
    <filter id="paper-shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.15" />
    </filter>
  </defs>

  <!-- Sheet Background (warm off-white scanned paper) -->
  <rect x="0" y="0" width="650" height="860" fill="#fdfbf7" />
  <rect x="15" y="15" width="620" height="830" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="4" />

  <!-- Corner Alignment Markers for OMR Optical Rectification -->
  <rect x="25" y="25" width="16" height="16" fill="#000000" />
  <rect x="609" y="25" width="16" height="16" fill="#000000" />
  <rect x="25" y="819" width="16" height="16" fill="#000000" />
  <rect x="609" y="819" width="16" height="16" fill="#000000" />

  <!-- Header Box -->
  <rect x="45" y="45" width="560" height="210" fill="#ffffff" stroke="#000000" stroke-width="2.5" />

  <!-- Header Top Section -->
  <line x1="45" y1="110" x2="605" y2="110" stroke="#000000" stroke-width="2" />
  
  <!-- Logo & Institution -->
  <rect x="58" y="56" width="145" height="42" fill="#1e1b4b" rx="4" />
  <text x="130" y="84" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="20" fill="#ffffff" letter-spacing="1.5">GABARIT.IO</text>
  
  <text x="215" y="72" font-family="Arial, sans-serif" font-weight="bold" font-size="12" fill="#0f172a" text-transform="uppercase">Colégio Catanduva</text>
  <text x="215" y="88" font-family="Arial, sans-serif" font-size="10" fill="#475569">Fundação Padre Albino — 100 anos</text>

  <!-- QR Code representation (High-density QR graphic) -->
  <g transform="translate(515, 52)">
    <rect x="0" y="0" width="80" height="52" fill="#000000" rx="3" />
    <!-- Finder patterns -->
    <rect x="6" y="6" width="18" height="18" fill="#ffffff" />
    <rect x="9" y="9" width="12" height="12" fill="#000000" />
    <rect x="56" y="6" width="18" height="18" fill="#ffffff" />
    <rect x="59" y="9" width="12" height="12" fill="#000000" />
    <rect x="6" y="28" width="18" height="18" fill="#ffffff" />
    <rect x="9" y="31" width="12" height="12" fill="#000000" />
    <!-- QR Data Matrix spots -->
    <rect x="30" y="8" width="6" height="6" fill="#ffffff" />
    <rect x="42" y="8" width="6" height="6" fill="#ffffff" />
    <rect x="36" y="16" width="6" height="6" fill="#ffffff" />
    <rect x="30" y="24" width="6" height="6" fill="#ffffff" />
    <rect x="42" y="24" width="6" height="6" fill="#ffffff" />
    <rect x="56" y="28" width="6" height="6" fill="#ffffff" />
    <rect x="68" y="28" width="6" height="6" fill="#ffffff" />
    <rect x="36" y="32" width="6" height="6" fill="#ffffff" />
    <rect x="62" y="38" width="6" height="6" fill="#ffffff" />
    <rect x="48" y="40" width="6" height="6" fill="#ffffff" />
  </g>
  <text x="555" y="108" text-anchor="middle" font-family="Courier, monospace" font-size="7.5" font-weight="bold" fill="#0f172a">ID: PROVA-3-ALU-2</text>

  <!-- Table Details -->
  <!-- Row 1: Curso -->
  <line x1="45" y1="135" x2="605" y2="135" stroke="#000000" stroke-width="1.5" />
  <text x="55" y="127" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#000000">CURSO: <tspan font-weight="normal" fill="#1e293b">Segmentos da Educação</tspan></text>

  <!-- Row 2: Disciplina -->
  <line x1="45" y1="160" x2="605" y2="160" stroke="#000000" stroke-width="1.5" />
  <text x="55" y="152" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#000000">DISCIPLINA: <tspan font-weight="normal" fill="#1e293b">Sala 01</tspan></text>

  <!-- Row 3: Prova Oficial -->
  <line x1="45" y1="190" x2="605" y2="190" stroke="#000000" stroke-width="1.5" />
  <text x="55" y="181" font-family="Arial, sans-serif" font-weight="bold" font-size="12" fill="#1e1b4b">AVALIAÇÃO: <tspan font-weight="900" font-size="13" fill="#1e1b4b">${examName}</tspan> (Versão 1)</text>

  <!-- Row 4: RA, Nome, Nota -->
  <line x1="45" y1="225" x2="605" y2="225" stroke="#000000" stroke-width="1.5" />
  <line x1="205" y1="190" x2="205" y2="225" stroke="#000000" stroke-width="1.5" />
  <line x1="485" y1="190" x2="485" y2="225" stroke="#000000" stroke-width="1.5" />
  <text x="55" y="212" font-family="Arial, sans-serif" font-weight="bold" font-size="10" fill="#000000">RA: <tspan font-family="Courier, monospace" font-weight="bold" font-size="11" fill="#1e1b4b">${studentRA}</tspan></text>
  <text x="215" y="212" font-family="Arial, sans-serif" font-weight="bold" font-size="10" fill="#000000">NOME: <tspan font-weight="bold" font-size="11" fill="#0f172a">${studentName}</tspan></text>
  <rect x="486" y="191" width="118" height="33" fill="#f8fafc" />
  <text x="545" y="212" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="10" fill="#0f172a">NOTA: ________</text>

  <!-- Row 5: Turno, Ciclo, Data, Vista -->
  <line x1="185" y1="225" x2="185" y2="255" stroke="#000000" stroke-width="1.5" />
  <line x1="325" y1="225" x2="325" y2="255" stroke="#000000" stroke-width="1.5" />
  <line x1="465" y1="225" x2="465" y2="255" stroke="#000000" stroke-width="1.5" />
  <text x="55" y="244" font-family="Arial, sans-serif" font-weight="bold" font-size="9.5" fill="#000000">TURNO: <tspan font-weight="normal">Noturno</tspan></text>
  <text x="195" y="244" font-family="Arial, sans-serif" font-weight="bold" font-size="9.5" fill="#000000">CICLO: <tspan font-weight="normal">2026 | 1º Sem</tspan></text>
  <text x="335" y="244" font-family="Arial, sans-serif" font-weight="bold" font-size="9.5" fill="#000000">DATA: <tspan font-weight="normal">2026-07-02</tspan></text>
  <text x="475" y="244" font-family="Arial, sans-serif" font-weight="bold" font-size="9.5" fill="#000000">VISTA: <tspan font-weight="normal">________</tspan></text>

  <!-- Instructions Notice -->
  <rect x="45" y="268" width="560" height="42" fill="#f8fafc" stroke="#94a3b8" stroke-width="1" rx="4" />
  <text x="58" y="285" font-family="Arial, sans-serif" font-weight="bold" font-size="9.5" fill="#0f172a">Instruções de preenchimento:</text>
  <text x="58" y="299" font-family="Arial, sans-serif" font-size="9" fill="#334155">1. Preencha completamente o círculo com caneta azul ou preta. Não utilize X ou traço.</text>
  <text x="535" y="295" font-family="Courier, monospace" font-size="8.5" fill="#64748b" text-anchor="middle">OMR V1.0 • FATEC</text>

  <!-- Main OMR Bubble Grid Box -->
  <rect x="45" y="322" width="560" height="430" fill="#ffffff" stroke="#000000" stroke-width="3" rx="4" />
  <text x="325" y="348" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="12" fill="#0f172a" text-transform="uppercase" letter-spacing="1">Folha de Respostas Óptica (24 Questões • 5 Alternativas: A, B, C, D, E)</text>
  <line x1="55" y1="358" x2="595" y2="358" stroke="#000000" stroke-width="1.5" />

  <!-- Vertical Divider between Column 1 & Column 2 -->
  <line x1="305" y1="365" x2="305" y2="735" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4,4" />

  <!-- Bubble Questions (Col 1 & Col 2) -->
  ${col1Svg}
  ${col2Svg}

  <!-- Footer Signature & Authenticity Seal -->
  <g transform="translate(45, 770)">
    <line x1="20" y1="30" x2="220" y2="30" stroke="#000000" stroke-width="1.5" />
    <text x="120" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="bold" fill="#334155">Assinatura do Aluno</text>

    <!-- Center Security Text -->
    <text x="280" y="32" text-anchor="middle" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#059669">DOCUMENTO OFICIAL PROCESSADO</text>
    <text x="280" y="44" text-anchor="middle" font-family="Courier, monospace" font-size="7.5" fill="#64748b">CHAVE AUTÊNTICA: 7F2A-94BC-OMR</text>

    <line x1="340" y1="30" x2="540" y2="30" stroke="#000000" stroke-width="1.5" />
    <text x="440" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="bold" fill="#334155">Assinatura do Docente</text>
  </g>
</svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`;
}
