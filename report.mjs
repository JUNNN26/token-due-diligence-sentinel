import { bytecodeFingerprint } from './method.mjs';

export function renderReport(address, facts, assessment) {
  const fingerprint = bytecodeFingerprint(facts.code);
  
  let tableRows = assessment.findings.map(f => `| ${f.level} | ${f.check} | ${f.evidence} |`).join('\n');

  return `# Token Due-Diligence Sentinel Report

## Target Overview
- **Address:** \`${address}\`
- **Block Number:** \`${facts.blockNumber}\`
- **Bytecode Fingerprint (SHA-256):** \`0x${fingerprint}\`
- **Risk Score:** **${assessment.score} / 100**

## Findings Evidence Table
| Level | Check | Evidence |
| :--- | :--- | :--- |
${tableRows}

---
*Disclaimer: This report is generated automatically by an Elyra testnet agent for due-diligence purposes only. Use at your own risk.*
`;
}
