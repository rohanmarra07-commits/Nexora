import { CareerGuide, UserProfile } from '../types/nexora';

function escapePdfText(input: string): string {
  // Normalize common Unicode symbols to clean ASCII/Latin1 equivalents for standard Type1 Helvetica PDF encoding
  const normalized = input
    .replace(/₹/g, 'INR ')
    .replace(/—|–/g, '-')
    .replace(/•|·/g, '-')
    .replace(/’|‘/g, "'")
    .replace(/“|”/g, '"')
    .replace(/→/g, '->')
    .replace(/[^\x20-\x7E]/g, '');
  return normalized.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars = 84): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface PdfLine {
  text: string;
  font: 'F1' | 'F2'; // F1 = Helvetica, F2 = Helvetica-Bold
  size: number;
  spacingAfter?: number;
  colorRgb?: [number, number, number];
}

function buildPdfFromLines(lines: PdfLine[], docTitle: string): Uint8Array {
  // A4: 595 x 842 pt
  const pageWidth = 595;
  const pageHeight = 842;
  const marginX = 52;
  const topY = 782;
  const bottomY = 58;

  const pagesLines: { y: number; item: PdfLine }[][] = [[]];
  let cursorY = topY;

  for (const line of lines) {
    const needed = line.size + (line.spacingAfter ?? 5);
    if (cursorY - needed < bottomY) {
      pagesLines.push([]);
      cursorY = topY;
    }
    pagesLines[pagesLines.length - 1].push({ y: cursorY, item: line });
    cursorY -= needed;
  }

  // Assemble PDF objects
  // 1: Catalog, 2: Pages, 3: F1 (Helvetica), 4: F2 (Helvetica-Bold), then per page: Page obj + Content stream obj
  const objects: string[] = [];
  const totalPages = pagesLines.length;
  const pageObjNums: number[] = [];

  for (let p = 0; p < totalPages; p++) {
    pageObjNums.push(5 + p * 2);
  }

  objects[1] = `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;
  objects[2] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`;
  objects[3] = `3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`;
  objects[4] = `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`;

  for (let p = 0; p < totalPages; p++) {
    const pageObjNum = 5 + p * 2;
    const contentObjNum = pageObjNum + 1;
    const ops: string[] = [];

    // Header band on page 1, subtle header line on subsequent pages
    if (p === 0) {
      ops.push(`0.043 0.067 0.118 rg`);
      ops.push(`0 ${pageHeight - 54} ${pageWidth} 54 re f`);
      ops.push(`BT /F2 11 Tf 1 1 1 rg ${marginX} ${pageHeight - 33} Td (${escapePdfText('NEXORA CAREER GUIDANCE DOSSIER')}) Tj ET`);
      ops.push(`0.145 0.388 0.922 rg`);
      ops.push(`0 ${pageHeight - 56} ${pageWidth} 2 re f`);
    } else {
      ops.push(`0.82 0.85 0.90 RG 0.5 w ${marginX} ${pageHeight - 36} m ${pageWidth - marginX} ${pageHeight - 36} l S`);
      ops.push(`BT /F1 8 Tf 0.40 0.45 0.55 rg ${marginX} ${pageHeight - 28} Td (${escapePdfText(docTitle)}) Tj ET`);
    }

    for (const entry of pagesLines[p]) {
      const [r, g, b] = entry.item.colorRgb ?? [0.10, 0.14, 0.22];
      const safe = escapePdfText(entry.item.text);
      ops.push(
        `BT /${entry.item.font} ${entry.item.size} Tf ${r} ${g} ${b} rg ${marginX} ${entry.y.toFixed(1)} Td (${safe}) Tj ET`
      );
    }

    // Footer
    ops.push(`0.85 0.88 0.92 RG 0.5 w ${marginX} 42 m ${pageWidth - marginX} 42 l S`);
    ops.push(
      `BT /F1 8 Tf 0.42 0.47 0.56 rg ${marginX} 28 Td (${escapePdfText(
        `NEXORA Educational Career Guide - Page ${p + 1} of ${totalPages} (Educational Guidance Only)`
      )}) Tj ET`
    );

    const stream = ops.join('\n');
    const streamLen = Buffer.byteLength(stream, 'utf8');
    objects[pageObjNum] = `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjNum} 0 R >>\nendobj\n`;
    objects[contentObjNum] = `${contentObjNum} 0 obj\n<< /Length ${streamLen} >>\nstream\n${stream}\nendstream\nendobj\n`;
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = Buffer.byteLength(pdf, 'utf8');
    pdf += objects[i];
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}

export function generateCareerGuidePdf(guide: CareerGuide, user?: UserProfile | null): Uint8Array {
  const lines: PdfLine[] = [];
  const addWrapped = (
    text: string,
    font: 'F1' | 'F2' = 'F1',
    size = 10,
    maxChars = 84,
    spacingAfter = 4,
    colorRgb?: [number, number, number]
  ) => {
    const wrapped = wrapText(text, maxChars);
    wrapped.forEach((w, idx) => {
      lines.push({
        text: w,
        font,
        size,
        spacingAfter: idx === wrapped.length - 1 ? spacingAfter : 3,
        colorRgb,
      });
    });
  };

  lines.push({ text: '', font: 'F1', size: 8, spacingAfter: 12 });
  addWrapped(guide.domain.toUpperCase(), 'F2', 9, 80, 4, [0.145, 0.388, 0.922]);
  addWrapped(guide.title, 'F2', 18, 46, 6, [0.06, 0.09, 0.16]);
  addWrapped(guide.subtitle, 'F1', 11, 76, 12, [0.32, 0.38, 0.48]);

  if (user) {
    addWrapped(
      `Prepared for: ${user.name} | Level: ${user.preferences.experienceLevel} | Completed Lessons: ${user.progress.completedLessonIds.length} | XP: ${user.progress.xp}`,
      'F2',
      9,
      86,
      12,
      [0.08, 0.45, 0.32]
    );
  }

  addWrapped('1. Career Overview & Compensation Benchmarks', 'F2', 12, 70, 5, [0.06, 0.09, 0.16]);
  addWrapped(guide.summary, 'F1', 10, 86, 6);
  addWrapped(`Target Entry Roles: ${guide.entryRoles.join(' | ')}`, 'F2', 9.5, 86, 4);
  addWrapped(`Illustrative Compensation Range: ${guide.compensationRangeInr}`, 'F1', 9.5, 86, 10);

  addWrapped('2. Core Competencies to Build', 'F2', 12, 70, 5, [0.06, 0.09, 0.16]);
  for (const skill of guide.coreSkills) {
    addWrapped(`- ${skill}`, 'F1', 10, 84, 3);
  }
  lines.push({ text: '', font: 'F1', size: 6, spacingAfter: 6 });

  addWrapped('3. Recommended NEXORA Modules', 'F2', 12, 70, 5, [0.06, 0.09, 0.16]);
  for (const mod of guide.recommendedNexoraModules) {
    addWrapped(`- ${mod}`, 'F1', 10, 84, 3);
  }
  lines.push({ text: '', font: 'F1', size: 6, spacingAfter: 6 });

  addWrapped('4. 90-Day Actionable Career Roadmap', 'F2', 12, 70, 6, [0.06, 0.09, 0.16]);
  for (const phase of guide.ninetyDayRoadmap) {
    addWrapped(`${phase.phase} - ${phase.focus}`, 'F2', 10.5, 80, 4, [0.145, 0.388, 0.922]);
    for (const act of phase.actions) {
      addWrapped(`  * ${act}`, 'F1', 9.5, 84, 3);
    }
    lines.push({ text: '', font: 'F1', size: 4, spacingAfter: 4 });
  }

  addWrapped('5. Interview & Portfolio Execution Tips', 'F2', 12, 70, 5, [0.06, 0.09, 0.16]);
  for (const tip of guide.interviewTips) {
    addWrapped(`- ${tip}`, 'F1', 10, 84, 4);
  }
  lines.push({ text: '', font: 'F1', size: 6, spacingAfter: 6 });

  addWrapped('6. Typical Day in the Role', 'F2', 12, 70, 5, [0.06, 0.09, 0.16]);
  addWrapped(guide.dayInTheLife, 'F1', 10, 86, 10);

  return buildPdfFromLines(lines, guide.title);
}
