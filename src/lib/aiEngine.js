// Simulated AI Verification Engine — NiyiTrust MVP

const DOCUMENT_CONFIGS = {
  passport: {
    requiredFields: ['full_name', 'dob', 'nationality', 'issue_date', 'expiry_date', 'document_number'],
    weight: 30,
  },
  refugee_certificate: {
    requiredFields: ['full_name', 'dob', 'nationality', 'issue_date', 'issuing_authority', 'refugee_id'],
    weight: 25,
  },
  academic_transcript: {
    requiredFields: ['full_name', 'institution', 'graduation_date', 'degree'],
    weight: 20,
  },
  employment_record: {
    requiredFields: ['full_name', 'employer', 'start_date', 'position'],
    weight: 15,
  },
  biometric_photo: {
    requiredFields: ['face_detected', 'quality_score'],
    weight: 10,
  },
};

export function analyzeDocument(docType, metadata, profile, allDocuments = []) {
  const flags = [];
  const checks = {};
  let confidence = 88;

  // 1. Name consistency
  const nameCheck = checkNameConsistency(metadata, profile, allDocuments);
  checks.nameConsistency = nameCheck;
  if (!nameCheck.pass) {
    flags.push({ type: 'name_mismatch', message: nameCheck.message, severity: 'high' });
    confidence -= 28;
  }

  // 2. Date logic
  const dateCheck = checkDateLogic(metadata, docType);
  checks.dateLogic = dateCheck;
  if (!dateCheck.pass) {
    flags.push({ type: 'date_error', message: dateCheck.message, severity: 'high' });
    confidence -= 22;
  }

  // 3. Issuer format
  const issuerCheck = checkIssuerFormat(metadata, docType);
  checks.issuerFormat = issuerCheck;
  if (!issuerCheck.pass) {
    flags.push({ type: 'issuer_format', message: issuerCheck.message, severity: 'medium' });
    confidence -= 10;
  }

  // 4. Field completeness
  const completeness = checkCompleteness(metadata, docType);
  checks.completeness = completeness;
  if (completeness.score < 0.6) {
    flags.push({
      type: 'incomplete',
      message: `Document is ${Math.round(completeness.score * 100)}% complete. Missing: ${completeness.missing.join(', ')}`,
      severity: completeness.score < 0.4 ? 'high' : 'medium',
    });
    confidence -= Math.round((1 - completeness.score) * 18);
  }

  // 5. Deepfake check for biometric photo
  let deepfakeScore = null;
  if (docType === 'biometric_photo') {
    deepfakeScore = simulateDeepfakeCheck(metadata);
    checks.deepfakeAnalysis = {
      pass: deepfakeScore >= 70,
      score: deepfakeScore,
      message:
        deepfakeScore >= 85
          ? 'Photo appears authentic — no manipulation markers detected'
          : deepfakeScore >= 70
          ? 'Photo likely authentic — minor inconsistencies noted'
          : 'Potential authenticity concerns — manual review recommended',
    };
    if (deepfakeScore < 70) {
      flags.push({ type: 'deepfake_risk', message: 'Photo authenticity concern detected', severity: 'high' });
      confidence -= 30;
    }
  }

  // Small random variance to simulate real analysis
  confidence = Math.max(5, Math.min(98, confidence + (Math.random() * 8 - 4)));
  confidence = Math.round(confidence * 10) / 10;

  const status =
    confidence >= 75 ? 'verified' : confidence >= 45 ? 'flagged' : 'unverified';

  return {
    verification_status: status,
    confidence_score: confidence,
    consistency_checks: checks,
    flags,
    deepfake_score: deepfakeScore,
    reviewed_at: new Date().toISOString(),
  };
}

function checkNameConsistency(metadata, profile, allDocuments) {
  if (!metadata.full_name) return { pass: true, message: 'Name field not present — skipped' };
  if (!profile?.full_name) return { pass: true, message: 'Profile name not set — skipped' };

  const docName = normalizeName(metadata.full_name);
  const profileName = normalizeName(profile.full_name);
  const similarity = nameSimilarity(docName, profileName);

  if (similarity < 0.65) {
    return {
      pass: false,
      message: `"${metadata.full_name}" doesn't match profile name "${profile.full_name}"`,
    };
  }
  return { pass: true, message: `Name matches profile (${Math.round(similarity * 100)}% similarity)` };
}

