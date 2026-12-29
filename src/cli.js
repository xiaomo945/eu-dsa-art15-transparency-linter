#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const rules = require('./dsaArt15Rules');

const filePath = process.argv[2];
if (!filePath || !fs.existsSync(filePath)) {
  console.error('Usage: node src/cli.js <dsa-report.json>');
  process.exit(1);
}

const findings = rules.lintDsaReportJson(fs.readFileSync(filePath, 'utf8'), path.basename(filePath));
console.log(JSON.stringify({
  findings,
  count: findings.length,
  note: 'Technical JSON schema preflight for EU DSA Art. 15 / Implementing Regulation (EU) 2024/2835. Not legal advice.',
  soloPass9: 'https://www.creem.io/product/prod_34dKCEf27Tx4xWTisGufUx',
  teamPass49: 'https://www.creem.io/product/prod_1CENIyBiLdpYRZkObnGTce',
  claim: 'https://einvoice-api.tryouraitools.com/claim'
}, null, 2));
