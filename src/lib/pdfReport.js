import { jsPDF } from 'jspdf';
import { getScoreMeta, DOC_LABELS } from './trustScore';

export function generatePDFReport(profile, documents, trustScore) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const navy = [10, 37, 64];
  const white = [255, 255, 255];
  const lightGray = [248, 250, 252];
  const gray = [100, 116, 139];
  const darkText = [15, 23, 42];

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFillColor(...navy);
  doc.rect(0, 0, 210, 38, 'F');

  doc.setTextColor(...white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('NiyiTrust', 15, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Digital Identity Verification Report', 15, 24);
  doc.text('Trust Infrastructure for Displaced Persons', 15, 30);

  doc.setFontSize(8);
  doc.setTextColor(180, 200, 220);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, 145, 20, { align: 'left' });
  doc.text(`Report ID: NYT-${Date.now().toString(36).toUpperCase()}`, 145, 27);

  // ── Applicant Info ───────────────────────────────────────────────────────
  let y = 48;
  doc.setFillColor(...lightGray);
  doc.roundedRect(12, y, 186, 32, 3, 3, 'F');

  doc.setTextColor(...navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Applicant Information', 18, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...darkText);
  const fields = [
    ['Full Name', profile.full_name || '—'],
    ['Nationality', profile.nationality || '—'],
    ['Displacement Status', profile.displacement_status || '—'],
    ['Date of Birth', profile.date_of_birth || '—'],
  ];
  fields.forEach(([label, value], i) => {
    const col = i < 2 ? 18 : 110;
    const row = i < 2 ? y + 14 + (i * 7) : y + 14 + ((i - 2) * 7);
    doc.setTextColor(...gray);
    doc.text(label + ':', col, row);
    doc.setTextColor(...darkText);
    doc.text(value, col + 36, row);
  });

  // ── Trust Score ──────────────────────────────────────────────────────────
  y += 40;
  const meta = getScoreMeta(trustScore.overall_score);

  doc.setFillColor(...navy);
  doc.roundedRect(12, y, 88, 40, 3, 3, 'F');
  doc.setTextColor(...white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Overall Trust Score', 18, y + 9);
  doc.setFontSize(34);
  doc.text(String(trustScore.overall_score), 18, y + 30);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('/ 100', 46, y + 30);
  doc.setFontSize(9);
  doc.text(meta.label, 18, y + 38);

  doc.setFillColor(...lightGray);
  doc.roundedRect(105, y, 93, 40, 3, 3, 'F');
  doc.setTextColor(...darkText);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Score Breakdown', 111, y + 9);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Documents Verified: ${trustScore.verified_count} / ${trustScore.total_count}`, 111, y + 17);
  doc.text(`Completeness: ${trustScore.completeness_score}%`, 111, y + 24);
  doc.text(`Risk Flags: ${trustScore.risk_flags.length} high-severity`, 111, y + 31);
  doc.text(`Passport + Refugee Cert: ${trustScore.verified_count >= 2 ? 'Both Present' : 'Incomplete'}`, 111, y + 38);

  // ── Document Summary ─────────────────────────────────────────────────────
  y += 50;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...navy);
  doc.text('Document Verification Summary', 15, y);
  y += 6;

  const headers = ['Document Type', 'Status', 'Confidence', 'Weight'];
  const colX = [15, 85, 130, 165];
  doc.setFillColor(...navy);
  doc.rect(12, y, 186, 8, 'F');
  doc.setTextColor(...white);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  headers.forEach((h, i) => doc.text(h, colX[i], y + 5.5));
  y += 8;

  doc.setFont('helvetica', 'normal');
  documents.forEach((d, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.rect(12, y, 186, 7, 'F');
    doc.setTextColor(...darkText);
    doc.text(DOC_LABELS[d.document_type] || d.document_type, colX[0], y + 5);
    const statusColor = d.verification_status === 'verified' ? [16, 185, 129] : d.verification_status === 'flagged' ? [245, 158, 11] : [239, 68, 68];
    doc.setTextColor(...statusColor);
    doc.text((d.verification_status || 'pending').toUpperCase(), colX[1], y + 5);
    doc.setTextColor(...darkText);
    doc.text(d.confidence_score != null ? `${d.confidence_score}%` : '—', colX[2], y + 5);
    const w = { passport: 30, refugee_certificate: 25, academic_transcript: 20, employment_record: 15, biometric_photo: 10 };
    doc.text(`${w[d.document_type] || 10}%`, colX[3], y + 5);
    y += 7;
  });

  // ── Risk Flags ────────────────────────────────────────────────────────────
  if (trustScore.risk_flags.length > 0) {
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...navy);
    doc.text('Risk Flags', 15, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    for (const flag of trustScore.risk_flags) {
      doc.setTextColor(239, 68, 68);
      doc.text('⚑', 15, y + 4);
      doc.setTextColor(...darkText);
      doc.text(`[${flag.type}] ${flag.message}`, 22, y + 4);
      y += 7;
    }
  }

  // ── AML Notice ────────────────────────────────────────────────────────────
  y += 6;
  doc.setFillColor(255, 251, 235);
  doc.roundedRect(12, y, 186, 14, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(146, 64, 14);
  doc.text('AML / PEP / Sanctions Screening Notice', 17, y + 5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 53, 15);
  doc.text('Screening performed against available databases. Result is indicative only; not a substitute for full compliance checks.', 17, y + 11);

  // ── Footer ────────────────────────────────────────────────────────────────
  doc.setFillColor(...navy);
  doc.rect(0, 280, 210, 17, 'F');
  doc.setTextColor(...white);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('NiyiTrust — Confidential Identity Verification Report', 15, 289);
  doc.text('This report is for institutional verification purposes only.', 15, 294);
  doc.setTextColor(150, 180, 210);
  doc.text('niyitrust.io', 185, 289, { align: 'right' });

  return doc;
}