function checkDateLogic(metadata, docType) {
  if (['passport', 'refugee_certificate'].includes(docType)) {
    if (metadata.issue_date && metadata.expiry_date) {
      const issue = new Date(metadata.issue_date);
      const expiry = new Date(metadata.expiry_date);

      if (isNaN(issue) || isNaN(expiry)) {
        return { pass: false, message: 'Date format is invalid' };
      }
      if (expiry <= issue) {
        return { pass: false, message: 'Expiry date is on or before issue date' };
      }
      const diffYears = (expiry - issue) / (1000 * 60 * 60 * 24 * 365.25);
      if (diffYears > 15) {
        return { pass: false, message: `Validity period of ${diffYears.toFixed(1)} years is unusually long` };
      }
    }
    if (metadata.dob && metadata.issue_date) {
      const dob = new Date(metadata.dob);
      const issue = new Date(metadata.issue_date);
      if (!isNaN(dob) && !isNaN(issue) && issue < dob) {
        return { pass: false, message: 'Document was issued before applicant\'s date of birth' };
      }
    }
  }
  if (docType === 'employment_record' && metadata.start_date && metadata.end_date) {
    const start = new Date(metadata.start_date);
    const end = new Date(metadata.end_date);
    if (!isNaN(start) && !isNaN(end) && end < start) {
      return { pass: false, message: 'End date is before start date' };
    }
  }
  return { pass: true, message: 'Date logic is internally consistent' };
}

function checkIssuerFormat(metadata, docType) {
  if (docType === 'passport' && metadata.issuing_country) {
    if (metadata.issuing_country.trim().length < 2) {
      return { pass: false, message: 'Issuing country is too short to be valid' };
    }
  }
  if (docType === 'refugee_certificate' && metadata.issuing_authority) {
    const known = ['unhcr', 'united nations', 'government', 'ministry', 'department', 'office', 'agency'];
    const lower = metadata.issuing_authority.toLowerCase();
    if (!known.some((k) => lower.includes(k))) {
      return {
        pass: false,
        message: 'Issuing authority not recognizable — expected UNHCR, a government ministry, or a registered agency',
      };
    }
  }
  return { pass: true, message: 'Issuer format appears valid' };
}

function checkCompleteness(metadata, docType) {
  const config = DOCUMENT_CONFIGS[docType];
  if (!config) return { score: 1, present: [], missing: [], message: 'No schema defined' };

  const present = config.requiredFields.filter((f) => metadata[f] && String(metadata[f]).trim() !== '');
  const missing = config.requiredFields.filter((f) => !metadata[f] || String(metadata[f]).trim() === '');
  const score = present.length / config.requiredFields.length;

  return {
    score,
    present,
    missing,
    message:
      missing.length === 0
        ? 'All required fields present'
        : `Missing fields: ${missing.join(', ')}`,
  };
}

function simulateDeepfakeCheck(metadata) {
  let base = 78 + Math.random() * 18;
  if (metadata.quality_score != null && metadata.quality_score < 0.5) base -= 20;
  if (metadata.multiple_faces) base -= 30;
  if (metadata.face_detected === false || metadata.face_detected === 'false') base -= 40;
  return Math.round(Math.max(0, Math.min(100, base)));
}

function normalizeName(name) {
  return name.toLowerCase().trim().replace(/[^a-z\s]/g, '');
}

function nameSimilarity(a, b) {
  const partsA = a.split(/\s+/).filter(Boolean);
  const partsB = b.split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const part of partsA) {
    if (partsB.includes(part)) matches++;
  }
  const union = new Set([...partsA, ...partsB]).size;
  return union === 0 ? 1 : matches / Math.max(partsA.length, partsB.length);
}

export function runAMLScreening(profile) {
  // Simulated AML/PEP/Sanctions check
  const seed = (profile?.full_name || '').length % 10;
  if (seed <= 0) return { status: 'match_found', detail: 'Name appears on a monitored list — manual review required' };
  if (seed <= 1) return { status: 'review_required', detail: 'Possible partial match — further verification recommended' };
  return { status: 'clear', detail: 'No matches found in AML, PEP, or sanctions databases' };
}

export function runAdverseMedia(profile) {
  const seed = (profile?.nationality || '').length % 7;
  if (seed === 0) return { found: true, count: 2, summary: '2 adverse media articles found mentioning this name' };
  return { found: false, count: 0, summary: 'No adverse media found' };
}
