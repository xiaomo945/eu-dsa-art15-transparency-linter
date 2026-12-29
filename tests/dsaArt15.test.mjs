import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rules = require('../src/dsaArt15Rules.js');
const ROOT = path.resolve(import.meta.dirname, '..');

test('catches missing 2024/2835 ref, late Feb 28 lag, missing Annex I sections', () => {
  const bad = {
    regulationRef: 'old',
    reportingPeriodStart: '2026-01-01',
    reportingPeriodEnd: '2026-12-31',
    publicationDate: '2027-03-20',
    quantitative: { art16Notices: {}, ownInitiativeModeration: {} },
    qualitative: {},
    machineReadableFormat: 'pdf'
  };
  const ids = rules.lintDsaReportObject(bad, 'bad.json').map((f) => f.ruleId);
  for (const id of ['DSA-001', 'DSA-003', 'DSA-004', 'DSA-005', 'DSA-006', 'DSA-007', 'DSA-008', 'DSA-009']) {
    assert.ok(ids.includes(id), `Expected ${id} in ${ids.join(',')}`);
  }
});

test('passes compliant 2024/2835 report package and enforces redlines', () => {
  const ok = {
    regulationRef: 'EU 2024/2835',
    reportingPeriodStart: '2026-01-01',
    reportingPeriodEnd: '2026-12-31',
    publicationDate: '2027-02-20',
    machineReadableFormat: 'csv',
    quantitative: {
      memberStateOrders: { total: 0 },
      art16Notices: { total: 12, trustedFlaggers: 2 },
      ownInitiativeModeration: { total: 5, automatedToolsUsed: true },
      internalComplaints: { total: 1 }
    },
    qualitative: {
      automatedSafeguards: 'Human review required before permanent account action.',
      humanResourcesAndTraining: 'Quarterly policy calibration.'
    }
  };
  assert.equal(rules.lintDsaReportObject(ok, 'ok.json').length, 0);
  const sarif = rules.toSarif([]);
  assert.equal(sarif.version, '2.1.0');

  const forbidden = /\b(Permanent|Lifetime|Forever|Perpetual|PayPal|useaitools\.me|workers\.dev|prod_4jslo|prod_6NCT|prod_3jJI|prod_7O6F|Zero-PII|RAM-only)\b|\u2014|49\/yr|19\/mo|3 free|5 free/i;
  for (const rel of ['package.json', 'README.md', 'CHANGELOG.md', 'src/extension.js', 'src/cli.js', 'src/dsaArt15Rules.js']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!forbidden.test(content), `Redline hit in ${rel}`);
  }
});
