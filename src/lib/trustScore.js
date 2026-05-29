const DOC_WEIGHTS = {
  passport: 30,
  refugee_certificate: 25,
  academic_transcript: 20,
  employment_record: 15,
  biometric_photo: 10,
};

export function calculateTrustScore(documents = []) {
  if (!documents.length) {
    return {
      overall_score: 0,
      breakdown: {},
      risk_flags: [],
      completeness_score: 0,
      verified_count: 0,
      total_count: 0,
    };
  }

  let totalWeight = 0;
  let weightedScore = 0;
  const breakdown = {};
  const riskFlags = [];
  let verifiedCount = 0;

  for (const doc of documents) {
    const weight = DOC_WEIGHTS[doc.document_type] || 10;
    totalWeight += weight;

    let docScore = 0;
    if (doc.verification_status === 'verified') {
      docScore = doc.confidence_score ?? 85;
      verifiedCount++;
    } else if (doc.verification_status === 'flagged') {
      docScore = (doc.confidence_score ?? 50) * 0.55;
    } else if (doc.verification_status === 'unverified') {
      docScore = (doc.confidence_score ?? 30) * 0.25;
    }

    weightedScore += (docScore / 100) * weight;

    breakdown[doc.document_type] = {
      status: doc.verification_status || 'pending',
      score: Math.round(docScore),
      weight,
      confidence: doc.confidence_score,
    };

    const docFlags = Array.isArray(doc.flags) ? doc.flags : [];
    for (const flag of docFlags) {
      if (flag.severity === 'high') {
        riskFlags.push({ ...flag, document_type: doc.document_type });
      }
    }
  }

  let finalScore = totalWeight > 0 ? (weightedScore / totalWeight) * 100 : 0;

  // Bonus: passport + refugee cert both verified
  const passportOk = documents.some(
    (d) => d.document_type === 'passport' && d.verification_status === 'verified'
  );
  const refugeeOk = documents.some(
    (d) => d.document_type === 'refugee_certificate' && d.verification_status === 'verified'
  );
  if (passportOk && refugeeOk) finalScore = Math.min(100, finalScore + 5);

  // Penalty for high-severity flags
  finalScore = Math.max(0, finalScore - riskFlags.length * 4);

  const completenessScore = Math.round(
    (documents.length / Object.keys(DOC_WEIGHTS).length) * 100
  );

  return {
    overall_score: Math.round(finalScore),
    breakdown,
    risk_flags: riskFlags,
    completeness_score: completenessScore,
    verified_count: verifiedCount,
    total_count: documents.length,
  };
}

export function getScoreMeta(score) {
  if (score >= 80) return { label: 'High Trust', color: '#10b981', tailwind: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' };
  if (score >= 60) return { label: 'Moderate Trust', color: '#f59e0b', tailwind: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' };
  if (score >= 35) return { label: 'Low Trust', color: '#f97316', tailwind: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' };
  return { label: 'Unverified', color: '#ef4444', tailwind: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
}

export const DOC_LABELS = {
  passport: 'Passport',
  refugee_certificate: 'Refugee Certificate',
  academic_transcript: 'Academic Transcript',
  employment_record: 'Employment Record',
  biometric_photo: 'Biometric Photo',
};
