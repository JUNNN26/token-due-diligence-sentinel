import { createHash } from 'node:crypto';

export function bytecodeFingerprint(code) {
  if (!code || code === '0x') return createHash('sha256').update('').digest('hex');
  return createHash('sha256').update(code).digest('hex');
}

export function assessRisk(facts) {
  let score = 0;
  const findings = [];

  const codeLength = facts.code && facts.code !== '0x' ? (facts.code.startsWith('0x') ? facts.code.length - 2 : facts.code.length) / 2 : 0;

  if (codeLength === 0) {
    score += 100;
    findings.push({
      level: 'CRITICAL',
      check: 'Bytecode Presence',
      evidence: 'Address is an EOA or self-destructed contract with zero bytecode.'
    });
  } else if (codeLength < 100) {
    score += 40;
    findings.push({
      level: 'HIGH',
      check: 'Bytecode Length',
      evidence: `Contract bytecode is extremely small (${codeLength} bytes).`
    });
  } else {
    findings.push({
      level: 'INFO',
      check: 'Bytecode Presence',
      evidence: `Valid bytecode detected (${codeLength} bytes).`
    });
  }

  if (facts.isProxy) {
    score += 25;
    findings.push({
      level: 'MEDIUM',
      check: 'Proxy Implementation',
      evidence: `EIP-1967 proxy detected pointing to implementation ${facts.implementation}.`
    });
  } else {
    findings.push({
      level: 'INFO',
      check: 'Proxy Implementation',
      evidence: 'No standard EIP-1967 proxy implementation slot populated.'
    });
  }

  if (facts.admin) {
    score += 15;
    findings.push({
      level: 'MEDIUM',
      check: 'Admin Controller',
      evidence: `Admin address is set to ${facts.admin}.`
    });
  } else {
    findings.push({
      level: 'INFO',
      check: 'Admin Controller',
      evidence: 'No upgrade admin slot populated.'
    });
  }

  if (facts.owner && facts.owner !== '0x0000000000000000000000000000000000000000') {
    score += 20;
    findings.push({
      level: 'MEDIUM',
      check: 'Contract Ownership',
      evidence: `Contract owner is set to ${facts.owner} (not renounced).`
    });
  } else {
    findings.push({
      level: 'INFO',
      check: 'Contract Ownership',
      evidence: 'Contract ownership is renounced or not found.'
    });
  }

  if (facts.totalSupply === '0') {
    score += 30;
    findings.push({
      level: 'HIGH',
      check: 'Total Supply',
      evidence: 'Total token supply is reported as zero.'
    });
  } else {
    findings.push({
      level: 'INFO',
      check: 'Total Supply',
      evidence: `Total token supply is ${facts.totalSupply}.`
    });
  }

  if (!facts.name || !facts.symbol) {
    score += 15;
    findings.push({
      level: 'LOW',
      check: 'Metadata Verification',
      evidence: `Token name ("${facts.name}") or symbol ("${facts.symbol}") is missing or unreadable.`
    });
  } else {
    findings.push({
      level: 'INFO',
      check: 'Metadata Verification',
      evidence: `Token name: ${facts.name}, Symbol: ${facts.symbol}, Decimals: ${facts.decimals}`
    });
  }

  if (score > 100) score = 100;

  return {
    score,
    findings
  };
}
