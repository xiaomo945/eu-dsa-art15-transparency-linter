'use strict';

/**
 * Deterministic technical linter for EU DSA Article 15 transparency report JSON packages
 * aligned to Commission Implementing Regulation (EU) 2024/2835.
 * Standard annual reporting cycle: Jan 1 - Dec 31, published within 2 months (by Feb 28).
 * Technical schema preflight only; not legal advice or regulatory certification.
 */

function lintDsaReportObject(obj, fileName = 'dsa-report.json') {
  const findings = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return [{ ruleId: 'DSA-000', severity: 'HIGH', file: fileName, message: 'Root JSON must be an object describing an EU DSA Art. 15 transparency report package.' }];
  }

  const add = (ruleId, severity, message) => findings.push({ ruleId, severity, file: fileName, message });

  if (obj.regulationRef !== '2024/2835' && !String(obj.regulationRef || '').includes('2024/2835')) {
    add('DSA-001', 'HIGH', 'Missing or unrecognized regulationRef; expected Commission Implementing Regulation (EU) 2024/2835.');
  }

  if (!obj.reportingPeriodStart || !obj.reportingPeriodEnd) {
    add('DSA-002', 'CRITICAL', 'reportingPeriodStart and reportingPeriodEnd (Jan 1 to Dec 31 calendar cycle) are required.');
  } else {
    const startMs = Date.parse(obj.reportingPeriodStart);
    const endMs = Date.parse(obj.reportingPeriodEnd);
    const pubMs = obj.publicationDate ? Date.parse(obj.publicationDate) : NaN;
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
      add('DSA-002', 'CRITICAL', 'reportingPeriodStart / reportingPeriodEnd must be valid ISO dates with end > start.');
    } else if (Number.isFinite(pubMs)) {
      const lagDays = (pubMs - endMs) / 86400000;
      if (lagDays > 62) {
        add('DSA-003', 'CRITICAL', `publicationDate is ${lagDays.toFixed(0)} days after reportingPeriodEnd (>2 months / Feb 28 annual deadline).`);
      }
    }
  }

  const requiredQuantitative = [
    'memberStateOrders',
    'art16Notices',
    'ownInitiativeModeration',
    'internalComplaints'
  ];
  const quant = obj.quantitative && typeof obj.quantitative === 'object' ? obj.quantitative : {};
  for (const key of requiredQuantitative) {
    if (quant[key] === undefined || typeof quant[key] !== 'object') {
      add('DSA-004', 'CRITICAL', `quantitative.${key} section is missing (Annex I quantitative table).`);
    }
  }

  if (quant.art16Notices && quant.art16Notices.trustedFlaggers === undefined) {
    add('DSA-005', 'HIGH', 'quantitative.art16Notices.trustedFlaggers count missing (required breakdown under Art. 15/16).');
  }

  if (quant.ownInitiativeModeration && quant.ownInitiativeModeration.automatedToolsUsed === undefined) {
    add('DSA-006', 'HIGH', 'quantitative.ownInitiativeModeration.automatedToolsUsed metrics missing.');
  }

  if (!obj.qualitative || !String(obj.qualitative.automatedSafeguards || '').trim()) {
    add('DSA-007', 'HIGH', 'qualitative.automatedSafeguards narrative missing (Annex I qualitative disclosures).');
  }

  if (!obj.qualitative || !String(obj.qualitative.humanResourcesAndTraining || '').trim()) {
    add('DSA-008', 'MEDIUM', 'qualitative.humanResourcesAndTraining narrative missing.');
  }

  const fmt = String(obj.machineReadableFormat || '').toLowerCase();
  if (!['csv', 'xlsx', 'json'].includes(fmt)) {
    add('DSA-009', 'HIGH', 'machineReadableFormat should specify csv, xlsx, or json for publicly accessible Annex I datasets.');
  }

  return findings;
}

function lintDsaReportJson(text, fileName = 'dsa-report.json') {
  try {
    return lintDsaReportObject(JSON.parse(text), fileName);
  } catch (err) {
    return [{ ruleId: 'DSA-PARSE', severity: 'HIGH', file: fileName, message: `Invalid JSON: ${err.message}` }];
  }
}

function toSarif(findings, version = '1.0.0') {
  const levelMap = { CRITICAL: 'error', HIGH: 'error', MEDIUM: 'warning', LOW: 'note' };
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [{
      tool: {
        driver: {
          name: 'EU DSA Art. 15 Transparency Report Linter',
          version,
          informationUri: 'https://tryouraitools.com/tools/eu-dsa-article-15-2024-2835-transparency-report-builder/'
        }
      },
      results: findings.map((f) => ({
        ruleId: f.ruleId,
        level: levelMap[f.severity] || 'warning',
        message: { text: f.message },
        locations: [{ physicalLocation: { artifactLocation: { uri: f.file } } }]
      }))
    }]
  };
}

module.exports = { lintDsaReportObject, lintDsaReportJson, toSarif };
