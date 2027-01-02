'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vscode = require('vscode');
const rules = require('./dsaArt15Rules');

const SOLO_PASS_9_URL = 'https://www.creem.io/product/prod_34dKCEf27Tx4xWTisGufUx';
const TEAM_PASS_49_URL = 'https://www.creem.io/product/prod_1CENIyBiLdpYRZkObnGTce';
const CLAIM_URL = 'https://einvoice-api.tryouraitools.com/claim';
const WEB_TOOL_URL = 'https://tryouraitools.com/tools/eu-dsa-article-15-2024-2835-transparency-report-builder/?utm_source=vscode_mkt&utm_medium=ext&utm_campaign=eu_dsa_art15_2027';

const EXPENSE_NOTE = [
  'Quick EU compliance request: I am using EU DSA Art. 15 Transparency Report Linter locally to check our machine-readable 2024/2835 Annex I report packages ahead of the annual Feb 28 deadline.',
  `30-Day Solo Pass ($9 one-time, zero auto-renew): ${SOLO_PASS_9_URL}`,
  `90-Day Team Pass ($49 one-time, up to 5 devs, 15,000 API calls across 5 gateways, zero auto-renew): ${TEAM_PASS_49_URL}`,
  `Key Claim & mcp.json: ${CLAIM_URL}`,
  'Creem issues an instant PDF tax/VAT receipt at checkout for accounting.'
].join('\n');

let lastFindings = [];
let diagnostics = null;
let treeProvider = null;
let promptedUpgrade = false;

function isCandidateFile(filePath) {
  const base = path.basename(filePath).toLowerCase();
  return base.endsWith('.json') && /dsa|2024[-_]?2835|transparency[-_]?report/.test(base);
}

function collectFiles(rootDir, acc = []) {
  if (!fs.existsSync(rootDir)) return acc;
  for (const ent of fs.readdirSync(rootDir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === '.dsa-art15-audit') continue;
    const full = path.join(rootDir, ent.name);
    if (ent.isDirectory()) collectFiles(full, acc);
    else if (isCandidateFile(full)) acc.push(full);
  }
  return acc;
}

class DsaTreeProvider {
  constructor() {
    this._onDidChange = new vscode.EventEmitter();
    this.onDidChangeTreeData = this._onDidChange.event;
  }
  refresh() { this._onDidChange.fire(); }
  getTreeItem(el) { return el; }
  getChildren() {
    if (!lastFindings.length) {
      const scanItem = new vscode.TreeItem('Run "Scan Transparency Reports Locally"');
      scanItem.command = { command: 'euDsaArt15.scanWorkspace', title: 'Scan' };
      const webItem = new vscode.TreeItem('Open EU DSA Art. 15 Web Builder');
      webItem.command = { command: 'euDsaArt15.openWebTool', title: 'Open Builder' };
      return [scanItem, webItem];
    }
    return lastFindings.slice(0, 100).map((f) => new vscode.TreeItem(`[${f.severity}] ${f.ruleId}: ${f.file} - ${f.message}`));
  }
}

function activate(context) {
  diagnostics = vscode.languages.createDiagnosticCollection('euDsaArt15');
  treeProvider = new DsaTreeProvider();
  context.subscriptions.push(
    diagnostics,
    vscode.window.registerTreeDataProvider('euDsaArt15View', treeProvider),
    vscode.commands.registerCommand('euDsaArt15.scanWorkspace', async () => {
      diagnostics.clear();
      const ws = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0];
      let files = ws ? collectFiles(ws.uri.fsPath) : [];
      const active = vscode.window.activeTextEditor;
      if (!files.length && active && active.document.uri.fsPath.toLowerCase().endsWith('.json')) {
        files = [active.document.uri.fsPath];
      }
      lastFindings = [];
      for (const fp of files) {
        const list = rules.lintDsaReportJson(fs.readFileSync(fp, 'utf8'), path.basename(fp));
        lastFindings.push(...list);
        if (list.length) {
          diagnostics.set(vscode.Uri.file(fp), list.map((f) => {
            const sev = f.severity === 'MEDIUM' ? vscode.DiagnosticSeverity.Warning : vscode.DiagnosticSeverity.Error;
            const d = new vscode.Diagnostic(new vscode.Range(0, 0, 0, 1), `[${f.ruleId}] ${f.message}`, sev);
            d.source = 'EU DSA Art. 15 Linter';
            return d;
          }));
        }
      }
      treeProvider.refresh();
      const msg = `EU DSA Art. 15 Linter: scanned ${files.length} file(s), ${lastFindings.length} finding(s). Technical preflight only; not legal advice.`;
      if (lastFindings.length > 0 && !promptedUpgrade) {
        promptedUpgrade = true;
        const pick = await vscode.window.showInformationMessage(msg, 'Browser Free Score', 'Get $9 Solo (30d)', 'Get $49 Team (90d)');
        if (pick === 'Browser Free Score') vscode.env.openExternal(vscode.Uri.parse(WEB_TOOL_URL));
        else if (pick === 'Get $9 Solo (30d)') vscode.env.openExternal(vscode.Uri.parse(SOLO_PASS_9_URL));
        else if (pick === 'Get $49 Team (90d)') vscode.env.openExternal(vscode.Uri.parse(TEAM_PASS_49_URL));
      } else {
        vscode.window.showInformationMessage(msg);
      }
    }),
    vscode.commands.registerCommand('euDsaArt15.exportSarif', () => {
      const ws = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0];
      if (!ws) {
        vscode.window.showWarningMessage('Open a workspace folder before exporting SARIF.');
        return;
      }
      const outDir = path.join(ws.uri.fsPath, '.dsa-art15-audit');
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, 'report.sarif.json');
      const pkg = JSON.parse(fs.readFileSync(path.join(context.extensionPath, 'package.json'), 'utf8'));
      fs.writeFileSync(outPath, JSON.stringify(rules.toSarif(lastFindings, pkg.version), null, 2), 'utf8');
      vscode.window.showInformationMessage(`Wrote SARIF 2.1.0 report to ${outPath}.`);
    }),
    vscode.commands.registerCommand('euDsaArt15.openWebTool', () => {
      vscode.env.openExternal(vscode.Uri.parse(WEB_TOOL_URL));
    }),
    vscode.commands.registerCommand('euDsaArt15.openUpgrade', async () => {
      const choice = await vscode.window.showQuickPick([
        { label: '$9 One-Time 30d Solo Pass (zero auto-renew)', url: SOLO_PASS_9_URL },
        { label: '$49 One-Time 90d Team Pass (5 devs, 15,000 calls, zero auto-renew)', url: TEAM_PASS_49_URL },
        { label: 'Claim Key & Copy mcp.json', url: CLAIM_URL }
      ], { placeHolder: 'Select Hosted Compliance Pass (Creem PDF/VAT receipt)' });
      if (choice) vscode.env.openExternal(vscode.Uri.parse(choice.url));
    }),
    vscode.commands.registerCommand('euDsaArt15.copyExpenseNote', async () => {
      await vscode.env.clipboard.writeText(EXPENSE_NOTE);
      vscode.window.showInformationMessage('Copied 60s Manager Expense Note (instant PDF/VAT receipt via Creem).');
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
